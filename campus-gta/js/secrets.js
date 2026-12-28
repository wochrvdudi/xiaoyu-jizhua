'use strict';
(function(G,T){
const {profile:P,$,scene,V,distance,clamp,PI,TAU,part,piece,geo}=G;
const extras=[
 ['表白墙',-249,87,'♡','wall',-247,90],['考试周',70,68,'考','exam',70,68],
 ['篮球社',323,-219,'篮','hoops',323,-219],['吉他社',-55,-25,'乐','music',-55,-25],
 ['宿舍生活',225,215,'寝','room',225,215],['校训石',35,-42,'石','stone',35,-42]
].map(([name,x,z,icon,id,px,pz])=>({name,x,z,icon,id,entry:{x:px,z:pz,yaw:0,pitch:.14}}));
const cats=[[-577,81,'橘子','夜市摊旁的长椅',0xdf823e],[-154,12,'芋圆','图书馆东侧的单车',0x898a94],[-246,98,'团子','木桥东岸',0xf0dfcc],[446,-139,'芝麻','御风运动场南侧',0x4b494f],[196,135,'栗子','听枫林的长椅',0xb57343]];
const isRoom=b=>b&&/^(崇实园|启智园|诚朴园|学生公寓楼)/.test(b.name);
const isClass=b=>b&&/公共教学楼/.test(b.name);
const curfew=()=>P.minute>=1380||P.minute<360;
let picked=[],activeEvent=null,timer=11,trace,ttl=0,wall,stone,pass='',lastBubble=0,elapsed=0,pose,homeFriend;
function spot(x,z,r=.43){
 for(let i=0;i<=9;i+=.5)for(let j=0;j<10;j++){
  const a=x+i*Math.cos(j*.628),b=z+i*Math.sin(j*.628);
  if(G.fits(a,b,r,true))return {x:a,z:b}
 }
 return {x,z}
}
function addGroup(x,z){const g=new T.Group();scene.add(g);g.position.set(x,G.level(x,z),z);return g}
function sphere(g,c,x,y,z,a,b,d){const m=part(g,geo.orb,c,x,y,z);m.scale.set(a,b,d);return m}
function board(g,s,x,y,z,w,h,bg,fg){
 const can=G.canvas(768,Math.ceil(768*h/w)),a=can.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,can.width,can.height);
 a.fillStyle=fg;a.font='900 '+Math.min(685/s.length,can.height*.63)+'px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(s,384,can.height*.52,740);
 part(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:G.texture(can,false),side:T.DoubleSide}),x,y,z)
}
function decorate(){
 for(let [i,[x,z,name,hint,c]] of cats.entries()){
  const point=spot(x,z),g=addGroup(point.x,point.z);
  sphere(g,c,0,.21,.06,.142,.166,.261);sphere(g,c,0,.388,-.114,.156,.146,.143);
  sphere(g,0xffeddd,0,.33,-.217,.082,.059,.044);
  for(let s of [-1,1]){
   part(g,new T.ConeGeometry(.073,.147,5),c,s*.084,.516,-.117,0,0,-s*.21);
   sphere(g,0x142322,.067*s,.398,-.247,.022,.026,.015);
   sphere(g,0xe4f8dc,.065*s,.405,-.26,.008,.009,.008);
   for(let a of [-1,1])sphere(g,0xffecdd,s*.087,.077,a*.159,.047,.083,.071)
  }
  const tail=part(g,new T.TubeGeometry(new T.CatmullRomCurve3([V(0,.21,.21),V(.19,.28,.29),V(.225,.59,.34),V(.148,.629,.35)]),12,.029,6,false),c,0,0,0);
  picked.push({...point,name,hint,g,tail,i})
 }
 const b=extras[0];wall=addGroup(b.x,b.z);wall.rotation.y=.52;
 for(let s of [-1,1])piece(wall,0x573720,s*1.86,1.38,0,.144,2.81,.146);
 piece(wall,0xf4ca98,0,1.75,0,3.86,1.934,.126);
 board(wall,'♥  洗月湖 · 表白墙',0,2.44,.074,3.63,.432,'#9f3052','#fff2da');
 for(let i=0;i<20;i++){
  let x=-1.52+i%7*.503,y=1.923-Math.floor(i/7)*.41;
  piece(wall,[0xf78193,0xfff3ec,0xfcdf68,0x86dfef][i%4],x,y,.101,.411,.325,.029,0,0,Math.sin(i*23)*.131);
  sphere(wall,0x952045,x,y+.123,.125,.024,.021,.014)
 }
 stone=addGroup(35,-45);sphere(stone,0xa9927c,0,.99,0,3,1.339,1.04);
 board(stone,'怀天下　求真知',0,1.19,1.039,4.51,.878,'#b29880','#841c17');
 homeFriend=addGroup(0,0);homeFriend.visible=false;
 const B=(c,...args)=>piece(homeFriend,c,...args);
 B(0x8e573c,0,.31,0,1.6,.5,2.37);B(0x8cb1c9,0,.692,0,1.55,.328,2.3);B(0xfff2e4,0,.913,-.699,1.211,.18,.53);
 sphere(homeFriend,0xe0a87b,3.01,1.52,0,.126,.161,.118);sphere(homeFriend,0x271c18,3.01,1.612,0,.129,.097,.143);
 sphere(homeFriend,0xf6c86d,3.01,1.142,0,.233,.322,.16);
 for(let s of [-1,1]){B(0x212b43,3.01+s*.094,.501,0,.153,.86,.164);B(0xf2f2ef,3.01+s*.094,.092,-.048,.154,.138,.28);B(0xf6c86d,3.01+s*.24,1.168,0,.119,.51,.145)}
 board(homeFriend,'室友 · 小林',3,1.984,0,1.071,.341,'#295791','#ffffff');
 trace=G.piece(new T.Group(),0x8cf8ff,0,0,0,1,1,1);scene.add(trace);trace.visible=false;
 pose=new T.Group();G.scene.add(pose);pose.visible=false;
 piece(pose,0x6a4328,0,.56,0,.026,1.37,.026);
 const top=part(pose,new T.ConeGeometry(.739,.318,16),0x268ac9,0,1.226,0);top.material.side=T.DoubleSide;
 G.cats=picked
}
function tracer(p,a,c){
 const start=V(p.x,p.y+1.18,p.z),end=V(a.x,G.level(a.x,a.z)+1.2,a.z);
 trace.position.copy(start).lerp(end,.5);trace.lookAt(end);trace.scale.set(.034,.034,start.distanceTo(end));
 if(!trace.userData.round){trace.material=new T.MeshBasicMaterial({color:c});trace.userData.round=true}else trace.material.color.set(c);trace.visible=true;ttl=.088
}
function eventSpawn(p){
 const angle=G.yaw()+Math.random()*1.5-.75;
 const q=spot(p.x-Math.sin(angle)*8,p.z-Math.cos(angle)*8,.68);
 if(!G.fits(q.x,q.z,.4,true)||!G.clear(q,p,.23)){timer=4;return}
 const kind=G.rain.value&&!G.umbrellaTime?2:Math.floor(Math.random()*2),root=addGroup(q.x,q.z);
 const names=['捡钱包交失物处','扶起倒地单车','为路人撑伞'];
 if(kind===0){piece(root,0x72381d,0,.085,0,.412,.106,.252);piece(root,0xeed19c,0,.144,0,.099,.016,.088)}
 if(kind===1){
  const o=G.vehicle('bike');scene.remove(o);o.rotation.z=PI*.48;o.position.y=.286;root.add(o)
 }
 if(kind===2){
  sphere(root,0xd2a581,0,1.641,0,.131,.165,.133);sphere(root,0x2e2221,0,1.741,0,.134,.112,.135);
  sphere(root,0x52958c,0,1.219,0,.255,.359,.184);
  for(let s of [-1,1])piece(root,0x233742,s*.099,.505,0,.156,.98,.16)
 }
 const ring=part(root,new T.TorusGeometry(1.02,.034,6,36),0xffc347,0,.107,0,PI/2);
 const tip=part(root,new T.OctahedronGeometry(.186),0xffbd28,0,2.238,0);
 activeEvent={...q,root,tip,life:47,kind,name:names[kind]};G.eventSpot=activeEvent;G.toast('附近有事发生 · '+names[kind])
}
function clearEvent(){
 if(activeEvent){scene.remove(activeEvent.root);
 activeEvent.root.traverse(o=>{if(o.isMesh&&!Object.values(geo).includes(o.geometry))o.geometry.dispose()})}
 activeEvent=null;G.eventSpot=null;timer=32+Math.random()*57
}
function takeEvent(){
 if(!activeEvent)return;
 let {kind,name}=activeEvent;if(kind===2)G.umbrellaTime=62;
 if(kind===1)activeEvent.root.children[0].rotation.z=0;
 P.events++;G.award(26+kind*13,name+' · 多谢帮忙');clearEvent()
}
function collect(o){
 const code=o?'cat'+o.i:'stone';if(P.found.includes(code))return;
 P.found.push(code);G.sound(o?'meow':'reward');
 if(P.found.length===6){G.grant('cat');G.award(288,'集齐六处印记 · 校园猫王已解锁',75)}
 else G.award(35,(o?'遇见了 '+o.name:'校训石打卡成功')+'　'+P.found.length+'/6')
}
function passDoor(d,arriving=false){
 if(!isRoom(d)||!curfew()||pass===d.name||(!arriving&&G.roomAt(G.player.x,G.player.z)===d))return true;
 if(elapsed-lastBubble>3){G.toast('宿舍门禁 23:00—06:00　可在门前选择翻墙');lastBubble=elapsed}
 return false
}
function hop(b){
 if(G.riding||G.racing)return;
 pass=b.name;G.go({x:b.x-2*b.nx,z:b.z-2*b.nz,yaw:Math.atan2(b.nx,b.nz),pitch:.076});G.player.jumping=true;G.player.vy=5;
 if(Math.random()<.42){G.addWanted(2);G.toast('翻墙被发现！保安正在赶来')}else G.toast('悄悄回到了宿舍')
}
function campusTick(dt,p,room){
 elapsed+=dt;const v=G.riding?0:Math.hypot(p.vx,p.vz);
 if(!G.racing){
   P.hunger=clamp(P.hunger-dt*(.046+v*.016),0,100);
   P.stamina=clamp(P.stamina+dt*(v>4.5?-3.65:v>.5?1.63:4.1)*(v>4.5?1:P.hunger<8?.17:1),0,100)
 }
 if(!G.tired&&P.stamina<1){G.tired=true;G.toast('体力不足 · 放慢脚步、吃东西或回宿舍')}
 if(P.stamina>19)G.tired=false;
 const visible=G.umbrellaTime>0||P.gear.includes('umbrella');G.umbrellaTime=Math.max(0,(G.umbrellaTime||0)-dt);
 pose.visible=visible&&!G.riding&&!room&&!G.photo;
 if(pose.visible)pose.position.set(p.x+.235,p.y+1.019,p.z);
 if(trace.visible&&(ttl-=dt)<=0)trace.visible=false;
 G.hear(dt,v,!!room);
 if(!isRoom(room))pass='';
 if(elapsed>G.nextLife||!G.nextLife){
  G.nextLife=elapsed+.25;for(let [id,n] of [['energy',P.stamina],['meal',P.hunger]]){$(id).style.width=n+'%';$(id+'N').textContent=Math.ceil(n)}
 }
 if(!room&&!G.wanted&&!G.racing&&!G.riding&&!activeEvent&&(timer-=dt)<0)eventSpawn(p);
 if(activeEvent){
  activeEvent.life-=dt;activeEvent.tip.rotation.y+=dt*3;activeEvent.tip.position.y=2.21+.13*Math.sin(elapsed*3);
  if(distance(activeEvent,p)>58||activeEvent.life<0)clearEvent()
 }
 homeFriend.visible=!!isRoom(room);
 if(homeFriend.visible){const a=Math.atan2(room.nx,room.nz);homeFriend.position.set(room.x-room.nz*1.6-4*room.nx,room.y,room.z+room.nx*1.6-4*room.nz);homeFriend.rotation.y=a}
 for(const o of picked){o.g.visible=distance(o,p)<68;
  if(o.g.visible){o.g.rotation.y=Math.atan2(o.x-p.x,o.z-p.z);o.tail.rotation.y=Math.sin(elapsed*2+o.i)*.35}
 }
 if(P.lastWall==null||Math.floor(P.minute/80)!==P.lastWall){P.lastWall=Math.floor(P.minute/80);if(Math.random()<.6)G.npcPost?.()}
}
function explore(dt,p,room){
 const widget=$('special');let candidate=null;
 const choice=(s,fn)=>{if(!candidate)candidate={s,fn}};
 if(!G.riding&&!G.wanted&&!G.racing&&!G.photo){
  for(let o of picked)if(distance(p,o)<4.2)choice((P.found.includes('cat'+o.i)?'摸摸':'发现')+' · '+o.name,()=>{G.sound('meow');collect(o)});
  if(distance(p,extras[5])<5.8)choice('校训石 · 打卡',()=>P.found.includes('stone')?G.toast('怀天下　求真知'):collect());
  if(activeEvent&&distance(p,activeEvent)<5.7)choice(activeEvent.name,takeEvent);
  if(distance(p,extras[0])<6.7)choice('♥  表白墙',G.boardPage);
  if(distance(p,extras[2])<16)choice('篮球社 · 投篮',()=>G.clubGame('hoops'));
  if(distance(p,extras[3])<10)choice('吉他社 · 弹唱',()=>G.clubGame('music'));
  if(isClass(room))choice('考试周 · 答题',G.examination);
  if(isRoom(room))choice('宿舍 · 休息与室友',G.roomPage);
  else if(curfew())for(let d of G.doors)if(isRoom(d)&&distance(d,p)<10.2)choice('门禁 · 尝试翻墙',()=>hop(d))
 }
 widget.hidden=!candidate;if(candidate){widget.textContent=candidate.s;widget.onclick=candidate.fn}
 if(!candidate&&activeEvent&&!G.wanted&&!G.racing){
  widget.hidden=false;widget.textContent='附近 · '+activeEvent.name+' '+Math.round(distance(activeEvent,p))+' m';
  widget.onclick=()=>{if(P.active)G.toast('雷达上的金点是随机事件');else G.guide({...activeEvent})}
 }
}
function leaveCampus(){
 clearEvent();timer=11;for(const c of picked)c.g.visible=false;
 if(homeFriend)homeFriend.visible=pose.visible=trace.visible=false;
 G.hear(0,0,true)
}
Object.assign(G,{extras,decorate,tracer,isRoom,curfew,passDoor,campusTick,explore,leaveCampus,clearEvent,eventSpawn,takeEvent})
})(H,THREE);
