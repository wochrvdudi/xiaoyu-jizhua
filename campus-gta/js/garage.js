'use strict';
(function(G,T){
const {PI,TAU,scene,geo,V,part,piece,clamp,goods}=G;
const machines={},metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.24,side:T.DoubleSide});
const black=0x17202a,silver=0xd2d5d6,tire=0x17191b,glass=0x25445c,gold=0xffc139;
// 车漆、玻璃与车灯仍使用同一个批次，避免为每个部件切换材质。
const brakeGlow={value:0};
metal.onBeforeCompile=shader=>{
 shader.uniforms.cityHorizon={value:G.town};shader.uniforms.lumDay=G.day;shader.uniforms.brakeGlow=brakeGlow;
 shader.uniforms.skySun=G.sunDir;
 shader.fragmentShader='uniform sampler2D cityHorizon;uniform float lumDay,brakeGlow;uniform vec3 skySun;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 dirV=normalize(vViewPosition);
   vec3 rayW=inverseTransformDirection(reflect(-dirV,normal),viewMatrix);
   float fres=pow(1.-max(0.,dot(dirV,normal)),3.);
   vec3 horizon=texture2D(cityHorizon,vec2(atan(rayW.z,rayW.x)*.52,clamp(.27+rayW.y*.82,.025,.98))).rgb*(.25+.75*lumDay);
   float isWindshield=1.-step(.014,distance(vColor.rgb,vec3(.0185,.0578,.107)));
   float bodyGloss=.042+.13*fres;
   outgoingLight+=horizon*mix(bodyGloss*max(vColor.r,max(vColor.g,vColor.b)),.26+.31*fres,isWindshield);
   outgoingLight+=vec3(1.,.69,.36)*pow(max(dot(normalize(skySun),rayW),0.),97.)*lumDay*(.31+isWindshield);
   if(vColor.r>.91&&vColor.g<.006&&vColor.b<.003)outgoingLight+=vec3(1.,.024,.006)*(.28+.53*(1.-lumDay)+brakeGlow);
   if(vColor.r>.99&&vColor.g>.79&&vColor.b>.45&&vColor.b<.58)outgoingLight+=vec3(1.,.82,.55)*(1.-lumDay);
   #include <opaque_fragment>`)
};
function weld(g){
 const pos=[],norm=[],col=[],idx=[];
 for(let mesh of g.children.slice()){
  mesh.updateMatrix();const buf=mesh.geometry.clone().applyMatrix4(mesh.matrix),{position:p,normal:n}=buf.attributes,base=pos.length/3;
  pos.push(...p.array);norm.push(...n.array);
  const c=mesh.material.color;
  for(let i=0;i<p.count;i++)col.push(c.r,c.g,c.b);
  if(buf.index)for(let i of buf.index.array)idx.push(i+base);else for(let i=0;i<p.count;i++)idx.push(i+base);
  g.remove(mesh);buf.dispose();if(!Object.values(geo).includes(mesh.geometry))mesh.geometry.dispose()
 }
 if(!pos.length)return;
 const b=new T.BufferGeometry();
 for(let [k,v] of [['position',pos],['normal',norm],['color',col]])b.setAttribute(k,new T.Float32BufferAttribute(v,3));
 b.setIndex(idx);part(g,b,metal,0,0,0)
}
function make(id){
 const it=goods(id),f=it.family,paint=it.tint,moto=f===1,tri=f===5,sport=f===4,pick=f===3,closed=G.cabin(id),supercar=id==='lambo';
 const root=new T.Group(),g=new T.Group(),door=new T.Group(),wheels=[];
 const R=f===0?.334:moto?.275:tri?.24:pick?.412:.339;
 const B=(...args)=>piece(g,...args),rod=(a,b,r,c)=>{
   const dir=V(...b).sub(V(...a)),m=V(...a).lerp(V(...b),.5),q=part(g,geo.rod,c,...m.toArray());
   q.scale.set(r,dir.length(),r);q.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
 };
 const hull=(rows,c)=>{
   const v=[],idx=[];
   rows.forEach(([z,w,lo,hi],i)=>{
    for(let [x,y] of [[-w*.9,lo],[-w,lo+.064],[-w*.99,hi-.057],[-w*.86,hi],[w*.86,hi],[w*.99,hi-.057],[w,lo+.064],[w*.9,lo]])v.push(x,y,z);
    if(i)for(let j=0;j<8;j++){const a=(i-1)*8+j,b=(i-1)*8+(j+1)%8;idx.push(a,b,a+8,b,b+8,a+8)}
   });
   for(let i=1;i<7;i++){const t=rows.length*8-8;idx.push(0,i+1,i,t,t+i,t+i+1)}
   const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setIndex(idx);b.computeVertexNormals();part(g,b,c,0,0,0)
 };
 for(let s of [-1,1])for(let sign of closed||tri&&s===1?[-1,1]:[0]){
   const z=s*(closed?(pick?1.52:1.322):tri?.887:moto?.632:.568);
   const x=sign*(tri?.557:pick?.954:.9),q=new T.Group();root.add(q);q.position.set(x,R,z);wheels.push(q);
   const w=closed?.11:tri||moto?.069:id==='mtb'?.042:.024;
   part(q,new T.TorusGeometry(R-w,w,9,32),tire,0,0,0,0,PI/2);
   part(q,new T.TorusGeometry(R-w*1.78,.017,6,24),supercar?gold:silver,0,0,0,0,PI/2);
   part(q,new T.CylinderGeometry(R*.237,R*.237,2*w+.018,14),black,0,0,0,0,0,PI/2);
   for(let i=0;i<7;i++)piece(q,supercar?gold:silver,sign*.061,0,0,w*.78,(R-w*1.75)*2,closed?.032:.009,i*PI/7);
   weld(q)
 }
 if(!closed){
   const tube=(a,b,r=.025,c=paint)=>rod([0,...a],[0,...b],r,c);
   tube([R,-(tri?.887:moto?.632:.568)],[1.165,-.368],moto?.061:.027);
   tube([.318,.061],[.27,moto?.623:tri?.88:.57],.032);
   tube([.318,.06],[.932,.19],.023);
   tube([R,tri?.88:.57],[.87,.17]);tube([.32,.05],[.84,-.465]);
   if(!tri&&id!=='moto')tube([.82,.155],[.85,-.466],id==='road'?.025:.037);
   rod([-.299,1.165,-.368],[.299,1.165,-.368],.024,black);
   if(id==='road')for(let s of [-1,1])rod([.287*s,1.164,-.369],[.287*s,1.032,-.432],.024,black);
   B(black,0,moto||tri?.759:.904,.119,moto||tri?.439:.204,.088,moto?.53:.26);
   if(moto||tri){
    B(paint,0,.531,.222,.427,.38,.646);
    B(paint,0,.672,-.442,.445,.701,.218,-.24);
    B(black,0,.287,-.094,.421,.073,.675);
    B(0xffefa6,0,1.031,-.557,.264,.094,.152);
    if(id!=='moto'&&moto){
      hull([[-.526,.143,.476,.884],[-.275,.269,.467,1.03],[.13,.199,.48,.749]],paint);
      B(glass,0,1.107,-.486,.388,.297,.06,-.524);
      for(let a of [-1,1])B(silver,a*.229,.414,.506,.099,.094,.547,-.139)
    }
    if(moto)B(black,0,.701,.583,.476,.28,.327);
   }else{B(0xcd231a,0,.744,.448,.089,.054,.054);B(0xffefc9,0,1.08,-.464,.061,.057,.072)}
   if(tri){
    B(paint,0,.451,1.044,1.123,.18,1.24);B(0x263332,0,.59,1.07,1.01,.221,1.1);
    for(let a of [-1,1]){
      B(paint,a*.536,.741,1.024,.065,.547,1.23);
      if(id==='tuk')for(let b of [-.47,1.49])B(black,a*.531,1.309,b,.045,1.64,.052)
    }
    B(paint,0,.762,1.643,1.06,.482,.05);
    if(id==='tuk'){B(black,0,2.114,.506,1.219,.152,2.16);B(gold,0,2.009,.506,1.231,.072,2.169);B(glass,0,1.436,-.482,1.041,.907,.041)}
    else for(let a of [-1,1])B(0xbb7843,.235*a,.942,1.048,.418,.46,.79)
   }
 }else{
   const roof=pick?1.828:supercar?1.165:sport?1.235:1.519,base=pick?1.09:sport?.758:.94;
   const end=pick?2.38:2.049;
   hull([[-2.14,.841,.214,sport?.49:.74],[-1.72,.947,.181,base-.126],[-1.21,.965,.171,base],[-.73,.921,.162,base],[.601,.914,.164,base],[1.283,.965,.17,base+.066],[end,.921,.23,base]],paint);
   hull([[-1.092,.828,base-.161,base],[-.381,.737,base-.033,roof-.053],[pick?.351:.547,.747,base-.017,roof],[pick?.483:1.345,.813,base-.098,base+.082]],glass);
   B(paint,0,roof,.079,1.325,.044,pick?.797:1.002,-.051);
   if(pick){B(black,0,base+.039,1.365,1.644,.13,1.69);B(paint,0,base+.128,2.362,1.814,.242,.071)}
   if(id==='taxi'){B(gold,0,roof+.109,.078,.651,.176,.315);B(black,0,roof+.104,-.085,.395,.075,.02)}
   if(sport)B(black,0,base+.24,1.82,supercar?1.873:1.606,.071,.245);
   for(let s of [-1,1]){
     rod([s*.688,roof-.046,-.368],[s*.827,base-.021,-1.091],.045,paint);
     rod([s*.715,roof-.019,pick?.322:.566],[s*.815,base+.044,pick?.502:1.3],.073,paint);
     B(black,s*.735,(base+roof)/2,.305,.045,roof-base,.056);
     B(paint,s*.973,base+.12,-.524,.213,.091,.157);
     B(0xffedbd,s*.58,sport?.482:.714,-2.135,.427,.068,.075,0,-s*.037,s*.095);
     B(black,s*.492,.344,-2.122,.483,.14,.082);
     B(0xfa0b02,s*.594,base-.12,end+.022,.52,.097,.049);
     B(black,s*.637,.289,end+.041,.189,.125,.086);
     B(black,s*.943,.219,.02,.065,.096,2.58);
     if(pick)B(paint,s*.877,base+.129,1.389,.116,.232,1.973);
     if(sport)B(black,s*.57,base+.118,1.839,.047,.264,.064)
   }
   if(sport){
     for(let s of [-1,1]){
       B(black,s*.59,base-.12,end+.023,.572,.13,.048);
       for(let k=0;k<3;k++)B(0xfa0b02,s*(.463+k*.132),base-.12,end+.053,.11,.068,.02,0,0,-s*.24);
       B(black,s*.651,base-.433,end+.03,.222,.122,.13);
       part(g,new T.TorusGeometry(.062,.009,6,16),silver,s*.651,base-.428,end+.101);
       B(black,s*.64,base+.119,1.812,.037,.24,.121,.13);
     }
     for(let j=0;j<6;j++)B(black,0,base+.087+.044*j,1.285-.114*j,1.321,.024,.08,.184)
   }
   B(black,0,base-.28,end+.023,1.624,.139,.044);B(0x1872b4,0,base-.257,end+.057,.423,.126,.048);
   door.position.set(-.936,.534,-.704);
   piece(door,paint,0,base/2-.427,.615,.064,base-.197,1.212);
   piece(door,black,-.044,base-.699,1.047,.036,.033,.187);
   piece(door,glass,.1,(roof+base)/2-.55,.617,.047,roof-base-.06,1.036,0,0,-.202);
   weld(door);root.add(door)
 }
 weld(g);root.add(g);
 const shade=part(root,geo.flat,G.mats.ao,0,.032,0);shade.scale.set(closed?3.3:1.77,1,closed?5.83:3.11);shade.castShadow=false;
 root.userData={wheels,R,id,door};scene.add(root);return root
}
function motor(id,x,y,z,angle,travel,open=0){
 brakeGlow.value=(G.braking||(G.velocity>0&&travel<=0&&G.riding))?.84:0;const car=machines[id]??(machines[id]=make(id));car.visible=true;car.position.set(x,y,z);car.rotation.y=angle;
 for(const w of car.userData.wheels)w.rotation.x-=travel/car.userData.R;
 car.userData.door.rotation.y=-open*1.12;
 G.pedal=(G.pedal||0)+travel*2.26
}
function parkVehicles(){for(let m of Object.values(machines))m.visible=false}
Object.assign(G,{motor,parkVehicles,vehicle:make,cabin:key=>key&&[2,3,4].includes(goods(key)?.family)})
})(H,THREE);
