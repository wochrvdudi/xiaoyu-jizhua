'use strict';
(function(G){
const {$,points,profile:P}=G;
const pt=(x,z,name,action)=>({x,z,name,action});
const loc=(key,name)=>({...points.find(p=>p.key===key),...(name?{name}:{})});
const stations=[loc('stall'),loc('track'),loc('library'),loc('food'),loc('lake'),loc('dorm'),loc('class'),loc('gate'),loc('eastField'),pt(-373,-20,'第四餐厅'),pt(-210,67,'师生活动中心'),pt(-461,18,'校医院')];
const types=['送外卖','操场赛跑','图书馆找书','食堂买饭','湖边捡垃圾','帮同学搬东西','帮同学搬东西','送外卖','操场赛跑','带饭','占座','借充电器'];
const icons=['food','run','book','food','leaf','pack','pack','food','run','food','chair','bolt'];
const taskSlots=stations.map((where,id)=>({where,id,kind:types[id],spot:where.key,icon:icons[id]}));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const who='小林 阿禾 宇航 言言 阿哲 雨桐 老周 小杨 阿苏 星星 少杰 小北 青禾 池月 子乔 一帆'.split(' ');
const titles=[
'趁热送达|刚出锅的美味|社团加餐|夜市专送','弯道超车|追风训练|百米热身|校运会选拔','失落的书签|书架寻踪|馆藏接力|考前借阅','午饭铃响|食堂巡味|排队取餐|饭卡寻踪','守护洗月湖|净岸行动|水边寻物|绿色校园','迎新搬家|换寝室啦|整理行李|快递大王','社团布展|毕业季|教室搬迁|新书到校','东门快送|校门取餐|代送下午茶|新生点单','御风挑战|接力冲刺|极限弯道|田径新星','宿舍带饭|球场补给|赶课带餐|午休便当','前排留位|一同自习|考前冲刺|赶早八','剩余电量 1%|充电告急|数据线在哪|寻找充电宝'];
const places=[pt(-467,20.5,'校医院门口'),pt(-412,17,'红馆门口'),pt(205,39,'行政楼门前'),pt(-210,68,'活动中心北门'),pt(70,57,'公教 A 座'),pt(94,125,'公教 E 座'),pt(-70,56,'公教 B 座'),pt(225,204,'崇实园 10 号楼'),pt(-103,204,'诚朴园 1 号楼'),pt(103,204,'崇实园 6 号楼'),pt(-185,-77,'博物馆'),pt(-80,-54,'美术与设计学院'),pt(394,35,'音乐学院'),pt(392,-35,'体育楼'),pt(-191,0,'图书馆台阶')];
const newJob=(id)=>{
 const round=Math.floor(P.done/5),depth=Math.min(3,Math.floor(P.done/7)),w=stations[id],whoName=pick(who),title=pick(titles[id].split('|'))+' · '+whoName;
 const targets=[],add=(p,action)=>targets.push({...p,action});
 let desc='',limit=0,spawn=null,detail='',count=1+Math.min(depth,2);
 const mix=shuffle(places.filter(o=>G.distance(o,w)>24)).sort((a,b)=>Math.floor(G.distance(a,w)/300)-Math.floor(G.distance(b,w)/300));
 if(id===0||id===7){
  detail=pick(['炸鸡爪','炸翅尖','香酥鸡柳','烤鸡腿','奶茶','小酥肉']);
  if(id===7)add(pt(653,16,'东门内侧取餐'),'领取外卖');
  let list=id===0&&P.done<2?shuffle(places.slice(0,2)):mix;
  for(const p of list.slice(0,count))add(p,'交付外卖');
  desc='送'+detail+'到'+list[0].name+(count>1?'等 '+count+' 处。':'。')
 }else if(id===1||id===8){
  let west=id===1,x=west?-482:457,z=west?259:-234,r=37.7+Math.floor(Math.random()*6)*1.19;
  let n=(west?9:13)+Math.min(round*2,15)+Math.floor(Math.random()*4);
  let begin=(west?55:0)+Math.floor(Math.random()*16);
  spawn=G.trackAt(x,z,begin,r);
  for(let i=1;i<=n;i++)add({...G.trackAt(x,z,begin+9*i,r),name:'跑道检查点 '+i},'冲刺');
  limit=n*(1.96-Math.min(.58,round*.065))+4;
  desc='限时 '+Math.ceil(limit)+' 秒，交替点左右腿，穿过 '+n+' 个黄圈。'
 }else if(id===2){
  const books=shuffle('天文入门 动物图鉴 古城记忆 数学之美 审美漫谈 近代史 设计基础 诗词选 物理趣谈 草木集'.split(' '));
  const shelves=shuffle([[-207.15,-7.41,'北架'],[-207.15,7.41,'南架'],[-212,-6.4,'西北架'],[-212,6.4,'西南架']]);
  for(let [x,z,side] of shelves.slice(0,Math.min(2+depth,4)))add(pt(x,z,side+'《'+books.shift()+'》'),'找书');
  add(pt(-214,0,'借阅台'),'办理借阅');desc='从图书馆东侧进入，按顺序找书并办理借阅。'
 }else if(id===3){
  let menu=shuffle(['水饺','牛肉面','烤肉饭','锅贴','南瓜粥','豆浆','煎饼','麻辣烫','米粉']);
  add(pt(0,232,'第一餐厅入口'),'领餐券');
  for(let x of shuffle([-3.5,0,3.5]).slice(0,Math.min(2+depth,3)))add(pt(x,240.4,['一','二','三'][x/3.5+1]+'号窗口 · '+menu.pop()),'买饭');
  desc='用预付餐券在窗口买饭，完成后恢复饱腹值。'
 }else if(id===4){
  const route=shuffle([[-259,94],[-269,94],[-269,104],[-269,116],[-278,117],[-284,117],[-251,94]]);
  for(const [x,z] of route.slice(0,3+depth))add(pt(x,z,'栈道 · '+pick(['塑料瓶','易拉罐','饮料瓶'])),'捡起垃圾');
  desc='清理木栈道上散落的 '+targets.length+' 件垃圾。'
 }else if(id===5||id===6){
  detail=pick(['课本','纸箱','活动海报','行李','器材','社团资料']);
  add(id===5?places[7]:places[4],'搬起'+detail);
  for(let p of mix.slice(0,count))if(G.distance(p,targets[0])>12)add(p,'交付'+detail);
  if(targets.length<2)add(places[3],'交付'+detail);
  desc='把'+detail+'搬到'+targets[1].name+'。'
 }else if(id===9){
  detail=pick(['小炒肉','午餐','鸡排饭','盖饭','牛肉饼']);
  add(pt(-373,-32,'四餐厅 · '+detail),'取餐');
  for(let q of shuffle(places.slice(7,10)).slice(0,count))add(q,'送到同学手中');
  desc='去第四餐厅帮同学带'+detail+'，再送回宿舍。'
 }else if(id===10){
  const seats=shuffle([[70,67,'A'],[-70,67,'B'],[-94,134,'C'],[0,134,'D'],[94,134,'E']]);
  for(const [x,z,s] of seats.slice(0,count))add(pt(x,z,'公教 '+s+' 座 · '+pick(['前排','靠窗','自习区'])),'留座');
  desc='到'+targets[0].name+'替同学留座。'
 }else{
  add(pick([places[1],places[3],places[10],places[11]]),'借充电器');
  for(let p of shuffle(places.slice(4,10)).slice(0,count))add(p,'交给同学');
  add(targets[0],'归还充电器');desc='去'+targets[0].name+'借用充电器，用完记得还回去。'
 }
 const code=[id,title,detail,targets.map(q=>q.name+'@'+q.x.toFixed(1)+'/'+q.z.toFixed(1)).join('-')].join('/');
 return {id,title,code,kind:types[id],desc,points:targets,spawn,limit,index:0,base:round}
};
const COOL=3;
function cooling(id){return !!(P.cool&&P.done-(P.cool[id]??-99)<COOL)}
function roll(keep){
 if(G.inLobby)return;
 let used=new Set(P.completed);
 const sig=c=>{const q=c.split('/');return q[2]?q[0]+'/'+q[2]+'|'+(q[3]||'').split('-')[0]:''};
 const usedSig=new Set(P.completed.map(sig).filter(Boolean));
 if(!keep||!Array.isArray(P.jobs)||P.jobs.length!==taskSlots.length){
  P.jobs=taskSlots.map(({id})=>{
    let t;for(let i=0;i<160;i++){t=newJob(id);if(!used.has(t.code)&&!usedSig.has(sig(t.code)))return t}
    t.title+=' · 加场 '+(P.done+1);t.code+='-'+P.done;return t
  });P.roll++
 }
 taskSlots.forEach((t,i)=>Object.assign(t,P.jobs[i]));
 if(!P.active&&(!keep||!taskSlots[P.selected]||cooling(P.selected))){
  const pool=taskSlots.filter(t=>t.id!==G.lastJob&&!cooling(t.id));
  P.selected=pick(pool.length?pool:taskSlots.filter(t=>t.id!==G.lastJob)).id
 }
}
function amount(t){return P.active&&P.active.id===t.id?P.active.reward:60+P.done*17+Math.floor(P.done/5)*24}
function offer(t){return {...P.jobs[t.id],points:P.jobs[t.id].points.slice(),reward:amount(t),index:0}}
function startJobs(){
 const first=P.roll===0;roll(!first);if(first&&!P.active)P.selected=0;
 if(P.active)P.selected=P.active.id;G.commit()
}
function nextJob(t){
 G.lastJob=t.id;P.completed.push(t.code);(P.cool??={})[t.id]=P.done;roll(false)
}
Object.assign(G,{tasks:taskSlots,cooling,amount,offer,startJobs,nextJob,nextRefresh(){roll(false);G.commit();G.toast("校园有新委托，手机里查看")},shuffle,places,pick})
})(H);
