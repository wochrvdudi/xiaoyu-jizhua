'use strict';
(function(G,T){
const {$,PI,TAU,scene,profile:P,stuff,levelNo,clamp}=G;
const iconPaths={
  pack:'M8 5V3h8v2M5 18V9a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v10q0 2-2 2H7q-2 0-2-3Zm3 2v-6h8v6M9 9h6M3 11v6m18-6v6',
  edit:'M4 16 16 4l4 4L8 20l-5 1Zm10-10 4 4',
  task:'M8 5H5v16h14V5h-3M9 3h6v4H9ZM8 12l2 2 5-5M9 17h6',
  shop:'M4 11v10h16V11M2 8l2-5h16l2 5q0 5-5 2-2 3-5 0-3 3-5 0-5 3-5-2ZM9 21v-6h6v6M7 10l1-7m9 7-1-7',
  settings:'M9 5l1-3h4l1 3 3-1 3 4-2 2v4l2 2-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-2v-4L3 8l3-4Zm7 7a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
  shirt:'M8 3c1 4 7 4 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z',
  go:'M5 4l7 8-7 8m9-16 7 8-7 8',
  spin:'M6 7c-6 1-6 8 7 8s11-7 4-8M9 11l5 4-5 4',
  attack:'M4 13V7c0-2 3-2 3 0V5c0-2 4-2 4 0V4c0-2 4-2 4 0v2c0-2 4-2 4 1v5c0 3-2 5-3 6v3H7v-3l-4-4V9c0-1 3-1 4 2l4 1M7 7v2m4-4v3m4-2v2',
  bike:'M9 16a4 4 0 1 0-8 0 4 4 0 1 0 8 0Zm14 0a4 4 0 1 0-8 0 4 4 0 1 0 8 0ZM5 16l4-7h7l-5 7H5Zm6 0L8 6M6 6h4m9 10L15 5h4',
  brake:'M4 4v16M20 4v16M9 5v14M15 5v14',
  foot:'M8 19c2-6-1-7 0-12 1-6 10-7 10 0 0 5-3 6-4 12 0 3-7 4-6 0M8 15l7 1',
  loc:'M12 22V18M2 12h4m12 0h4M12 2v4m7 6a7 7 0 1 0-14 0 7 7 0 1 0 14 0Zm-5 0a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
  shield:'M12 2l9 4v6c0 6-5 9-9 10-4-1-9-4-9-10V6ZM12 8v5m0 3v.2',
  tea:'M5 8h14l-2 14H7Zm-2 0h18m-16 0c0-6 14-6 14 0m-7 2 4-8M10 18v.2m4-2v.2M9 14v.2',
  ball:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM4 6l16 12M7 21 17 3M2 13q7-1 9 9m2-20q1 8 9 9',
  car:'M3 12l4-6h10l4 6m-18 0h18l1 6H2Zm1 6v2h3v-2m10 0v2h3v-2M6 15h2m8 0h2M2 10h2m16 0h2',
  moto:'M8 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0Zm14 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM3 13l2-4h5l1 6h3l2-8-2-3h4l1 13M4 17h11',
  phones:'M3 13V11a9 9 0 0 1 18 0v3M3 11h4v10H4q-2 0-2-2v-6Zm18 0h-4v10h3q2 0 2-2v-6Z',
  leaf:'M4 18Q0 4 21 3q0 18-15 15M2 22 16 9',
  run:'M18 4a2 2 0 1 0-4 0 2 2 0 1 0 4 0ZM4 11l4-4 6 1 3 4 5-2M13 8l-4 6 6 3 1 5M9 14l-3 5-5 1',
  book:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4Q17 3 12 6Zm0 0v15',
  food:'M3 12h18q-1 9-9 9t-9-9Zm0 0Q4 7 12 7t9 5M9 3l1 2m3-3 1 2'
};
Object.assign(iconPaths,{
 music:'M9 17V5l11-2v12M9 8l11-2M9 17a3 3 0 1 1-3-3h3m11 1a3 3 0 1 1-3-3h3',
 news:'M3 10v5h5l12 5V4L8 10H3Zm5 0v5l2 6H6l-2-6M22 9v6',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Zm4 17h2M10 5h4',
 people:'M8 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2q-6 0-6 7h12q0-7-6-7Zm7-9q6 0 5 4t-5 3m2 3q5 0 5 6h-5',
 cup:'M6 3h12v5q0 7-6 7T6 8Zm0 2H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
 calendar:'M3 5h18v16H3Zm0 5h18M8 3v4m8-4v4m-8 8 3 3 5-5',
 fruit:'M12 7Q2 1 3 13t9 7q8 4 9-7T12 7Zm0 0q-1-4 4-5',
 burger:'M3 10q0-8 9-8t9 8zM2 14h20M3 17h18q0 5-4 5H8q-5 0-5-5',
 bottle:'M9 2h6v5l3 4v10H6V11l3-4Zm0 4h6M6 13h12M6 17h12',
 cake:'M3 12h18v9H3Zm0 4h18M7 8v4m5-8v8m5-4v4',
 bar:'M2 15 15 2l7 7L9 22Zm4-3 7 6m-1-13 6 7',
 cap:'M3 14q-1-10 9-10 8 0 8 11L12 13 3 14Zm0 0 18 2q3 8-5 4z',
 glasses:'M3 10h7v6q-7 5-7-6Zm11 0h7q0 11-7 6Zm-4 2h4M3 10V6m18 4V6',
 scarf:'M3 6q9-4 18 0l-1 7H5Zm3 7v9h5v-9m3 0 2 6h5l-2-6M6 9h12',
 tie:'M8 2h8l-2 5 3 11-5 5-5-5 3-11Zm2 5h4',
 watch:'M8 5V2h8v3m0 14v3H8v-3m4 0a7 7 0 1 0 0-14 7 7 0 1 0 0 14Zm0-11v5l3 1',
 guitar:'M12 8Q6 8 6 12 0 14 3 19t9-1q6-1 4-6l6-7-3-3Zm-1 5-2 2m5-5 5-5',
 umbrella:'M2 11q10-18 20 0H2Zm10 0v8q-1 5-5 1',
 racket:'M9 15Q4 10 11 4t10 0q4 6-3 11-5 4-9 0Zm0 0-7 7m6-12 6 6m-1-12 6 6m-9 3 9-9',
 bulb:'M8 17q0-2-2-5a7 7 0 1 1 12 0q-2 3-2 5H8Zm2 4h4',
 flower:'M12 7q5-8 6 0 8 0 0 6 0 7-6 1-6 6-6-1-8-6 0-6 1-8 6 0Zm0 7v8m0-3 5-3',
 flag:'M5 22V3q5-2 8 1t8 0v9q-4 2-8 0t-8 0',
 glove:'M5 18Q2 15 3 9t7-6h5q5 0 5 5v7l-4 3Zm0 0v4h11v-4M8 8v5l4 2',
 bat:'M3 19 16 3q2-2 4 0t0 5L5 21Zm0-2 4 5',
 hammer:'M3 8 10 1l12 11-7 7ZM3 19l6-7 3 3-6 7Z',
 spray:'M2 7h16v2h4v3h-4v2h-7l-2 6H4l2-7H2ZM8 7V4h7v3',
 chair:'M6 11V4h12v7M4 12h16v4H4Zm2 4v5m12-5v5',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',
 heart:'M12 21 3 12C-3 3 7 0 12 7 17 0 27 3 21 12Z',
 chat:'M3 3h18v14H9l-6 5Zm4 6h10m-10 4h6'
});
iconPaths.headset=iconPaths.phones;iconPaths.tuk=iconPaths.truck=iconPaths.car;
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(iconPaths[k]||iconPaths.task)+'"/></svg>';
function icons(){
  for(const i of document.querySelectorAll('[data-icon]'))i.innerHTML=icon(i.dataset.icon)
}
function make(tag,css,txt){
  const o=document.createElement(tag);o.className=css||'';if(txt)o.textContent=txt;return o
}
function art(id,color){const el=make('i');el.dataset.icon=id;el.style.color=color||'';el.innerHTML=icon(id);return el}
let category='车库',bag=false,stage;
function stats(){
 $('nickname').textContent=P.name;$('level').textContent='Lv.'+levelNo();$('xp').style.width=Math.max(4,P.xp%100)+'%';
 document.querySelectorAll('[data-cash]').forEach(el=>el.textContent=P.coins.toLocaleString('zh-CN'));
 $('shopDot').hidden=!stuff.some(o=>o.price&&o.price<=P.coins&&!P.owned.includes(o.id));
 const skin=G.goods(P.skin);
 $('outfitName').textContent=skin.name;$('outfitTier').textContent=G.ranks[skin.tier];$('wardArt').style.backgroundImage='url("'+((window.SHOW_DATA||{})[skin.id]||'')+'")';
 $('attack').lastChild.textContent=P.weapon==='hand'?'攻击':G.goods(P.weapon).name.slice(0,4);
 G.socialStats?.()
}
let tier=-1;
function goodsPage(keep=false){
 const tabs=$('tabs'),list=$('products'),pos=keep?list.parentElement.scrollTop:0;
 $('shopHead').textContent=bag?'我的背包':'小雨商店';
 list.replaceChildren();tabs.replaceChildren();
 for(const name of ['车库','用品','武器','穿搭']){
   const bt=make('button','tab'+(category===name?' chosen':''),name);
   bt.onclick=()=>{category=name;tier=-1;goodsPage()};tabs.appendChild(bt)
 }
 if(category==='穿搭'||category==='车库'){
  const filters=make('select','catFilter');
  for(let n of ['全部',...(category==='穿搭'?G.ranks:['自行车','摩托车','轿车','皮卡','跑车','三轮车'])])filters.append(make('option','',n));
  filters.selectedIndex=tier+1;filters.onchange=()=>{tier=filters.selectedIndex-1;goodsPage()};tabs.append(filters)
 }
 const matches=stuff.filter(it=>it.kind===category&&(!bag||G.owned(it.id))&&(tier<0||tier===(it.tier??it.family)));
 if(!matches.length){const b=make('button','blue','前往商店');b.onclick=()=>ui('store');const row=make('div','empty');row.append(make('p','','这里暂时没有物品'),b);list.appendChild(row)}
 for(const it of matches){
   const own=G.owned(it.id),on=it.id===P.skin||P.gear.includes(it.id)||P.car===it.id||P.weapon===it.id;
   const car=it.kind==='车库',wear=it.kind==='穿搭',food=!!it.power,arm=it.kind==='武器';
   const card=make('div','product'+(wear?' tier'+it.tier:''));
   let act=own?car?(on?(G.inLobby?'已选用':G.riding?'下车':'上车'):'选用'):wear?(on?'已穿戴':'穿上'):arm?(on?'已装备':'装备'):on?'卸下':'装备':it.id==='cat'?'收集解锁':'购买 · '+it.price;
   if(food&&own&&it.slot==='food')act='食用';
   const b=G.btn(act,()=>{
     if(food&&own&&it.slot==='food'){G.eat(it.id);goodsPage(true);return}
     if(car&&own&&on&&!G.inLobby){G.panel(null);G.toggleRide();return}
     if(G.racing&&car){G.toast('跑道赛结束后可换车');return}
     if(G.itemAct(it.id))goodsPage(true)
   },own?'blue':'orange',own&&on&&(wear||arm||car&&G.inLobby));
   let image=art(it.icon,it.tint);
   if(wear||car){
    image=make('button','miniLook');image.style.backgroundImage='url("'+((window.SHOW_DATA||{})[it.id]||'')+'")';
    image.setAttribute('aria-label',it.name+(wear?'试穿':'预览'));
    image.onclick=()=>wear?G.tryOn(it):G.vehicleView(it);
    image.append(make('span','',wear?G.ranks[it.tier]+' · 试穿':'3D 预览'))
   }else if(it.slot!=='food'){
    const demo=make('button','itemLook');
    demo.setAttribute('aria-label',it.name+'预览');
    demo.append(image,make('span','','预览'));demo.onclick=()=>G.tryOn(it);image=demo
   }
   const actions=make('div','merchActions');actions.append(b);
   if(food&&own){
    if(it.id==='tea')actions.append(G.btn('喝掉',()=>{G.eat(it.id);goodsPage(true)}));
    actions.append(G.btn('＋'+it.price,()=>{G.itemAct(it.id,true);goodsPage(true)},'orange'))
   }
   card.append(image,make('b','',it.name+(food&&own?' ×'+P.food[it.id]:'')),make('small','',it.info),actions);list.appendChild(card)
 }
 list.parentElement.scrollTop=pos
}
function quests(){
  const page=$('requests');page.replaceChildren();$('done').textContent='已完成 '+P.done+' 单';
  const selected=P.active?.id??P.selected;
  for(const t of G.tasks.slice(selected).concat(G.tasks.slice(0,selected))){
    const current=t.id===selected,active=current&&P.active;
    const row=make('div','request'+(current?' active':''));
    const label=make('div'),cool=!active&&G.cooling?.(t.id);
    label.append(make('b','',(active?P.active.title:t.title)+' · '+t.where.name),make('small','',active?'正在进行　'+G.target().name+'　'+(P.active.index+1)+' / '+P.active.points.length:cool?'刚完成 · 冷却中，先做其他委托':t.desc));
    const bt=make('button',active?'orange':'blue',active?'放弃':cool?'冷却中':current?'去任务点':'追踪');
    bt.disabled=cool||(!!P.active&&!active);bt.onclick=()=>{
      if(active){G.cancel();quests();return}
      G.choose(t.id)
    };
    row.append(art(t.icon),label,make('em','','+'+G.amount(t)),bt);page.appendChild(row)
  }
  page.scrollTop=0
}
function ui(which){
  if(G.failedRun)return;
  if(which==='phone'){G.phonePage();return}
  if(which==='bag'||which==='store'){
    tier=-1;
    bag=which==='bag';if(bag)category=P.owned.some(k=>G.goods(k)?.kind==='车库')?'车库':P.gear.length?'用品':'穿搭';
    G.panel('shopview');goodsPage()
  }else if(which==='tasks'){G.panel('missions');quests()}
  else if(which==='prefs'){G.panel('prefs');pref()}
}
function hour(){
  const m=Math.trunc(P.minute);
  $('hourText').textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
function pref(){
  $('reset').hidden=G.inLobby||!!G.wanted;$('home').hidden=G.inLobby||!!G.wanted||!!P.active;
  $('hourSet').value=P.minute;$('skyType').value=P.override;hour()
}
function podium(){
  stage=new T.Group();scene.add(stage);
  const disc=(r,h,y,c)=>G.part(stage,new T.CylinderGeometry(r,r+.028,h,72),new T.MeshLambertMaterial({color:c}),0,y,0);
  disc(1.095,.116,.02,0xe6eef1);disc(1.081,.046,.086,0xffffff);
  for(let [r,t,c] of [[1.085,.019,0x1e85ea],[.989,.0055,0x499efb],[.828,.006,0xffbf32]]){
    G.part(stage,new T.TorusGeometry(r,t,6,88),new T.MeshBasicMaterial({color:c}),0,.111,0,PI*.5)
  }
  stage.position.set(-2.6,.137,-68.8)
}
function lobbyScene(dt,now){
  const Tgt=stage.position;G.previewFrame?.(dt);
  G.climate(0,Tgt,false,true);
  const car=G.goods(G.trying)?.kind==='车库';
  const large=car&&G.cabin(G.trying);
  const yaw=PI+.174,pitch=car?.24:.048,dist=car?(large?6.72:4.7):2.36;
  stage.scale.set(car?2.49:1,1,car?2.49:1);
  G.avatar.visible=!car;G.playerShade.visible=!car;
  if(car)G.motor(G.trying,Tgt.x,.253,Tgt.z,G.previewAngle,0);
  G.avatar.position.set(Tgt.x,.252,Tgt.z);G.avatar.rotation.y=G.previewAngle;G.animate(dt,now,0,false,0);
  G.playerShade.position.y=.257;
  const cam=G.camera;cam.position.set(Tgt.x+Math.sin(yaw)*dist,1.234+dist*Math.sin(pitch),Tgt.z+Math.cos(yaw)*dist);
  cam.rotation.set(-pitch,yaw,0,'YXZ');cam.updateMatrixWorld();G.sky.position.copy(cam.position);
  G.sun.target.position.set(Tgt.x,2,Tgt.z);G.sun.position.copy(G.sun.target.position).addScaledVector(G.lightVec,119);
  G.cull(Tgt.x,Tgt.z,yaw);
  if(Math.abs(G.lastPreview-G.previewAngle)>.02||!G.lastPreview)G.renderer.shadowMap.needsUpdate=true;
  G.lastPreview=G.previewAngle
}
function lobby(){
  if(document.pointerLockElement)document.exitPointerLock();
  G.inLobby=true;G.leaveCampus?.();G.previewAngle=.07;G.panel(null);G.refresh();G.hideActors();stage.visible=true;
  $('app').classList.add('lobby');$('weather').hidden=true;stats();G.commit();
  G.renderer.shadowMap.needsUpdate=true;G.refreshId=(G.refreshId||0)+1
}
function begin(){
  G.failedRun=false;G.inLobby=false;stage.visible=false;$('app').classList.remove('lobby');
  G.refresh();G.go(G.points[0]);G.startJobs();G.commit();G.music();G.entrance?.(G.goods(P.skin),false);G.lockMouse?.(true)
}
function menus(){
  icons();podium();
  $('startGame').onclick=begin;$('again').onclick=begin;
  $('bagLobby').onclick=$('bagPlay').onclick=()=>ui('bag');
  $('lPrefs').onclick=$('settings').onclick=()=>ui('prefs');
  $('job').onclick=()=>ui('tasks');$('phone').onclick=()=>G.phonePage();
  $('lShop').onclick=()=>{category='车库';ui('store')};
  $('profile').onclick=()=>{G.panel('personal');$('newName').value=P.name;$('newName').focus()};
  $('edit').onsubmit=e=>{
    e.preventDefault();P.name=$('newName').value.trim().slice(0,10)||P.name;G.commit();G.panel(null)
  };
  $('skyType').onchange=e=>{P.override=Number(e.target.value);G.commit()};
  $('hourSet').oninput=e=>{P.minute=Number(e.target.value);hour();G.commit()};
  $('reset').onclick=lobby;$('home').onclick=begin;
  $('attack').onpointerdown=G.attack;$('ride').onclick=G.toggleRide;
  $('brake').onpointerdown=e=>{G.braking=true;$('brake').setPointerCapture(e.pointerId)};
  $('brake').onpointerup=$('brake').onpointercancel=$('brake').onlostpointercapture=()=>G.braking=false;
  for(let i of ['leftLeg','rightLeg'])$(i).onpointerdown=()=>G.leg(i);
  window.addEventListener('pagehide',G.commit);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)G.commit()});
  G.seasonInit();lobby()
}
Object.assign(G,{menus,begin,lobby,lobbyScene,ui,stats,el:make,art,icon,wardrobe:()=>{category='穿搭';ui('store')},reopenShop:()=>{G.panel('shopview');goodsPage(true)},stageOn:v=>stage.visible=v})
})(H,THREE);
