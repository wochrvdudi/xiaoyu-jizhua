'use strict';
(function(G,T){
const {$,clamp,PI,TAU,points,profile:P}=G;
let zoom=1,centerX=66,centerZ=-9,selected,items=[],mapSource,down=null,touchPoints=new Map(),initial=0,pinch=0,scale=1;
function destination(x,z,yaw=0,pitch=.055){
  if(!G.fits(x,z,.43))for(let j=1;j<32;j++)for(let i=0;i<20;i++){
    const a=i*TAU/20,X=x+Math.cos(a)*j,Z=z+Math.sin(a)*j;
    if(G.fits(X,Z,.49)&&!G.roomAt(X,Z))return {x:X,z:Z,yaw,pitch}
  }
  return {x,z,yaw,pitch}
}
function add(name,x,z,entry,kind='地点'){
  if(items.find(o=>o.name===name))return;
  items.push({name,x,z,entry:entry||destination(x,z),kind})
}
function register(){
  for(const p of points)add(p.name,p.px,p.pz,p,'地标');
  for(const b of G.doors){
    const q=G.structures.find(o=>o.title===b.name);
    const entry=destination(b.x+b.nx*7,b.z+b.nz*7,Math.atan2(b.nx,b.nz));
    add(b.name,q?.x||b.x,q?.z||b.z,entry,'建筑')
  }
  const more=[
    ['河北师范大学（裕华校区）',0,0],['时光塔',1,-2],['时光美食文化街前广场',-588,59],
    ['人工湖',-282,116],['慧泉广场',-267,-105],['牡丹园',288,-218],['师大桃李园',563,-235],
    ['北1门',-155,-322],['南栗明渠',-35,356],['顺天大道',0,-213],['京兆路',38,-317],['津卫路',34,184],['建设南大街',-594,159],
    ['太行道',266,-148],['风华路',-91,343],['民心河',758,117],['裕翔街',783,-134],
    ['南二环东路',0,-391],['仓丰路',0,360],['城西路',-435,0],['乙江路',370,-132],
    ['公共体育教学部',-544,259],['操场',-481,262],['篮球场西区',-367,105],
    ['操场饭桌',-243,266],['第五餐厅',-371,-44],['第二餐厅',-14,280],['第三餐厅',21,281],
    ['学生第一浴室',-29,306],['校友梁漱溟雕像',-148,192],['裕华公安分局东石派出所',-234,68],
    ['计算机管理中心',224,-61],['河北师范大学理科群7',110,-291],['河北师范大学理科群1',215,-94],
    ['河北师范大学裕华校区崇实园',213,259],['河北师范大学启智园',-475,-93],
    ['小范超市',326,338],['国培大厦会议中心',482,228],['师大西门公交站',-594,43]
  ];
  const aliases={'人工湖':'洗月湖','时光塔':'四方广场','河北师范大学（裕华校区）':'四方广场','时光美食文化街前广场':'小雨炸鸡爪','操场':'凌云运动场','公共体育教学部':'凌云运动场','第五餐厅':'第四餐厅','第二餐厅':'第一餐厅','第三餐厅':'第一餐厅','学生第一浴室':'第一餐厅','计算机管理中心':'理科群1','河北师范大学理科群7':'理科群7','河北师范大学理科群1':'理科群1','国培大厦会议中心':'会议中心','河北师范大学启智园':'启智园','河北师范大学裕华校区崇实园':'崇实园'};
  const views={'校友梁漱溟雕像':destination(-148,186,PI),'南栗明渠':destination(-40,358,PI),
    '民心河':destination(743,117,-PI/2),'裕翔街':destination(743,-134,-PI/2)};
  for(let [name,x,z] of more)add(name,x,z,views[name]||items.find(i=>i.name===aliases[name])?.entry);
  for(const e of G.extras)add((e.id==='wall'?'♥ ':'')+e.name,e.x,e.z,{...e.entry,name:e.name},'活动');
  G.locations=items
}
function entryPoint(){return {...selected.entry,name:selected.name}}
function initAtlas(base){
  mapSource=base;register();
  $('plus').onclick=()=>{zoom=clamp(zoom*1.56,1,8);paint()};
  $('minus').onclick=()=>{zoom=clamp(zoom/1.56,1,8);paint()};
  $('center').onclick=()=>{centerX=G.player.x;centerZ=G.player.z;zoom=Math.max(zoom,3.6);paint()};
  $('search').oninput=directory;
  $('travel').onclick=()=>{
    if(P.active||G.wanted){G.toast('任务或追捕期间需自行前往');return}
    G.endRide(true);G.clearCrowd();G.clearEvent();G.go(entryPoint());G.guide(entryPoint())
  };
  $('navigate').onclick=()=>{
    if(P.active){G.toast('当前正在指引任务目标');return}
    G.guide(entryPoint());G.panel(null)
  };
  const field=$('terrain'),xy=e=>innerWidth<innerHeight?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
  field.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0016),1,8);paint()};
  field.onpointerdown=e=>{
    if(e.target.closest('button'))return;
    field.setPointerCapture(e.pointerId);
    const pt=xy(e);touchPoints.set(e.pointerId,pt);down=pt;
    if(touchPoints.size===2){const [a,b]=[...touchPoints.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);initial=zoom}
  };
  field.onpointermove=e=>{
    if(!touchPoints.has(e.pointerId))return;const pt=xy(e);
    touchPoints.set(e.pointerId,pt);
    if(touchPoints.size===2){
      const [a,b]=[...touchPoints.values()];zoom=clamp(initial*Math.hypot(a[0]-b[0],a[1]-b[1])/Math.max(1,pinch),1,8)
    }else if(down){centerX-=(pt[0]-down[0])/scale;centerZ-=(pt[1]-down[1])/scale}
    down=pt;paint()
  };
  field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{touchPoints.delete(e.pointerId);down=[...touchPoints.values()][0]||null}
}
function button(txt,fn){
  const b=document.createElement('button');b.textContent=txt;b.onclick=fn;return b
}
function select(p,move){
  selected=p;if(move){centerX=p.x;centerZ=p.z;zoom=Math.max(zoom,3.8)}
  directory();paint()
}
function directory(){
  const box=$('places'),prev=box.scrollTop,s=$('search').value.trim().toLowerCase();box.replaceChildren();
  for(const item of items){
    if(!item.name.toLowerCase().includes(s))continue;
    const b=button(item.name,()=>select(item,true));if(item===selected)b.classList.add('chosen');
    box.appendChild(b)
  }
  box.scrollTop=prev;
  if(!box.children.length)box.textContent='没有找到此地点'
}
function paint(){
  const field=$('terrain'),c=$('plan'),w=field.clientWidth,h=field.clientHeight;
  if(!w||!h)return;
  c.width=w*2;c.height=h*2;
  scale=Math.min(w/1400,h/805)*zoom;
  const a=c.getContext('2d');a.scale(2,2);
  if(zoom===1){centerX=66;centerZ=-9}
  centerX=clamp(centerX,-598,784);centerZ=clamp(centerZ,-396,362);
  const X=x=>w*.5+(x-centerX)*scale,Y=z=>h*.5+(z-centerZ)*scale;
  a.drawImage(mapSource,X(-645),Y(-431),1430*scale,835*scale);
  if(G.routePoints?.length>1){
    a.beginPath();a.moveTo(X(G.player.x),Y(G.player.z));for(const q of G.routePoints)a.lineTo(X(q.x),Y(q.z));
    a.strokeStyle='#fff';a.lineWidth=5;a.stroke();a.strokeStyle='#0479eb';a.lineWidth=2.5;a.stroke()
  }
  for(let t of G.tasks){
    const {x,z}=t.where;
    a.fillStyle=G.cooling?.(t.id)?'#8a9299':'#ffbc20';a.beginPath();a.arc(X(x),Y(z),4,0,TAU);a.fill();a.strokeStyle='white';a.lineWidth=1;a.stroke()
  }
  const x=X(G.player.x),z=Y(G.player.z);
  G.mapMarker(a,x,z,9);
  const pins=$('pins'),used=[];pins.replaceChildren();
  a.font='bold '+clamp(Math.min(innerWidth,innerHeight)*.0293,10,17)+'px sans-serif';
  const labels=[selected,...items.filter(o=>o.kind==='活动'),items[0],items[3],items[1],items[6],items[9],items[7],items[4],items[8],items[10],...items];
  for(const p of new Set(labels)){
    let dx=X(p.x),dy=Y(p.z);
    const ww=a.measureText(p.name).width+13,hh=Math.max(20,Math.min(30,innerHeight*.052));
    if(p!==selected&&(dx<-5||dx>w+5||dy<0||dy>h))continue;
    if(dx<-20||dy<-20||dx>w+20||dy>h+20)continue;
    dx=clamp(dx,ww/2,w-ww/2);dy=clamp(dy,hh/2,h-hh/2);
    if(Math.abs(dx-x)<ww/2+5&&Math.abs(dy-z)<hh*.8)dy=clamp(z+hh,hh/2,h-hh/2);
    if(used.some(([u,v,r])=>Math.abs(u-dx)<(ww+r)*.5+1&&Math.abs(v-dy)<hh+2))continue;
    if(dx+ww/2>w-45&&dy>h-119)continue;
    const b=button(p.name,()=>select(p,false));b.style.left=dx+'px';b.style.top=dy+'px';
    b.className=p.kind==='活动'&&p!==selected?'specialPin':p===selected?'selected':p.kind==='地标'?'quest':'';
    used.push([dx,dy,ww]);pins.appendChild(b)
  }
  $('selectedPlace').textContent=selected.name+'　'+Math.round(G.distance(G.player,selected.entry))+' m';
  $('visited').textContent=items.length+' 处标注';
  $('travel').hidden=!!P.active||!!G.wanted;$('navigate').hidden=!!P.active
}
function atlas(){
  $('search').value='';$('places').scrollTop=0;
  zoom=1;
  const target=G.target();
  selected=items.find(o=>o.name===target?.name)||items.reduce((a,b)=>G.distance(a,target)<G.distance(b,target)?a:b);
  directory();paint()
}
Object.assign(G,{atlas,initAtlas,redrawAtlas:paint})
})(H,THREE);
