'use strict';
(function(G,T){
const $=s=>document.getElementById(s),PI=Math.PI,TAU=PI*2;
let seed=316829;
function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296}
const range=(a,b)=>a+(b-a)*rnd(),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const V=(x,y,z)=>new T.Vector3(x,y,z),color=x=>new T.Color(x);
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function texture(can,wrap=true){
  const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;
  if(wrap)tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=4;return tex
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,2,.09,800);
const lightVec=V(-1,.38,.39).normalize(),sun=new T.DirectionalLight(0xffcd90,4.48);
sun.castShadow=true;
const shadow=sun.shadow;
Object.assign(shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:.6,far:245});
shadow.mapSize.set(2048,2048);shadow.bias=-.00021;shadow.normalBias=.032;shadow.radius=2;shadow.camera.updateProjectionMatrix();
scene.add(sun,sun.target,new T.HemisphereLight(0xc9deff,0x9f918a,1.44));
const rim=new T.DirectionalLight(0xb4d7ff,.38);rim.position.set(1,1,-1);scene.add(rim);
scene.background=new T.Color(0xffe5c4);scene.fog=new T.FogExp2(0xe1c9b2,.0038);
function startRenderer(){
  const opt={canvas:$('scene'),antialias:true,alpha:false,powerPreference:'high-performance',stencil:false,preserveDrawingBuffer:false};
  const gl=opt.canvas.getContext('webgl2',opt)||opt.canvas.getContext('webgl',opt);
  if(!gl){G.renderer=G.software(opt.canvas);return true}
  try{
    if(!gl.drawArraysInstanced&&!gl.getExtension('ANGLE_instanced_arrays'))throw Error('instancing unavailable');
    G.renderer=new T.WebGLRenderer({...opt,context:gl})
  }catch(e){
    const c=opt.canvas.cloneNode();opt.canvas.replaceWith(c);G.renderer=G.software(c);return true
  }
  const r=G.renderer;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.autoUpdate=false;
  r.shadowMap.needsUpdate=true;
  $('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();G.fail('图形内存不足，请重新载入并选择流畅画质')});
  return true;
}
const mats={},geo={box:new T.BoxGeometry(),quad:new T.PlaneGeometry(1,1),rod:new T.CylinderGeometry(1,1,1,9),post:new T.CylinderGeometry(.7,1,1,8),trunk:new T.CylinderGeometry(.54,1,1,7),coin:new T.CircleGeometry(1,56),orb:new T.SphereGeometry(1,8,6)};
geo.flat=geo.quad.clone().rotateX(-PI/2);geo.disc=geo.coin.clone().rotateX(-PI/2);
const time={value:0};G.day={value:1};G.cover={value:0};G.rain={value:0};G.sunDir={value:lightVec.clone()};
function material(name,tex,tint=0xffffff,scale=0,opt={}){
  const {unlit=false,wind=0,adapt=false,glass=false,speck=false,...props}=opt;
  const m=new (unlit?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:tex||null,color:tint,...props});
  m.name=name;m.userData.meters=scale;mats[name]=m;
  if(scale||wind||glass||speck){
    const k=Array.isArray(scale)?scale:[scale,scale];
    m.customProgramCacheKey=()=>[...k,wind,glass,speck,adapt].join('/');
    m.onBeforeCompile=s=>{
      s.uniforms.uSunDir=G.sunDir;s.uniforms.uTime=time;s.uniforms.uDay=G.day;s.uniforms.uWet=G.rain;
      let vert='',frag='',head='';
      if(scale){
        vert+='#ifdef USE_INSTANCING\nvec3 dim=vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n';
        vert+='vMapUv*= (abs(normal.y)>.8?dim.xz:abs(normal.x)>.8?dim.zy:dim.xy) / vec2('+k[0].toFixed(3)+','+k[1].toFixed(3)+');\n#endif\n';
      }
      if(wind){
        vert+='#ifdef USE_INSTANCING\nfloat wave=sin(instanceMatrix[3].x*.5+uTime*1.75+instanceMatrix[3].z*.6);transformed.x+=wave*'+wind.toFixed(4)+'*uv.y*uv.y;\n#endif\n';
      }
      if(glass||speck){
        vert+='vec4 wv=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nwv=instanceMatrix*wv;\n#endif\nvTown=(modelMatrix*wv).xyz;\n';
        if(glass){
          s.uniforms.town={value:G.town};
          head='uniform sampler2D town;\n';
          frag+=`
          vec3 eye=normalize(vTown-cameraPosition);
          vec3 ray=reflect(eye,inverseTransformDirection(normal,viewMatrix));
          float h=ray.y;
          vec3 city=texture2D(town,vec2(atan(ray.z,ray.x)*.52,clamp(.271+h*.78,.02,.97))).rgb;
          float blaze=pow(max(0.,dot(ray,normalize(uSunDir))),42.);
          city*=.23+.77*uDay;blaze*=uDay;outgoingLight=mix(outgoingLight,city*vec3(.44,.58,.69),.39+.17*abs(h)+.22*pow(1.-clamp(abs(dot(eye,inverseTransformDirection(normal,viewMatrix))),0.,1.),3.))+vec3(1.,.64,.23)*blaze*.65+vec3(.01,.02,.03);
          `;
        }
        if(speck){
          s.uniforms.grain={value:G.grain};s.uniforms.town={value:G.town};head='uniform sampler2D grain,town;uniform float uStorm;\n';
          frag+=`
          float grain1=texture2D(grain,vTown.xz*.075).r-.47;
          float grain2=texture2D(grain,vTown.xz*.023).r-.47;
          float dust=texture2D(grain,vTown.xz*1.12).r-.47;
          outgoingLight*=.97+grain1*.26+grain2*.28+dust*.21;
          vec3 eye=normalize(cameraPosition-vTown);
          float flare=pow(max(0.,dot(eye,normalize(vec3(-uSunDir.x,uSunDir.y,-uSunDir.z)))),22.);
          outgoingLight+=vec3(1.,.56,.23)*flare*max(0.,.085+grain1*.3+dust*.31)*uDay;
          if(uWet>.01){
            vec3 vRef=reflect(-eye,vec3(0.,1.,0.));
            vec3 pooled=texture2D(town,vec2(atan(vRef.z,vRef.x)*.52,clamp(.24+vRef.y*.8+grain1*.12,.01,.98))).rgb;
            float pool=smoothstep(-.26,.17,grain1+grain2*.6);
            outgoingLight=mix(outgoingLight*.63,pooled*vec3(.55,.69,.86)*(.24+.76*uDay),uWet*(.17+pool*.42)*pow(1.-max(eye.y,0.),1.4));
          }
          `;
        }
      }
      s.vertexShader='uniform float uTime; varying vec3 vTown;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert);
      s.fragmentShader=head+'uniform float uDay,uWet; uniform vec3 uSunDir; varying vec3 vTown;\n'+s.fragmentShader.replace('#include <opaque_fragment>',frag+'\n#include <opaque_fragment>');
    }
  }
  return m;
}
// 建模的局部坐标以立面朝 +Z 为基准。主图 +X 向东，-Z 向北。
let root=new T.Matrix4();
function local(x,z,angle,make,y=0){
  const old=root;root=old.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
  make();root=old
}
const world=(x,y,z)=>V(x,y,z).applyMatrix4(root);
const buckets=new Map(), walls=[],structures=[],roads=[],trees=[],surfaces=[],doors=[],land=[];
let reach=360,casts=true;
function detail(distance,fn,cast=true){const a=reach,b=casts;reach=distance;casts=cast;fn();reach=a;casts=b}
const dummy=new T.Object3D(),white=color(0xffffff);
function batch(type,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,c=white){
  const m=typeof mat==='string'?mats[mat]:mat;if(!m)throw Error('材质缺失 '+mat);
  const g=typeof type==='string'?geo[type]:type;
  const cast=!!(casts&&!m.transparent&&!m.userData.noShadow&&type!=='flat'&&type!=='disc');
  const key=g.id+'/'+m.id+'/'+(+cast);
  let b=buckets.get(key);
  if(!b){b={g,m,cast,cells:new Map(),length:0};buckets.set(key,b)}
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
  if(rx?.isQuaternion)dummy.quaternion.copy(rx);else dummy.rotation.set(rx,ry,rz,'YXZ');
  dummy.updateMatrix();const mat4=new T.Matrix4().multiplyMatrices(root,dummy.matrix);
  const X=mat4.elements[12],Z=mat4.elements[14];
  const key2=Math.floor(X/44)+'_'+Math.floor(Z/44)+'_'+reach;
  let cell=b.cells.get(key2);
  if(!cell){
    cell={x:Math.floor(X/44)*44+22,z:Math.floor(Z/44)*44+22,reach,ext:0,transforms:[],colors:[]};
    b.cells.set(key2,cell);
  }
  cell.ext=Math.max(cell.ext,Math.max(w,h,d)*.62);
  cell.transforms.push(...mat4.elements);
  const co=c?.isColor?c:color(c);
  cell.colors.push(co.r,co.g,co.b);b.length++;
}
function box(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){batch('box',m,x,y,z,w,h,d,rx,ry,rz,c)}
function flat(m,x,z,w,d,y=.04,c,angle=0){batch('flat',m,x,y,z,w,1,d,0,angle,0,c)}
function face(m,x,y,z,w,h,angle=0,c,rx=0,rz=0){batch('quad',m,x,y,z,w,h,1,rx,angle,rz,c)}
function pole(m,x,y,z,r,h,c,type='rod'){batch(type,m,x,y,z,r,h,r,0,0,0,c)}
const up=V(0,1,0);
function beam(m,a,b,r,c,type='rod'){
  const A=V(...a),B=V(...b),u=B.clone().sub(A),len=u.length(),mid=A.add(B).multiplyScalar(.5);
  batch(type,m,mid.x,mid.y,mid.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,u.normalize()),0,0,c)
}
function block(x,z,w,d,h=8,y=0,nocam=false){
  const p=world(x,y,z),e=root.elements;
  const hw=(Math.abs(e[0])*w+Math.abs(e[8])*d)/2,hd=(Math.abs(e[2])*w+Math.abs(e[10])*d)/2;
  walls.push({x:p.x,z:p.z,l:p.x-hw,r:p.x+hw,n:p.z-hd,s:p.z+hd,b:p.y,t:p.y+h,nocam})
}
function finish(){
  for(const b of buckets.values()){
    const im=b.mesh=new T.InstancedMesh(b.g,b.m,b.length);
    im.frustumCulled=false;im.castShadow=b.cast;im.receiveShadow=!b.m.isMeshBasicMaterial;
    im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.length*3),3).setUsage(T.DynamicDrawUsage);
    im.renderOrder=b.m.userData.order||0;
    scene.add(im);b.cells=Array.from(b.cells.values());
    for(const ce of b.cells){
      ce.transforms=new Float32Array(ce.transforms);ce.colors=new Float32Array(ce.colors);
    }
  }
}
let lastX=1e6,lastZ=1e6,lastYaw=10;
function cull(x,z,yaw,force=false){
  if(!force && (x-lastX)**2+(z-lastZ)**2<(G.riding?39:19) && Math.abs(yaw-lastYaw)<.22)return;
  lastX=x;lastZ=z;lastYaw=yaw;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),q=G.quality===0?.61:G.riding&&G.quality!==2?.8:1;
  const near=G.soft?26:68;
  const cosLimit=Math.cos(Math.atan(Math.tan(camera.fov*PI/360)*camera.aspect)+.33);
  for(const b of buckets.values()){
    const im=b.mesh;
    let count=0,hash=0;
    for(let i=0;i<b.cells.length;i++){
      const ce=b.cells[i],dx=ce.x-x,dz=ce.z-z,dist=Math.sqrt(dx*dx+dz*dz);
      const rad=ce.ext+32;
      const far=G.soft?Math.min(270,ce.reach*(ce.reach<120?.66:.91)):ce.reach*q;
      if(dist>far+rad||dist>near+rad&&fx*dx+fz*dz<dist*cosLimit-rad)continue;
      hash=((hash*31)^(i+1))|0;count+=ce.colors.length/3;ce.active=lastTick;
    }
    if(hash===b.hash&&count===im.count)continue;
    im.count=count;b.hash=hash;im.visible=count>0;
    if(!count)continue;
    let at=0;
    for(const ce of b.cells)if(ce.active===lastTick){
      im.instanceMatrix.array.set(ce.transforms,at*16);im.instanceColor.array.set(ce.colors,at*3);
      at+=ce.colors.length/3;
    }
    im.instanceMatrix.clearUpdateRanges?.();im.instanceColor.clearUpdateRanges?.();im.instanceMatrix.addUpdateRange?.(0,count*16);im.instanceColor.addUpdateRange?.(0,count*3);
    im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;
  }
  lastTick++;G.renderer.shadowMap.needsUpdate=true;
}
let lastTick=1;
Object.assign(G,{$,PI,TAU,rnd,range,clamp,V,color,canvas,texture,scene,camera,sun,lightVec,time,startRenderer,mats,geo,material,local,world,walls,structures,roads,trees,surfaces,doors,land,detail,batch,box,flat,face,pole,beam,block,finish,cull});
})(H,THREE);
