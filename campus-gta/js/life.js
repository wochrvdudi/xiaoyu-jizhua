'use strict';
(function(G,T){
const {$,scene,PI,TAU,clamp,V,distance,points}=G;
const {profile:P,stuff,goods,levelNo:level,commit,itemAct,tasks,amount,offer}=G;
const veh={};for(const o of G.fleet){
 const k=o.family;veh[o.id]=[o.kmh/3.6,[5,8,10,9,15,6][k],[2.51,2.3,1.97,1.82,1.95,2.22][k],[.39,.49,1.05,1.12,1.045,.68][k]]
}
let steer=0,lastImpact=0;
let parked=null,speed=0,nav=null,focus=null,auto=null,lastSave=0,hitCD=0,peace=0,lastPopup='',trackFlag='',nextNav=0,poly=[],routeKey='',time=0,marker,flag,loot,closedOffer=-1,chosen=0,bonusSeen=0;
G.riding='';G.wanted=0;G.strike=0;G.racing=false;
function endRide(force=false){
  const p=G.player;let loc;
  if(G.riding&&!force){
    for(let j=0;j<12;j++){
      const a=p.angle-PI*.5+j*2.4,l=G.cabin(G.riding)?1.64:1.1;
      const x=p.x+Math.sin(a)*l,z=p.z+Math.cos(a)*l;
      if(G.fits(x,z,.33,true)&&G.clear(p,{x,z},.25)){loc={x,z};break}
    }
    if(!loc){G.toast('旁边空间不足，请开到空地再下车');return false}
    parked={x:p.x,z:p.z,angle:p.angle,key:G.riding};
    Object.assign(p,loc,{y:G.level(loc.x,loc.z),vx:0,vz:0})
  }
  G.boarding=0;G.velocity=0;G.doorOffset=0;steer=0;
  if(G.riding&&!force)G.sound?.('door');
  if(force)parked=null;
  G.riding='';speed=0;G.parkVehicles();G.refreshId=(G.refreshId||0)+1;if(G.avatar)G.avatar.visible=true;
  G.music?.();if($('speed'))$('speed').hidden=true;
  return true
}
function toggleRide(){
  if(G.racing||G.inLobby||G.boarding||G.photo)return;
  const p=G.player;
  if(G.riding){endRide();return}
  if(!P.car){G.ui('bag');return}
  const r=veh[P.car][3];
  if(p.jumping||!G.fits(p.x,p.z,r+.12,true)||!footprint(p.x,p.z,G.yaw(),P.car)){
    G.toast('请走到室外空地再上车');return false
  }
  if(G.cabin(P.car)){
    const x=p.x+1.64*Math.cos(G.yaw()),z=p.z-1.64*Math.sin(G.yaw());
    if(footprint(x,z,G.yaw(),P.car)&&G.clear(p,{x,z},.35)){
      p.x=x;p.z=z;p.y=G.level(x,z)
    }
  }
  G.parkVehicles();parked=null;G.riding=P.car;
  G.boarding=G.cabin(P.car)?1.25:0;G.sound?.('door');G.music?.();p.angle=G.yaw();speed=0;p.vx=p.vz=0;G.run(false);G.refreshId=(G.refreshId||0)+1;G.toast(goods(P.car).name+'　向前加速 · 左右转向 · 后拉刹车');return true
}
function footprint(x,z,angle,id){
  const radius=veh[id][3],l=G.cabin(id)?(goods(id).family===3?1.34:1.12):goods(id).family===5?.954:.54;
  return [-l,0,l].every(u=>G.fits(x+Math.sin(angle)*u,z+Math.cos(angle)*u,radius,true))
}
function drive(dt,x,f,player,yaw){
  const [top,acc,rate]=veh[G.riding],wet=G.rain.value;
  if(G.boarding>0){
    G.boarding=Math.max(0,G.boarding-dt);const u=1-G.boarding/1.25;
    const s=clamp((u-.22)/.53,0,1);G.doorOffset=1.64*(1-s*s*(3-2*s));
    G.motor(G.riding,player.x,player.y,player.z,player.angle,0,Math.sin(PI*Math.min(1,u*1.06))**.63);
    if(!G.boarding)G.sound?.('door');return yaw
  }
  if(G.braking)f=0;
  const target=Math.abs(f)<.1?0:f*top*(f<0?.39:1)*(1-.12*wet);
  const limit=dt*(G.braking?29:target*speed<0?acc*2.63:!target?acc*1.08:acc);
  speed+=clamp(target-speed,-limit,limit);
  steer+=(clamp(x,-1,1)-steer)*(1-Math.exp(-dt*9.2));
  const spin=player.angle-steer*dt*rate/(1+Math.abs(speed)*.013)*(speed<-.3?-1:1)*(.52+Math.min(Math.abs(speed)/6,.51));
  if(footprint(player.x,player.z,spin,G.riding))player.angle=spin;
  const oldX=player.x,oldZ=player.z;
  const n=Math.max(1,Math.ceil(Math.abs(speed)*dt/.27));
  for(let i=0;i<n;i++){
    const nx=player.x-Math.sin(player.angle)*speed*dt/n,nz=player.z-Math.cos(player.angle)*speed*dt/n;
    if(footprint(nx,nz,player.angle,G.riding)){player.x=nx;player.z=nz}else{speed=0;break}
  }
  const dx=player.x-oldX,dz=player.z-oldZ;
  G.velocity=speed;P.dist+=Math.hypot(dx,dz);
  if(Math.abs(speed)>3)for(let a of G.people){
   if(a.fly>0||a.hurt>0)continue;
   const frac=clamp(((a.x-oldX)*dx+(a.z-oldZ)*dz)/(dx*dx+dz*dz||1),0,1);
   if(Math.hypot(oldX+frac*dx-a.x,oldZ+frac*dz-a.z)<(G.cabin(G.riding)?1.57:1.08)&&G.clear(player,a,.09)){
    G.knock(a,Math.atan2(dx,dz),Math.min(28,Math.abs(speed)*.64));G.sound('hit');wanted(1);speed*=.87
   }
  }
  player.y=G.level(player.x,player.z);G.motor(G.riding,player.x,player.y,player.z,player.angle,dt*speed);
  $('speed').hidden=false;const speedText=Math.round(Math.abs(speed)*3.6)+' km/h';if($('speed').textContent!==speedText)$('speed').textContent=speedText;
  const delta=player.angle-yaw;
  return G.looking()?yaw:yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*5.55))
}
const here=k=>points.find(q=>q.key===k);
let nextRoll=150;
const stops=[[],[[-482,178],[-382,177]],[[-194,0],[-200,0]],[[0,225],[0,231]],[[-247,94],[-269,117]],[[225,205],[225,211]],[[70,58],[70,63]],[ [678,0],[678,15],[678,-15],[653,16] ],[[496,-192],[457,-153]]];
function inRange(p,t,r){
  return distance(p,t.where)<r||(stops[t.id]||[]).some(([x,z])=>Math.hypot(p.x-x,p.z-z)<r)
}
let phase=0,lastFoot='',stamp=-10,pace=0;
function leg(foot){
  if(!G.racing||phase<0||G.paused())return;
  const now=performance.now()/1000;
  if(now-stamp<.066)return;
  if(foot===lastFoot){pace=Math.max(0,pace-1.25);G.toast('左右腿交替点');return}
  if(now-stamp>.8)pace=0;
  stamp=now;lastFoot=foot;
  pace=Math.min(11.45,pace+2.58);
  const el=$(foot);el.classList.add('pressed');setTimeout(()=>el.classList.remove('pressed'),117)
}
function legSpeed(dt){pace=Math.max(0,pace-dt*4.63);return phase<0?0:pace}
function stopRace(){
  G.racing=false;G.braking=false;pace=0;lastFoot='';phase=0;
  $('app').classList.remove('racing');$('raceTime').hidden=true
}
function choose(id){
  if(P.active){G.toast('请先完成或结束当前委托');return}
  P.selected=id;nav=null;closedOffer=-1;commit();G.panel(null);
  if(G.inLobby)return;
  const other=tasks.find(t=>t.id!==id&&inRange(G.player,t,10.5));if(other)closedOffer=other.id;
  G.toast('已追踪 · '+tasks[id].where.name)
}
function accept(id){
  const p=G.player,t=tasks[id];
  if(!t||P.active||G.inLobby||!inRange(p,t,12))return;
  if(G.cooling?.(id)){G.toast('这个委托刚做完，先去别处看看');return}
  if(G.wanted){G.toast('请先摆脱追捕');return}
  if(G.riding)endRide(true);
  nav=null;P.selected=id;P.active=offer(t);G.note('已接取 · '+t.title);closedOffer=-1;
  $('offer').hidden=true;lastPopup='';G.run(false);
  if(P.active.limit){
    G.racing=true;phase=-2.5;pace=0;lastFoot='';stamp=-10;
    G.go({...P.active.spawn,yaw:0,pitch:.17});
    $('app').classList.add('racing');$('raceTime').hidden=false;
    G.toast('左手向前推，右手交替点左右腿')
  }else G.toast('已接取 · '+t.title);
  G.resetInput();commit()
}
function cancel(silent=false){
  if(P.active){P.active=null;stopRace();closedOffer=P.selected;commit();if(!silent)G.toast('委托已结束，可重新接取')}
  nav=null;lastPopup='';focus=null;routeKey=''
}
function finish(){
  const a=P.active,lv=level();
  P.coins+=a.reward;P.done++;P.xp+=38+Math.min(62,P.done*3);
  if(a.id===3){P.hunger=100;P.stamina=100}
  P.active=null;G.nextJob(a);nextRoll=150;G.sound('reward');
  G.note(a.title+' · 完成　+'+a.reward+' 金币');stopRace();nav=null;focus=null;closedOffer=tasks.find(t=>inRange(G.player,t,10.5))?.id??-1;lastPopup='';routeKey='';
  commit();G.toast('完成　+'+a.reward+' 金币　下一项 · '+tasks[P.selected].title)
}
function advance(){
  const q=P.active;if(!q||G.racing||G.paused()||G.inLobby)return;
  if(distance(G.player,q.points[q.index])>3.15)return;
  if(G.riding){G.toast('请先下车');return}
  q.index++;
  if(q.index>=q.points.length)finish();
  else{commit();G.toast('已完成 '+q.index+' / '+q.points.length+'　下一处 · '+q.points[q.index].name)}
}
function target(){return P.active?P.active.points[P.active.index]:nav||tasks[P.selected].where}
function guide(loc){nav=loc;closedOffer=-1;routeKey='';G.toast('正在前往 · '+loc.name)}
function challenge(dt,p){
  if(!G.racing)return;
  phase+=dt;
  const q=P.active;let remain=q.limit-phase;
  $('raceTime').textContent=phase<0?'预备　'+Math.ceil(-phase):'剩余 '+Math.max(0,remain).toFixed(1)+' 秒　'+q.index+' / '+q.points.length+'　'+pace.toFixed(1)+' m/s';
  if(phase<0)return;
  if(remain<=0){cancel(true);G.toast('时间到，回到起跑点可重试');return}
  if(distance(p,q.points[q.index])<4.6){
    q.index++;if(q.index===q.points.length)finish()
  }
}
function markerInit(){
  G.hideMarker=()=>{marker.visible=false};marker=new T.Group();scene.add(marker);
  const mat=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:.93,depthWrite:false});
  G.part(marker,new T.RingGeometry(1.15,1.35,48),mat(0xffbf24),0,.091,0,-PI/2);
  G.part(marker,new T.RingGeometry(.98,1.04,48),mat(0xfff6cc),0,.093,0,-PI/2);
  const c=G.part(marker,new T.ConeGeometry(.226,.49,5),mat(0xffbd1b),0,2.64,0,PI);
  flag=c;loot=new T.Group();marker.add(loot);
  const paper=G.piece(loot,0xffaf19,0,.69,0,.37,.5,.089,0,.15,.04);
  G.piece(paper,0xfff2cf,0,.08,.52,.76,.15,.13);
  const bottle=G.part(loot,new T.CylinderGeometry(.095,.105,.436,12),0x0e8cc8,0,.29,0,0,0,.31);
  G.piece(bottle,0xe6edf6,0,.227,0,.109,.059,.109);
  const parcel=G.piece(loot,0xb87a37,0,.29,0,.71,.56,.65);
  G.piece(parcel,0xffda90,0,.503,0,.171,.017,1.01);
  loot.userData={paper,bottle,parcel}
}
function goals(dt,p,yaw){
  challenge(dt,p);
  if(nav&&distance(p,nav)<4){G.toast('已到达 · '+nav.name);nav=null}
  if(!P.active&&!nav&&!focus&&!G.wanted&&(nextRoll-=dt)<=0){G.nextRefresh();nextRoll=150}
  const act=P.active;
  const near=tasks.find(x=>inRange(p,x,10.5)&&!G.cooling?.(x.id));
  if(!near||near.id!==closedOffer)closedOffer=-1;
  focus=!act&&!nav&&near&&closedOffer!==near.id&&!G.wanted?near:null;
  const t=focus||act||tasks[P.selected],q=focus?t.where:target();
  const key=focus?String(focus.id)+'/'+P.done+'/'+P.roll:'';
  if(key!==lastPopup||!focus){
    $('offer').hidden=!focus;lastPopup=key;
    if(focus){
      $('offerTitle').textContent=focus.title;
      $('offerText').textContent=focus.kind+'　+'+amount(focus)+' 金币';
      $('offerDesc').textContent=focus.desc;
      $('accept').onclick=()=>accept(focus?.id);
      $('later').onclick=()=>{closedOffer=focus?.id;lastPopup='';$('offer').hidden=true}
    }
  }
  const nearShop=distance(p,here('shop'))<7.7||distance(p,{x:326,z:331})<10;
  const interact=act&&!G.racing&&distance(p,q)<3.12&&!G.wanted;
  $('interact').hidden=!(interact||nearShop&&!G.racing);
  if(!$('interact').hidden){
    $('interact').textContent=interact?['交付外卖','','找书','领餐','捡起空瓶','搬运纸箱','交接资料','配送餐食'][act.id]:'逛商店';
    if(interact&&act.id===5&&act.index>0)$('interact').textContent='交付纸箱';
    if(interact&&act.id===3&&act.index===0)$('interact').textContent='领取餐券';
    if(interact&&act.id===7)$('interact').textContent=act.index?'交付外卖':'领取外卖';
    if(interact&&act.id===6)$('interact').textContent=act.index?'交付资料':'领取资料';
    if(interact&&q.action)$('interact').textContent=q.action;
    $('interact').onclick=interact?advance:()=>G.ui('store')
  }
  const caption=focus?'可接取 · '+focus.kind:act?t.title+'　'+(act.index+1)+'/'+act.points.length:nav?'路线指引':'下一项 · '+t.kind;
  const title=focus?t.where.name:act?q.name:nav?nav.name:t.where.name;
  if($('questTitle').textContent!==caption)$('questTitle').textContent=caption;
  const dist=focus?0:distance(p,q);
  const hint=title+(focus?'　已到达':'  '+Math.round(dist)+' m');if($('questPlace').textContent!==hint)$('questPlace').textContent=hint;
  $('job').classList.toggle('live',!!act);
  const moving=G.riding||Math.hypot(p.vx,p.vz)>.05;
  nextNav-=dt;
  const id=(focus?'near':'')+q.x+'|'+q.z;
  if(id!==routeKey||nextNav<0&&moving){
    routeKey=id;nextNav=G.riding?1.35:2.1;
    poly=focus?[]:G.racing?[q]:G.route(p,q)
  }
  while(poly.length>1&&distance(p,poly[0])<(G.riding?5.1:1.88))poly.shift();
  const sub=poly[0]||q;
  G.routePoints=[{x:p.x,z:p.z},...poly];G.goal=q;
  const dx=sub.x-p.x,dz=sub.z-p.z;
  const angle=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw));
  const arrow=$('pointer');
  arrow.hidden=dist<5.1||G.photo;
  if(!arrow.hidden){
    const a=Math.sin(angle),b=Math.cos(angle);
    arrow.style.left=clamp(50+a*38,23,79)+'%';arrow.style.top=clamp(46-b*34,12,73)+'%';
    $('needle').style.transform='rotate('+angle+'rad)';const metres=Math.round(dist)+' m';if($('metres').textContent!==metres)$('metres').textContent=metres
  }
  marker.visible=dist<85&&!G.photo&&!focus;
  if(marker.visible){
    marker.position.set(q.x,G.level(q.x,q.z),q.z);
    marker.scale.setScalar(G.racing?2.3:1);
    flag.visible=!G.racing;flag.position.y=2.47+Math.sin(time*3.5)*.15;flag.rotation.y=time;
    const {paper,bottle,parcel}=loot.userData;
    paper.visible=!!act&&act.id===2;bottle.visible=!!act&&act.id===4;parcel.visible=!!act&&[5,6,7].includes(act.id)&&act.index===0;
    loot.rotation.y=time*.94;
  }
}
function wanted(k=1){
  G.wanted=Math.min(5,G.wanted+k);peace=0;
  G.toast('通缉 '+G.wanted+' 星　避开保安，进入楼内可加快消退')
}
function attack(){
 if(hitCD>0||G.inLobby||G.paused()||G.racing||G.riding||G.photo||G.failedRun)return;
 const w=goods(P.weapon),p=G.player;G.strike=.354;hitCD=w.cycle;G.sound(w.range>6?'shot':'hit');
 const a=G.people.filter(o=>distance(p,o)<w.range&&G.clear(p,o,.07)&&o.hurt<.58&&!o.fly).sort((a,b)=>distance(a,p)-distance(b,p))[0];
 if(!a){G.toast('附近没有目标 · '+w.name+' '+w.range+' m');return}
 p.angle=Math.atan2(p.x-a.x,p.z-a.z);
 if(w.range>6)G.tracer?.(p,a,w.tint);
 G.knock(a,p.angle+PI,w.force);a.chat=2;a.txt='别动手！';wanted(1)
}
function fail(){
  if(G.failedRun)return;
  G.failedRun=true;
  const fine=Math.min(P.coins,Math.max(1,Math.ceil(P.coins*(.065+.036*G.wanted))));
  P.coins-=fine;const star=G.wanted;G.wanted=0;endRide(true);cancel(true);G.clearCrowd();
  commit();$('penalty').textContent=star+' 星追捕　扣除 '+fine+' 金币　余额 '+P.coins;
  G.panel('caught')
}
function tick(dt,p,yaw,room){
  time+=dt;lastSave+=dt;
  G.campusTick(dt,p,room);
  if(G.failedRun)return;G.strike=Math.max(0,G.strike-dt);hitCD-=dt;
  if(lastSave>9){commit();lastSave=0}
  if(parked&&!G.riding)G.motor(parked.key,parked.x,G.level(parked.x,parked.z),parked.z,parked.angle,0);
  if(G.wanted){peace+=dt*(room?3.45:1);if(peace>18){G.wanted--;peace=0;if(!G.wanted)G.toast('追捕已解除')}}
  $('stars').hidden=!G.wanted;
  if(G.wanted){$('starLine').textContent='★'.repeat(G.wanted)+'☆'.repeat(5-G.wanted);$('cool').style.width=(1-peace/18)*100+'%'}
  if(G.population(dt,p,G.wanted)){fail();return}
  goals(dt,p,yaw);G.explore(dt,p,room);$('app').classList.toggle('driving',!!G.riding);
  $('ride').hidden=!P.car&&!G.riding;const caption=G.riding?'下车':'上车';if($('rideText').textContent!==caption)$('rideText').textContent=caption;
  $('attack').hidden=!!G.riding;
  $('brake').hidden=!G.riding
}
function refresh(){
  if(P.active?.limit)cancel(true);
  G.failedRun=false;G.wanted=0;peace=0;lastPopup='';closedOffer=-1;routeKey='';nav=null;G.clearCrowd();endRide(true);stopRace();
  $('offer').hidden=true;$('stars').hidden=true;$('app').classList.remove('driving');marker.visible=false
}
function hideActors(){G.clearCrowd();G.parkVehicles();marker.visible=false}
Object.assign(G,{addWanted:wanted,caught:fail,stuff,goods,levelNo:level,commit,itemAct,drive,toggleRide,endRide,tasks,amount,leg,legSpeed,attack,accept,cancel,advance,choose,guide,target,markerInit,tick,refresh,hideActors})
})(H,THREE);
