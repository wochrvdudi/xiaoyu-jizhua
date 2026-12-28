'use strict';
/* Poly Haven CC0 写实资源 (polyhaven.com): HDRI 环境光 + PBR 地面材质 + 写实道具模型。
   GTA 式距离加载: 远处不加载, 靠近阈值才 fetch+解析, 离开远了隐藏并最终卸载释放。
   纯装饰层: 不改玩法/任务/UI。 */
(function(G,T){
const LOAD={small:95,car:175,lamp:150};       // 靠近到此距离才开始加载(米)
const KEEP=65;                                 // 加载后保持可见的额外距离
const EVICT_AFTER=45000;                       // 全部远离超过此毫秒后卸载释放
let seed=424242;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296};
// [模型, 目标高度m, 加载档位]
const DEFS={bench:[.92,'small'],lamp:[4.3,'lamp'],trash:[.88,'small'],hydrant:[.78,'small'],
  car:[1.58,'car'],planter:[.85,'small'],shrub:[1.15,'small'],tableset:[1.02,'small'],
  chair:[.86,'small'],crate:[.46,'small']};
const P=[]; // placements {m,x,z,ry,y}
const put=(m,x,z,ry=0,y=0)=>P.push({m,x,z,ry,y,obj:null});
// —— 西门夜市 / 小雨炸鸡爪摊位周边(出生点) ——
put('tableset',-574,54,.4);put('tableset',-573,72,-.3);put('tableset',-576,86,.9);
for(let i=0;i<6;i++)put('chair',-570-rnd()*4,50+i*6.5,rnd()*6.28);
put('crate',-584,57,.3);put('crate',-584,57,.9,.46);put('crate',-583,66,-.2);put('crate',-585,74,.5);
put('trash',-578,46);put('trash',-578,92);put('planter',-580,40);put('planter',-580,98);
put('lamp',-578,34,Math.PI/2);put('lamp',-578,104,Math.PI/2);put('hydrant',-566,44);
put('car',-577,132,0);put('car',-594,118,Math.PI);
// —— 四方广场 ——
for(let i=0;i<6;i++){const a=i/6*6.283;put('bench',Math.cos(a)*30,-8+Math.sin(a)*22,-a+Math.PI/2)}
for(const [x,z] of [[-38,-38],[38,-38],[-38,22],[38,22]])put('lamp',x,z);
for(const [x,z] of [[-26,-30],[26,-30],[-26,14],[26,14]]){put('planter',x,z,rnd()*3);put('shrub',x+3,z+2,rnd()*3)}
put('trash',-14,-34);put('trash',14,18);put('hydrant',44,-8);
// —— 顺天大道人行道(z=±23) ——
for(let x=205;x<=625;x+=84){
  put('lamp',x,23.5,Math.PI);put('lamp',x+42,-23.5,0);
  put('bench',x+20,23.8,Math.PI);put('bench',x+62,-23.8,0);
  if(x%168<84)put('trash',x+8,-23.6);else put('trash',x+50,23.6);
  put('shrub',x+30,25.5,rnd()*3);put('planter',x+72,-25.5,rnd()*3);
}
put('car',268,19.9,Math.PI/2);put('car',448,-19.9,-Math.PI/2);put('car',628,19.9,Math.PI/2);put('hydrant',330,24);
// —— 北洋路(x=±23) ——
for(let z=-84;z>=-308;z-=56){
  put('lamp',23.5,z,-Math.PI/2);put('lamp',-23.5,z-28,Math.PI/2);
  put('bench',23.8,z-18,-Math.PI/2);put('trash',-23.6,z-8);put('shrub',25.5,z-36,rnd()*3);
}
put('car',19.9,-168,0);put('hydrant',-24,-120);
// —— 湖边/绿地/餐厅周边 ——
for(const [x,z] of [[168,84],[216,132],[-240,105],[-282,84],[120,-60],[-120,-60],[300,60],[80,300],[-80,300],[420,120]]){
  put('bench',x,z,rnd()*6.28);put('shrub',x+4,z+3,rnd()*3);put('planter',x-4,z-3,rnd()*3);
}
put('tableset',192,108,.7);put('tableset',-262,96,-.5);put('trash',196,96);put('lamp',192,84);put('lamp',-262,120);

const state={};for(const m in DEFS)state[m]={status:'idle',src:null,lastNear:0,near:1e9};
const queue=[];let busy=0,lastParse=0;
function b64buf(t){const bin=atob(t.trim()),buf=new ArrayBuffer(bin.length),v=new Uint8Array(buf);
  for(let i=0;i<bin.length;i++)v[i]=bin.charCodeAt(i);return buf}
function fetchB64(path){return fetch(path).then(r=>{if(!r.ok)throw Error(path+' '+r.status);return r.text()}).then(b64buf)}
function ensureLoader(){
  if(window.KenneyGLTF)return Promise.resolve();
  return new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/gltf-loader.js';
    s.onload=res;s.onerror=rej;document.head.appendChild(s)});
}
function loadModel(name){
  const st=state[name];st.status='loading';
  return ensureLoader().then(()=>fetchB64('assets/real/'+name+'.b64'))
   .then(buf=>new Promise((res,rej)=>{
     const wait=Math.max(0,150-(performance.now()-lastParse));
     setTimeout(()=>{lastParse=performance.now();
       const loader=new window.KenneyGLTF.GLTFLoader();
       loader.setMeshoptDecoder(window.KenneyGLTF.MeshoptDecoder);
       loader.parse(buf,'',g=>{st.src=g;st.status='ready';st.lastNear=performance.now();
         console.log('[real] loaded',name);res()},rej);
     },wait);
   })).catch(e=>{st.status='idle';console.warn('[real] load failed',name,e)});
}
function pump(){
  while(busy<3&&queue.length){busy++;const name=queue.shift();
    loadModel(name).then(()=>{busy--;pump()})}
}
function instantiate(p){
  const st=state[p.m];if(!st.src)return;
  const [h]=DEFS[p.m];
  const o=st.src.scene.clone(true);
  const box=new T.Box3().setFromObject(o),size=box.getSize(new T.Vector3()),ctr=box.getCenter(new T.Vector3());
  const s=h/Math.max(size.y,.001);o.scale.setScalar(s);
  o.position.set(p.x-ctr.x*s,.1-box.min.y*s+p.y,p.z-ctr.z*s);
  o.rotation.y=p.ry;
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;
    if(m.material&&'envMapIntensity' in m.material)m.material.envMapIntensity=.55}});
  G.scene.add(o);p.obj=o;
}
function disposeModel(name){
  const st=state[name];
  for(const p of P)if(p.m===name&&p.obj){G.scene.remove(p.obj);p.obj=null}
  if(st.src)st.src.scene.traverse(m=>{if(m.isMesh){m.geometry&&m.geometry.dispose();
    const ms=Array.isArray(m.material)?m.material:[m.material];
    ms.forEach(mt=>{if(!mt)return;for(const k in mt)if(mt[k]&&mt[k].isTexture)mt[k].dispose();mt.dispose()})}});
  st.src=null;st.status='idle';console.log('[real] unloaded',name);
}
let lastCheck=0;
function tick(ms){
  requestAnimationFrame(tick);
  if(document.hidden||ms-lastCheck<400)return;lastCheck=ms;
  const c=G.camera.position;
  for(const m in state)state[m].near=1e9;
  for(const p of P){
    const d=Math.hypot(p.x-c.x,p.z-c.z),st=state[p.m];
    if(d<st.near)st.near=d;
    const load=LOAD[DEFS[p.m][1]];
    if(d<load)st.lastNear=ms;
    if(st.status==='ready'){
      if(d<load+KEEP&&!p.obj)instantiate(p);
      if(p.obj)p.obj.visible=d<load+KEEP;
    }
  }
  // 按最近距离排队加载
  const want=Object.keys(state).filter(m=>state[m].status==='idle'&&state[m].near<LOAD[DEFS[m][1]])
    .sort((a,b)=>state[a].near-state[b].near);
  for(const m of want)if(!queue.includes(m))queue.push(m);
  pump();
  // 远离太久卸载释放
  for(const m in state){const st=state[m];
    if(st.status==='ready'&&st.near>LOAD[DEFS[m][1]]+KEEP+120&&ms-st.lastNear>EVICT_AFTER)disposeModel(m)}
  G.realStats={placements:P.length,
    loaded:Object.keys(state).filter(m=>state[m].status==='ready'),
    visible:P.filter(p=>p.obj&&p.obj.visible).length,
    near:Object.fromEntries(Object.keys(state).map(m=>[m,Math.round(state[m].near)]))};
  if(G.renderer&&want.length)G.renderer.shadowMap.needsUpdate=true;
}
// —— PBR 地面材质 + HDRI 环境光(小文件, 游戏开始后懒加载) ——
function loadSurface(){
  const slots={asphalt:0xffffff,grass:0xd6dab4,paving:0xffffff,brick:0xe9d9cc,cement:0xffffff,stone:0xffffff};
  for(const slot in slots){
    if(!G.mats[slot])continue;
    fetchB64('assets/real/tex-'+slot+'.b64').then(buf=>{
      const url=URL.createObjectURL(new Blob([buf],{type:'image/webp'}));
      new T.TextureLoader().load(url,tex=>{
        tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
        const m=G.mats[slot];m.map=tex;m.color.setHex(slots[slot]);m.needsUpdate=true;
        URL.revokeObjectURL(url);
      });
    }).catch(e=>console.warn('[real] tex',slot,e));
  }
  fetchB64('assets/real/hdri.b64').then(buf=>{
    const url=URL.createObjectURL(new Blob([buf],{type:'image/webp'}));
    new T.TextureLoader().load(url,tex=>{
      tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;
      try{
        if(G.soft||!G.renderer.compile)throw new Error('no WebGL PMREM');
        const pm=new T.PMREMGenerator(G.renderer);
        G.scene.environment=pm.fromEquirectangular(tex).texture;
        pm.dispose();
      }catch(e){console.warn('[real] HDRI skipped',e)}
      tex.dispose();URL.revokeObjectURL(url);
      console.log('[real] HDRI environment on');
    });
  }).catch(e=>console.warn('[real] hdri',e));
}
function start(){loadSurface();requestAnimationFrame(tick)}
if(document.readyState==='complete')setTimeout(start,1800);
else window.addEventListener('load',()=>setTimeout(start,1800));
})(H,THREE);
