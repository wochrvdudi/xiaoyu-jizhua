'use strict';
(function(G,T){
const {rnd,range,clamp,canvas,texture,material,scene,TAU,PI,V}=G;
function paint(w,h,fn,wrap=true){
  const c=canvas(w,h),a=c.getContext('2d',{willReadFrequently:true});
  fn(a,w,h);return texture(c,wrap)
}
function noisy(a,n,amp=30,alpha=false){
  const img=a.getImageData(0,0,n,n),p=img.data;
  for(let i=0;i<p.length;i+=4){
    const d=(rnd()+rnd()-1)*amp;
    p[i]+=d;p[i+1]+=d;p[i+2]+=d;
    if(alpha)p[i+3]-=rnd()<.035?170:rnd()*30;
  }
  a.putImageData(img,0,0)
}
function gradient(a,h,pairs){
  const g=a.createLinearGradient(0,0,0,h);pairs.forEach(([t,c])=>g.addColorStop(t,c));return g
}
function noiseField(n){
  const out=new Float32Array(n*n);
  for(let k=4;k<=n;k*=2){
    const s=new Float32Array(k*k);
    for(let i=0;i<s.length;i++)s[i]=rnd()-.5;
    for(let y=0;y<n;y++){
      const v=y*k/n|0,b=y*k/n-v,t=b*b*(3-2*b),i=v*k,j=(v+1)%k*k;
      for(let x=0;x<n;x++){
        const u=x*k/n|0,a=x*k/n-u,r=a*a*(3-2*a),p=(u+1)%k;
        out[y*n+x]+=((s[i+u]*(1-r)+s[i+p]*r)*(1-t)+(s[j+u]*(1-r)+s[j+p]*r)*t)*Math.pow(4/k,.63);
      }
    }
  }
  return out
}
function measure(){
  const n=512,noise=noiseField(n);
  G.grain=paint(n,n,a=>{
    const im=a.createImageData(n,n),p=im.data;
    for(let i=0;i<noise.length;i++){p[i*4]=p[i*4+1]=p[i*4+2]=125+noise[i]*139+(rnd()-.5)*13;p[i*4+3]=255}
    a.putImageData(im,0,0)
  });G.grain.colorSpace=T.NoColorSpace;
  G.town=paint(1024,512,(a,w,h)=>{
    a.fillStyle=gradient(a,h,[[0,'#3b729a'],[.4,'#8fbbd5'],[.71,'#ffe3b1'],[.8,'#99a1a4'],[1,'#4c585e']]);a.fillRect(0,0,w,h);
    for(let i=0;i<28;i++){
      const x=rnd()*w,y=range(260,390),b=range(26,112);
      a.fillStyle=rnd()<.52?'#506175':'#707882';a.fillRect(x,y,b,240);
      a.fillStyle='#b2b7b266';for(let j=4;j<b-4;j+=8)for(let k=5;k<=135;k+=10)a.fillRect(x+j,y+k,5,7);
    }
    for(let i=0;i<290;i++){
      const x=rnd()*w,y=range(305,410);a.fillStyle='#38443f';a.fillRect(x,y,3,120);
      for(let k=0;k<40;k++){
        a.fillStyle=['#414e48','#344342','#6c6e4b','#374b4c'][k%4];
        a.beginPath();a.arc(x+range(-15,15),y+range(-20,20),rnd()*6,0,TAU);a.fill()
      }
    }
    a.fillStyle='#313f45';a.fillRect(0,438,w,100);
    noisy(a,512,28);
  });
  function tiles(name,base,nx,ny,joint,metres,noiseAmount=23,stagger=false){
    const tex=paint(512,512,(a,w)=>{
      const bw=w/nx,bh=w/ny;
      a.fillStyle='#6c6865';a.fillRect(0,0,w,w);
      for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
        const x=(i+(stagger&&j%2?.5:0))*bw,y=j*bh,l=range(-12,12);
        a.fillStyle='rgb('+base.map(c=>c+l|0).join(',')+')';a.fillRect(x+joint/2,y+joint/2,bw-joint,bh-joint);
        a.fillStyle='#ffffeb4d';a.fillRect(x+joint,y+joint,bw-joint*2,1.2);
        a.fillStyle='#231f1e22';a.fillRect(x,y+bh-joint-1,bw,1.4);
        for(let k=0;k<7;k++){
          a.fillStyle=rnd()<.5?'#5332200a':'#fffff608';
          a.fillRect(x+rnd()*bw,y+rnd()*bh,bw*rnd()*.25,bh*rnd()*.42)
        }
      }
      noisy(a,w,noiseAmount);
    });
    material(name,tex,0xffffff,metres,{speck:name==='paving'||name==='slab'})
  }
  tiles('brick',[123,119,116],8,24,1.8,3.1,26,true);
  tiles('paving',[192,187,176],6,8,1.45,5.4,28,true);
  tiles('slab',[181,180,173],4,4,1.25,4.8,22);
  tiles('stone',[215,211,199],5,6,1.6,6,22);
  tiles('floor',[206,196,178],5,5,1.25,4,12);
  tiles('wood',[151,93,59],2,16,2.5,2.5,26,true);
  function micro(name,base,amount,metres,speck=false,extra=null){
    const t=paint(512,512,(a,w)=>{
      a.fillStyle=base;a.fillRect(0,0,w,w);
      if(extra)extra(a,w);
      const d=a.getImageData(0,0,w,w),p=d.data;
      for(let i=0;i<noise.length;i++){
        const v=(noise[i]*.6+(rnd()+rnd()-1))*amount;
        for(let c=0;c<3;c++)p[i*4+c]+=v;
      }
      a.putImageData(d,0,0)
    });
    material(name,t,0xffffff,metres,{speck})
  }
  micro('asphalt','#686868',42,5.2,true,(a,w)=>{
    for(let i=0;i<23000;i++){
      a.fillStyle=i%3?'#b8b1a673':'#2e2c2780';a.fillRect(rnd()*w,rnd()*w,rnd()*2,rnd()*2)
    }
  });
  micro('cement','#d7d2c6',24,4,false,(a,w)=>{
    for(let i=0;i<700;i++){
      a.fillStyle='#5846330a';a.fillRect(rnd()*w,rnd()*w,rnd()*5,rnd()*59)
    }
    for(let i=0;i<600;i++){
      a.fillStyle='#65554638';a.fillRect(rnd()*w,rnd()*w,rnd()*2,rnd()*2)
    }
  });
  micro('grass','#788145',32,4.2,true,(a,w)=>{
    for(let i=0;i<31000;i++){
      const x=rnd()*w,y=rnd()*w;
      a.strokeStyle=['#b2aa55','#525e2e','#48562e','#a9a355','#797d3e','#777638'][i%6];
      a.lineWidth=range(.45,1.85);a.beginPath();a.moveTo(x,y);a.lineTo(x+range(-4,4),y-rnd()*8);a.stroke()
    }
  });
  micro('rubber','#b44d36',35,4,true);
  micro('trunk','#736459',28,0,(false),(a,w)=>{
    for(let i=0;i<3300;i++){
      const x=rnd()*w,y=rnd()*w;
      a.strokeStyle=['#362c267d','#c4b2924c','#2d2c218a','#82776777'][i%4];
      a.lineWidth=rnd()*5;a.beginPath();a.moveTo(x,y);a.bezierCurveTo(x-5,y+29,x+6,y+40,x+3,y+rnd()*94);a.stroke()
    }
  });
  micro('metal','#d4d6d6',9,1.8);
  const pane=paint(256,256,(a,w)=>{
    a.fillStyle=gradient(a,w,[[0,'#688694'],[.4,'#334d5f'],[.77,'#426278'],[1,'#799197']]);a.fillRect(0,0,w,w);
    a.fillStyle='#142b39';a.fillRect(0,0,8,w);a.fillRect(w-6,0,6,w);a.fillRect(0,0,w,8);
    a.fillStyle='#ced9df40';a.fillRect(8,8,3,w);a.fillRect(0,w-4,w,4);
    a.fillStyle='#22323c';a.fillRect(0,w*.72,w,5);
    for(let i=0;i<120;i++){a.fillStyle='#d7eff809';a.fillRect(rnd()*w,0,rnd()*3,w)}
  });
  material('glass',pane,0xffffff,[1.46,3.55],{glass:true});
  material('glaze',pane,0xffffff,0,{glass:true});
  material('lit',paint(128,128,(a,w)=>{
    a.fillStyle=gradient(a,w,[[0,'#6c5743'],[.25,'#fee4a1'],[.4,'#ffcf81'],[1,'#956545']]);a.fillRect(0,0,w,w);
    a.fillStyle='#513f34aa';a.fillRect(0,0,6,128);a.fillRect(0,93,128,5)
  }),0xffffff,0,{unlit:true});
  material('lamp',null,0xffedc1,0,{unlit:true});
  material('stripe',paint(128,128,(a,w)=>{a.fillStyle='#ebe7dc';a.fillRect(0,0,w,w);noisy(a,w,45,true)}),0xffffff,0,{alphaTest:.55});
  material('cracks',paint(512,512,(a,w)=>{
    function crack(x,y,theta,n,len){
      a.beginPath();a.moveTo(x,y);
      for(let j=0;j<n;j++){
        theta+=range(-.61,.61);x+=Math.cos(theta)*len;y+=Math.sin(theta)*len;a.lineTo(x,y);
      }
      a.strokeStyle='#d3bfa95a';a.lineWidth=4;a.stroke();a.strokeStyle='#251f1fca';a.lineWidth=1.8;a.stroke()
    }
    for(let i=0;i<13;i++)crack(230+range(-90,90),rnd()*w,range(.45,2.48),10+rnd()*25,7);
  }),0xffffff,0,{transparent:true,depthWrite:false,opacity:.65});
  function sprite(name,stops,opt){
    const tex=paint(128,128,(a,w)=>{
      const g=a.createRadialGradient(64,64,0,64,64,64);stops.forEach(([v,c])=>g.addColorStop(v,c));a.fillStyle=g;a.fillRect(0,0,w,w)
    },false);
    material(name,tex,0xffffff,0,{unlit:true,transparent:true,depthWrite:false,...opt})
  }
  sprite('halo',[[0,'#ffffe8'],[.08,'#ffe4a5af'],[.26,'#ffb3464f'],[.6,'#ff9c3020'],[1,'#fa891400']],{blending:T.AdditiveBlending,side:T.DoubleSide});
  sprite('ao',[[0,'#19131b99'],[.28,'#21182762'],[.65,'#241a262a'],[1,'#21182200']],{opacity:.77});
  sky();
}
function sky(){
  const m=new T.ShaderMaterial({
    uniforms:{grain:{value:G.grain},time:G.time,day:G.day,overcast:G.cover,sunDir:G.sunDir},
    side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D grain;uniform float time,day,overcast;uniform vec3 sunDir;varying vec3 vDir;
    void main(){
      vec3 d=normalize(vDir),sun=normalize(sunDir);float h=max(d.y,0.);
      float theta=length(d-sun),gold=exp(-theta*2.75);
      vec3 sky=mix(vec3(1.,.792,.648),vec3(.37,.593,.805),smoothstep(.012,.44,h));
      sky=mix(sky,vec3(.139,.349,.58),smoothstep(.27,.96,h));
      sky+=gold*vec3(.52,.115,-.095);
      vec2 uv=d.xz/(h+.065)*vec2(.068,.093)+vec2(.31+time*.0005,.41);
      float cover=texture2D(grain,uv).r*.68+texture2D(grain,uv*2.65).r*.28+texture2D(grain,uv*8.).r*.13;
      float cloud=smoothstep(.474,.68,cover)*smoothstep(.004,.16,h);
      vec3 clouds=mix(vec3(1.,.68,.485),vec3(.995,.956,.947),smoothstep(.04,.49,h));
      clouds=mix(clouds,vec3(.54,.479,.583),smoothstep(.633,.865,cover)*.78);
      sky=mix(sky,clouds+gold*vec3(.4,.12,.008),cloud*.87);
      sky+=vec3(.44,.16,.02)*exp(-theta*6.)+vec3(.89,.52,.26)*exp(-theta*23.);
      sky=mix(sky,vec3(1.,1.,.941),1.-smoothstep(.014,.016,theta));
      sky=mix(vec3(.955,.792,.61),sky,smoothstep(-.11,.071,d.y));
      float noon=smoothstep(.25,.73,sun.y);
      sky=mix(sky,mix(vec3(.76,.87,.97),vec3(.22,.57,.91),smoothstep(.02,.64,h)),noon*(1.-cloud*.87)*smoothstep(.02,.16,theta));
      vec3 night=mix(vec3(.146,.218,.38),vec3(.025,.06,.162),smoothstep(.015,.5,h));
      vec2 st=floor(d.xz/(h+.21)*320.);
      float stars=step(.998,fract(sin(dot(st,vec2(15.73,3.91)))*453.125))*smoothstep(.06,.43,h);
      night+=stars*.67+vec3(1.,.95,.71)*(1.-smoothstep(.018,.02,theta))+.22*exp(-theta*10.);
      sky=mix(night,sky,day);
      sky=mix(sky,vec3(.66,.745,.824)*(.24+.76*day)+.14*cloud,overcast*(.73+cloud*.24));
      gl_FragColor=vec4(pow(max(sky,vec3(.001)),vec3(2.2)),1.);
      #include <colorspace_fragment>
    }`});
  const o=G.sky=new T.Mesh(new T.SphereGeometry(680,40,20),m);
  o.renderOrder=-100;o.frustumCulled=false;scene.add(o)
}
const signs=new Map();
function lettering(str,fg='#fff3d1',bg='',vertical=false,serif=false){
  const key=[str,fg,bg,vertical,serif].join('|');if(signs.has(key))return signs.get(key);
  const size=80;
  const t=paint(vertical?112:Math.min(str.length*103+36,1600),vertical?str.length*110+24:114,(a,w,h)=>{
    if(bg){a.fillStyle=bg;a.fillRect(0,0,w,h)}
    a.font='bold '+size+'px '+(serif?'"Kaiti SC",KaiTi,STKaiti,"Noto Serif CJK SC",serif':'"PingFang SC","Microsoft YaHei",sans-serif');
    a.textAlign='center';a.textBaseline='middle';a.fillStyle=fg;a.shadowColor='rgba(0,0,0,.52)';a.shadowBlur=3;a.shadowOffsetY=3;
    Array.from(str).forEach((s,i)=>a.fillText(s,vertical?w/2:(i+.5)*w/str.length,vertical?(i+.5)*h/str.length:h*.53))
  },false);
  const m=material('sign'+signs.size,t,0xffffff,0,{alphaTest:.3,unlit:true});m.userData.noShadow=true;signs.set(key,m);return m
}
Object.assign(G,{paint,noisy,gradient,measure,lettering});
})(H,THREE);
