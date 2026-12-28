'use strict';
(function(G,T){
const {rnd,range,clamp,TAU,PI,paint,material,detail,color,face,flat,batch,beam,pole,block,world,box,local,scene}=G;
function cluster(style){
  return paint(512,512,(a,w)=>{
    function limb(x,y,theta,len,level,opacity){
      const nx=x+Math.cos(theta)*len,ny=y+Math.sin(theta)*len;
      a.beginPath();a.moveTo(x,y);a.quadraticCurveTo((x+nx)*.5+range(-4,4),(y+ny)*.5-4,nx,ny);
      a.lineWidth=level*.84+.4;a.strokeStyle='rgba(52,42,31,'+opacity+')';a.stroke();
      if(level>0){
        for(let i=-1;i<=1;i++)limb(nx,ny,theta+i*range(.37,.81)+range(-.23,.23),len*range(.53,.81),level-1,opacity);
        if(level>1)return;
      }
      const shade=range(.49,1.04);
      for(let j=0;j<(style===1?38:28);j++){
        let X=nx+range(-38,38),Y=ny+range(-36,34);
        if(style===1)Y+=j*1.04;
        const r=range(1.17,5.11),t=style===1?range(1.19,1.98):rnd()*PI;
        const l=clamp((range(127,269)+(.56-Y/w)*87)*shade,49,253)|0;
        a.fillStyle='rgb('+l+','+l+','+(l-6)+')';a.beginPath();a.ellipse(X,Y,r*1.19,style===1?r*.34:r*.64,t,0,TAU);a.fill()
      }
    }
    for(let i=0;i<=8;i++){
      const ang=i*TAU/10+.13;
      limb(256+Math.cos(ang)*36,239+Math.sin(ang)*40,ang,range(37,68),3,.77);
    }
    limb(247,265,-1.34,30,3,.86)
  },false)
}
// 树冠的细枝、叶片和透光间隙在加载时按种子生成。
function crown(style){
  return paint(768,768,(a,w)=>{
    const top=style===1;
    function brush(x,y,ang,len,deep){
      const tx=x+Math.sin(ang)*len,ty=y-Math.cos(ang)*len;
      if(tx<20||tx>w-20||ty<18||ty>w-30)return;
      a.lineWidth=.61+.23*deep*deep;
      a.strokeStyle=deep>2?'#3f382d':'#635338';a.beginPath();a.moveTo(x,y);
      a.quadraticCurveTo(x+(tx-x)*.37+range(-6,6),y+(ty-y)*.59,tx,ty);a.stroke();
      if(deep>0){
        const split=deep===2||deep===1?4:3;
        for(let i=0;i<split;i++){
          brush(tx,ty,ang*.77+(i-(split-1)/2)*range(.36,.84)+range(-.22,.22),len*range(.56,.82),deep-1)
        }
        if(deep>1)return
      }
      const light=range(.47,1.08)*(.98+.47*(.63-ty/w));
      const rad=range(11,31);
      for(let j=0;j<39;j++){
        const dx=(rnd()+rnd()-1)*rad*1.3,dy=(rnd()+rnd()-1)*rad*1.32;
        const r=range(1.44,4.35),val=clamp((range(93,259)-dy*1.6)*light,29,255)|0;
        a.fillStyle='rgb('+val+','+val+','+(val-3)+')';
        a.beginPath();a.ellipse(tx+dx,ty+dy,r*.57,r*1.44,range(-1.1,1.1),0,TAU);a.fill()
      }
    }
    for(let i=0;i<13;i++){
      const spread=(i%2===0?1:-1)*(1-i/14);
      brush(384+range(-35,35),642-i*23,spread*(top?1.17:1.51),range(86,125)*(1-i*.024),4)
    }
    for(let k=0;k<10;k++)brush(384+range(-93,93),range(412,615),range(-1.7,1.7),range(61,112),3);
  },false)
}

function vegetation(){
  for(let i=0;i<2;i++){
    const tex=cluster(i);
    material('crown'+i,crown(i),0xffffff,0,{unlit:true,alphaTest:.33,side:T.DoubleSide,wind:.007});
    material('leaves'+i,tex,0xffffff,0,{unlit:true,alphaTest:.43,side:T.DoubleSide,wind:i?.025:.013});
  }
  const fringe=paint(256,128,(a,w,h)=>{
    for(let i=0;i<860;i++){
      const x=rnd()*w,y=range(.16,.94)*h;const l=range(69,196)|0;
      a.fillStyle='rgb('+l+','+(l+14)+','+(l*.41|0)+')';
      a.beginPath();a.moveTo(x-1.3,h);a.lineTo(x+range(-18,18),y);a.lineTo(x+1.3,h);a.fill()
    }
  },false);
  material('tuft',fringe,0xffffff,0,{alphaTest:.43,side:T.DoubleSide,wind:.023});
  const leaf=paint(128,128,(a,w)=>{
    a.lineCap='round';a.strokeStyle='#614324';a.lineWidth=4;
    a.beginPath();a.moveTo(58,95);a.lineTo(53,126);a.stroke();
    a.fillStyle=G.gradient(a,w,[[0,'#fff3b5'],[.5,'#ffdaa1'],[1,'#b28254']]);
    a.beginPath();a.moveTo(60,108);
    for(let i=0;i<13;i++){
      const theta=PI*.65+i*.15,rr=i%2?59:35;
      a.lineTo(64+Math.cos(theta)*rr,60-Math.sin(theta)*rr)
    }
    a.bezierCurveTo(20,40,29,24,57,2);a.bezierCurveTo(83,34,102,58,60,108);a.fill();
    a.strokeStyle='#b66d3aaa';a.lineWidth=2;a.beginPath();a.moveTo(57,109);a.lineTo(60,22);a.stroke()
  },false);
  material('leaf',leaf,0xffffff,0,{unlit:true,side:T.DoubleSide,alphaTest:.42});
  material('petal',leaf,0xffb13c,0,{unlit:true,side:T.DoubleSide,alphaTest:.4});
  G.fall=new T.InstancedMesh(G.geo.quad,G.mats.petal,64);
  G.fall.frustumCulled=false;scene.add(G.fall)
}
const d=new T.Object3D();
function flutter(x,z,t,indoors){
  const f=G.fall;f.visible=!indoors;if(indoors)return;
  for(let i=0;i<f.count;i++){
    const u=i*11.13;
    d.position.set(x+((u+Math.sin(t*1.5+i)*.93+t*.48)%31)-15,10-((u+t*(.6+.02*(i%9)))%10),z+((i*7.9+Math.cos(u+t)+30)%27)-13.5);
    d.scale.setScalar(.071+.009*(i%7));d.rotation.set(i+t*2.7,t+u,Math.sin(t*1.7+u));d.updateMatrix();f.setMatrixAt(i,d.matrix)
  }
  f.instanceMatrix.needsUpdate=true
}
const greens=[0x93a94e,0x668037,0xa2af46,0x778b37,0x647744],autumn=[0xffb328,0xffcb3c,0xe79222,0xffda4a,0xeb701c,0xfaac23];
function scatter(x,z,w,d,n,y=.15){
  detail(46,()=>{
    for(let i=0;i<n;i++){
      const q=range(.104,.249);
      flat('leaf',x+range(-w,w)*.5,z+range(-d,d)*.5,q,q*1.2,y+rnd()*.003,autumn[i%5],rnd()*TAU)
    }
  },false)
}
function tree(x,z,h=10,kind=0,shade=null,ground=.03){
  const willow=kind===3,narrow=kind===2,fall=kind===1||kind===4;
  const wc=world(x,ground,z);G.trees.push([wc.x,wc.z,h,fall]);
  const r=h*range(.012,.018),b=h*(narrow?.31:.36),R=h*(narrow?.217:willow?.41:kind===4?.36:.336);
  const list=fall?autumn:greens,base=color(shade||list[Math.floor(rnd()*list.length)]);
  pole('trunk',x,ground+h*.314,z,r,h*.628,0xf2eddf,'trunk');
  block(x,z,r*1.59,r*1.59,h*.47,ground,true);
  detail(100,()=>{
    flat('ao',x,z,r*27,r*27,ground+.109);
    for(let j=0;j<8;j++){
      const a=TAU*j/8+rnd()*.3;
      const dx=Math.sin(a)*R*.58,dz=Math.cos(a)*R*.58;
      const l=[x+dx*.57,ground+h*range(.4,.48),z+dz*.57];
      beam('trunk',[x,ground+b*range(.7,1.02),z],l,r*.38,0xcac9ae,'trunk');
      beam('trunk',l,[x+dx,ground+h*range(.51,.66),z+dz],r*.203,0xcac9ae,'trunk')
    }
    if(rnd()<.44)pole('cement',x,.59,z,r*.989,1.17,0xeee7d2,'post');
  });
  const yaw=rnd()*PI;
  for(let j=0;j<3;j++){
    const c=base.clone().multiplyScalar(range(1.05,1.67));
    face(narrow?'crown1':'crown0',x,ground+h*.609,z,2.87*R,h*.99,yaw+PI*j/3,c,range(-.16,.16),range(-.113,.113))
  }
  detail(87,()=>{
    for(let j=0;j<12;j++){
      const a=j*2.399+z,yy=ground+h*(.397+.041*j),s=1.19-j*.031;
      const dx=Math.sin(a)*R*(j<7?.71:.48),dz=Math.cos(a)*R*(j<7?.69:.56);
      const c=base.clone().multiplyScalar(range(.69,1.66)*(j<3?.71:1.21));
      face('leaves0',x+dx,yy,z+dz,s*R,h*.362,a+range(-.38,.38),c,range(-.61,.61),range(-.62,.62));
      if(willow)face('leaves1',x+dx*1.32,ground+h*.404,z+dz*1.32,R*.94,h*.76,a,c,range(-.14,.14),range(-.18,.18));
    }
  },false);
  detail(51,()=>{
    for(let j=0;j<5;j++)face('tuft',x+range(-.48,.48),ground+.125,z+range(-.44,.44),range(.59,1),.34,rnd()*PI)
  },false);
  if(fall||rnd()<.22)scatter(x,z,R*2.45,R*2.45,fall?23:10,ground+.112)
}
function bushes(x,z,length,dir=0,height=.93,tint=0x91a239){
  local(x,z,dir,()=>{
    detail(114,()=>{
      for(let a=-length*.5;a<=length*.5;a+=1.23){
        let h=height*range(.83,1.22),c=color(tint).multiplyScalar(range(.67,1.36));
        face('leaves0',a,h*.46,.05,2.7,h*1.72,range(-.32,.36),c,-.25);
        face('leaves0',a,h*.51,0,2.2,h*1.44,range(.78,1.72),c,-.25)
      }
      for(let a=-length*.46;a<length*.5;a+=.78)face('crown0',a,height*.36,0,2.5,height*1.62,range(-.12,.12),color(tint).multiplyScalar(.87));
      flat('ao',0,0,length*1.13,2.26,.143)
    },false)
  })
}
function lamp(x,z,rot=0,tall=false){
  local(x,z,rot,()=>{
    const H=tall?9.3:5.5;
    const dark=0x465054;
    detail(229,()=>{
      pole('metal',0,H*.5,0,.093,H,dark,'post');
      pole('metal',0,.33,0,.175,.6,0x363c40);
      beam('metal',[0,H-.45,0],[0,H+.15,1.06],.049,dark);
      box('metal',0,H+.18,1.06,.39,.12,.9,dark,0,-.09);
      box('lamp',0,H+.11,1.06,.34,.075,.74,0xffe9b1);
      face('halo',0,H,1.1,2.86,2.86,0);
      face('halo',0,H,1.1,2.86,2.86,PI*.5);
      flat('halo',0,1.4,6.1,6.1,.15,0x967545)
    },false);
    block(0,0,.21,.21,H,0,true)
  })
}
function bench(x,z,angle=0){
  local(x,z,angle,()=>{
    detail(103,()=>{
      for(const k of [-.84,.84]){
        box('metal',k,.26,0,.074,.5,.58,0x343c42);
        box('metal',k,.63,-.237,.061,.58,.055,0x303d42,0,-.12)
      }
      for(let i=-2;i<=2;i++)box('wood',0,.52,i*.115,2.25,.069,.105);
      for(let i=0;i<3;i++)box('wood',0,.69+i*.121,-.25-i*.018,2.25,.108,.051,0xe8caa4,0,-.11);
      flat('ao',0,0,3.72,1.58,.142)
    });
    block(0,0,2.19,.6,.86)
  })
}
function water(x,z,rx,rz){
  const reflection=new T.WebGLRenderTarget(512,288,{depthBuffer:true});
  const uniforms={tex:{value:reflection.texture},noiseMap:{value:G.grain},time:G.time,live:{value:0},day:G.day};
  const surface=new T.Mesh(new T.CircleGeometry(1,96).rotateX(-PI/2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 pos;varying vec4 p;
      void main(){pos=(modelMatrix*vec4(position,1.)).xyz;p=projectionMatrix*viewMatrix*vec4(pos,1.); gl_Position=p;}`,
    fragmentShader:`varying vec3 pos;varying vec4 p;uniform sampler2D noiseMap,tex;uniform float time,live,day;
      void main(){
        vec2 v=pos.xz*vec2(.087,.294);
        float a=texture2D(noiseMap,v+time*.017).r-.47,b=texture2D(noiseMap,v*1.55-time*.012).r-.47;
        vec3 eye=normalize(pos-cameraPosition);
        float fres=pow(1.-abs(eye.y),3.);
        vec2 uv=p.xy/p.w*.5+.5;uv.y=1.-uv.y;uv+=vec2(b*.014,a*.043);
        vec3 sky=mix(vec3(.29,.48,.59)*(.095+.905*day),texture2D(tex,uv).rgb,live);
        float glint=pow(max(0.,dot(reflect(eye,normalize(vec3(a*.51,1.,b*.42))),normalize(vec3(-1.,.19,.39)))),300.);
        vec3 lake=mix((vec3(.026,.132,.122)+a*.056)*(.17+.83*day),sky,.20+.57*fres)+glint*vec3(1.8,1.3,.7)*(.14+.86*day);
        gl_FragColor=vec4(lake,1.);
        #include <colorspace_fragment>
      }`
  }));
  surface.scale.set(rx,1,rz);surface.position.set(x,.036,z);scene.add(surface);
  const rivers=[[76,369.8,1350,16],[758,-14,21,783]].map(([cx,cz,w,d])=>{
    const plane=new T.Mesh(new T.PlaneGeometry(w,d,Math.ceil(w/33),Math.ceil(d/33)).rotateX(-PI/2),surface.material);
    plane.position.set(cx,.036,cz);plane.visible=false;scene.add(plane);
    return plane
  });
  const cam=new T.PerspectiveCamera(),dir=G.V(0,0,-1);
  G.reflect=(frame,p,force=false)=>{
    const r=G.renderer,c=G.camera;
    rivers[0].visible=p.z>166;rivers[1].visible=p.x>548;
    if(G.quality===0||G.soft||((p.x-x)**2+(p.z-z)**2>105*105&&p.z<301&&p.x<688)){uniforms.live.value=0;return}
    if(!force&&frame%(G.riding&&G.quality===1?5:3)&&uniforms.live.value)return;
    cam.copy(c);cam.position.y=.072-c.position.y;
    c.getWorldDirection(dir);dir.y=-dir.y;cam.up.set(0,1,0);cam.lookAt(cam.position.clone().add(dir));cam.updateMatrixWorld();
    const renderList=[surface,...rivers,G.ground,G.fall,G.avatar].filter(Boolean);
    const saved=renderList.map(o=>o.visible);for(const o of renderList)o.visible=false;
    G.sky.position.copy(cam.position);const update=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false;
    r.setRenderTarget(reflection);r.render(scene,cam);r.setRenderTarget(null);r.shadowMap.needsUpdate=update;
    G.sky.position.copy(c.position);renderList.forEach((o,i)=>o.visible=saved[i]);uniforms.live.value=1
  }
}
Object.assign(G,{vegetation,flutter,tree,bushes,scatter,lamp,bench,water});
})(H,THREE);
