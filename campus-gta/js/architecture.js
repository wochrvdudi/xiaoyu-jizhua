'use strict';
(function(G,T){
const {rnd,range,clamp,PI,TAU,V,color,paint,material,lettering,box,block,local,world,batch,face,flat,pole,beam,detail,bench,scene}=G;
const iron=0x41474a,bronze=0x725344,cream=0xece3d5;
const sides=[-1,1];
function record(title,w,d,h){
  const mid=world(0,0,0),p=world(w/2,0,d/2);
  G.structures.push({title,x:mid.x,z:mid.z,w:2*Math.abs(mid.x-p.x),d:2*Math.abs(mid.z-p.z),h})
}
function entry(name,w,z,depth,y,high,kind){
  const lib=kind==='library',dine=kind==='food',dorm=kind==='dorm',main=kind==='main';
  const hw=w/2,z0=z-depth;
  const p=world(0,0,z),n=world(0,0,z+1).sub(p);
  G.doors.push({name,x:p.x,z:p.z,nx:n.x,nz:n.z,depth,hw,y,high,lib});
  detail(85,()=>{
    box('floor',0,y-.037,z-depth/2,w,.114,depth+.8);
    box('cement',0,y+high,z-depth/2,w,.15,depth,0xf5f0e7);
    box('stone',0,y+high*.5,z0, w,high,.24);
    for(const s of sides){
      box('stone',s*(hw-.02),y+high*.5,z-depth/2,.16,high,depth);
      box('wood',s*(hw-.14),y+.62,z-depth/2,.14,1.14,depth,0xceb18b);
      for(let i=1;i<4;i++)box('metal',s*(hw-.07),y+3.25,z-depth*i/4,.21,5.4,.11,bronze);
      for(let i=0;i<(lib?3:2);i++){
        pole('cement',s*(hw-1.38),y+high/2,z-2.65-i*4.7,.29,high,cream);
        pole('metal',s*(hw-1.38),y+.26,z-2.65-i*4.7,.34,.44,bronze);
        block(s*(hw-1.38),z-2.65-i*4.7,.56,.56,high,y);
      }
      for(let j=0;j<3;j++){
        const zz=z-2.4-j*(depth-4)/3;
        box('lamp',s*w*.238,y+high-.117,zz,1.53,.06,.31);
        flat('halo',s*w*.238,zz,6.5,5.6,y+.035,0x806845)
      }
      for(let k=0;k<2;k++){
        const xx=s*(hw-1.23),zz=z-1.21-k*(depth-3);
        pole('cement',xx,y+.27,zz,.29,.5,0x554538);
        for(let j=0;j<4;j++)face('leaves0',xx,y+.95,zz,1.27,1.69,j*.91,0x82aa52,.1)
      }
    }
    const signText=lib?'河 北 师 范 大 学 图 书 馆'.replaceAll(' ',''):dine?'学生餐厅':main?'求真知　怀天下':name;
    const signW=Math.min(w*.71,signText.length*1.25);
    box('wood',0,y+2.69,z0+.165,signW+1,1.72,.14,0xa88060);
    face(lettering(signText,'#ffe2a2','',false,true),0,y+2.7,z0+.244,signW,1.07);
    box('wood',0,y+.54,z0+2.17,w*.51,1.08,1.12,0xcaaf87);
    box('stone',0,y+1.125,z0+2.17,w*.53,.114,1.22);
    box('lamp',0,y+.94,z0+2.734,w*.485,.042,.02);
    block(0,z0+2.17,w*.51,1.12,1.25,y);
    if(dine){
      for(let i=-2;i<=2;i++){
        box('metal',i*2.09,y+1.54,z0+2.57,.054,.88,.05,iron);
        box('metal',i*2.09,y+1.197,z0+2.02,.91,.09,.64);
      }
      for(const s of sides)for(let j=0;j<2;j++){
        const xx=s*4.38,zz=z-3.55-j*3.79;
        box('stone',xx,y+.77,zz,2,.11,1.05);box('metal',xx,y+.39,zz,.24,.78,.27,iron);
        for(let a of sides)for(let b of sides){
          pole('metal',xx+a*.6,y+.25,zz+b*.86,.06,.46,iron);
          pole('cement',xx+a*.6,y+.484,zz+b*.86,.254,.08,0xf4a04e)
        }
        block(xx,zz,2,1.95,.87,y)
      }
    }else{
      for(let s of sides)for(let j=0;j<2;j++){
        const xx=s*(hw-2.58),zz=z-3.49-j*3.15;
        if(lib||dorm){
          box('wood',xx,y+1.18,zz,.66,2.26,2.85);
          for(let a=0;a<5;a++){
            box('wood',xx,y+.14+a*.45,zz,.78,.068,2.93);
            if(lib)for(let b=0;b<18;b++)box('cement',xx,y+.36+a*.45,zz-1.28+b*.148,.74,range(.27,.42),.135,[0x89352b,0x4e5f6c,0xc39152,0x2b5058,0xc7b184][(a+b)%5]);
            else for(let b=-2;b<=2;b++)box('metal',xx,y+.33+a*.45,zz+b*.55,.705,.381,.533,0xb4b3a6)
          }
          block(xx,zz,.79,2.92,2.43,y)
        }else local(xx,zz,-s*PI/2,()=>bench(0,0),y);
      }
      for(const s of sides){
        box('metal',s*1.28,y+1.43,z0+2.19,.87,.53,.072,iron);
        pole('metal',s*1.28,y+1.2,z0+2.19,.05,.45,iron);
        if(lib)for(let j=0;j<3;j++){
          const xx=s*(1.76+j*1.13);
          box('metal',xx,y+.5,z-4,.31,1,1.55,0xb1b3b4);
          box('lamp',xx,y+1.02,z-3.54,.2,.035,.27,0x7effb9);block(xx,z-4,.3,1.6,1,y)
        }
      }
    }
  });
  block(0,z0,w,.42,high,y);
  for(let s of sides){
    block(s*hw,z-depth/2,.29,depth,high,y);
    const opening=lib?2.98:2.06;
    const panelW=hw-opening,xx=s*(opening+panelW/2);
    block(xx,z,panelW,.36,high,y);
    box('glass',xx,y+1.69,z,panelW,3.37,.17,0xaea99e);
    for(let k=0;k<=3;k++)box('metal',s*(opening+panelW*k/3),y+1.74,z+.105,.089,3.48,.151,iron);
    box('metal',s*opening,y+1.74,z,.23,3.48,.42,0xab9a7b);
    box('metal',s*(opening-.16),y+1.35,z,.05,1.38,.079,0xeed39a)
  }
  block(0,z,w,.41,Math.max(.3,high-3.32),y+3.32);
  box('metal',0,y+3.44,z,w,.198,.44,iron);
  if(high>3.55)box('glass',0,y+3.51+(high-3.51)/2,z,w,high-3.51,.22);
  box('cement',0,y+3.62,z+.84,lib?11:w+.14,.18,2.68,0xbab2a2);
  box('lamp',0,y+3.512,z+2.09,lib?10.8:w-.12,.058,.066);
  for(let s of sides)beam('metal',[s*(lib?4.3:hw-.78),y+4.32,z],[s*(lib?4.3:hw-.78),y+3.74,z+2.08],.027,iron)
}
function facade(x,z,w,floors,fh,kind,skip=0){
  const library=kind==='library',dorm=kind==='dorm',main=kind==='main',food=kind==='food',tower=kind==='high';
  const cols=Math.max(2,Math.floor(w/(library?1.9:dorm?3.58:main?2.54:3.94)));
  const cw=w/cols,h=fh*floors;
  if(tower){
    const low=skip?fh:.4;
    face('glass',x,(h+low-.4)*.5,z+.012,w-.36,h-low-.4,0,0xd5e9f9);
    if(skip)for(const s of sides){
      const sw=w*.5-.18-skip;
      face('glass',x+s*(skip+sw*.5),(fh+.4)*.5,z+.012,sw,fh-.4,0,0xd5e9f9)
    }
    for(let i=0;i<cols;i++){
      const dx=-w/2+cw*i,bot=skip&&Math.abs(dx)<skip+.22?fh:0;
      box('metal',x+dx,(h+bot)/2,z+.156,.43,h-bot+.24,.3,0xbab4a8)
    }
    return
  }
  for(let i=0;i<cols;i++){
    const xx=x-w/2+cw*(i+.5);
    const broad=food||main&&Math.abs(xx-x)<w*.237||i%7===0&&!library&&!dorm;
    const ww=cw*(library?.666:dorm?.75:broad?.953:main?.5:.65);
    const start=skip&&Math.abs(xx)<skip+ww/2?1:0;
    if(library){
      box('glass',xx,1.36+2*fh,z+.022,ww,fh*3.57,.12);
      face('glaze',xx,h-fh*.52,z+.071,ww*.9,fh*.61);
      detail(190,()=>box('stone',xx+cw*.47,2*fh+1.33,z+.24,cw*.29,fh*3.64,.49,0xe5e2df));
      continue
    }
    if(main&&!broad&&i%2===1)detail(122,()=>box('brick',xx-cw*.48,h/2,z+.167,.34,h-.94,.48,0xdedbd9));
    for(let j=start;j<floors;j++){
      const y=fh*(j+.5)+.066,hh=fh*(dorm?.626:broad?.775:.623);
      const warm=rnd()<(dorm?.17:food?.29:.069);
      const tint=warm?0xffe5c1:color([0xf0ece2,0xd2d9e3,0x899ba9,0xbdc2c8][(rnd()*4)|0]);
      detail(230,()=>face(warm?'lit':'glaze',xx,y,z+.103,ww,hh,0,tint),false);
      detail(82,()=>{
        box('cement',xx,y-hh/2,z+.169,ww+.14,.089,.44,0xc4bfb2);
        box('metal',xx+ww*.49,y,z+.134,.076,hh,.11,iron);
        if(ww>1.86)box('metal',xx-.14,y,z+.124,.043,hh,.066,iron);
        if(dorm){
          box('cement',xx,y-.99,z+.39,ww+.27,.146,.99,0xdad2c6);
          box('metal',xx,y-.182,z+.84,ww+.18,.055,.055,0x3d4847);
          for(let k=-2;k<=2;k++)box('metal',xx+k*ww/4,y-.57,z+.84,.032,.82,.035,0x303437);
          if((i+j)%3===1)box('cement',xx+.98,y-.64,z+.43,.66,.48,.33)
        }
      },false);
    }
  }
}
function building(name,x,z,w,d,n,rot=0,kind='campus'){
  const dorm=kind==='dorm',main=kind==='main',food=kind==='food',high=kind==='high';
  const fh=main?4.85:dorm?3.24:food?5.55:4.06,h=fh*n;
  const bw=Math.min(w*.77,food?23:dorm?11:main?17:12.6),depth=Math.min(d-.52,food?16:dorm?9.35:11.45);
  const front=d/2,side=(w-bw)/2;
  const shell=dorm||high?'stone':'brick',tint=dorm?0xddd0c2:food?0xd5b5a6:main?0xccc9c6:0xe6e2de;
  local(x,z,rot,()=>{
    record(name,w,d,h);
    for(let s of sides){
      const xx=s*(bw+side)*.5;
      box(shell,xx,h/2,0,side,h,d,tint);block(xx,0,side,d,h);
      local(s*w/2,0,s*PI*.5,()=>facade(0,0,d,n,fh,kind))
    }
    box(shell,0,(h+fh)/2,0,bw,h-fh,d,tint);
    box(shell,0,fh*.5,-depth/2,bw,fh,d-depth,tint);block(0,-depth/2,bw,d-depth,h);
    box('cement',0,h+.22,0,w+.31,.46,d+.31,0xa6a19a);
    box('brick',-w*.28,h+.83,-d*.24,w*.22,1.6,d*.36,0xc1b7ad);
    facade(0,front,w,n,fh,kind,bw*.5);
    local(0,-front,PI,()=>facade(0,0,w,n,fh,kind));
    for(let j=1;j<n;j++){
      if(main||food||dorm)box('cement',0,j*fh,front+.155,w,.31,.39,main?0xece8e3:0xc2b09f);
      if(main)box('cement',0,j*fh,-front-.16,w,.28,.36,cream)
    }
    if(main){
      for(let s of sides){
        for(let q of [.242,.47])box('brick',s*w*q,h*.5,front+.43,1.19,h+.54,1.15,0xb1afae);
        box('cement',s*w*.36,h-1.42,front+.51,w*.23,.24,1.25);
      }
      box('brick',0,h-.51,front+.68,w,1.84,1.52,0xb5b2af);
      if(w>70){
        for(const s of sides){
          const xx=s*(w*.393);
          for(const u of [-1,1])box('brick',xx+w*.092*u,h*.5,front+.95,.85,h+.65,2.23,0xa6a4a4);
          for(let j=1;j<4;j++){
            box('glass',xx,4.85*j+2.23,front+.315,w*.176,3.93,.23,0x81959c);
            box('stone',xx,4.85*j,front+.82,w*.184,.94,1.65,0xefefea);
          }
          box('stone',xx,h-1.76,front+1.11,w*.182,.33,1.95);
          const cx=s*(w/2-.762);
          box('glass',cx,h*.5+.42,front+.354,1.56,h+.58,1.61,0xadbac3);
        }
      }
    }
    if(food){
      for(let s of sides)for(let j=0;j<6;j++)box('brick',s*(bw*.5+1+j*4.6),h*.5,front+.5,.75,h+1,1.32,0xad7763);
      box('metal',0,h+.72,front+.9,w+1,.4,2.4,0xa9a298)
    }
    if(kind==='music'){
      for(let j=0;j<6;j++)box('cement',w*(-.445+j*.17),h*.58,front+.27,.87,h*.8,.61,0xb23c2b);
    }
    entry(name,bw,front,depth,.123,fh-.05,kind);
    let signH=main?1.56:food?1.64:1.07,signW=Math.min(name.length*signH*1.44,w*.77);
    if(name){
      const boardY=name==='时光美食文化街'?7.13:4.51;
      if(!main)box('metal',0,boardY,front+.24,signW+.94,signH+.35,.49,food?0x9e3e28:0x31444b);
      detail(214,()=>face(lettering(name,main?'#fff9e8':'#ffe4ac'),main?w*.184:0,main?h-.49:boardY,front+(main?1.57:.534),signW,signH))
    }
    flat('slab',0,front+3,bw+3,7.9,.109);
    flat('ao',0,front+.32,w+8,3.55,.116);
    for(let s of sides)flat('ao',s*w*.5,0,3.7,d+2,.103)
  })
}
function library(){
  const w=124,h=25.75,wx=42.6;
  local(-240,0,PI*.5,()=>{
    record('图书馆',w,98,h);
    for(let s of sides){
      let xx=s*(w-wx)*.5;
      box('stone',xx,h*.5,0,wx,h,98);
      block(xx,0,wx,98,h);
      facade(xx,49,wx,5,h/5,'library');
      local(s*w/2,0,s*PI/2,()=>facade(0,0,98,5,h/5,'library'));
      box('stone',s*12.57,h*.5,49,2.68,h,2.72);
      block(s*12.57,49,2.68,2.72,h);
      box('stone',s*19.06,h*.41,49.52,4.98,h*.82,1.56);
      box('stone',s*13.67,1.53,45,11.43,3.06,14);
      block(s*15.48,45,7.01,14,3.05);
      box('stone',s*12.18,1.7,55,.67,3.4,11.81,cream,0,.25);
      block(s*12.18,55,.67,11.81,3.2);
    }
    face(lettering('图书馆','#484642','',true,true),-19.21,15.35,50.351,2.63,8.09);
    box('stone',0,h-.91,49,41,1.82,2.8);
    box('stone',0,h*.5,-14,39,h,70);block(0,-14,39,70,h);
    local(0,-49,PI,()=>facade(0,0,123.8,5,h/5,'library'));
    for(let s of sides){
      box('stone',s*15.58,h*.5,29,7.66,h,17);
      block(s*15.58,29,7.66,17,h);
      for(let k=0;k<3;k++){
        const a=(k+.5)*.3,xx=s*(11.55+Math.sin(a)*8.5),zz=39.6+Math.cos(a)*8.5-8.5;
        box('glass',xx,13.4,zz,2.65,20.3,.29,0x9faeb9,s*a)
      }
    }
    box('cement',0,24.36,32,39,.75,27);
    for(let j=0;j<5;j++)box('metal',0,7.09+j*3.99,39.96,23.8,.145,.24,iron);
    for(let j=-4;j<=4;j++)box('metal',j*2.47,15.39,39.96,.135,16.64,.18,iron);
    const n=20,top=3.27;
    for(let i=0;i<n;i++){
      const yy=.105+(i+1)*(top-.105)/n;
      box('slab',0,yy/2,60.6-i*.48,23.7,yy,.49,0xf8f6ed);
      box('cement',0,yy-.03,60.86-i*.48,23.72,.055,.039)
    }
    box('slab',0,top/2,45.46,23.68,top,11.66);
    entry('图书馆',23.4,39.63,18.4,top,20.76,'library');
    for(let s of sides)for(let j=0;j<3;j++){
      const zz=44+j*3;
      pole('metal',s*10.43,top+.54,zz,.04,1.04,iron);
      box('metal',s*10.43,top+1.03,zz,.071,.065,3.06,iron)
    }
    G.surfaces.push((x,z)=>Math.abs(z)<11.9&&x>=-219.1&&x< -179.13?Math.min(top+.022,.13+Math.ceil((-179.13-x)/.48)*(top-.105)/20):0);
    pole('metal',-27,8.7,65,.097,17.4,0xaaaaab);
    box('cement',-25.1,16.16,65,3.8,2.46,.055,0xbe2116);
    flat('slab',0,76,104,54,.094)
  })
}
function clockTower(){
  const clk=paint(384,384,(a)=>{
    a.translate(192,192);
    a.fillStyle='rgba(85,76,59,.11)';a.beginPath();a.arc(0,0,180,0,TAU);a.fill();
    for(let j=0;j<60;j++){
      const major=j%5===0;a.fillStyle=major?'#373733':'#847b6d';a.fillRect(major?-5:-2,-177,major?10:4,major?21:9);
      if(major){a.fillStyle='#ffedc7';a.fillRect(-4,-176,8,26)}
      a.rotate(TAU/60)
    }
    for(let [ang,l] of [[5.48/12,105],[.81,150]]){
      a.save();a.rotate(TAU*ang);a.fillStyle='#3e392e';a.fillRect(-7,-l,14,l+22);a.fillStyle='#fff2c4';a.fillRect(-6,-l+3,12,l+11);a.restore()
    }
    a.fillStyle='#ead3a4';a.beginPath();a.arc(0,0,14,0,TAU);a.fill()
  },false);
  material('clock',clk,0xffffff,0,{transparent:true,unlit:true,depthWrite:false});
  for(let i=0;i<4;i++)local(0,0,i*PI/2,()=>{
    box('stone',3.23,3.47,3.23,1.71,6.94,1.71,0xc3c1c0);
    block(3.23,3.23,1.71,1.71,8.61);
    box('stone',3.38,3.65,3.38,1.21,7.36,1.21,0xc7c5be,0,-.069,-.069);
    box('metal',0,6.63,3.59,4.72,.2,.41,0x484848);
    box('stone',0,8.23,3.52,5.96,3.19,.37,0xb4ad9e,0,-.26);
    for(let j=0;j<5;j++)box('metal',0,6.89+j*.62,3.99-j*.16,5.04,.038,.055,0x665c4d);
    box('stone',2.98,8.17,3.55,.56,3.47,.68,0xc4c5c3,0,-.26);
    for(let j=-2;j<=2;j++)for(let k=0;k<5;k++){
      box('metal',j*.99,12.13+k*.995,3.064,.51,.51,.12,0x373c40);
      box('glass',j*.99,12.13+k*.995,3.129,.29,.29,.012,0x35383a)
    }
    face('clock',0,21.45,3.273,4.63,4.63);
    for(let s of sides){
      box('metal',s*2.55,21.55,3.145,.31,5.91,.36,0x565755);
      box('glass',s*2.54,21.55,3.337,.166,5.73,.045);
    }
    for(let j=0;j<4;j++)box('metal',0,19+j*1.64,3.135,5.71,.065,.19,0x6e6559);
    for(let i=0;i<14;i++){
      const y=26+i*1.02,ww=5.84-i*.31;
      box('glaze',0,y,ww/2,ww,1.067,.128,0x96c7c4,0,-.15);
      box('metal',0,y+.493,ww/2-.07,ww+.07,.109,.179,0x42545a);
      for(let k=-3;k<=3;k+=2)box('metal',ww*k/6,y,ww/2+.135,.155,1.09,.126,0x3d4849,0,-.147,.051*k)
    }
  });
  box('stone',0,16.08,0,6.18,19.18,6.18,0xbdb9b0);
  box('metal',0,25.68,0,6.17,.34,6.17,0x635c4f);
  box('metal',0,39.96,0,1.78,.33,1.78,iron);
  for(const y of [9.93,18.46,24.32])box('metal',0,y,0,6.39,.109,6.39,0x777168);
  for(let j=0;j<12;j++){
    const r=7.5+j*2.2;
    const geo=new T.RingGeometry(r,r+.36,128).rotateX(-PI/2);
    const band=new T.Mesh(geo,G.mats.metal.clone());band.material.color.set(0xa79d90);band.position.y=.121;band.receiveShadow=true;scene.add(band)
  }
  batch('disc','slab',0,.103,0,33.54,1,33.54);
  for(let s of sides)for(let j=-2;j<=2;j++)if(j!==0){
    box('stone',j*3.3,.46,s*38.2,1.06,.82,1.01,0xd3cbc0);block(j*3.3,s*38.2,1.06,1.01,.9)
  }
}
function eastGate(){
  const cx=678;
  local(cx,0,PI*.5,()=>{
    const mid=5.4,outer=24.6,inner=22.34,span=Math.acos(-mid/outer),parts=86;
    const coords=[],uv=[],idx=[];
    for(let j=0;j<=parts;j++){
      const theta=-span+2*span*j/parts;
      for(let k=0;k<8;k++){
        const r=[outer,inner,inner,inner,inner,outer,outer,outer][k];
        coords.push(Math.sin(theta)*r,mid+Math.cos(theta)*r,(k===0||k===1||k===2||k===7)?2.48:-2.48);
        uv.push(j/6,k%2);
      }
      if(j<parts)for(let k=0;k<8;k+=2){
        const a=j*8+k;idx.push(a,a+1,a+8,a+8,a+1,a+9)
      }
      if(j%2===0)for(let s of sides)
        beam('metal',[inner*Math.sin(theta),mid+inner*Math.cos(theta),s*2.51],[outer*Math.sin(theta),mid+outer*Math.cos(theta),s*2.51],.018,0x9d8d7d)
    }
    const arch=new T.BufferGeometry();arch.setAttribute('position',new T.Float32BufferAttribute(coords,3));arch.setAttribute('uv',new T.Float32BufferAttribute(uv,2));arch.setIndex(idx);arch.computeVertexNormals();
    const archMat=new T.MeshLambertMaterial({map:G.mats.cement.map,side:T.DoubleSide,color:0xfaf5eb});archMat.name='arch';batch(arch,archMat,0,0,0,1,1,1);
    record('东门',48,5,30);
    for(let s of sides){
      block(s*22.98,0,2.62,5.06,30);
      box('stone',s*23,.48,0,3.39,.93,6.13);
      box('cement',s*23.92,.63,31,1.15,1.22,56,0xd1cec7);
      for(let j=0;j<32;j++)box('metal',s*23.92,1.14,j*1.72+4,1.26,.28,.24,0x747574);
      for(let j=0;j<25;j++)for(let f of [1,-1]){
        const xx=s*(f>0?19:18.55),zz=6+j*1.8;
        if(f===1){
          pole('metal',xx,.53,zz,.062,1.08);
          box('metal',xx,.963,zz,.079,.085,1.81,0xe1e2dc);
          box('metal',xx,.295,zz,.083,.069,1.81);
        }else for(let k=1;k<=5;k++)pole('metal',s*19,.63,zz+k*.3,.021,.64)
      }
      for(let j=0;j<6;j++){
        const xx=s*(9.3+1.75*j);
        pole('metal',xx,.458,2,.128,.87,iron);
        pole('lamp',xx,.737,2,.129,.073,0xffca48)
      }
    }
    box('stone',0,1.44,-8,16.3,2.83,1.23,0xfff9e2);
    block(0,-8,16.31,1.26,3.06);
    face(lettering('河北师范大学','#952118','',false,true),0,1.83,-7.357,14.73,1.75);
    const plaque=paint(1024,94,(a,w,h)=>{
      a.fillStyle='#703224';a.font='bold 69px Georgia, serif';a.textAlign='center';a.fillText('HEBEI NORMAL UNIVERSITY',512,73,1000)
    },false);
    material('gateLatin',plaque,0xffffff,0,{unlit:true,alphaTest:.28});
    face('gateLatin',0,.619,-7.36,12.98,.64);
    box('stone',0,.206,-8,16.94,.406,1.62);
    for(let j=-4;j<=4;j++)for(let i=0;i<2;i++)box('stripe',j*5+i*2.48,.11,46.55,.103,.008,10.1,0xf8be41,i?-.684:.684);
    for(let j=-22;j<=22;j++)box('stripe',j,.08,54,.54,.012,4.72);
    for(let j=-3;j<=3;j++){
      const xx=j*1.79;
      pole('metal',xx,.255,41,.18,.45,0xca3822,'trunk');
      pole('stripe',xx,.43,41,.116,.09);pole('metal',xx,.557,41,.098,.19,0xcc301c,'trunk')
    }
  })
}
Object.assign(G,{building,library,clockTower,eastGate,entry,record,facade});
})(H,THREE);
