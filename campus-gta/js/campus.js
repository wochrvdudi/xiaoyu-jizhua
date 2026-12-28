'use strict';
(function(G,T){
const {PI,TAU,V,clamp,rnd,range,scene,color,material,lettering,paint,world,local,block,box,flat,face,pole,detail,beam,batch,building,tree,bushes,bench,lamp,scatter}=G;
const side=[-1,1],hw=PI/2;
const bounds={l:-595,r:746,n:-395,s:361};
// 四方广场为原点，东为 +x，南为 +z。图一中摊位与西门同在街区西侧。
const points=[
 {key:'stall',name:'小雨炸鸡爪',x:-588.45,z:63.83,yaw:-1.575,pitch:.023,px:-585,pz:62,r:13},
 {key:'gate',name:'东门',x:734,z:10.7,yaw:1.545,pitch:-.026,px:678,pz:0,r:64},
 {key:'square',name:'四方广场',x:1.6,z:-75.5,yaw:PI-.022,pitch:-.022,px:0,pz:0,r:66},
 {key:'library',name:'图书馆',x:-119,z:.2,yaw:hw,pitch:.068,px:-239,pz:0,r:64},
 {key:'class',name:'公共教学楼',x:70,z:25,yaw:PI,pitch:-.075,px:70,pz:75,r:40},
 {key:'walk',name:'北洋路',x:349,z:16.7,yaw:hw,pitch:.084,px:351,pz:0,r:139},
 {key:'lake',name:'洗月湖',x:-265,z:94,yaw:2.32,pitch:.128,px:-282,pz:119,r:43},
 {key:'dorm',name:'崇实园',x:225,z:186,yaw:PI,pitch:-.1,px:192,pz:293,r:49},
 {key:'food',name:'第一餐厅',x:0,z:184,yaw:PI,pitch:.015,px:2,pz:273,r:54},
 {key:'track',name:'凌云运动场',x:-443,z:237,yaw:1.97,pitch:.078,px:-440,pz:270,r:94},
 {key:'eastField',name:'御风运动场',x:466,z:-166,yaw:.26,pitch:.086,px:457,pz:-236,r:95},
 {key:'north',name:'北门',x:9,z:-382,yaw:PI+.14,pitch:.036,px:0,pz:-347,r:51},
 {key:'garden',name:'听枫林',x:192,z:107,yaw:PI+.02,pitch:.07,px:221,pz:129,r:39},
 {key:'shop',name:'小雨商店',x:-589,z:76,yaw:-hw,pitch:.06,px:-583,pz:76,r:8},
 {key:'west',name:'西门',x:-592,z:0,yaw:-hw,pitch:.01,px:-585,pz:0,r:29},
 {key:'tennis',name:'网球场',x:-431,z:90,yaw:PI,pitch:.09,px:-431,pz:113,r:33},
 {key:'basket',name:'篮球场',x:337,z:-156,yaw:0,pitch:.085,px:337,pz:-213,r:31},
 {key:'qizhi',name:'启智园',x:-462,z:-105,yaw:PI,pitch:-.06,px:-460,pz:-100,r:36},
 {key:'honest',name:'诚朴园',x:-103,z:186,yaw:PI,pitch:-.07,px:-164,pz:265,r:46}
];
function pave(x,z,w,d,y=.065,m='paving',c=0xffffff){
  flat(m,x,z,w,d,y,c);G.roads.push([x,z,w,d,m])
}
function road(x,z,len,w,rot=0,axis=false){
  const ns=Math.abs(rot)>.2;
  G.roads.push([x,z,ns?w:len,ns?len:w,'asphalt']);
  local(x,z,rot,()=>{
    flat('asphalt',0,0,len,w,ns?.031:.041);
    for(let s of side){
      flat('stripe',0,s*(w*.5-.37),len,.093,.057,0xe3e2d6);
      box('cement',0,.078,s*(w*.5+.077),len,.156,.23,0xbcbdb6);
      flat('paving',0,s*(w*.5+1.64),len,3.12,.071,0xe5daca)
    }
    detail(130,()=>{
      for(let i=-len/2+2;i<len/2-2;i+=6)flat('stripe',i,0,3,.125,.052,axis?0xf5f0da:0xf6d070);
      for(let i=-len/2+1;i<len/2;i+=9)flat('cracks',i,range(-w*.29,w*.29),range(2.4,4.9),3.2,.062,0xffffff,rnd()*TAU)
    },false)
  })
}
function cross(x,z,w,rot=0){
  local(x,z,rot,()=>{for(let i=-w/2+.51;i<w/2;i+=.91)flat('stripe',0,i,4.2,.49,.083,0xedeae3)})
}
function avenue(){
  const breaks=[163,251,325,481,601];
  for(let s of side){
    road(402,s*16.25,504,10.35,0,true);
    road(s*16.2,-204,315,10.6,hw,true);
    for(let b of breaks)cross(b-9,s*16.25,10.1);
    for(let z of [-76,-185,-307])cross(s*16.2,z,10.45,hw)
  }
  for(let [a,b] of [[169,242],[261,316],[334,469],[493,592],[610,652]]){
    const q=(a+b)*.5;
    for(let s of side)box('cement',q,.119,s*7.69,b-a,.238,.32);
    for(let x=a+3;x<b-2;x+=9.7){
      tree(x,range(-3,3),range(8,14),rnd()<.46?1:0);
      if(rnd()<.47)bushes(x,5.89,7,0,1,0xa5a636)
    }
  }
  for(let s of side){
    for(let i=0;i<55;i++){
      const x=169+i*9.47;
      if(breaks.some(a=>Math.abs(a-x)<9.9))continue;
      tree(x,26.03*s,range(10.7,14.4),i%8===2?1:2);
      if(i%3===0)lamp(x,s*22.3,s>0?PI:0,true);
      if(i%6===1)bench(x+3,s*24.1,s>0?PI:0)
    }
    for(let z=-54,i=0;z>=-328;z-=9.4,i++){
      if([-95,-185,-311].some(t=>Math.abs(z-t)<8))continue;
      tree(s*25.98,z,range(10.5,15),i%5===2?1:2);
      if(i%3===0)lamp(s*22.26,z,-s*hw,true);
      if(z< -98)tree(5.13*s,z,range(7,12),i%4===1?1:0)
    }
  }
  pave(0,-201,5.4,306,.08);pave(0,-72,15.65,62,.079);
  for(let i=0;i<3;i++)for(let s of side){
    const z=-85+i*13;tree(s*8.4,z,11.8+i,1,i===1?0xffba24:i===2?0xffcd3a:0x9ab23b);
    bushes(s*8.5,z,6,hw,.79);scatter(6.8*s,z,6,14,58,.094)
  }
  for(let [z,x1,x2] of [[-316,-579,258],[-189,-324,26],[-131,276,598],[184,-330,267],[343,-595,305],[0,-607,-312],[-19,149,167]])road((x1+x2)/2,z,x2-x1,8);
  for(let [x,a,b] of [[-323,-346,327],[-146,-307,-62],[193,-318,-199],[164,31,181],[266,-327,344],[522,110,332],[67,185,343],[-58,185,343],[304,-319,-132],[-588,0,347],[-499,-305,0]])road(x,(a+b)/2,b-a,8.3,hw);
  for(let k of breaks.slice(0,-1))pave(k,0,14,23,.058);
  road(691,0,107,45,0,true);
  box('grass',701,.163,0,28,.248,13);
  for(let s of side)box('stripe',701,.23,s*6.64,28,.28,.28,0xffb61d);
  for(let i=0;i<14;i++){
    const a=PI*i/13;
    box('stripe',715+Math.sin(a)*5.67,.25,Math.cos(a)*6.44,1.49,.25,.31,0xffb618,a);
    flat('grass',715+Math.sin(a)*2.84,Math.cos(a)*6.24,Math.sin(a)*5.66+.35,1.59,.23)
  }
  for(let s of side){
    for(let i=0;i<3;i++)tree(657-i*7,s*4,8.4+i,2);
    for(let j=0;j<7;j++)tree(661+j*11,s*30.8,range(10,16),j%3===0?1:0);
    for(let j=0;j<9;j++)lamp(657-j*23,s*22,s>0?PI:0,true)
  }
  G.eastGate();
  local(0,-352,PI,()=>{
    G.record('北门',94,12,12);
    for(let s of side)for(let dx of [11,32,43]){
      box('stone',dx*s,5.5,0,3.14,11,10.52);block(dx*s,0,3.14,10.52,12);
    }
    box('brick',0,11.13,0,96,2.51,12.7,0xe1dbd2);
    box('metal',0,12.52,0,97,.36,13,0x524943);
    box('stone',0,8.66,0,24,2.91,3.7);
    face(lettering('河北师范大学','#a02318','',false,true),0,8.68,1.88,19.8,2.37)
  });
  pave(0,-362,101,65,.079)
}
function plaza(){
  pave(0,0,25,105,.089,'slab');pave(-15,0,350,14,.086,'slab');
  pave(0,49,319,18,.088,'slab');
  pave(0,-42,317,12,.085,'slab');
  for(let s of side){
    pave(0,s*26.5,305,5.8,.074);
    for(let i=0;i<2;i++)pave(s*(70+i*62),0,11,86,.079);
    for(let j=0;j<4;j++){
      const x=37+j*32;
      for(let a of side){
        for(let k=0;k<3;k++){
          const xx=a*(s===1&&j===0?[29,37,60.5][k]:x+k*8.1);
          tree(xx,s*(34.2+range(-.8,.8)),range(9.12,13.6),j===2?1:2);
          if(j>0)tree(xx,s*14.25,range(7.9,11.8),k===0&&j===1?1:2);
        }
        if(j>0)bench(a*x,s*9,s>0?PI:0);
        lamp(a*(x+1.7),s*30.52,s>0?PI:0);
        scatter(a*(x+2),s*26,14,7,17,.125)
      }
    }
    for(let q of side){
      lamp(q*19.91,s*29.11,q*hw);
      for(let i=0;i<3;i++){
        bench(q*(29+jitter(i)),s*22,s>0?PI:0);
        scatter(q*24,24*s,9,9,28,.128)
      }
    }
    for(let k=0;k<9;k++){
      const x=range(-140,140);
      if(Math.abs(x)>24)scatter(x,s*4.15,9,7,12,.127)
    }
  }
  function jitter(i){return i*2.89}
  for(let s of side){
    for(let i=0;i<6;i++){
      const x=s*(32+i*20+(i===1?3:i===2?9:0));
      tree(x,53.4,range(9,13),i===3?4:0)
    }
    for(let j=0;j<9;j++)tree(-152,s*(21+j*5.75),range(7.8,12),j===1||j===5?1:2)
  }
  for(let s of side){
    for(let i=0;i<18;i++)scatter(s*range(2.15,7.92),range(-80,-45),4,3,9,.125);
    for(let k=0;k<6;k++)scatter(s*range(5.2,6.8),-4-k*7,5,8,28,.13);
    for(let k=0;k<11;k++)scatter(s*range(9.9,12.4)+337,16.8,25,8.4,18,.074);
    for(let k=0;k<9;k++){
      const sx=s*range(1,8);
      scatter(-138+k*5,sx,8,6,9,.127)
    }
  }
  G.clockTower();
  G.library();
  // 公教楼沿广场的三座和南排的两座，连廊上跨人行道。
  const row=[['公共教学楼A座',70,76,121,28],['公共教学楼B座',-70,76,121,28],['公共教学楼C座',-94,142,91,25],['公共教学楼D座',0,142,83,25],['公共教学楼E座',94,142,91,25]];
  for(const [name,x,z,w,d] of row)building(name,x,z,w,d,4,PI,'main');
  for(const s of side){
    for(const xx of [s*111,s*18]){
      box('brick',xx,11.33,110,10,13.19,41,0xd6d3d1);
      for(let j=0;j<3;j++)box('glass',xx,7.11+4.18*j,110,10.17,2.94,40.9);
      for(let i=0;i<3;i++){box('stone',xx,2.46,98+i*12,.64,4.93,.64);block(xx,98+i*12,.64,.64,5.13)}
    }
    pave(72*s,115,11,110);pave(84*s,116,123,9,.077);
    box('glass',s*45,11.63,143,7.5,13,6)
  }
  box('glass',0,11.63,73,19.4,13,6);
  pave(0,125,16,133,.073);pave(0,168,315,12,.072);
  for(let a of side)for(let i=0;i<12;i++){
    const x=a*(17+i*11.46);tree(x,175,range(7.1,12),i%3===2?1:2);
    if(i%3===0)lamp(x,172,PI)
  }
}
function neighborhood(){
  const b=(name,x,z,w,d,n=5,r=PI,style)=>building(name,x,z,w,d,n,r,style);
  b('第一餐厅',0,260,96,62,3,PI,'food');
  for(let s of side){
    const region=s===1?'崇实园':'诚朴园';
    for(let i=0;i<3;i++){
      const z=220+i*50;
      for(let k=0;k<2;k++){
        const x=s*(103+k*122),num=s===1?[[6,10],[7,11],[9,12]][i][k]:[[1,2],[3,4],[5,6]][i][k];
        b(region+num+'号楼',x,z,65,20,6,PI,'dorm');
        pave(x,z-19,70,14,.063);
        for(let j of side)for(let q=0;q<3;q++)tree(x+j*(9+q*8),z-26,range(7.4,10),q===1?1:0);
        for(let q of side){bench(x+q*8,z-17,PI);lamp(x+q*14,z-16,PI)}
      }
    }
    pave(s*159,265,15,148);
    for(let j=0;j<9;j++){
      tree(s*60,208+j*14,11,j%3===2?2:0);
      tree(s*168,211+j*14,range(7.1,10.1),j%3===1?0:1)
    }
    for(let j=0;j<6;j++){tree(s*(15+j*8.1),201,range(8.6,10.2),j%2);bushes(s*(19+j*6.2),196,5)}
  }
  pave(0,209,109,39,.08,'slab');
  b('行政楼',205,65,82,44);b('音乐学院',394,69,83,59,5,PI,'music');
  b('学生公寓楼',482,81,36,59,8,PI,'dorm');b('综合楼',427,155,95,64,6);
  b('国培大厦',379,226,111,64,14,PI,'high');b('会议中心',482,228,69,59,5);
  b('观和国际酒店',573,68,88,78,15,PI,'high');
  b('真知讲堂',535,-75,60,67,3,0);b('体育楼',392,-74,113,68,4,0);
  b('人工智能大厦',278,-245,54,61,13,0,'high');
  b('美术与设计学院',-80,-102,98,83,4,0);
  b('河北师范大学博物馆',-185,-126,62,86,4,0);
  b('师生活动中心',-210,109,65,72,4);
  b('新华书店',-210,156,39,13,2,0);
  b('红馆',-411,44,64,47,3);
  b('白馆',-357,41,43,35,3);
  b('校医院',-461,37,29,29,3);
  b('时光美食文化街',-537,70,56,66,3,-hw,'food');
  b('科技楼',-537,25,29,65,16,-hw,'high');
  b('西区综合楼',-537,116,32,65,14,-hw,'high');
  b('第四餐厅',-373,-53,74,52,2,0,'food');
  for(let i=0;i<4;i++){
    for(let j=0;j<(i<2?3:2);j++){
      const x=[-542,-460,-373][j],z=-181+i*49;
      b('启智园'+(i*3+j+1)+'号楼',x,z,j===2?81:60,20,6,0,'dorm');
      pave(x,z+17,67,13);lamp(x+14,z+16,PI);bench(x-9,z+16)
    }
  }
  b('后勤集团',-540,-243,62,24,2,0);
  b('文印园',-540,-288,58,25,2,0);
  b('理科群1',225,-91,50,68,5,0);
  b('商学院',91,-79,107,25,5,0);
  b('分析测试中心',96,-127,112,31,5,0);
  b('理科楼群',119,-178,156,28,5,0);
  b('理科群5',212,-217,49,42,5,0);
  b('化学与材料科学学院',110,-248,144,34,5,0);
  b('理科群7',107,-293,139,26,5,0);
  b('文科楼群',-78,-269,97,70,5,0);
  b('职业技术学院',-191,-270,78,69,5,0);
  b('中燃工学院',-191,-214,64,27,4,0);
  for(let s of side){
    for(let j=0;j<31;j++)tree(range(-580,610),s*(s>0?355:387),range(9,17),rnd()>.62?1:2);
    for(let j=0;j<38;j++){
      const x=range(-700,760),z=s*(454+68*rnd()),h=range(35,101);
      detail(525,()=>{box('stone',x,h/2,z,39,h,28,0xc0b2a7);for(let i=0;i<5;i++)box('glass',x-15+i*7.5,h/2,z,5.68,h-3,28.4,0xb0a6a7)},false)
    }
  }
  for(let i=0;i<38;i++){
    const x=192+(i%2===0?-1:1)*range(7,55),z=range(99,165);
    if(x>169)tree(x,z,range(8,16),i%3===2?0:1)
  }
  pave(192,131,6,83);for(let i=0;i<=5;i++){lamp(188,101+i*12,hw);bench(196,99+i*12,-hw);scatter(192,101+i*12,7,13,74,.124)}
  for(let i=0;i<44;i++){
    const x=range(277,329),z=range(-112,184);
    if(Math.abs(z)>39)tree(x,z,range(7,14),rnd()<.7?0:4)
  }
  for(let x of [-332,-314,272])for(let i=0;i<38;i++){
    let z=-337+i*17.8;
    if(Math.abs(z)<14||Math.abs(z+248)<41&&x>0)continue;
    tree(x,z,range(9,14),i%5===1?1:2);if(i%2===0)lamp(x+2.7,z,hw)
  }
}

function lake(){
  const x=-282,z=119,rx=31,rz=42;
  G.pond={x,z,rx,rz};G.water(x,z,rx,rz);
  for(let i=0;i<90;i++){
    const a=i*TAU/90,X=x+Math.sin(a)*rx,Z=z+Math.cos(a)*rz;
    box('stone',X,.159,Z,3.31,.36,.66,0x98887b,Math.atan2(Math.sin(a)*rz,Math.cos(a)*rx));
    if(i%6===0&&!(X> -260&&Math.abs(Z-94)<9))tree(X+Math.sin(a)*3.46,Z+Math.cos(a)*3.27,range(8.19,12.94),3,0x93ae51);
    if(i%5===0)for(let k=0;k<13;k++){
      const px=X-Math.sin(a)*range(1.2,5.82)+range(-1.3,1.3),pz=Z-Math.cos(a)*range(1.5,4);
      flat('leaf',px,pz,range(.36,1.26),range(.49,.92),.067,0x5e9d4d,rnd()*TAU)
    }
  }
  const deck=G.deck=[];
  function walk(x,z,w,d,along,freeEnds=[]){
    deck.push([x,z,w,d]);box('wood',x,.299,z,w,.37,d);G.roads.push([x,z,w,d,'wood']);
    for(let s of side){
      let a=x+(along?0:s*(w/2-.1)),b=z+(along?s*(d/2-.1):0),length=along?w:d;
      for(let k=0;k<length-.14;k+=.76){
        let X=a+(along?k-length/2:0),Z=b+(along?0:k-length/2);
        if(freeEnds.some(([sign,lo,hi])=>sign===s&&k>lo&&k<hi))continue;
        box('wood',X,.973,Z,.118,1.06,.118);
        box('wood',X,.796,Z,along?.81:.07,.079,along?.07:.81);
        box('wood',X,1.467,Z,along?.81:.15,.141,along?.15:.81);
        block(X,Z,along?.79:.108,along?.108:.79,1.44,0,true)
      }
    }
  }
  walk(-258,94,27,4.7,true,[[1,-1,5.4],[1,24,28],[-1,24,28]]);
  walk(-269,108,5,24,false,[[-1,18.45,25]]);
  walk(-279,117.4,15,5,true);
  G.surfaces.push((x,z)=>deck.some(([a,b,w,d])=>Math.abs(x-a)<=w/2+.15&&Math.abs(z-b)<=d/2+.15)?.496:0);
  bushes(-290,75,31);pave(-288,69,75,6);
  for(let j=0;j<4;j++){bench(-302+10*j,69);lamp(-304+j*12,65)}
}
function track(x,z,main,bleachers){
  local(x,z,0,()=>{
    const radius=46.19,straight=84.39;
    flat('rubber',0,0,radius*2,straight,.065);
    flat('grass',0,0,72.88,straight,.079,0x83d884);
    for(let s of side){
      batch('disc','rubber',0,.062,s*straight/2,radius,1,radius);
      batch('disc','grass',0,.075,s*straight/2,36.44,1,36.44,0,0,0,0x83d884)
    }
    for(let i=0;i<=8;i++){
      const rad=36.42+i*1.22;
      for(let s of side){
        flat('stripe',s*rad,0,.09,straight,.109);
        const g=new T.RingGeometry(rad-.049,rad+.049,92,1,s<0?0:PI,PI).rotateX(-hw);
        batch(g,'stripe',0,.094,s*straight/2,1,1,1)
      }
    }
    for(let j=0;j<14;j++)flat('grass',0,-48.75+j*7.5,67.91,7.5,.092,j%2?0x9ae397:0x85d18f);
    flat('stripe',0,0,68,.123,.106);
    const circle=(a,b,r)=>batch(new T.RingGeometry(r-.068,r+.068,92).rotateX(-hw),'stripe',a,.103,b,1,1,1);
    circle(0,0,9.15);
    for(let s of side){
      flat('stripe',0,s*52.5,68,.15,.11);flat('stripe',s*34,0,.15,105,.11);
      for(let [w,d] of [[40.3,16.5],[18.3,5.5]]){
        flat('stripe',0,s*(52.5-d),w,.133,.108);
        for(let a of side)flat('stripe',a*w*.5,s*(52.5-d/2),.136,d,.108)
      }
      for(let q of side){
        pole('metal',q*3.66,1.31,s*52.5,.08,2.44);
        block(q*3.66,s*52.5,.139,.139,2.5);
        beam('metal',[q*3.66,.14,s*54.55],[q*3.66,2.49,s*52.5],.048);
        if(s===1)for(let j=0;j<3;j++){
          const xx=q*(radius+3.15),zz=(j-1)*65;
          pole('metal',xx,12,zz,.22,24,0xc3c0af,'post');
          box('metal',xx,24,zz,.41,2.89,6.26,0x363d40);
          for(let f=0;f<7;f++)box('lamp',xx-q*.27,24,zz-2.54+f*.841,.125,2.5,.651,0xfff6e8)
        }
      }
      box('metal',0,2.55,s*52.5,7.46,.136,.143);
      detail(84,()=>{
        for(let j=0;j<24;j++)beam('stripe',[-3.62+j*.31,.12,s*54.55],[-3.62+j*.31,2.49,s*52.5],.012)
      },false);
      if(!main)for(let k=0;k<17;k++)tree(53.3,s*(5.8+k*5.1),range(9,14),k%4===1?1:2)
    }
    if(main&&bleachers){
      for(let q=0;q<16;q++)tree(-99,q*11-77,range(9,13),q%4===0?4:2);
      for(let q=0;q<15;q++){
        const height=range(51,105);
        box('brick',-140-range(0,54),height*.5,q*19-133,19,height,17,0xcbbbaf);
        box('glass',-127-range(0,6),height*.5,q*19-133,12,height-.7,15.6,0xdac6b8)
      }
    }
    if(bleachers){
      for(let j=0;j<15;j++){
        box('cement',-51-j*.939,j*.27+.18,0,.95,.54*(j+1),130,0xdddbd1);
        for(let k=-3;k<=3;k++)box('metal',-51-j*.939,j*.54+.54,k*18.4,.65,.42,17.22,[0xbc3624,0xf5aa2b,0x46ace4,0xddd3bf][3-Math.abs(k)])
      }
      block(-58,0,14.8,130,7.93);
      box('stone',-66,6.59,0,5,13.18,37);
      block(-66,0,5,37,13);
      box('glass',-63.33,10.3,0,.39,2,34.1);
      for(let k=0;k<10;k++){
        const theta=-.66+.14*k;
        box('cement',-56+Math.sin(theta)*14,5.09+Math.cos(theta)*12.6,0,2.2,.42,39,0xf2ebde,0,0,-theta)
      }
      for(let i=-2;i<=2;i++)beam('metal',[-64,12,i*9],[-52,17,i*9],.136,0x524737);
      face(lettering('河北师范大学','#f7e9c6','#962e20'),-62.72,12.94,0,26,1.9,hw)
    }
  })
}
// 一组可从不同角度观察的自行车，轮辐使用同一张透明纹理。
function bicycles(){
  const tyre=new T.TorusGeometry(.32,.024,5,28);
  const spokes=paint(192,192,(a,w)=>{
    a.translate(96,96);a.lineWidth=1.8;a.strokeStyle='#c1c1b7';
    for(let k=0;k<28;k++){
      a.beginPath();a.moveTo(9,0);a.lineTo(0,91);a.stroke();a.rotate(TAU/28)
    }
    for(let r of [90,15]){a.lineWidth=4;a.beginPath();a.arc(0,0,r,0,TAU);a.stroke()}
  },false);
  material('spokes',spokes,0xd0d0d0,0,{alphaTest:.17,side:T.DoubleSide});
  const tire=0x21242b,alum=0xc6bca8;
  const bike=(tint)=>{
    for(const x of [-.53,.53]){
      batch(tyre,'metal',x,.35,0,1,1,1,0,0,0,tire);
      face('spokes',x,.35,0,.654,.654);
      box('metal',x,.35,0,.058,.055,.164,alum)
    }
    for(const [a,b] of [[[-.53,.35,0],[-.15,.79,0]],[[-.53,.35,0],[-.05,.326,0]],[[-.05,.326,0],[-.15,.79,0]],[[-.05,.326,0],[.404,.802,0]],[[.53,.35,0],[.379,.905,0]],[[-.108,.55,0],[.39,.82,0]]])beam('metal',a,b,.025,tint);
    beam('metal',[-.15,.79,0],[-.176,.906,0],.022,alum);
    beam('metal',[.38,.875,0],[.34,1.064,0],.022,alum);
    beam('metal',[.34,1.064,-.275],[.34,1.064,.275],.024,tire);
    beam('metal',[-.051,.34,0],[-.04,.02,.166],.012,tire);
    box('metal',-.181,.93,0,.226,.069,.166,tire,0,0,.05);
    box('metal',.548,.767,0,.274,.021,.32,tire);
    for(const s of side){
      box('metal',.548,.947,s*.16,.29,.027,.022,tire);
      box('metal',.55+s*.142,.947,0,.024,.027,.321,tire);
      for(let i=-2;i<=2;i++)box('metal',.548+.064*i,.861,s*.16,.01,.182,.014,tire)
    }
    flat('ao',0,0,2.83,1.04,.073)
  };
  for(const [x,z,angle,n] of [[-157,-12,hw,6],[-157,13,hw,5],[87,201,0,5],[-99,251,0,4],[31,215,0,5],[73,62,0,5],[322,23.8,0,4]]){
    local(x,z,angle,()=>detail(48,()=>{
      flat('stripe',0,0,n*.82+.4,2.18,.115,0xf8df8d);
      flat('paving',0,0,n*.82+.24,2.02,.119);
      const palette=[0xf1ab36,0x529fae,0x317ca2,0x798387,0xca5b41];
      for(let i=0;i<n;i++)local((i-(n-1)*.5)*.82,Math.sin(i*5)*.155,hw+.13+Math.cos(i+x)*.11,()=>bike(palette[(i+Math.abs(x))%5]),.12);
      block(0,0,n*.82,1.88,1.24,0,true)
    }))
  }
}

function campus(){
  G.ground=new T.Mesh(new T.PlaneGeometry(2100,1590).rotateX(-hw),G.mats.grass.clone());
  G.ground.material.onBeforeCompile=G.mats.grass.onBeforeCompile;
  const uv=G.ground.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*500,uv.getY(i)*378);
  G.ground.receiveShadow=true;scene.add(G.ground);
  avenue();plaza();neighborhood();lake();
  track(-382,259,true,false);track(-482,259,true,true);track(457,-234,false,true);bicycles();G.westMarket();
  building('学生第一浴室',-25,307,43,22,2);
  building('小范超市',326,338,27,14,2,PI);
  building('公共体育教学部',-556.5,259,36,11,2,-hw);
  pave(-569,259,12,41,.072);pave(-19,325,58,12,.075);pave(325,325,31,9,.073);
  box('metal',-230,3.4,72.57,15.5,1.54,.4,0x123359);
  face(lettering('裕华公安分局东石派出所','#fafafa'),-230,3.4,72.34,14.8,1.21,PI);
  // 南侧明渠与东侧河岸，游览范围止于内侧步道。
  for(let i=0;i<45;i++){
    let x=-583+i*30;
    box('stone',x,.152,361.6,30,.38,.73,0xafa797);
    box('stone',x,.154,378.3,30,.39,1.1,0xa9a497);
    flat('paving',x,358.9,30,4.7,.092);
    if(i%3===0)bench(x,356.45,0);
    tree(x+4,381,range(7.5,12),3);
    if(i%2===0)lamp(x+8,357,PI)
  }
  for(let i=0;i<26;i++){
    const z=-389+i*30;
    box('stone',747,.172,z,1,.42,30);box('stone',769,.172,z,1,.39,30);
    flat('paving',743.5,z,6,30,.082);
    if(Math.abs(z)>33){tree(738,z,10,3);tree(772,z+4,11,0)}
  }
  road(786,-6,790,19,hw);road(70,396,1350,18)
}
function level(x,z){
  for(const fn of G.surfaces){let v=fn(x,z);if(v)return v}
  if(x>686.9&&x<720&&Math.abs(z)<6.91)return .312;
  return .136
}
Object.assign(G,{campus,bounds,points,level});
})(H,THREE);
