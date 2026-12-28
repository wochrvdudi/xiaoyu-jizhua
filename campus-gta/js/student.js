'use strict';
(function(G,T){
const {V,range,rnd,clamp,PI,TAU,scene,color}=G;
const skin=0xe4ad84,hair=0x231e1e,navy=0x263244,blue=0x30405a,cream=0xe6e2d6,shoe=0xf4eee1,tan=0xcd783b;
const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.018,side:T.DoubleSide});
function node(p,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);p.add(g);
  g.userData={v:[],n:[],c:[],idx:[]};return g
}
function mesh(group,geom,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
  geom.applyMatrix4(m);
  const data=group.userData,base=data.v.length/3,att=geom.attributes;
  data.v.push(...att.position.array);data.n.push(...att.normal.array);
  const C=color(c);
  for(let j=0;j<att.position.count;j++){
    const l=1+(rnd()-.5)*.054;
    data.c.push(C.r*l,C.g*l,C.b*l)
  }
  const idx=geom.index?.array;
  if(idx){for(const q of idx)data.idx.push(q+base)}
  else for(let j=0;j<att.position.count;j++)data.idx.push(j+base);
  geom.dispose()
}
function ball(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=12){
  mesh(g,new T.SphereGeometry(1,n,Math.max(5,n*.68|0)).scale(w,h,d),c,x,y,z,rx,ry,rz)
}
function cube(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
}
// 截面数据按高度排列，依次为高、半宽、半深、前后偏移、横向偏移。
function loft(g,c,rows,n=16,power=1,pleat=0){
  const pos=[],indices=[];
  const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
  rows.forEach(([y,xr,zr,z=0,x=0],i)=>{
    for(let j=0;j<n;j++){
      const theta=j/n*TAU,dx=pow(Math.sin(theta)),dz=pow(Math.cos(theta)),v=1+pleat*Math.cos(7*theta+i*.8);
      pos.push(x+xr*dx*v,y+pleat*.16*Math.sin(theta*3+i),z+zr*dz*v);
      if(!i)continue;
      const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n)
    }
  });
  for(let j=1;j<n-1;j++){
    const q=(rows.length-1)*n;
    indices.push(0,j+1,j,q,q+j,q+j+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();mesh(g,geo,c)
}
function cord(g,c,pts,r=.005){
  const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
  mesh(g,new T.TubeGeometry(curve,Math.max(6,pts.length*2),r,5,false),c)
}
function pack(g){
  for(let s of [-1,1]){
    cord(g,0x222530,[[s*.079,.42,.177],[s*.132,.55,.053],[s*.145,.506,-.091],[s*.156,.307,-.127],[s*.194,.124,.017],[s*.146,.096,.17]],.024);
    cord(g,0x4d5d68,[[s*.123,.522,.075],[s*.162,.432,-.111],[s*.178,.248,-.093],[s*.194,.125,.027]],.009)
  }
  cord(g,0x47372b,[[-.051,.47,.169],[-.049,.527,.174],[.04,.526,.174],[.061,.46,.169]],.011);
  loft(g,0x323f4b,[[.042,.128,.054,.194],[.067,.151,.077,.193],[.16,.155,.08,.197],[.293,.15,.079,.193],[.399,.142,.065,.186],[.445,.119,.054,.173],[.468,.078,.038,.169],[.47,.05,.031,.167]],24,.63,.008);
  loft(g,0x975d36,[[.038,.127,.049,.199],[.052,.147,.072,.197],[.092,.155,.08,.194],[.104,.156,.081,.194]],18,.59);
  for(let s of [-1,1]){
    cord(g,0x141e28,[[s*.146,.19,.222],[s*.149,.342,.212],[s*.114,.426,.22],[s*.068,.453,.21],[0,.46,.21]],.005);
    cord(g,0x1e2b34,[[s*.114,.088,.265],[s*.115,.181,.275],[s*.086,.219,.277],[0,.219,.277]],.006);
    cube(g,0xcaa578,s*.112,.181,.278,.011,.052,.011)
  }
  loft(g,0x425063,[[.102,.108,.023,.269],[.133,.117,.028,.271],[.196,.113,.027,.268],[.223,.097,.019,.266]],16,.48);
  cube(g,0x243340,0,.197,.297,.202,.011,.008);
  cube(g,0xe3cda8,0,.345,.276,.078,.043,.009);
  cube(g,0x654631,0,.346,.283,.033,.009,.003);
  for(let s of [-1,1])cube(g,0xcd8a4f,s*.091,.268,.268,.018,.085,.016);
  ball(g,0xe1b773,.146,.261,.225,.014,.019,.014,0,0,0,7);
  cord(g,0x8f764c,[[.148,.259,.224],[.165,.205,.249],[.177,.193,.228]],.004);
  ball(g,0xe78d31,.174,.168,.239,.024,.026,.023)
}
function headShape(g){
  loft(g,skin,[[.017,.034,.058,-.048],[.04,.067,.087,-.028],[.092,.091,.103,-.012],[.155,.092,.103],[.202,.081,.086],[.225,.041,.055]],24);
  for(let s of [-1,1]){
    ball(g,0xce8964,s*.092,.107,0,.02,.032,.014);
    ball(g,0x372a24,s*.037,.115,-.108,.015,.0046,.004,0,-s*.34,0,8);
    ball(g,0x41312a,s*.038,.134,-.108,.022,.004,.0045,0,-s*.33,s*.13,8);
    ball(g,0x462e28,s*.166*.52,.158,-.035,.014,.052,.034,.04)
  }
  ball(g,0xd69775,0,.094,-.112,.012,.021,.013);
  ball(g,0x934e42,0,.064,-.111,.022,.003,.0045);
  ball(g,hair,0,.187,.013,.108,.084,.119,.049,0,0,20);
  ball(g,hair,0,.137,.062,.097,.081,.069,-.167);
  for(let i=0;i<54;i++){
    const a=TAU*i/54,dx=Math.sin(a),dz=Math.cos(a),edge=.142-.043*dz+.046*Math.max(-dz,0);
    ball(g,[0x282324,0x18181b,0x2c2525,0x231e1e][i%4],dx*.089,edge+rnd()*.03,.009+dz*.106,.018,.053+range(0,.028),.022,-.24,a,.27,7)
  }
  for(let i=0;i<18;i++)ball(g,0x211e20,range(-.078,.078),.231+rnd()*.011,range(-.062,.074),.019,.023,.052,-.42,.6,.35,7)
}
function bake(g){
  const d=g.userData;if(!d.v.length)return;
  const geo=new T.BufferGeometry();
  for(let [p,a] of [['position',d.v],['normal',d.n],['color',d.c]])geo.setAttribute(p,new T.Float32BufferAttribute(a,3));
  geo.setIndex(d.idx);const item=new T.Mesh(geo,fabric);item.castShadow=true;item.receiveShadow=true;
  g.add(item);g.userData={}
}
function student(){
  const old=G.avatar;
  if(old){scene.remove(old,G.playerShade);old.traverse(o=>o.geometry?.dispose());G.playerShade.material.dispose()}
  const trial=G.goods?.(G.trying);
  const style=trial?.kind==='穿搭'?trial.id:G.profile?.skin||'daily';
  const worn=trial?trial.kind==='用品'?[trial.id]:[]:G.profile?.gear||[];
  const outfit=G.goods?.(style)||{look:'hood',c:'#f6efdf',p:'#263244',a:'#3674be',tier:0};
  const {look,c:cream,p:navy,a:blue,tier}=outfit;
  const gun=trial?trial.kind==='武器'?trial.id:'hand':G.profile?.weapon||'hand';
  const root=G.avatar=node(scene),hips=node(root,0,.927,0),body=node(hips),head=node(body,0,.563,-.021);
  const joints=[];
  loft(hips,navy,[[-.096,.144,.096],[-.06,.163,.103],[.07,.143,.096]],22,.85);
  loft(body,cream,[[.003,.149,.104],[.037,.158,.117],[.057,.172,.128],[.096,.177,.132],[.174,.16,.118],[.245,.172,.121],[.34,.186,.131],[.45,.205,.121],[.49,.198,.118],[.517,.157,.109],[.545,.084,.086]],30,.9,.036);
  loft(body,0xbebbb2,[[.014,.153,.118],[.03,.165,.124],[.05,.169,.126]],20);
  loft(body,skin,[[.478,.062,.058,-.014],[.59,.059,.058,-.02],[.662,.064,.056,-.01]]);
  if(['hood','sport','cap','winter','rock'].includes(look)){
   ball(body,navy,0,.45,.108,.168,.108,.078,.31);
   ball(body,cream,0,.526,.059,.155,.07,.089,.43);
   for(let s of [-1,1]){
    cord(body,0xfdf8ee,[[s*.064,.53,-.058],[s*.057,.489,-.132],[s*.059,.356,-.146]],.004);
    cord(body,0x9c9b96,[[s*.132,.19,-.074],[s*.073,.089,-.125]],.003)
   }
  }
  cord(body,0x9c978c,[[0,.51,-.096],[0,.35,-.137],[0,.21,-.123],[0,.05,-.129]],.0025);
  const bag=node(body),box=node(body,0,.333,-.389),express=node(body,0,.255,.286);
  if(worn.includes('pack'))pack(bag);
  cube(box,0xc9935c,0,0,0,.402,.309,.383);
  cube(box,0xe9b96c,0,0,0,.071,.311,.386);
  cube(box,0xfff7e6,.085,.029,-.193,.15,.102,.003);
  for(let i=0;i<5;i++)cube(box,0x523f32,.041+i*.012,.037,-.195,.006,.059,.002);
  cube(express,0xf5aa19,0,0,0,.42,.37,.303);
  cube(express,0xecc03a,0,.175,0,.438,.064,.319);
  cube(express,0x27303d,0,.139,0,.437,.021,.318);
  cube(express,0x263945,0,-.157,0,.427,.045,.308);
  cube(express,0xfff4dd,0,.014,.153,.186,.14,.006);
  for(const a of [-1,1]){
    cube(express,0xc12716,0,.012,.16,.029,.106,.009,0,0,.65*a);
    cord(express,0x24354b,[[a*.16,.13,-.09],[a*.125,.261,-.26],[a*.137,.194,-.4],[a*.154,-.12,-.404],[a*.157,-.133,-.109]],.019)
  }
  headShape(head);
  if(worn.includes('case')){
   cube(bag,0xa66e46,0,.26,.184,.364,.475,.107);cube(bag,0xe0bf7e,0,.26,.23,.10,.483,.024)
  }
  if(worn.includes('guitar')){
   for(let [y,r] of [[.05,.178],[.241,.125]])ball(bag,0xc37a35,.086,y,.20,r,r,.072);
   cube(bag,0x874724,.083,.554,.204,.063,.68,.042);
   ball(bag,0x42281a,.086,.195,.259,.055,.055,.012);cube(bag,0x58381b,.08,.855,.21,.103,.161,.068);
   for(let k=0;k<5;k++)cube(bag,0xeed3b3,.055+.014*k,.425,.272,.003,.84,.003)
  }
  if(worn.includes('tie'))cube(body,0x3d649a,0,.344,-.154,.05,.29,.022);
  if(worn.includes('scarf')||['winter','sail','cape','news'].includes(look)){
   let c=worn.includes('scarf')?0xbc202c:blue;
   ball(body,c,0,.51,0,.174,.076,.15);
   cube(body,c,.083,.334,-.142,.072,.326,.026,0,0,.12)
  }
  if(worn.includes('headband'))ball(head,0xff4724,0,.186,-.008,.115,.029,.127);
  if(['news','cap','sail'].includes(look)||worn.includes('cap')||worn.includes('hat')){
    let c=worn.includes('hat')?0xc0803b:worn.includes('cap')?0x2873bd:blue;
    ball(head,c,0,.252,0,.127,.081,.144);ball(head,c,0,.213,-.092,.132,.015,.134,-.12);
    if(worn.includes('hat'))ball(head,c,0,.211,0,.182,.017,.185)
  }
  if(worn.includes('sun')||['race','rock'].includes(look)){
    cube(head,blue,0,.122,-.121,.194,.008,.018);
    for(let s of [-1,1])ball(head,0x162034,s*.045,.112,-.117,.048,.031,.011,0,s*-.28);
  }
  if(look==='cat'){
    for(let s of [-1,1]){
     mesh(head,new T.ConeGeometry(.074,.146,4),0x231d38,s*.092,.267,.008,0,.76,-s*.31);
     mesh(head,new T.ConeGeometry(.046,.108,4),blue,s*.092,.261,-.032,0,.78,-s*.31);
     for(let k=0;k<3;k++)cube(head,0x42301c,s*.075,.072-k*.01,-.101,.044,.003,.009,0,.2,-s*k*.112)
    }
    cord(body,navy,[[0,-.08,.15],[.216,-.16,.36],[.347,.078,.287],[.312,.165,.29]],.032);
    ball(body,blue,.312,.167,.29,.041,.05,.044)
  }
  if(tier>=2||look==='cat'){
   const gold=look==='chef'?0xffd358:blue;
   for(const s of [-1,1]){
    cord(body,gold,[[s*.18,.448,-.074],[s*.123,.312,-.124],[0,.206,-.15]],.011);
    ball(body,gold,s*.168,.48,0,.103,.038,.119);
    for(let i=0;i<3;i++)cube(body,gold,s*(.12-i*.01),.15-i*.035,-.115,.093,.012,.019,0,0,s*.34)
   }
   ball(body,gold,0,.368,-.148,.042,.051,.018);
   if(['wing','crown','star','chef','cape'].includes(look))for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const d=i*.035;
      ball(body,i%2?gold:cream,s*(.235+d),.295+d*1.22,.162,.052,.28+.021*i,.027,.19,0,-s*(.31+i*.087));
    }
    cord(body,gold,[[s*.183,.46,.085],[s*.27,.27,.117],[s*.16,-.31,.245]],.017)
   }
   if(['star','wing','crown','chef'].includes(look)){
    mesh(head,new T.TorusGeometry(.197,.009,6,48),gold,0,.337,.047,1.29);
    for(let i=-3;i<=3;i++)mesh(head,new T.OctahedronGeometry(.024),gold,i*.063,.364-Math.abs(i)*.014,.043)
   }
   if(look==='crown'||look==='star')for(let i=-3;i<=3;i++){
    mesh(head,new T.ConeGeometry(.033,.15-.019*Math.abs(i),5),gold,i*.031,.262,-.094,0,0,-.18*i)
   }
  }
  if(style==='sport'){
    for(const s of [-1,1]){
      cube(body,0xf1f5fe,s*.114,.25,-.112,.024,.364,.024,0,0,s*-.08);
      ball(head,0x145ea6,s*.049,.233,.001,.068,.071,.112)
    }
    ball(head,0x137fd9,0,.197,-.105,.122,.013,.112,-.14);
    ball(head,0x1e7cca,0,.242,.01,.116,.07,.121)
  }
  if(style==='study'){
    for(const s of [-1,1]){
      mesh(head,new T.TorusGeometry(.031,.0038,6,18).scale(1,.84,1),0x151928,s*.038,.116,-.114,0,-s*.13);
      cube(head,0x39352f,s*.084,.124,-.066,.007,.006,.112,0,-s*.22);
      cube(body,0xf4eddb,s*.034,.474,-.124,.064,.119,.023,.09,0,-s*.49)
    }
    cube(head,0x252332,0,.12,-.119,.017,.005,.005);
    cube(body,0x9c2821,0,.347,-.153,.043,.235,.021);
    cube(body,0xe3c588,-.111,.37,-.123,.047,.049,.013)
  }
  if(look==='chef'||look==='apron'){
    for(let s of [-1,1]){
      cord(body,0xb9221b,[[s*.107,.42,-.146],[s*.112,.54,-.03],[s*.138,.474,.125],[s*.163,.143,.101]],.019);
      ball(body,0xeccf90,s*.108,.313,-.16,.015,.016,.009)
    }
    loft(body,blue,[[-.134,.191,.138],[.07,.188,.156],[.175,.18,.151],[.32,.149,.045,-.112],[.365,.134,.037,-.118]],22,.7);
    cube(body,0x901b19,0,.057,-.156,.207,.128,.023);
    ball(head,blue,0,.244,.007,.121,.076,.132);
    ball(head,blue,0,.198,-.094,.126,.016,.113,-.11);
    cube(head,0xffead1,0,.243,-.122,.053,.035,.012)
  }
  if(worn.includes('phones')){
    for(let s of [-1,1]){
      ball(head,0x142139,s*.105,.11,0,.035,.058,.059);
      ball(head,0x3cabe6,s*.134,.11,0,.011,.038,.041)
    }
    cord(head,0x24426e,[[-.119,.12,0],[-.109,.242,0],[0,.302,0],[.109,.242,0],[.119,.12,0]],.014)
  }
  for(let s of [-1,1]){
    const arm=node(body,.192*s,.457,-.003),elbow=node(arm,0,-.284,0);
    loft(arm,cream,[[-.321,.049,.054],[-.286,.067,.069],[-.259,.069,.073],[-.23,.063,.072],[-.142,.078,.082],[-.038,.077,.085],[.014,.061,.072],[.044,.046,.053],[.054,.014,.021]],18,1,.046);
    loft(elbow,cream,[[-.264,.046,.052],[-.228,.063,.067],[-.193,.059,.068],[-.116,.066,.076],[-.077,.061,.07],[-.043,.068,.078],[0,.068,.07],[.029,.057,.06]],16,1,.045);
    loft(arm,blue,[[-.18,.08,.082],[-.148,.082,.086],[-.131,.081,.087]]);
    loft(arm,0xbc6a34,[[-.123,.082,.086],[-.113,.083,.086]]);
    loft(elbow,0xafa99b,[[-.288,.044,.042],[-.252,.05,.055]]);
    ball(elbow,skin,0,-.327,-.007,.036,.064,.044,.12);
    for(let j=0;j<4;j++)ball(elbow,skin,-s*.01,-.366+(j%3)*.004,-.035+.019*j,.019,.039,.012,.05,0,-s*.25,7);
    ball(elbow,skin,-s*.029,-.323,-.037,.018,.042,.018,-.3,0,0,7);
    const leg=node(hips,s*.089,-.028,0),knee=node(leg,0,-.398,0),foot=node(knee,0,-.407,0);
    loft(leg,navy,[[-.438,.066,.067],[-.385,.075,.074],[-.345,.072,.078],[-.328,.078,.082],[-.233,.08,.093],[-.14,.088,.102],[-.035,.09,.104],[.04,.075,.09]],20,.93,.03);
    loft(knee,navy,[[-.389,.057,.058],[-.361,.062,.065],[-.337,.07,.068],[-.295,.062,.068],[-.162,.073,.082,.009],[-.101,.077,.081,.004],[-.064,.067,.077],[-.02,.072,.075],[.048,.068,.069]],18,1,.04);
    loft(knee,0x343d4b,[[-.395,.056,.059],[-.363,.062,.066]]);
    loft(foot,0xd3c6b8,[[-.094,.061,.133,-.057],[-.065,.064,.138,-.057]],18,.68);
    loft(foot,shoe,[[-.066,.065,.134,-.056],[-.026,.065,.129,-.058],[.004,.062,.1,-.031],[.04,.057,.067,.005],[.047,.052,.061,.007]],18,.65);
    cube(foot,tan,0,.003,.07,.063,.037,.013);
    for(let j=0;j<3;j++)cube(foot,0xbcb4a5,0,.029-j*.012,-.074-j*.018,.079,.006,.007);
    if(style==='sport')for(let i=0;i<2;i++){
      cube(leg,0xf4f3ec,s*.088,-.174,i*.028,.008,.337,.014);
      cube(knee,0xf4f3ec,s*.072,-.157,i*.028,.009,.312,.014)
    }
    const prop=node(elbow);
    if(s===-1){
      const phone=G.phoneMesh=node(elbow,-.008,-.389,-.05);phone.visible=false;
      cube(phone,0x1d2331,0,0,0,.084,.016,.156);
      cube(phone,0x38a5f7,0,.009,0,.076,.003,.141);
      for(let i=0;i<6;i++)cube(phone,i%2?0xffac33:0xfff4cb,(i%3-1)*.022,.011,(i/3|0)*.036-.036,.016,.002,.017)
    }
    if(s===1&&G.inLobby&&worn.includes('umbrella')){
      mesh(prop,new T.CylinderGeometry(.014,.014,1.26,10),0x825338,.08,-.773,-.021,-.48);
      mesh(prop,new T.ConeGeometry(.289,.947,16),0x1173b1,.08,-.982,.09,Math.PI-.48)
    }
    if(s===1&&worn.includes('ball')){
      ball(prop,0xea7226,.106,-.364,-.072,.122,.122,.122,0,0,0,18);
      for(let i=0;i<3;i++)mesh(prop,new T.TorusGeometry(.122,.0031,5,22),0x5e3823,.106,-.364,-.072,i*1.1,i*.8)
    }
    if(s===-1&&worn.includes('tea')){
      mesh(prop,new T.CylinderGeometry(.049,.038,.156,14),0xebac66,-.025,-.355,-.064);
      cube(prop,0xffebe0,-.025,-.28,-.064,.096,.015,.095);
      cube(prop,0x6e4334,-.027,-.238,-.064,.012,.101,.012);
      for(let i=0;i<7;i++)ball(prop,0x383131,-.025+Math.cos(i*4)*.039,-.413,-.064+Math.sin(i*4)*.039,.009,.009,.009)
    }
    if(s<0){
     if(worn.includes('watch')||worn.includes('band')){ball(elbow,0x2a354c,0,-.249,0,.062,.031,.056);cube(elbow,0x29d6d2,-.06,-.246,0,.024,.057,.045)}
     if(worn.includes('book'))cube(prop,0x26745b,-.042,-.361,0,.059,.247,.189);
     if(worn.includes('lantern')){cube(prop,0x462612,0,-.418,0,.013,.18,.012);ball(prop,0xffc330,0,-.568,0,.081,.12,.082)}
     if(worn.includes('flower')){cube(prop,0x598943,0,-.341,-.11,.015,.016,.44);for(let i=0;i<12;i++)ball(prop,0xffba17,.068*Math.sin(i*.524),-.346+.068*Math.cos(i*.524),-.342,.026,.026,.021);ball(prop,0x6d3823,0,-.346,-.352,.057,.056,.034)}
    }else{
      if(worn.includes('racket')){cube(prop,0x294863,0,-.43,0,.037,.32,.031);mesh(prop,new T.TorusGeometry(.13,.014,6,28).scale(.92,1.29,1),0x37ba9a,0,-.734,0,0,1.57)}
      if(worn.includes('flag')){cube(prop,0x888887,0,-.33,-.283,.016,.014,.76);cube(prop,0xf43739,0,-.134,-.58,.018,.386,.195)}
      if(gun==='bat'){ball(prop,0xb07643,0,-.325,-.26,.042,.045,.48);ball(prop,0x342728,0,-.325,0,.034,.035,.155)}
      if(gun==='hammer'){cube(prop,0x343353,0,-.316,-.159,.049,.048,.61);mesh(prop,new T.CylinderGeometry(.126,.126,.36,12),0x9352ed,0,-.317,-.452)}
      if(['spray','pulse'].includes(gun)){cube(prop,0x23303d,0,-.347,0,.06,.163,.068);cube(prop,G.goods(gun).tint,0,-.292,-.171,.095,.116,.428);cube(prop,0xff9127,0,-.296,-.386,.082,.074,.063);ball(prop,0x73ceff,0,-.215,-.113,.065,.072,.113)}
    }
    if(gun==='glove')ball(prop,0xd32e29,0,-.367,-.028,.083,.106,.088);
    joints.push({s,arm,elbow,leg,knee,foot,prop})
  }
  const parts=[];root.traverse(o=>parts.push(o));for(let p of parts)bake(p);
  if(old){root.position.copy(old.position);root.rotation.copy(old.rotation)}
  const shade=G.playerShade=new T.Mesh(G.geo.flat,G.mats.ao.clone());scene.add(shade);
  shade.material.opacity=.92;shade.scale.set(.83,1,.69);
  let phase=0,lastSpeed=0;
  G.animate=(dt,t,speed,flying,vY)=>{
    const task=G.inLobby?null:G.profile?.active;
    const carry=task&&task.index>0&&(task.id===5||task.id===6);
    box.visible=!!(carry&&!G.riding&&!G.strike);
    express.visible=!!task&&!G.riding&&(task.id===0||([7,9].includes(task.id)&&task.index>0));
    bag.visible=!express.visible;
    if(!G.stride)G.stride=0;
    let move=Math.min(1,speed/2.5),run=clamp((speed-3.5)/3.8,0,1);
    phase+=dt*speed*(4.04-run*2.19);G.stride=phase;
    lastSpeed+=(move-lastSpeed)*(1-Math.exp(-dt*16));move=lastSpeed;
    const stride=Math.sin(phase)*move;
    hips.position.y=.927+.003*Math.cos(t*2.85)+move*(.037+.018*run)*Math.sin(2*phase-.92);
    body.rotation.x=-.033-run*.155-(flying?.104:0);
    body.rotation.y=-stride*(.108+run*.083);hips.rotation.y=stride*.07;
    head.rotation.y=stride*.059+Math.cos(t*1.4)*.033*(1-move);head.rotation.x=.018+run*.1;
    for(let p of joints){
      const swing=stride*p.s,back=Math.max(0,-Math.cos(phase)*p.s)*move;
      p.leg.rotation.x=swing*(.48+.27*run)+.054+back*(.22+.26*run);
      p.knee.rotation.x=-.106-back*(.59+.82*run);
      p.foot.rotation.x=-swing*.17+back*.1+.058;
      p.arm.rotation.x=-swing*(.51+run*.34)-.086;
      p.arm.rotation.z=p.s*(.136+.038*Math.sin(t*2.2)+run*.085);
      p.elbow.rotation.x=.176+.29*move+run*.69;
      p.elbow.rotation.z=-p.s*.09;
      p.prop.visible=!box.visible&&(!G.riding||G.inLobby)&&!(G.phoneOut&&p.s===-1);
      if(G.phoneOut&&p.s===-1){p.arm.rotation.x=.45;p.elbow.rotation.x=1.68}
      if(box.visible){
        p.arm.rotation.x=.37;p.arm.rotation.z=.086*p.s;
        p.elbow.rotation.x=1.3;p.elbow.rotation.z=-.051*p.s;
        body.rotation.y=-stride*.041
      }else if(G.boarding>.76){
        p.arm.rotation.x=p.s===1?.63:-.13;p.elbow.rotation.x=.4;
        p.leg.rotation.x=.2*p.s*Math.sin((1.25-G.boarding)*9)
      }else if(G.riding&&!G.inLobby){
        hips.position.y=G.goods(G.riding).family===0?.974:.83;
        p.arm.rotation.x=1.04;p.elbow.rotation.x=.34;
        p.leg.rotation.x=1.12+.32*Math.sin(G.pedal||0)*p.s*(G.goods(G.riding).family===0?1:0);p.knee.rotation.x=-1.33;
        body.rotation.x=-.16
      }else if(G.strike>0&&p.s>0){
        p.arm.rotation.x=1.73*Math.sin(G.strike*8.6);p.elbow.rotation.x=.58;body.rotation.y=.37
      }else if(p.s>0&&['spray','pulse'].includes(gun)){p.arm.rotation.x=.56;p.elbow.rotation.x=1.07}
      else if(flying){
        let k=clamp((vY+6)/10,0,1);
        p.arm.rotation.z=p.s*(.68+.31*k);p.arm.rotation.x=.42*p.s+.13;
        p.leg.rotation.x=p.s>0?.68+.26*k:-.22;p.knee.rotation.x=p.s>0?-.82:-.95;
        p.foot.rotation.x=-.25
      }
    }
    const a=root.position,ground=G.level(a.x,a.z);
    shade.position.set(a.x,ground+.018,a.z);shade.visible=root.visible;
    shade.material.opacity=.94/(1+Math.abs(a.y-ground)*1.87)
  }
}
G.student=student;
})(H,THREE);
