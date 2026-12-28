'use strict';
/* Kenney CC0 3D models (kenney.nl): Car Kit / City Kit Commercial / Nature Kit / Mini Characters.
   Lazy-loaded after game start so first screen is unchanged. Pure decoration: no gameplay changes. */
(function(G,T){
const MODELS=['sedan','suv','taxi','hatch','van','delivery','cone','tree-oak','tree-pine','tree-fall','bush','flower','bld-a','bld-b','bld-c','bld-d','shop-a','char-ma','char-fa','char-mc','char-fc'];
const loaded={},walkers=[],props=[];
let seed=987654;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
function fetchModel(name){
  return fetch('assets/kenney/'+name+'.b64').then(r=>{if(!r.ok)throw Error(name+' '+r.status);return r.text()})
   .then(b64=>{const bin=atob(b64.trim()),buf=new ArrayBuffer(bin.length),v=new Uint8Array(buf);
     for(let i=0;i<bin.length;i++)v[i]=bin.charCodeAt(i);return buf})
   .then(buf=>new Promise((res,rej)=>{
     const loader=new window.KenneyGLTF.GLTFLoader();
     loader.setMeshoptDecoder(window.KenneyGLTF.MeshoptDecoder);
     loader.parse(buf,'',g=>{loaded[name]=g;res(g)},rej);
   }));
}
function place(name,x,z,ry,sx,sy,sz,far){
  const src=loaded[name];if(!src)return null;
  const o=src.scene.clone(true);
  o.position.set(x,0.12,z);o.rotation.y=ry;o.scale.set(sx,sy,sz);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
  o.userData.far=far||240;G.scene.add(o);props.push(o);return o;
}
const carScale=[1.28,1.18,1.78];
function build(){
  const cars=['sedan','suv','taxi','hatch','van','delivery'];
  // 顺天大道两侧路边停放（z=±16.25 路面边缘）
  for(let x=196;x<640;x+=36){if([251,325,481,601].some(b=>Math.abs(b-x)<14))continue;
    place(pick(cars),x+(rnd()*8-4),19.9,Math.PI/2,...carScale);
    if(rnd()<.8)place(pick(cars),x+17,-19.9,-Math.PI/2,...carScale);}
  // 北洋路东侧停放
  for(let z=-84;z>-320;z-=58){if([-95,-185,-311].some(b=>Math.abs(b-z)<12))continue;
    place(pick(cars),19.9,z,0,...carScale);}
  // 西门夜市街 / 东门
  place('sedan',-577,98,0,...carScale);place('taxi',-577,112,0,...carScale);
  place('suv',-593,26,Math.PI,...carScale);place('hatch',-596,92,0,...carScale);place('sedan',-596,106,0,...carScale);place('van',672,19,Math.PI/2,...carScale);
  place('hatch',672,-19,-Math.PI/2,...carScale);
  // 锥桶
  for(const [x,z] of [[-580,52],[-580,58],[-580,88],[660,14],[660,-14],[210,21.5],[430,-21.5]])
    place('cone',x,z,rnd()*3,.9,.9,.9,150);
  // 树木/灌木/花（广场、听枫林、餐厅、湖边绿地增补）
  const trees=['tree-oak','tree-pine','tree-fall'];
  const spots=[[-34,-34],[34,-34],[-34,34],[34,34],[168,84],[216,84],[168,132],[216,132],
    [-28,160],[28,160],[-240,60],[-324,60],[-240,150],[120,-60],[-120,-60],[300,60],[300,-60],
    [-560,140],[-520,140],[80,300],[-80,300],[420,120],[420,-120]];
  for(const [x,z] of spots){const s=6.5+rnd()*3.5;place(pick(trees),x,z,rnd()*6.28,s,s*.78,s,300);}
  for(let i=0;i<26;i++){const a=rnd()*6.28,r=30+rnd()*14;
    place(rnd()<.6?'bush':'flower',Math.cos(a)*r,-8+Math.sin(a)*r*.7,rnd()*6.28,2.2,2.2,2.2,170);}
  for(let i=0;i<10;i++)place(i%2?'bush':'flower',-576+ (i%3)*2,44+i*8,rnd()*6.28,2,2,2,170);
  // 校外城市天际线（围墙外低模建筑）+ 西门/东门外商铺
  const blds=['bld-a','bld-b','bld-c','bld-d'];
  for(let x=-560;x<700;x+=72){const h=11+rnd()*13;place(pick(blds),x,-438-rnd()*30,rnd()*.6-.3,34+rnd()*16,h,34,620);
    const h2=11+rnd()*13;place(pick(blds),x+30,424+rnd()*30,Math.PI+rnd()*.6-.3,34+rnd()*16,h2,34,620);}
  for(let z=-340;z<360;z+=72){const h=11+rnd()*13;place(pick(blds),812+rnd()*30,z,-Math.PI/2+rnd()*.6-.3,34+rnd()*16,h,34,620);
    const h2=10+rnd()*11;place(pick(blds),-662-rnd()*26,z+30,Math.PI/2+rnd()*.6-.3,32+rnd()*14,h2,32,620);}
  place('shop-a',-630,96,Math.PI/2,20,20,20,420);
  place('shop-a',-630,58,Math.PI/2,16,16,16,420);
  place('shop-a',764,-52,-Math.PI/2,18,18,18,420);
  // 氛围行人（带 walk 动画，沿人行道往返；不参与任务/碰撞）
  const chars=['char-ma','char-fa','char-mc','char-fc'];
  const routes=[
    {a:[190,23.4],b:[610,23.4]},{a:[610,-23.4],b:[210,-23.4]},
    {a:[23.4,-70],b:[23.4,-300]},{a:[-23.4,-300],b:[-23.4,-80]},
    {a:[-576,24],b:[-576,124]},{a:[-572,124],b:[-572,30]},
    {a:[-36,-44],b:[36,-44]},{a:[36,28],b:[-36,28]},
    {a:[180,96],b:[210,120]},{a:[-250,84],b:[-310,120]}];
  routes.forEach((r,i)=>{
    const src=loaded[chars[i%4]];if(!src)return;
    const o=window.KenneyGLTF.cloneSkeleton(src.scene);
    o.scale.setScalar(1.18);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});
    G.scene.add(o);
    const mixer=new T.AnimationMixer(o);
    const clip=src.animations.find(a=>a.name==='walk')||src.animations[0];
    if(clip)mixer.clipAction(clip).play();
    walkers.push({o,mixer,r,t:rnd(),dir:1,speed:1.15+rnd()*.55});
  });
  G.kenneyReady=true;
}
let last=0,culled=0;
function tick(ms){
  requestAnimationFrame(tick);
  const dt=Math.min(.05,last?(ms-last)/1000:0);last=ms;
  if(!G.kenneyReady||document.hidden)return;
  for(const w of walkers){
    const [ax,az]=w.r.a,[bx,bz]=w.r.b,len=Math.hypot(bx-ax,bz-az);
    w.t+=w.dir*w.speed*dt/len;
    if(w.t>1){w.t=1;w.dir=-1}if(w.t<0){w.t=0;w.dir=1}
    const x=ax+(bx-ax)*w.t,z=az+(bz-az)*w.t;
    w.o.position.set(x,0.12,z);
    w.o.rotation.y=Math.atan2((bx-ax)*w.dir,(bz-az)*w.dir);
    w.mixer.update(dt);
  }
  if(ms-culled>600){culled=ms;const c=G.camera.position;
    for(const o of props){const d=Math.hypot(o.position.x-c.x,o.position.z-c.z);o.visible=d<o.userData.far}
    for(const w of walkers)w.o.visible=Math.hypot(w.o.position.x-c.x,w.o.position.z-c.z)<200;
    if(G.renderer)G.renderer.shadowMap.needsUpdate=true;
  }
}
function start(){
  const s=document.createElement('script');s.src='vendor/gltf-loader.js';
  s.onload=()=>{Promise.allSettled(MODELS.map(fetchModel)).then(rs=>{
    const ok=rs.filter(r=>r.status==='fulfilled').length;
    console.log('[kenney] models loaded',ok+'/'+MODELS.length);
    if(ok)build();
  })};
  s.onerror=()=>console.warn('[kenney] loader failed');
  document.head.appendChild(s);
  requestAnimationFrame(tick);
}
if(document.readyState==='complete')setTimeout(start,2500);
else window.addEventListener('load',()=>setTimeout(start,2500));
})(H,THREE);
