'use strict';
(function(G,T){
const {PI,TAU,box,face,local,beam,batch,pole,block,flat,material,paint,lettering,tree,lamp,bench,bushes,scatter,detail}=G;
const sides=[-1,1],hw=PI/2;
G.loadSign=()=>new Promise(resolve=>{
  const f=new Image();
  f.onload=()=>{G.shopImage=f;resolve()};f.onerror=()=>resolve();f.src=G.signURL
});
// 将摊主照片上的两块原灯箱作为模型的独立纹理。
function banner(key,points,h){
  if(!G.shopImage)return lettering(key==='xiaoyu'?'小雨炸鸡爪':'炸鸡爪　炸翅尖　香酥鸡柳　香酥小酥肉','#971414','#fff9ea');
  const tex=paint(1024,h,(ctx,w)=>{
    const [x0,y0,x1,y1,x2,y2,x3,y3]=points;
    if(!G.signPixels){
      const c=G.canvas(1152,1536).getContext('2d');c.drawImage(G.shopImage,0,0);
      G.signPixels=new Uint32Array(c.getImageData(0,0,1152,1536).data.buffer)
    }
    const im=ctx.createImageData(w,h),dst=new Uint32Array(im.data.buffer);
    for(let j=0;j<h;j++){
      let v=j/h,sx=x0+(x3-x0)*v,ex=x1+(x2-x1)*v,sy=y0+(y3-y0)*v,ey=y1+(y2-y1)*v;
      for(let k=0;k<w;k++){
        const u=k/w;dst[j*w+k]=G.signPixels[Math.round(sx+(ex-sx)*u)+1152*Math.round(sy+(ey-sy)*u)]
      }
    }
    ctx.putImageData(im,0,0);if(key==='menu'){G.signPixels=null;G.shopImage=null;G.signURL=null}
  },false);
  material(key,tex,0xffffff,0,{unlit:true});return key
}
function stand(){
  const a=banner('xiaoyu',[54,256,1065,357,1059,579,63,539],252);
  const b=banner('menu',[101,997,1017,955,1011,1183,108,1270],284);
  const steel=0x999a97;
  local(-585,62,-hw,()=>{
    block(0,0,3.08,1.45,3.34);
    box('metal',0,1.186,0,3.07,.11,1.48,steel);
    box('metal',0,.715,0,2.97,.852,1.304,0x413933);
    box('metal',0,.722,.705,3.1,.864,.118,0x716858);
    face(b,0,.731,.77,3.06,.836);
    box('metal',0,2.478,0,3.27,.09,1.58,steel);
    box('metal',0,2.872,.585,3.35,.862,.37,0xb7ad92);
    face(a,0,2.874,.778,3.316,.818);
    face(a,0,2.874,.395,3.316,.818,PI);
    for(const s of sides){
      for(const t of sides){
        const x=1.49*s,z=t*.685;
        pole('metal',x,1.835,z,.032,1.255,steel);
        box('metal',x,.315,z,.076,.245,.096);
        batch('rod','metal',x,.244,z,.121,.084,.121,hw,0,0,0x28262a);
        batch('rod','metal',x,.244,z+.052*t,.065,.021,.065,hw,0,0,steel)
      }
      box('metal',0,2.397,.64*s,3.17,.061,.065,0xbfa887);
      pole('metal',s*.68,2.345,.273,.018,.252,0x6e5d40);
      pole('metal',s*.68,2.219,.273,.082,.088,0xc8a886);
      pole('lamp',s*.68,2.147,.273,.075,.084,0xffffcc);
      face('halo',s*.68,2.138,.313,.867,.867);
      flat('halo',s*.68,.25,1.05,1.35,1.254,0xec9740);
      flat('halo',s*.69,1.19,3.1,3.7,.155,0xb27e51)
    }
    box('metal',.81,1.283,0,.923,.123,.619,0xa3a091);
    box('metal',.82,1.35,0,.827,.024,.565,0x4b3325);
    for(let i=0;i<18;i++)batch('orb','wood',.82+Math.sin(i*7)*.325,1.379+i%4*.012,Math.cos(i*4.1)*.218,.079,.041,.051,0,i,.2,0xea8b35);
    for(let i=0;i<3;i++){
      pole('stone',-.59+i*.17,1.346,-.18,.073,.243,[0xe92918,0xeab64e,0xf4ecd5][i]);
      pole('metal',-.59+i*.17,1.494,-.18,.029,.057,0x333333)
    }
    for(let i=0;i<5;i++)pole('cement',-.98,1.26+i*.033,.19,.116,.042,0xffeed5);
    flat('ao',0,0,4.94,2.2,.14)
  });
  local(-584,76,-hw,()=>{
    box('metal',0,1.317,0,5.2,2.58,2.35,0x244778);block(0,0,5.25,2.5,3.8);
    box('glass',0,1.645,1.22,4.65,1.398,.127);
    box('wood',0,.96,1.43,5,.12,.67);
    for(let i=-6;i<=6;i++){
      box('cement',i*.403,2.74,1.467,.405,.125,1.28,i%2?0xfaba33:0xfff3de,0,.21);
      box('cement',i*.403,2.48,2.088,.405,.32,.081,i%2?0xfaba33:0xfff3de)
    }
    box('metal',0,3.345,0,5.43,.96,2.53,0x244672);
    face(lettering('小雨商店','#fff3b0'),0,3.345,1.28,3.43,.745);
    for(const s of sides)pole('metal',s*2.46,1.37,1.25,.052,2.74)
  })
}
function court(x,z,basket){
  (G.courts??=[]).push([x,z,basket]);
  const c=basket?0x548aa9:0x40886f;
  flat('rubber',x,z,19,34,.086,basket?0xc3d2eb:0xe3a982);
  flat('cement',x,z,15,28,.091,c);
  for(let s of sides){
    flat('stripe',x+7.44*s,z,.115,28,.098);flat('stripe',x,z+13.94*s,15,.12,.099);
    if(basket){
      flat('cement',x,z+s*11.4,5.1,5.13,.11,0xfc9960);
      pole('metal',x,1.96,z+14.55*s,.091,3.92,0x1e568a);
      block(x,z+14.55*s,.2,.2,4);
      beam('metal',[x,3.25,z+14.55*s],[x,3.6,z+13*s],.063,0x2466a8);
      box('cement',x,3.58,z+13*s,1.8,1.05,.12);
      batch(new T.TorusGeometry(.239,.022,5,22),'metal',x,3.15,z+12.68*s,1,1,1,hw,0,0,0xf04720)
    }else{
      flat('stripe',x,z+s*6.1,15,.11,.099);flat('stripe',x+s*5.7,z,.11,28,.099);
      pole('metal',x+s*7.21,.63,z,.063,1.26,0x456668)
    }
  }
  if(!basket){
    box('stripe',x,1.125,z,14.48,.046,.046);
    detail(58,()=>{for(let i=0;i<7;i++)box('metal',x,.114+i*.155,z,14.42,.026,.028,0x304452)},false)
  }
  flat('stripe',x,z,15,.1,.118)
}
function westMarket(){
  flat('slab',-582,72,42,130,.112,0xdacabb);G.roads.push([-582,72,42,130,'slab']);
  for(let i=0;i<10;i++){
    const z=12+i*13;
    if(z<52||z>85){tree(-598,z,10+i%4,i%2);lamp(-595,z,-hw)}
    if(i%2===0&&i!==8&&i!==4){tree(-574,z,9+i%4,i%3);lamp(-576,z+.83,-hw)}
    if(z!==64)bench(-573,z-2,-hw);
    flat('stone',-582,z,41,.44,.115,0x89705b);scatter(-578,z,23,6,24,.138)
  }
  for(let i=0;i<4;i++)flat('stone',-578.5-i*5,72,.31,130,.118,0x82775f);
  for(let z of [49,85]){
    bushes(-576,z,6,hw);tree(-583,z,8.5,1);bench(-580,z,hw)
  }
  for(let j=0;j<=16;j++){
    const z=50+j*2.22;
    beam('metal',[-598,5.17,z],[-575,5.17,z],.013,0x383833);
    if(j%3===0)for(let k=0;k<12;k++){
      pole('lamp',-597+k*1.97,5.076,z,.071,.122);
      face('halo',-597+k*1.97,5.06,z,.73,.73,hw)
    }
  }
  for(const s of sides){
    box('stone',-590,2.36,s*9.67,5.1,4.72,1.89);block(-590,s*9.67,5.1,1.89,5);
    box('metal',-591,4.87,s*9.67,6.41,.37,2.65,0x414550)
  }
  face(lettering('河北师范大学','#a62418'),-592.57,2.52,9.65,1.71,.59,-hw);
  stand();
  for(let i=0;i<7;i++)for(let j=0;j<2;j++)court(-478+i*20,98+j*35,i>=5);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)court(321+i*21,-294+j*37,true);
  for(let i=0;i<5;i++){
    tree(-484+i*26,155,11,i%3);lamp(-480+i*26,152,PI);
    tree(541+i*17,-244,11+i%4,1);tree(541+i*17,-185,12,2)
  }
  // 西南侧小操场及西区绿地
  for(let s of sides){
    batch('disc','rubber',-339,.054,255+s*26,13.8,1,13.8);
    batch('disc','grass',-339,.066,255+s*26,10.2,1,10.2);
  }
  flat('rubber',-339,255,27.6,52,.058);flat('grass',-339,255,20.4,52,.069);
  for(let [x,z] of [[-270,-110],[310,-233],[567,-235],[-278,-295]]){
    flat('paving',x,z,6,80,.071);flat('paving',x,z,68,6,.073);
    for(let i=0;i<16;i++){
      const t=TAU*i/16;
      if(i%4!==0)tree(x+Math.sin(t)*25,z+Math.cos(t)*33,8+i%6,i%3)
    }
    for(let s of sides){bench(x+s*12,z-4);lamp(x+s*19,z-4)}
  }
  for(let i=0;i<6;i++)tree(300+i*9,311,10,1);
  for(let i=0;i<4;i++)box('stone',-148, .19+i*.29,192,3.4-i*.42,.32,3.4-i*.42);
  pole('metal',-148,2.016,192,.32,1.74,0x74583d);
  batch('orb','metal',-148,3.13,192,.33,.42,.337,0,0,0,0x7d6143);
  block(-148,192,2.78,2.78,3.6);
}
G.westMarket=westMarket
})(H,THREE);
