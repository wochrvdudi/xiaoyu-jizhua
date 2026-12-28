'use strict';
(function(G,T){
const {$,PI,TAU,clamp,V,scene,camera,points,level,bounds}=G;
const player={x:0,z:0,y:0,vy:0,vx:0,vz:0,angle:PI,jumping:false};
let yaw=0,pitch=.075,sens=.95,mode=0,distanceMode=1,running=false,photo=false,paused=false,ready=false;
let raceLook=0,joyX=0,joyY=0,joystick=null,camerafinger=null,runfinger=null,portrait=false,lastLook=null;
let input={},nearby=[],sampleX=1e6,sampleZ=1e6,lastToast;
let pixels=1,autoScale=1,frame=0,elapsed=0,last=0,profile=0,frames=0,gnd=0;
let mouseLocked=false,sleepSeq=null;
let free=new T.Vector3(),lift=0,freeYaw=0,freePitch=0,stickRect,camDistance=4.65,smoothedSpeed=0;
let visited=new Set(),mapbase,indoor=null;
const storage='hebtuwalk.v1.';
function saved(k,d){try{const v=localStorage.getItem(storage+k);if(v!==null)return JSON.parse(v)}catch{}return d}
function save(k,v){try{localStorage.setItem(storage+k,JSON.stringify(v))}catch{}}
function toast(message){
  $('toast').innerText=message;$('toast').style.opacity=1;clearTimeout(lastToast);
  lastToast=setTimeout(()=>$('toast').style.opacity=0,1900)
}
function lockMouse(quiet){
  const screen=$('scene');
  if(document.pointerLockElement||G.inLobby||paused||!screen.requestPointerLock)return;
  if(!matchMedia('(pointer:fine) and (hover:hover)').matches)return;
  try{
    const req=screen.requestPointerLock();
    if(req&&req.catch)req.catch(()=>{if(!quiet)toast('鼠标锁定冷却中，稍等一下再按 ~ 或点击画面')})
  }catch{if(!quiet)toast('鼠标锁定冷却中，稍等一下再按 ~ 或点击画面')}
}
function toggleMouseLock(){
  if(document.pointerLockElement){document.exitPointerLock();return}
  if(!G.inLobby&&!paused)lockMouse(false)
}
function resize(){
  portrait=innerWidth<innerHeight;
  const w=$('app').clientWidth,h=$('app').clientHeight;
  if(!w||!h)return;
  if(paused&&!$('mapview').hidden)G.redrawAtlas?.();
  camera.aspect=w/h;camera.fov=camera.aspect<1.45?63:57;camera.updateProjectionMatrix();
  const limit=G.quality===0?598000:G.quality===2?3290000:1670000;
  const ratio=Math.min(devicePixelRatio||1,G.quality===2?3:G.quality===0?1.28:2.4,Math.sqrt(limit/(w*h)));
  pixels=ratio*(G.quality===1?autoScale:1);
  if(G.renderer){
    G.renderer.setPixelRatio(pixels);G.renderer.setSize(w,h,false);
    if(ready)G.cull(player.x,player.z,yaw,true)
  }
}
function touch(e){
  if(portrait)return [e.clientY,innerWidth-e.clientX];
  return [e.clientX,e.clientY]
}
function stick(e){
  if(e.pointerId!==joystick)return;
  let a=stickRect||$('stick').getBoundingClientRect(),r=a.width*.355;
  let dx=e.clientX-a.left-a.width/2,dy=e.clientY-a.top-a.height/2;
  if(portrait)[dx,dy]=[dy,-dx];
  const mag=Math.max(r,Math.hypot(dx,dy));joyX=dx/mag;joyY=-dy/mag;
  $('nub').style.transform='translate('+(joyX*r)+'px,'+(-joyY*r)+'px)'
}
function run(v){running=v;$('run').classList.toggle('on',v);$('run').setAttribute('aria-pressed',String(v))}
function jump(){
  if(player.jumping||paused||!ready||G.inLobby||G.racing||G.riding)return;
  player.jumping=true;player.vy=6.02;
  $('jump').classList.add('on');setTimeout(()=>$('jump').classList.remove('on'),220)
}
function resetInput(){
  joyX=joyY=0;input={};G.braking=false;camerafinger=joystick=runfinger=null;
  $('nub').style.transform='';if(mode===1)run(false)
}
function release(e){
  if(e.pointerId===joystick){joystick=null;joyX=joyY=0;$('nub').style.transform=''}
  if(e.pointerId===camerafinger)camerafinger=null;
  if(e.pointerId===runfinger){runfinger=null;if(mode===1)run(false)}
}
function bindControls(){
  const stickEl=$('stick'),screen=$('scene');
  stickEl.onpointerdown=e=>{if(joystick!==null)return;joystick=e.pointerId;stickRect=stickEl.getBoundingClientRect();stickEl.setPointerCapture(e.pointerId);stick(e)};
  stickEl.onpointermove=stick;
  screen.onpointerdown=e=>{
    if(camerafinger!==null||paused||e.button!==0)return;
    if(sleepSeq)return;
    if(e.pointerType==='mouse'&&!G.inLobby){
      if(!mouseLocked){lockMouse(false);return}
      if(!photo)G.attack();
      return
    }
    camerafinger=e.pointerId;lastLook=touch(e);screen.setPointerCapture(e.pointerId)
  };
  screen.onpointermove=e=>{
    if(paused)return;
    if(sleepSeq)return;
    if(e.pointerType==='mouse'&&!G.inLobby&&mouseLocked){
     const mx=clamp(e.movementX||0,-90,90),my=clamp(e.movementY||0,-90,90);
     if(photo){freeYaw-=mx*.0028*sens;freePitch=clamp(freePitch+my*.00194*sens,-1.45,1.45);return}
     if(G.racing||G.riding)raceLook=elapsed+1.38;
     yaw-=mx*.0028*sens;
     pitch=clamp(pitch+my*.00194*sens,-.51,1.04);return
    }
    if(e.pointerId!==camerafinger)return;
    const pt=touch(e),s=clamp(2.4/$('app').clientHeight,.0022,.0073)*sens;
    if(G.inLobby){G.previewAngle+=(pt[0]-lastLook[0])*.013;lastLook=pt;return}
    if(photo){freeYaw-=(pt[0]-lastLook[0])*s;freePitch=clamp(freePitch+(pt[1]-lastLook[1])*s,-1.45,1.45);lastLook=pt;return}
    raceLook=elapsed+1.45;yaw-=(pt[0]-lastLook[0])*s;pitch=clamp(pitch+(pt[1]-lastLook[1])*s*.76,-.51,1.04);lastLook=pt
  };
  $('run').onpointerdown=e=>{
    runfinger=e.pointerId;$('run').setPointerCapture(e.pointerId);run(mode===1||!running)
  };
  $('jump').onpointerdown=jump;
  for(let k of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(k,release);
  document.addEventListener('pointerlockchange',()=>{
    mouseLocked=document.pointerLockElement===$('scene');
    if(mouseLocked)toast('鼠标已锁定 · 移动鼠标转视角，按 ~ 释放');
    else if(!G.inLobby&&!paused)toast('鼠标已释放 · 按 ~ 或点击画面重新锁定')
  });
  document.addEventListener('pointerlockerror',()=>toast('鼠标锁定冷却中，稍等一下再按 ~ 或点击画面'));
  window.addEventListener('blur',resetInput);
  document.addEventListener('visibilitychange',()=>{resetInput();last=0});
  window.addEventListener('keydown',e=>{
    if(G.failedRun)return;
    if(e.code==='Escape'){if(photo)picture();else if(G.trying)G.endTry();else panel(null);return}
    if(sleepSeq&&e.code!=='Backquote')return;
    if(e.code==='Backquote'&&!e.repeat&&!['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)){e.preventDefault();toggleMouseLock();return}
    if(e.target?.tagName==='INPUT'||e.target?.tagName==='SELECT'||G.inLobby)return;
    if(e.code==='KeyM'&&!e.repeat&&!photo){panel(paused?null:'mapview');return}
    if(paused){
      if(e.code==='KeyT'&&G.phoneOut&&!e.repeat)panel(null);
      return
    }
    if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
    input[e.code]=true;if(e.repeat)return;
    if(photo){if(e.code==='Enter')snapshot();if(e.code==='KeyP')picture();return}
    if(e.code==='Space')jump();
    if(e.code==='KeyP'&&!G.racing)picture();
    if(e.code==='KeyF')G.toggleRide();if(e.code==='Space'&&G.riding)G.braking=true;
    if(e.code==='KeyT')G.ui('phone');
    if(e.code==='KeyC'&&!$('special').hidden)$('special').onclick();
    if(e.code==='Enter'&&!$('offer').hidden){e.preventDefault();$('accept').click()}
    if(e.code==='KeyV')G.toggleRide();
    if(e.code==='KeyJ')G.leg('leftLeg');
    if(e.code==='KeyK')G.leg('rightLeg');
    if(e.code==='KeyB')G.ui('bag');
    if(e.code==='KeyR'&&!$('interact').hidden)$('interact').onclick()
  });
  window.addEventListener('keyup',e=>{delete input[e.code];if(e.code==='Space')G.braking=false});
  window.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  $('map').onclick=$('place').onclick=()=>panel('mapview');
  $('settings').onclick=()=>panel('prefs');
  $('photo').onclick=$('exitphoto').onclick=picture;
  $('shoot').onclick=snapshot;
  for(const id of ['upPhoto','downPhoto']){
    $(id).onpointerdown=e=>{lift=id==='upPhoto'?1:-1;$(id).setPointerCapture(e.pointerId)};
    $(id).onlostpointercapture=$(id).onpointerup=$(id).onpointercancel=()=>lift=0
  }
  $('panel').onclick=e=>{if(e.target===$('panel'))panel(null)};
  document.querySelectorAll('.close').forEach(b=>b.onclick=()=>panel(null));

  const full=$('app').requestFullscreen||$('app').webkitRequestFullscreen;
  $('fs').hidden=!full;
  $('fs').onclick=async()=>{
    try{
      if(document.fullscreenElement||document.webkitFullscreenElement){
        await(document.exitFullscreen||document.webkitExitFullscreen).call(document);$('fs').textContent='全屏'
      }else{
        await full.call($('app'));$('fs').textContent='退出全屏';
        try{await window.screen.orientation.lock('landscape')}catch{}
      }
    }catch{toast('请横放手机继续游览')}
    panel(null);resize()
  };
  document.addEventListener('fullscreenchange',()=>{$('fs').textContent=document.fullscreenElement?'退出全屏':'全屏';resize()});
  function segment(id,d,fn){
    const ls=Array.from($(id).children);
    function select(i){
      ls.forEach((b,j)=>b.classList.toggle('chosen',i===j));fn(i);save(id,i)
    }
    ls.forEach((b,j)=>b.onclick=()=>select(j));select(saved(id,d))
  }
  segment('quality',1,i=>{
    G.quality=i;autoScale=1;profile=frames=0;
    const sh=G.sun.shadow,n=[768,1536,2560][i];
    if(sh.mapSize.x!==n){sh.mapSize.set(n,n);if(sh.map){sh.map.dispose();sh.map=null}}
    G.renderer.shadowMap.needsUpdate=true;resize()
  });
  segment('runmode',0,i=>{mode=i;run(false)});
  segment('distance',1,i=>distanceMode=i);
  $('sensitivity').value=saved('sensitivity',95);
  $('sensitivity').oninput=e=>{sens=e.target.value/100;save('sensitivity',e.target.value)};
  sens=$('sensitivity').value/100
}
function sleep(){
  if(sleepSeq||G.inLobby||paused||photo||G.racing||G.riding)return false;
  resetInput();
  const a=player.angle,gndY=player.y;
  const right=[Math.cos(a),-Math.sin(a)],head=[Math.sin(a),Math.cos(a)];
  const bedC=[player.x+right[0]*1.15,player.z+right[1]*1.15];
  const bed=new T.Group();bed.position.set(bedC[0],gndY,bedC[1]);bed.rotation.y=a;scene.add(bed);
  const box=(c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;bed.add(m);return m};
  box(0x8a5a34,0,.24,0,1.05,.28,2.15);box(0xe8eef4,0,.47,0,.98,.18,2.05);
  box(0xffffff,0,.60,.78,.62,.13,.38);box(0x6e4525,0,.58,1.08,1.05,.9,.08);
  const blanket=box(0x2e7f9e,0,.60,-.32,1.0,.10,1.3);blanket.visible=false;
  const fade=document.createElement('div');
  fade.style.cssText='position:fixed;inset:0;background:#05070d;opacity:0;pointer-events:none;z-index:60;display:grid;place-items:center;color:#dfe9ff;font-size:42px;letter-spacing:.35em';
  fade.textContent='Z z z';document.body.appendChild(fade);
  sleepSeq={t:0,bed,blanket,fade,bedC,right,head,gndY,stand:[player.x,player.z],
    foot:[bedC[0]-head[0]*.88,bedC[1]-head[1]*.88],
    camFrom:camera.position.clone(),
    camTo:new T.Vector3(bedC[0]-right[0]*3.6+head[0]*.4,gndY+1.9,bedC[1]-right[1]*3.6+head[1]*.4),
    minute0:G.profile.minute,applied:false};
  G.avatar.visible=true;toast('上床睡觉…');
  return true
}
const smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const lerp=(a,b,k)=>a+(b-a)*k;
function sleepTick(dt){
  const q=sleepSeq;q.t+=dt;const t=q.t,av=G.avatar;
  const sideFoot=[q.foot[0]-q.right[0]*.55,q.foot[1]-q.right[1]*.55];
  let pos,rotX=0,speed=0;
  if(t<.8){const k=smooth(t/.8);pos=[lerp(q.stand[0],sideFoot[0],k),lerp(q.stand[1],sideFoot[1],k)];speed=1.4}
  else if(t<1.7){const k=smooth((t-.8)/.9);pos=[lerp(sideFoot[0],q.foot[0],k),lerp(sideFoot[1],q.foot[1],k)];rotX=k*PI/2}
  else if(t<3.6){pos=q.foot;rotX=PI/2}
  else{const k=smooth((t-3.6)/.8);pos=[lerp(q.foot[0],q.stand[0],k),lerp(q.foot[1],q.stand[1],k)];rotX=(1-k)*PI/2;speed=k>.6?1.2:0}
  const liftY=t>=.8&&t<1.7?Math.sin(smooth((t-.8)/.9)*PI)*.18:0;
  const onBed=t>=1.7&&t<3.6?.72:t>=.8&&t<1.7?lerp(0,.72,smooth((t-.8)/.9)):t>=3.6?lerp(.72,0,smooth((t-3.6)/.8)):0;
  av.position.set(pos[0],q.gndY+onBed+liftY,pos[1]);
  av.rotation.order='YXZ';av.rotation.y=player.angle;av.rotation.x=rotX;
  q.blanket.visible=t>1.55&&t<3.6;
  G.animate(dt,elapsed,speed,false,0);
  const fadeK=t<1.7?0:t<2.3?smooth((t-1.7)/.6):t<3.0?1:t<3.6?1-smooth((t-3.0)/.6):0;
  q.fade.style.opacity=(fadeK*.94).toFixed(3);
  if(t>=1.9&&t<=3.3)G.profile.minute=(q.minute0+480*smooth((t-1.9)/1.4))%1440;
  if(t>=2.6&&!q.applied){q.applied=true;G.profile.stamina=100;G.profile.hunger=Math.max(12,G.profile.hunger-7);G.tired=false}
  const camK=t<3.6?smooth(t/1.2):1-smooth((t-3.6)/.8);
  camera.position.lerpVectors(q.camFrom,q.camTo,camK);
  camera.lookAt(lerp(player.x,q.bedC[0],camK),q.gndY+lerp(1.4,.55,camK),lerp(player.z,q.bedC[1],camK));
  G.sky.position.copy(camera.position);
  if(t>=4.4){
    G.profile.minute=(q.minute0+480)%1440;
    scene.remove(q.bed);q.fade.remove();sleepSeq=null;
    av.rotation.x=0;av.position.set(player.x,player.y,player.z);resetInput();G.commit();
    const m=Math.floor(G.profile.minute);
    toast('一觉醒来 · '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'))
  }
}
function picture(){
  if(G.inLobby||G.racing||G.riding||G.failedRun||G.wanted){if(G.wanted)toast('请先摆脱追捕');return}
  if(paused)panel(null);
  photo=!photo;G.photo=photo;resetInput();lift=0;$('app').classList.toggle('photo',photo);
  free.copy(camera.position);freeYaw=yaw;freePitch=pitch;
  G.avatar.visible=G.playerShade.visible=photo?$('withPlayer').checked:true;
  G.renderer.shadowMap.needsUpdate=true;G.refreshId=(G.refreshId||0)+1;
  if(photo)toast('摇杆移动镜头 · 滑动转向 · ＋ / − 升降')
}
function takeView(dt){
  let dx=joyX+(input.KeyD?1:0)-(input.KeyA?1:0),f=joyY+(input.KeyW?1:0)-(input.KeyS?1:0);
  free.x+=dt*8*(dx*Math.cos(freeYaw)-f*Math.sin(freeYaw));free.z+=dt*8*(-dx*Math.sin(freeYaw)-f*Math.cos(freeYaw));
  free.y=clamp(free.y+dt*6*(lift+(input.KeyE?1:0)-(input.KeyQ?1:0)),.32,75);
  free.x=clamp(free.x,player.x-98,player.x+98);free.z=clamp(free.z,player.z-98,player.z+98);
  G.avatar.visible=G.playerShade.visible=$('withPlayer').checked;
  camera.position.copy(free);camera.rotation.set(-freePitch,freeYaw,0,'YXZ');camera.updateMatrixWorld();G.sky.position.copy(free);
  G.cull(free.x,free.z,freeYaw);G.reflect(frame,free);
  if(G.hideMarker)G.hideMarker()
}
function snapshot(){
 G.renderer.render(scene,camera);
 const cvs=$('scene');if(!cvs.toBlob){toast('浏览器未提供图片保存功能');return}
 cvs.toBlob(b=>{
  if(!b){toast('未能生成照片');return}
  const a=document.createElement('a'),src=URL.createObjectURL(b);a.href=src;a.download='暮游师大-'+Date.now()+'.jpg';
  document.body.appendChild(a);a.click();a.remove();Pcount();G.sound('click');
  $('photoFile').hidden=false;$('photoLink').href=src;$('photoLink').target='_blank';
  setTimeout(()=>{URL.revokeObjectURL(src);if($('photoLink').href===src)$('photoFile').hidden=true},90000)
 },'image/jpeg',.96)
}
function Pcount(){G.profile.photos++;G.commit();toast('照片已生成，可打开原图长按保存')}
function panel(page){
  if(!ready||G.failedRun&&page!=='caught')return;
  if(G.cleanPage){const close=G.cleanPage;G.cleanPage=null;close()}
  G.phoneOut=page==='phoneSheet';
  if(G.phoneMesh)G.phoneMesh.visible=G.phoneOut&&!G.riding;
  if(G.phoneOut&&!G.riding){
    G.animate(.03,elapsed,0,false,0);
    G.renderer.render(scene,camera)
  }
  paused=!!page;resetInput();$('panel').hidden=!page;
  for(let id of ['prefs','mapview','personal','missions','shopview','caught','feature','phoneSheet'])$(id).hidden=page!==id;
  if(page==='mapview')G.atlas();
  if(paused&&document.pointerLockElement)document.exitPointerLock?.();
  last=0
}
function go(point){
  if(photo)picture();
  panel(null);run(false);resetInput();
  yaw=point.yaw??0;pitch=point.pitch??.12;
  Object.assign(player,{x:point.x,z:point.z,y:level(point.x,point.z),angle:yaw,jumping:false,vy:0,vx:0,vz:0});
  if(!G.inLobby&&G.curfew?.()&&G.isRoom(roomAt(point.x,point.z))&&!G.passDoor(roomAt(point.x,point.z),true)){
    const b=roomAt(point.x,point.z);player.x=b.x+b.nx*5;player.z=b.z+b.nz*5;player.y=level(player.x,player.z)
  }
  sampleX=1e6;refreshNear();where();G.cull(player.x,player.z,yaw,true);
  frame=0;last=0;G.renderer.shadowMap.needsUpdate=true
}
function refreshNear(){
  const {x,z}=player;
  if(Math.abs(x-sampleX)+Math.abs(z-sampleZ)<6)return;
  nearby=G.walls.filter(w=>x>w.l-19&&x<w.r+19&&z>w.n-19&&z<w.s+19);
  sampleX=x;sampleZ=z
}
function waterBlock(x,z){
  const l=G.pond;
  if(((x-l.x)/(l.rx+.58))**2+((z-l.z)/(l.rz+.58))**2>1)return false;
  return !G.deck.some(([a,b,w,d])=>Math.abs(x-a)<w*.5&&Math.abs(z-b)<d*.5)
}
function move(dx,dz){
  const p=player;if(!dx&&!dz)return;
  const r=.271;
  let x=clamp(p.x+dx,bounds.l,bounds.r),z=clamp(p.z+dz,bounds.n,bounds.s);
  for(let w of nearby){
    if(p.y>=w.t-.018||p.y+1.72<w.b)continue;
    if(x>w.l-r&&x<w.r+r&&p.z>w.n-r&&p.z<w.s+r){
      if(p.x<=w.l-r+.0001)x=w.l-r;else if(p.x>=w.r+r-.0001)x=w.r+r;
    }
    if(z>w.n-r&&z<w.s+r&&x>w.l-r&&x<w.r+r){
      if(p.z<=w.n-r+.0001)z=w.n-r;else if(p.z>=w.s+r-.0001)z=w.s+r;
    }
  }
  if(waterBlock(x,z)){
    if(!waterBlock(x,p.z))z=p.z;else if(!waterBlock(p.x,z))x=p.x;else return
  }
  if(G.curfew?.()){const room=roomAt(x,z);if(room&&!G.passDoor(room))return}
  p.x=x;p.z=z
}
function step(dt){
  const p=player;
  if(input.KeyQ)yaw+=dt*1.84;if(input.KeyE)yaw-=dt*1.84;
  let x=joyX+(input.KeyD||input.ArrowRight?1:0)-(input.KeyA||input.ArrowLeft?1:0);
  let f=joyY+(input.KeyW||input.ArrowUp?1:0)-(input.KeyS||input.ArrowDown?1:0);
  const mag=Math.hypot(x,f),runNow=running||input.ShiftLeft||input.ShiftRight;
  if(G.riding){
    yaw=G.drive(dt,x,f,p,yaw);
    gnd=p.y;refreshNear();G.avatar.position.set(p.x,p.y,p.z);G.avatar.rotation.y=p.angle;
    if(G.boarding){
     const off=G.doorOffset||0;
     G.avatar.position.x-=Math.cos(p.angle)*off;G.avatar.position.z+=Math.sin(p.angle)*off;
     G.avatar.position.y-=.56*clamp(1.31-off,0,1);G.avatar.rotation.y-=clamp((off-.61)*2.4,0,1)*1.18
    }
    G.animate(dt,elapsed,G.boarding?1.8:0,false,0);return
  }
  // 进入弯道后镜头跟随下一个跑圈，手动转动视角时暂停跟随。
  if(G.racing&&mag>.1&&camerafinger===null&&elapsed>raceLook&&!input.KeyQ&&!input.KeyE){
    const q=G.target(),a=Math.atan2(p.x-q.x,p.z-q.z)-yaw;
    yaw+=clamp(Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*3.8)),-1.36*dt,1.36*dt)
  }
  const pace=G.racing?G.legSpeed(dt):(runNow&&!G.tired&&G.profile.hunger>0?8.6:G.profile.hunger<=0?2.68:3.55);
  const vel=mag<.095?0:pace/Math.max(1,mag);
  let vx=(x*Math.cos(yaw)-f*Math.sin(yaw))*vel,vz=(-x*Math.sin(yaw)-f*Math.cos(yaw))*vel;
  let decay=1-Math.exp(-dt*(vel===0?20:13));p.vx+=(vx-p.vx)*decay;p.vz+=(vz-p.vz)*decay;
  if(vel>0){
    const diff=Math.atan2(-vx,-vz)-p.angle;
    p.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*16))
  }
  const ox=p.x,oz=p.z;
  const parts=Math.max(1,Math.ceil(dt/.016)),h=dt/parts;
  for(let i=0;i<parts;i++){
    refreshNear();move(p.vx*h,p.vz*h);gnd=level(p.x,p.z);
    if(p.jumping){p.vy-=15.3*h;p.y+=p.vy*h;if(p.y<=gnd){p.y=gnd;p.vy=0;p.jumping=false}}
    else p.y=gnd
  }
  G.avatar.position.set(p.x,p.y,p.z);G.avatar.rotation.y=p.angle;
  const realSpeed=Math.min(12,Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.0001));
  smoothedSpeed+=(realSpeed-smoothedSpeed)*(1-Math.exp(-dt*12));
  G.animate(dt,elapsed,smoothedSpeed,p.jumping,p.vy)
}
function roomAt(x,z){
  for(const b of G.doors){
    const dx=x-b.x,dz=z-b.z,front=dx*b.nx+dz*b.nz,offset=dx*b.nz-dz*b.nx;
    if(front<=.34&&front> -b.depth&&Math.abs(offset)<b.hw)return b
  }
  return null
}
function where(){
  const p=player;indoor=roomAt(p.x,p.z);
  let min=1e8,nearest;
  for(const spot of points){
    const distance=Math.min(Math.hypot(spot.x-p.x,spot.z-p.z),Math.hypot(spot.px-p.x,spot.pz-p.z));
    if(distance<min){nearest=spot;min=distance}
  }
  if(min<nearest.r&&!visited.has(nearest.key)){
    visited.add(nearest.key);G.profile.footprints=visited.size;save('visits',[...visited]);
    if(visited.size>1)toast(visited.size===points.length?'已走遍全部 '+points.length+' 处地标':'足迹已记录　·　'+nearest.name)
  }
  const place=indoor?indoor.name+' · 一楼':min<nearest.r*1.17?nearest.name:Math.abs(p.x)<32&&p.z<0?'顺天大道':p.z>191?'生活区':p.z< -62?'教学区':'裕华校区';
  if($('placename').textContent!==place)$('placename').textContent=place;
  $('count').textContent='校园足迹　'+String(visited.size).padStart(2,'0')+' / '+points.length;
  let door='';
  if(!indoor&&!G.riding&&!G.racing)for(const b of G.doors){
    const x=p.x-b.x,z=p.z-b.z,dist=x*b.nx+z*b.nz;
    if(dist>.34&&dist<13&&Math.abs(x*b.nz-z*b.nx)<5.8){door=b.name+'　·　从正门步行进入';break}
  }
  $('door').textContent=door;$('door').style.opacity=door?1:0;
  radar()
}
function follow(){
  const p=player;const requested=G.cabin?.(G.riding)?7.12+Math.min(.94,Math.abs(G.velocity||0)*.026):G.riding?5.79:[3.31,4.65,6.29][distanceMode];
  camDistance+=(requested-camDistance)*(1-Math.exp(-7*(G.delta||.016)));let r=camDistance;
  const seated=G.cabin?.(G.riding);
  const blend=clamp((camDistance-[3.31,4.65,6.29][distanceMode])/Math.max(.6,7.12-[3.31,4.65,6.29][distanceMode]),0,1);
  const head=p.y+1.7+.5*blend-(p.jumping?(p.y-gnd)*.48:0);
  const aim=seated?pitch+.073*blend:pitch;
  const c=Math.cos(aim),dx=Math.sin(yaw)*c,dz=Math.cos(yaw)*c,dy=Math.sin(aim);
  for(let b of nearby){
    if(b.nocam)continue;
    const ax=(b.l-.16-p.x)/(dx||.00001),bx=(b.r+.16-p.x)/(dx||.00001),az=(b.n-.16-p.z)/(dz||.00001),bz=(b.s+.16-p.z)/(dz||.00001);
    const dist=Math.max(Math.min(ax,bx),Math.min(az,bz));
    const end=Math.min(Math.max(ax,bx),Math.max(az,bz));
    const enter=dy===0?(head>b.b&&head<b.t+.14?-Infinity:Infinity):Math.min((b.b-.08-head)/dy,(b.t+.14-head)/dy);
    const exit=dy===0?Infinity:Math.max((b.b-.08-head)/dy,(b.t+.14-head)/dy);
    const hit=Math.max(enter,dist);
    if(hit>=.03&&hit<r&&hit<=Math.min(end,exit))r=Math.max(.08,hit-.11)
  }
  if(dy<-.01)r=Math.min(r,(head-gnd-.28)/(-dy));
  const roof=indoor?indoor.y+indoor.high-.28:1e3;
  const offset=G.boarding?G.doorOffset:0;
  const x=p.x+dx*r-offset*Math.cos(p.angle),z=p.z+dz*r+offset*Math.sin(p.angle);
  camera.position.set(x,clamp(head+dy*r,level(x,z)+.246,roof),z);
  camera.rotation.set(-aim,yaw,0,'YXZ');camera.updateMatrixWorld();G.sky.position.copy(camera.position);
  G.avatar.visible=r>.77&&!photo&&(!G.cabin?.(G.riding)||G.boarding>.389);G.playerShade.visible=G.avatar.visible;
  G.sun.target.position.set(p.x,p.y+3,p.z);
  G.sun.position.copy(G.sun.target.position).addScaledVector(G.lightVec,119)
}
function mapArt(){
  const w=1792,h=1088;mapbase=G.canvas(w,h);const a=mapbase.getContext('2d');
  a.fillStyle='#33574d';a.fillRect(0,0,w,h);
  a.scale(w/1430,h/835);a.translate(645,431);
  a.fillStyle='#496858';a.fillRect(-610,-399,1365,766);
  a.fillStyle='#4097a9';a.fillRect(-599,362,1350,16);a.fillRect(747,-404,21,783);
  for(let [x,z,w,d,m] of G.roads){
    a.fillStyle=m==='asphalt'?'#c1c6ae':m==='wood'?'#bb8f62':'#94a390';a.fillRect(x-w/2,z-d/2,w,d)
  }
  for(let [x,z,h,f] of G.trees){
    a.fillStyle=f?'#bc984f':'#284c41';a.beginPath();a.arc(x,z,h*.385,0,TAU);a.fill()
  }
  a.fillStyle='#4097a9';a.beginPath();a.ellipse(-282,119,31,42,0,0,TAU);a.fill();
  for(let [x,z,w,d] of G.deck){a.fillStyle='#bc9368';a.fillRect(x-w/2,z-d/2,w,d)}
  for(let [x,z,basket] of G.courts){
    a.fillStyle=basket?'#5b9bc0':'#c5755a';a.fillRect(x-9,z-16,18,32);
    a.strokeStyle='#f7eee2';a.lineWidth=.81;a.strokeRect(x-7,z-14,14,28)
  }
  for(let s of G.structures){
    a.fillStyle='#2d4e49';a.fillRect(s.x-s.w/2+4,s.z-s.d/2+6,s.w,s.d);
    a.fillStyle='#d6cfb7';a.fillRect(s.x-s.w/2,s.z-s.d/2,s.w,s.d);
    a.fillStyle='#c3bbaa';a.fillRect(s.x-s.w/2+4,s.z-s.d/2+4,s.w-8,s.d-8)
  }
  for(let [x,z] of [[-382,259],[-482,259],[457,-234]]){
    a.beginPath();a.arc(x,z-40,41,PI,2*PI);a.arc(x,z+40,41,0,PI);a.closePath();a.fillStyle='#649156';a.strokeStyle='#c6795d';a.lineWidth=11;a.fill();a.stroke();
    a.lineWidth=1.5;a.strokeStyle='#dddcbc';a.strokeRect(x-28,z-49,56,98)
  }
  for(let j=0;j<6;j++){a.beginPath();a.arc(0,0,33-j*5,0,TAU);a.fillStyle=j%2?'#bdb5a3':'#e8d7ba';a.fill()}
}
function marker(a,x,y,s){
  a.save();a.translate(x,y);a.rotate(-yaw);
  a.beginPath();a.moveTo(0,-s*1.15);a.lineTo(s*.8,s*.86);a.lineTo(0,s*.57);a.lineTo(-s*.8,s*.86);a.closePath();
  a.fillStyle='#fc7a3d';a.lineWidth=s*.18;a.strokeStyle='#fff9e2';a.shadowColor='#182c38';a.shadowBlur=6;a.fill();a.stroke();a.restore()
}
function radar(){
  const a=$('radar').getContext('2d');
  const x=(player.x+645)/1430*1792,z=(player.z+431)/835*1088;
  a.fillStyle='#314a44';a.fillRect(0,0,320,320);a.drawImage(mapbase,x-156,z-156,312,312,0,0,320,320);
  if(G.routePoints?.length>1){
    a.strokeStyle='#ffde64';a.lineWidth=4;a.beginPath();a.moveTo(160,160);
    for(let b of G.routePoints)a.lineTo(160+(b.x-player.x)*1.285,160+(b.z-player.z)*1.337);a.stroke()
  }
  for(const group of [G.guards||[],G.people||[]])for(const o of group){
    a.fillStyle=o.kind==='guard'?'#fc4c3e':'#fff';a.beginPath();a.arc(160+(o.x-player.x)*1.285,160+(o.z-player.z)*1.337,o.kind==='guard'?7:4,0,TAU);a.fill()
  }
  if(G.eventSpot){a.fillStyle='#ffbd22';a.beginPath();a.arc(160+(G.eventSpot.x-player.x)*1.285,160+(G.eventSpot.z-player.z)*1.337,9,0,TAU);a.fill()}
  const g=a.createRadialGradient(160,160,60,160,160,163);g.addColorStop(0,'#0c1b2200');g.addColorStop(1,'#0e28297d');
  a.fillStyle=g;a.fillRect(0,0,320,320);marker(a,160,160,30)
}
let averaged=0,observed=0;
Object.assign(G,{picture,toast,go,lockMouse,sleep,sleeping:()=>!!sleepSeq,sleepPhase:()=>sleepSeq?sleepSeq.t:-1,player,resetInput,roomAt,waterBlock,panel,run,mapMarker:marker,yaw:()=>yaw,looking:()=>camerafinger!==null||elapsed<raceLook,paused:()=>paused,telemetry:()=>({yaw,pitch,player,indoor,frame,ready})});
function loop(ms){
  if(G.failed)return;
  requestAnimationFrame(loop);
  if(paused||document.hidden)return;
  const real=last?(ms-last)/1000:1/60;last=ms;
  const dt=Math.min(G.soft?.35:.095,real);elapsed+=dt;G.time.value=elapsed;
  G.delta=dt;
  if(sleepSeq){sleepTick(dt);G.climate(dt,player,!!indoor);G.cull(player.x,player.z,yaw);G.reflect(frame,player)}
  else if(photo)takeView(dt);else if(G.inLobby){
    G.lobbyScene(dt,elapsed)
  }else{
    step(dt);
    if(frame%5===0||G.soft)where();else indoor=roomAt(player.x,player.z);
    G.climate(dt,player,!!indoor);
    follow();G.cull(player.x,player.z,yaw);
    G.tick(dt,player,yaw,indoor);
    G.flutter(player.x,player.z,elapsed,!!indoor);
    if((player.jumping||G.riding||Math.hypot(player.vx,player.vz)>.05)?frame%(G.quality===2?1:G.riding||G.quality===0?3:2)===0:frame%6===0)G.renderer.shadowMap.needsUpdate=true;
    G.reflect(frame,player)
  }
  G.renderer.render(scene,camera);
  averaged+=real;observed++;
  if(averaged>=1.28){G.fps=observed/averaged;observed=averaged=0;if(G.profile.showFPS)$('fps').textContent=Math.round(G.fps)+' FPS'}
  frame++;
  if(frame===2&&$('load').style.display!=='none'){$('load').style.opacity=0;$('load').style.pointerEvents='none';setTimeout(()=>$('load').style.display='none',580)}
  if(!G.soft&&G.quality===1&&frame>24){
    profile+=real;frames++;
    if(profile>(G.riding?1.65:2.6)){
      const fps=frames/profile,prev=autoScale;
      autoScale=clamp(autoScale+(fps<30?-.14:fps<(G.riding?46:38)?-.072:fps>56?.041:0),.55,1);
      if(Math.abs(autoScale-prev)>.001)resize();profile=frames=0
    }
  }
}
const progress=(v,text)=>new Promise(resolve=>{$('bar').style.width=v+'%';$('state').textContent=text;requestAnimationFrame(()=>setTimeout(resolve,0))});
async function start(){
  if(!G.startRenderer())return;
  await progress(12,'调制傍晚的天光…');await G.loadSign();G.measure();G.vegetation();
  await progress(41,'铺设北洋路与顺天大道…');G.campus();
  await progress(72,'点亮时光塔…');G.student();G.finish();G.initPeople();G.markerInit();G.decorate();mapArt();G.initAtlas(mapbase);
  visited=new Set(saved('visits',[]).filter(k=>points.some(p=>p.key===k)));
  G.profile.footprints=visited.size;G.inLobby=true;bindControls();resize();ready=true;go(points[0]);G.setupSound();G.menus();
  await progress(100,'准备出发');requestAnimationFrame(loop)
}
if(typeof module!=='undefined'&&module.exports&&typeof window==='undefined'){
  module.exports={move,waterBlock,refreshNear,roomAt,step,player,follow};return
}
start().catch(e=>{if(!G.failed)G.fail('载入中断 · '+e.message);console.error(e)})
})(H,THREE);
