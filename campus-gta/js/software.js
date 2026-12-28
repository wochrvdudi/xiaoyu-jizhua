'use strict';
// 关闭硬件加速时继续使用同一份 Three.js 场景、相机和碰撞数据。
(function(G,T){
const {clamp,PI,TAU}=G;
const cache=new WeakMap();
function source(texture){
  if(!texture?.image?.getContext)return null;
  if(cache.has(texture))return cache.get(texture);
  let im=texture.image,w=im.width,h=im.height;
  const levels=[];
  while(Math.min(w,h)>=4){
    const a=im.getContext('2d',{willReadFrequently:true});
    levels.push({w,h,p:a.getImageData(0,0,w,h).data});
    if(w*h<=49)break;
    w=Math.max(2,w>>1);h=Math.max(2,h>>1);const tmp=G.canvas(w,h);tmp.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,w,h);im=tmp
  }
  cache.set(texture,levels);return levels
}
function software(canvas){
  G.soft=true;
  const a=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  let w=0,h=0,img,depth,pixels,focal,camera;
  const transform=new T.Matrix4(),mv=new T.Matrix4(),norm=new T.Matrix3();
  let lastLightX=1e4,lastLightZ=1e4,dark;
  const tile=G.canvas(768,768),brush=tile.getContext('2d',{willReadFrequently:true});
  function shadow(x,z){
    if(Math.hypot(x-lastLightX-96,z-lastLightZ-96)<12)return;
    lastLightX=x-96;lastLightZ=z-96;
    brush.setTransform(4,0,0,4,-lastLightX*4,-lastLightZ*4);
    brush.clearRect(lastLightX,lastLightZ,192,192);
    for(const b of G.structures){
      if(Math.abs(b.x-x)>175||Math.abs(b.z-z)>160)continue;
      brush.fillStyle='#171d2a77';
      brush.beginPath();let l=b.x-b.w*.5,r=b.x+b.w*.5,n=b.z-b.d*.5,s=b.z+b.d*.5;
      brush.moveTo(l,n);brush.lineTo(l+b.h*1.9,n-b.h*.84);brush.lineTo(r+b.h*1.9,n-b.h*.84);
      brush.lineTo(r+b.h*1.9,s-b.h*.84);brush.lineTo(r,s);brush.lineTo(l,s);brush.closePath();brush.fill()
    }
    for(const [X,Z,H] of G.trees){
      if(Math.abs(x-X)>135||Math.abs(z-Z)>128)continue;
      brush.strokeStyle='#16152485';brush.lineWidth=H*.031;brush.beginPath();brush.moveTo(X,Z);brush.lineTo(X+1.64*H,Z-H*.68);brush.stroke();
      brush.save();brush.translate(X+1.55*H,Z-H*.66);brush.rotate(-.39);
      brush.globalAlpha=.48;brush.drawImage(G.mats.crown0.map.image,-H*1.17,-H*.44,H*2.32,H*.87);brush.restore()
    }
    dark=brush.getImageData(0,0,768,768).data
  }
  function size(W,L){
    const factor=Math.min(1.55,Math.sqrt([159000,295000,534000][G.quality??1]/(W*L)));
    w=canvas.width=Math.round(W*factor);h=canvas.height=Math.round(L*factor);
    img=a.createImageData(w,h);pixels=img.data;depth=new Float32Array(w*h)
  }
  function sky(){
    const angle=camera.rotation.y,s=Math.sin(angle),c=Math.cos(angle);
    const py=camera.rotation.x,hz=h*.5+Math.tan(py)*focal;
    const col=a.createLinearGradient(0,hz-focal*.72,0,hz+focal*.04);
    col.addColorStop(0,'#496d9f');col.addColorStop(.52,'#93b4d1');col.addColorStop(.86,'#ffbea2');col.addColorStop(1,'#f9d8b3');
    a.fillStyle=col;a.fillRect(0,0,w,h);
    const dx=-c-.39*s,dy=s-.39*c;
    if(dy>.1){
      const X=w/2+focal*dx/dy,Y=hz-focal*.2/dy;
      const g=a.createRadialGradient(X,Y,0,X,Y,focal*.67);g.addColorStop(0,'#ffffe6');g.addColorStop(.03,'#ffffd3');
      g.addColorStop(.26,'#ffdb80ad');g.addColorStop(1,'#ffb95a00');a.fillStyle=g;a.fillRect(0,0,w,h)
    }
    if(G.day.value<1||G.cover.value>.1){
      a.fillStyle='rgba(32,48,89,'+(.87*(1-G.day.value))+')';a.fillRect(0,0,w,h);
      a.fillStyle='rgba(106,125,146,'+(G.cover.value*.66)+')';a.fillRect(0,0,w,h)
    }
    pixels.set(a.getImageData(0,0,w,h).data);depth.fill(0)
  }
  let tex,cut,unlit,glass,liquid,trans,tileX,receiver,add,front;
  const vtx=()=>({x:0,y:0,z:0,u:0,v:0,r:0,g:0,b:0,sx:0,sy:0});
  const m1=vtx(),m2=vtx(),tmp=[];
  function project(v){
    const inv=focal/v.z;v.sx=w*.5+v.x*inv;v.sy=h*.5-v.y*inv
  }
  function cutEdge(a,b,v){
    const t=(.129-a.z)/(b.z-a.z);
    v.x=a.x+(b.x-a.x)*t;v.y=a.y+(b.y-a.y)*t;v.z=.129;
    v.u=a.u+(b.u-a.u)*t;v.v=a.v+(b.v-a.v)*t;
    v.r=a.r;v.g=a.g;v.b=a.b;project(v);return v
  }
  function tri(a,b,c){
    const ax=a.sx,ay=a.sy,bx=b.sx,by=b.sy,cx=c.sx,cy=c.sy;
    const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
    if(l>r)return;
    const t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
    if(t>bottom)return;
    const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    if(Math.abs(area)<.08||(front&&area>0))return;
    const det=1/area,dx1=(by-cy)*det,dx2=(cy-ay)*det,dy1=(cx-bx)*det,dy2=(ax-cx)*det;
    const za=1/a.z,zb=1/b.z,zc=1/c.z;
    const u1=a.u*za,u2=b.u*zb,u3=c.u*zc,v1=a.v*za,v2=b.v*zb,v3=c.v*zc;
    const du=(u1-u3)*dx1+(u2-u3)*dx2,dv=(v1-v3)*dx1+(v2-v3)*dx2,dz=(za-zc)*dx1+(zb-zc)*dx2;
    const sr=(a.r+b.r+c.r)*.3333,sg=(a.g+b.g+c.g)*.3333,sb=(a.b+b.b+c.b)*.3333;
    const rep=tex?Math.max(.00001,Math.abs((a.u-c.u)*(b.v-c.v)-(a.v-c.v)*(b.u-c.u))*tex[0].w*tex[0].h/Math.abs(area)):0;
    const base=tex?Math.log2(rep)*.5-.4:0;
    const avgZ=(za+zb+zc)/3;
    const surface=tex&&receiver&&tileX&&Math.abs(dz)<.0000001?tex[0].w/(tileX*focal):0;
    const inv1=dx1?1/dx1:0,inv2=dx2?1/dx2:0,inv3=dx1+dx2?1/(dx1+dx2):0;
    const m=camera.matrixWorld.elements,bx0=camera.position.x-lastLightX,bz0=camera.position.z-lastLightZ;
    for(let y=t;y<=bottom;y++){
      const q1=(l-cx)*dx1+(y-cy)*dy1,q2=(l-cx)*dx2+(y-cy)*dy2;
      let uu=u3+(u1-u3)*q1+(u2-u3)*q2,vv=v3+(v1-v3)*q1+(v2-v3)*q2,iz=zc+(za-zc)*q1+(zb-zc)*q2;
      let left=0,right=r-l;
      if(right>22){
        const h1=-q1*inv1,h2=-q2*inv2,h3=(1-q1-q2)*inv3;
        if(inv1>0)left=Math.max(left,h1);else if(inv1<0)right=Math.min(right,h1);
        if(inv2>0)left=Math.max(left,h2);else if(inv2<0)right=Math.min(right,h2);
        if(inv3<0)left=Math.max(left,h3);else if(inv3>0)right=Math.min(right,h3);
        if(left>right+.00001)continue;
        left=Math.max(0,Math.floor(left));right=Math.min(r-l,Math.ceil(right))
      }
      let st=q1+left*dx1,tt=q2+left*dx2,pt=l+y*w+left;
      uu+=du*left;vv+=dv*left;iz+=dz*left;
      const lev=tex?(surface?Math.log2(surface/Math.abs(iz))-.15:base+Math.log2(Math.abs(avgZ/(iz+dz*(right-left)*.5))+.001)):0;
      const mip=tex?tex[clamp(lev|0,0,tex.length-1)]:null;
      const rx=(y-h/2)/focal;
      for(let x=l+left;x<=l+right;x++,st+=dx1,tt+=dx2,pt++,uu+=du,vv+=dv,iz+=dz){
        if(st<-.0000004||tt<-.0000004||st+tt>1.0000004||iz<=depth[pt])continue;
        const z=1/iz;
        let R=255*sr,B=255*sb,L=255*sg,alpha=trans;
        if(mip){
          let U=uu*z,V=vv*z;U-=Math.floor(U);V-=Math.floor(V);
          const k=((U*mip.w|0)+(V*mip.h|0)*mip.w)*4,p=mip.p;
          if(p[k+3]<cut)continue;
          R=p[k]*sr;L=p[k+1]*sg;B=p[k+2]*sb;if(trans<1||add)alpha*=p[k+3]/255;
          if(glass){const yv=clamp(1.19-rx*1.86,.6,1.91);R=R*.68+32*yv;L=L*.69+45*yv;B=B*.7+52*yv}
        }else if(liquid){
          const wav=Math.sin(z*5+x*.11)+Math.cos(z*11+x*.132);
          const l=clamp(1.2-rx,0,1);
          R=54+64*l+wav*7;L=97+52*l+wav*7;B=106+60*l+wav*8
        }
        if(receiver){
          const ux=(x-w/2)/focal;
          const tx=((bx0+z*(ux*m[0]-rx*m[4]-m[8]))*4)|0,tz=((bz0+z*(ux*m[2]-rx*m[6]-m[10]))*4)|0;
          if(tx>=0&&tx<768&&tz>=0&&tz<768){
            const occ=dark[(tx+tz*768)*4+3]/255;R*=1-occ*.74;L*=1-occ*.58;B*=1-occ*.34
          }
        }
        const mist=Math.min(.97,z*z*mistPower);
        if(!unlit||glass){R*=litR;L*=litG;B*=litB}
        if(receiver&&wet>.1){R*=.82;L*=.9;B=B*.86+33*wet*litB}
        R+=(fogRed-R)*mist;L+=(fogGreen-L)*mist;B+=(fogBlue-B)*mist;
        let j=pt*4;
        if(alpha<1||add){
          const blend=add?1:1-alpha;
          pixels[j]=pixels[j]*blend+R*alpha;pixels[j+1]=pixels[j+1]*blend+L*alpha;pixels[j+2]=pixels[j+2]*blend+B*alpha
        }else{
          depth[pt]=iz;pixels[j]=R;pixels[j+1]=L;pixels[j+2]=B
        }
      }
    }
  }
  function draw(a,b,c){
    if(a.z>.128&&b.z>.128&&c.z>.128){tri(a,b,c);return}
    if(a.z<=.128&&b.z<=.128&&c.z<=.128)return;
    if(a.z<=.128){if(b.z>.128){const d=a;a=b;b=c;c=d}else{const d=a;a=c;c=b;b=d}}
    if(b.z<=.128&&c.z<=.128){tri(a,cutEdge(a,b,m1),cutEdge(a,c,m2));return}
    if(b.z<=.128){const t=a;a=c;c=b;b=t}
    cutEdge(a,c,m1);cutEdge(b,c,m2);tri(a,b,m2);tri(a,m2,m1)
  }
  function object(o){
    if(!o.isMesh||o===G.sky)return;
    const mat=o.material,geo=o.geometry,att=geo.attributes,coords=att.position.array;
    const normls=att.normal?.array,uv=att.uv?.array,colors=att.color?.array,idx=geo.index?.array;
    const mname=mat.name||'';
    tex=source(mat.map);unlit=mat.isMeshBasicMaterial;glass=mname==='glass'||mname==='glaze';liquid=mat.isShaderMaterial;
    front=mat.side===T.FrontSide;cut=Math.max(2,mat.alphaTest*212);trans=mat.transparent?mat.opacity*.98:1;
    add=mat.blending===T.AdditiveBlending;
    receiver=(geo===G.geo.flat||geo===G.geo.disc||o===G.ground)&&!unlit;
    const t=mat.userData.meters,tiled=t&&o.isInstancedMesh;
    tileX=tiled?(Array.isArray(t)?t[0]:t):o===G.ground?4.2:0;
    const cc=mat.color||{r:1,g:1,b:1};
    const v=att.position.count;
    if(!geo.boundingSphere)geo.computeBoundingSphere();
    const radius=geo.boundingSphere.radius;
    while(tmp.length<v)tmp.push(vtx());
    const lod=mname.startsWith('leaves')?45:mname==='trunk'&&geo===G.geo.trunk?54:mname==='tuft'||add?33:glass?162:263;
    const count=o.isInstancedMesh?o.count:1,cs=o.instanceColor?.array;
    for(let j=0;j<count;j++){
      if(o.isInstancedMesh)o.getMatrixAt(j,transform);else transform.copy(o.matrixWorld);
      mv.multiplyMatrices(camera.matrixWorldInverse,transform);
      const e=mv.elements,wt=transform.elements,z=-e[14];
      const sx=Math.hypot(wt[0],wt[1],wt[2]),sy=Math.hypot(wt[4],wt[5],wt[6]),sz=Math.hypot(wt[8],wt[9],wt[10]);
      const rad=radius*Math.max(sx,sy,sz);
      if(z+rad<=.128||z-rad>lod||Math.abs(e[12])>(z+rad)*w*.5/focal+rad||Math.abs(e[13])>(z+rad)*h*.5/focal+rad||rad*focal<z*.72)continue;
      if(o.isInstancedMesh&&geo===G.geo.box&&Math.max(sx,sy,sz)*focal<z*2.6)continue;
      const R=cc.r*(cs?cs[j*3]:1),L=cc.g*(cs?cs[j*3+1]:1),B=cc.b*(cs?cs[j*3+2]:1);
      norm.getNormalMatrix(transform);const N=norm.elements;
      const m1=Array.isArray(t)?t[0]:t,m2=Array.isArray(t)?t[1]:t;
      for(let k=0;k<v;k++){
        let q=tmp[k],p=k*3,x=coords[p],y=coords[p+1],z=coords[p+2];
        q.x=x*e[0]+y*e[4]+z*e[8]+e[12];q.y=x*e[1]+y*e[5]+z*e[9]+e[13];q.z=-(x*e[2]+y*e[6]+z*e[10]+e[14]);
        if(q.z>.128)project(q);
        let a=normls?normls[p]:0,b=normls?normls[p+1]:1,c=normls?normls[p+2]:0;
        const u=uv?uv[k*2]:0,s=uv?1-uv[k*2+1]:0;
        q.u=tiled?u*(Math.abs(a)>.8?sz:sx)/m1:u;q.v=tiled?s*(Math.abs(b)>.8?sz:sy)/m2:s;
        let r=1,g=1,l=1;
        if(!unlit){
          const nx=N[0]*a+N[3]*b+N[6]*c,ny=N[1]*a+N[4]*b+N[7]*c,nz=N[2]*a+N[5]*b+N[8]*c;
          const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
          const sun=Math.max(0,(-nx+ny*.38+nz*.39)*inv),ambient=.367+.122*ny*inv;
          r=ambient+sun*1.34;g=ambient+sun*.87;l=ambient+.09+sun*.32
        }
        q.r=Math.sqrt(R*r*(colors?colors[p]:1));q.g=Math.sqrt(L*g*(colors?colors[p+1]:1));q.b=Math.sqrt(B*l*(colors?colors[p+2]:1))
      }
      if(idx){for(let k=0;k<idx.length;k+=3)draw(tmp[idx[k]],tmp[idx[k+1]],tmp[idx[k+2]])}
      else for(let k=0;k<v;k+=3)draw(tmp[k],tmp[k+1],tmp[k+2])
    }
  }
  let last='',time=-1,litR=1,litG=1,litB=1,wet=0,fogRed=228,fogGreen=204,fogBlue=183,mistPower=.0000099;
  function render(scene,cam){
    const p=cam.position,rot=cam.rotation;
    const key=[p.x,p.y,p.z,rot.x,rot.y,G.avatar.rotation.y,w,h,+G.avatar.visible,G.previewAngle||0,G.profile?.skin?.length||0,G.refreshId||0,G.avatar.position.y].map(v=>Math.round(v*2500)).join('/');
    if(key===last&&performance.now()-time<750)return;
    last=key;time=performance.now();
    scene.updateMatrixWorld();cam.updateMatrixWorld();camera=cam;focal=h/(2*Math.tan(cam.fov*PI/360));
    const light=G.day.value;wet=G.rain.value;
    litR=.24+.76*light;litG=.32+.68*light;litB=.55+.45*light;mistPower=scene.fog.density**2;
    const skyTint=scene.fog.color.clone().convertLinearToSRGB();
    fogRed=skyTint.r*255;fogGreen=skyTint.g*255;fogBlue=skyTint.b*255;
    sky();shadow(p.x,p.z);
    const trans=[];
    scene.traverseVisible(o=>{if(!o.isMesh)return;if(o.material.transparent)trans.push(o);else object(o)});
    trans.forEach(object);a.putImageData(img,0,0)
  }
  return {setSize:size,setPixelRatio(){},render,shadowMap:{needsUpdate:false}}
}
G.software=software;
})(H,THREE);
