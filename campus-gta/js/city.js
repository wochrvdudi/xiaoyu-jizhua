'use strict';
(function(G,T){
const {$,V,scene,clamp,PI,TAU,sun,mats,geo,camera}=G;
const skyNames=['晴','多云','雨','雪','雾'];
let skyCache={},hemi=scene.children.find(o=>o.isHemisphereLight),fill=scene.children.find(o=>o.isDirectionalLight&&o!==sun);
let particles=[],seconds=0,lastAngle=0;
const C=n=>new T.Color(n);
const glowColor=C(0xffedc1),dusk=C(0xffc379),noon=C(0xfff6df);
const dry=C(0xf4cba3),blue=C(0xc5dbf2),gray=C(0xabbaca),night=C(0x203257),moon=C(0x90b8f2);
function climate(dt,p,inside,lobby=false){
  const prof=G.profile;
  if(!lobby){
    prof.minute=(prof.minute+dt*1.8)%1440;prof.weatherLife-=dt;
    if(prof.weatherLife<=0){
      prof.sky=(prof.sky+1+Math.floor(Math.random()*4))%5;
      prof.weatherLife=74+Math.random()*62;
      if(prof.override<0)G.toast('天气变化　'+skyNames[prof.sky])
    }
  }
  const h=lobby?15.25:prof.minute/60,type=lobby?0:prof.override<0?prof.sky:prof.override;
  const theta=(h-6)/24*TAU,height=Math.sin(theta),day=G.day.value=clamp(height*3+.49,0,1);
  const overcast=G.cover.value=[0,.54,.91,.79,.95][type],wet=G.rain.value=type===2?1:0;
  G.lightVec.set(Math.cos(theta),Math.abs(height)+.157,.375).normalize();
  G.sunDir.value.set(Math.cos(theta),Math.abs(height)+.038,.375);
  sun.intensity=(day*3.68+.55)*(1-.85*overcast);
  sun.color.copy(dusk).lerp(noon,clamp(height*1.83,0,1)).lerp(moon,1-day);
  hemi.intensity=.54+day*1.18;fill.intensity=.16+day*.25;
  scene.fog.color.copy(dry).lerp(blue,clamp(height*1.66,0,1)).lerp(gray,overcast).lerp(night,1-day);
  scene.fog.density=[.0038,.0046,.0065,.0079,.0165][type];
  const nightLight=clamp(1.32-height*2.4+.6*overcast,.025,1);
  mats.lit.color.setScalar(.145+nightLight*.95);mats.halo.opacity=.035+nightLight*.95;
  mats.lamp.color.copy(glowColor).multiplyScalar(.37+nightLight*1.26);
  for(const name of ['leaves0','leaves1','crown0','crown1','leaf','petal']){
    const v=.18+day*.82;
    mats[name].color.setRGB(v,v*.99,v+.11*(1-day))
  }
  mats.grass.color.setScalar(1);if(type===3)mats.grass.color.setRGB(1.61,1.71,2.33);
  if(G.ground)G.ground.material.color.copy(mats.grass.color);
  if(!lobby){
    const minute=Math.floor(prof.minute);
    const hh=String(Math.floor(minute/60)).padStart(2,'0'),mm=String(minute%60).padStart(2,'0');
    const str=hh+':'+mm+'  '+skyNames[type];
    if($('clock').textContent!==str)$('clock').textContent=str;
    weatherFX(dt,inside?0:type)
  }
}
function weatherFX(dt,type){
  const can=$('weather'),w=$('app').clientWidth,h=$('app').clientHeight;
  if(type!==2&&type!==3){can.hidden=true;return}
  can.hidden=false;
  if(can.width!==w||can.height!==h){can.width=w;can.height=h}
  const a=can.getContext('2d'),snow=type===3,n=G.quality===0?98:240;
  a.clearRect(0,0,w,h);seconds+=dt;
  for(let i=0;i<n;i++){
    const q=particles[i]??(particles[i]={x:Math.random()*w,y:Math.random()*h,r:.34+Math.random()});
    q.x+=(snow?14+Math.sin(seconds*2+i)*17:-170)*dt*q.r;
    q.y+=(snow?57:773)*dt*q.r;
    if(q.y>h+20){q.y=-20;q.x=Math.random()*w}
    q.x=(q.x+w)%w;
    a.beginPath();
    if(snow){a.fillStyle='rgba(249,253,255,'+q.r*.68+')';a.arc(q.x,q.y,q.r*2.2,0,TAU);a.fill()}
    else{a.strokeStyle='rgba(213,233,254,'+q.r*.37+')';a.moveTo(q.x,q.y);a.lineTo(q.x+3*q.r,q.y-14*q.r);a.lineWidth=.96*q.r;a.stroke()}
  }
}
// 车辆坐标的前方是 -Z。两轮车有独立车把、曲柄、轮辐，跑车使用分段车身。
const paintCache={};
function mat(c){
  if(!paintCache[c])paintCache[c]=new T.MeshStandardMaterial({color:c,metalness:.33,roughness:.34,side:T.DoubleSide});
  return paintCache[c]
}
function part(g,o,c,x,y,z,rx=0,ry=0,rz=0){
  const m=new T.Mesh(o,typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m
}
function piece(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const m=part(g,geo.box,c,x,y,z,rx,ry,rz);m.scale.set(w,h,d);return m
}
Object.assign(G,{climate,skyNames,part,piece})
})(H,THREE);
