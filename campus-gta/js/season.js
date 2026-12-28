'use strict';
(function(G,T){
const {profile:P,$,el,art,icon,commit,owned,goods,award,dateKey,clamp,ranks}=G;
function btn(s,fn,css='blue',disabled=false){
 const b=el('button',css,s);b.disabled=!!disabled;if(fn)b.onclick=fn;return b
}
function openPage(name,style=''){
 G.panel('feature');$('headline').textContent=name;const body=$('content');body.className='scroll '+style;body.replaceChildren();body.scrollTop=0;return body
}
function row(name,desc,action,cls=''){
 const r=el('div','infoRow '+cls),d=el('div');d.append(el('b','',name),el('small','',desc));r.append(d);if(action)r.append(action);return r
}
const metrics=[
 ['初来乍到','完成第一单',()=>P.done,1,'task'],
 ['委托达人','累计 10 单',()=>P.done,10,'cup'],
 ['校园向导','到访 10 处地标',()=>P.footprints,10,'loc'],
 ['足迹遍布','走遍全部地标',()=>P.footprints,19,'flag'],
 ['喵星朋友','找到五只猫',()=>P.found.filter(s=>s!=='stone').length,5,'heart'],
 ['校园猫王','五只猫与校训石',()=>P.found.length,6,'cup'],
 ['兜风新手','驾驶 1 千米',()=>P.dist,1000,'car'],
 ['公路之星','驾驶 10 千米',()=>P.dist,10000,'car'],
 ['考场新秀','完成一次考试',()=>P.exams,1,'book'],
 ['满分学霸','常识挑战全对',()=>P.examBest,10,'cup'],
 ['社团活跃分子','参加 3 次社团活动',()=>P.club,3,'music'],
 ['校园摄影师','拍摄 5 张照片',()=>P.photos,5,'loc']
];
function socialStats(){
 const day=dateKey();
 $('dayDot').hidden=P.sign===day;$('msgDot').hidden=P.notice>=3;$('giftDot').hidden=P.days.includes(day)||P.days.length>=7;
 const pane=$('medals');
 let tags=metrics.map((m,i)=>m[2]()>=m[3]?i:-1).filter(i=>i>=0);P.badges=tags;
 pane.replaceChildren();
 for(let i of (tags.length?tags.slice(-3):[-1]))pane.append(art(i<0?'cup':metrics[i][4],i<0?'#6c92ab':'#ef8e14'));
 pane.append(el('b','','成就 '+tags.length+' / '+metrics.length));
 $('jukebox').classList.toggle('mutedSound',!P.bgm);$('jukebox').setAttribute('aria-label',P.bgm?'音乐':'音乐已暂停')
}
function achievements(){
 const b=openPage('我的成就 · '+P.badges.length+' / '+metrics.length,'medalGrid');
 metrics.forEach(([n,d,fn,t,ico])=>{
   const value=Math.floor(fn()),win=value>=t;
   const item=el('div','medalCard'+(win?' won':''));
   item.append(art(ico),el('b','',n),el('small','',d),el('em','',win?'已获得':Math.min(value,t)+' / '+t));b.append(item)
 })
}
function attendance(){
 const today=dateKey(),c=openPage('每日签到');
 c.append(el('p','tipline','已累计签到 '+P.daily+' 天　·　每日零点更新，和七日福利分开领取。'));
 const prize=25+P.daily*5;
 c.append(row('第 '+(P.daily+1)+' 次签到','金币 +'+prize+'　经验 +10',btn(P.sign===today?'今日已领':'签到领取',()=>{
  if(P.sign===dateKey())return;P.sign=dateKey();P.daily++;award(prize,'签到成功',10);attendance()
 },'orange',P.sign===today)));
 for(let i=1;i<5;i++)c.append(row('第 '+(P.daily+i+1)+' 次签到','金币 +'+(prize+5*i)))
}
function welfare(){
 const c=openPage('新生七日福利','week'),t=dateKey();
 c.append(el('p','tipline','每天可领一次，累计七天领完。第 3 天送传说皮肤，第 7 天送兰博基尼。'));
 [150,260,'star',370,480,590,'lambo'].forEach((item,i)=>{
  const good=typeof item==='string'?goods(item):null,ready=i===P.days.length&&!P.days.includes(t),past=i<P.days.length;
  const tile=el('div','gift'+(ready?' ready':'')+(good?' deluxe':''));
  const pic=good?el('div','giftPic'):art('cup');if(good)pic.style.backgroundImage='url("'+((window.SHOW_DATA||{})[item]||'')+'")';
  tile.append(el('small','','第 '+(i+1)+' 天'),pic,el('b','',good?good.name:item+' 金币'),btn(past?'已领取':ready?'领取':'待解锁',()=>{
   if(P.days.includes(dateKey())||i!==P.days.length)return;
   P.days.push(dateKey());
   if(good){
    if(owned(item))award(good.price,'重复奖励已折为金币');else{G.grant(item);award(0,'领取成功 · '+good.name);G.entrance(good)}
   }else award(item,'第 '+P.days.length+' 天福利');
   welfare()
  },'orange',!ready));c.append(tile)
 })
}
function rankings(k='coins'){
 const root=openPage('校园排行榜','leaders'),tabs=el('div','tabRow');
 for(let [key,label] of [['coins','金币榜'],['done','任务榜']])tabs.append(btn(label,()=>rankings(key),k===key?'blue':'tab'));
 tabs.append(el('small','muted','本地模拟榜单'));root.append(tabs);
 const list=['时光塔下','爱吃炸鸡爪','朗风','夏明','那年秋天','小荷','小齐同学','银杏拿铁','图书馆常客','云朵','路过的学长'].map((name,i)=>({name,coins:Math.floor(5120/(i+.94)**1.55),done:(i*13+17)%38+1}));
 list.push({...P,mine:true});list.sort((a,b)=>b[k]-a[k]);list.forEach((o,i)=>root.append(row((i+1)+'　'+o.name+(o.mine?'　· 我':''),'Lv.'+(o.mine?G.levelNo():1+Math.floor(o.done/2)),el('b','',o[k]+(k==='done'?' 单':' 金币')),o.mine?'me':'')))
}
function friends(){
 const c=openPage('好友邀请');
 c.append(el('p','tipline','邀请入口已预留，目前仅支持分享邀请码，尚未开放联网加好友。'),el('div','bigNumber',P.friends));
 const t='暮游师大 · 我在小雨炸鸡爪摊等你！邀请码 '+P.friends;
 c.append(btn('复制邀请码',async()=>{try{await navigator.clipboard.writeText(t);G.toast('已复制邀请码')}catch{G.toast('邀请码 '+P.friends+'，可长按选择')}}));
 if(navigator.share)c.append(btn('分享',()=>navigator.share({title:'暮游师大',text:t}).catch(()=>{}),'orange'))
}
function notices(){
 P.notice=3;commit();
 const c=openPage('校园公告');
 c.append(row('新生活动 · 七日见面礼','在大厅点击七日福利，领「星河旅人」与兰博基尼。',btn('领取',welfare)),row('全新限定 · 校园猫王','与五只猫打招呼，在校训石打卡。打开手机里的图鉴查看线索。',btn('图鉴',album)),row('考试周开放','进入公教楼一楼参加 90 秒常识考试。每答对一题获得 21 金币，满分再得 200 金币。'),row('夜市老板装','终极传说皮肤已上架，试穿可观看金羽出场。',btn('试穿',G.wardrobe)))
}
function album(){
 const c=openPage('校园图鉴 · '+P.found.length+' / 6');
 c.append(el('p','tipline',owned('cat')?'限定 · 校园猫王已解锁，可在背包穿戴。':'在五只猫旁按互动，再到校训石打卡，解锁限定「校园猫王」。'));
 for(let [i,o] of G.cats.entries())c.append(row(o.name,o.hint,el('b','',P.found.includes('cat'+i)?'已遇见':'待发现')));
 c.append(row('校训石','四方广场东北侧',el('b','',P.found.includes('stone')?'已打卡':'待打卡')))
}
function phonePage(){
 if(G.inLobby||G.photo||G.racing)return;
 G.panel('phoneSheet');const c=$('mobileContent');c.replaceChildren();
 const h=el('div','phoneTop');h.append(el('b','',G.timeLabel(P.minute)),el('small','','师大校园网　▮▮▮　'),btn('×',()=>G.panel(null),'phoneClose'));c.append(h);
 const apps=el('div','apps');
 for(let [name,ico,color,fn] of [
  ['任务','task','#ff883a',()=>G.ui('tasks')],['地图','loc','#10aa8d',()=>G.panel('mapview')],['消息','chat','#0faf6d',inbox],
  ['图鉴','heart','#f15585',album],['背包','pack','#9a61e4',()=>G.ui('bag')],['音乐','music','#ed5a36',playerPage],
  ['活动','cup','#df9316',nearby],['相机','loc','#30445e',()=>{G.panel(null);G.picture()}],['设置','settings','#647a9d',()=>G.ui('prefs')]
 ]){
  const b=btn('',fn,'phoneApp');const block=art(ico);block.style.background=color;b.append(block,el('span','',name));apps.append(b)
 }
 c.append(apps,btn(P.active?'进行中 · '+P.active.title:'新委托 · '+G.tasks[P.selected].title,()=>G.ui('tasks'),'phoneDock'))
}
function inbox(){
 const r=openPage('校园消息');r.append(row('小林','晚十一点到早六点是门禁时间。回宿舍可以休息，找我能接每日委托。'));
 for(let msg of P.notes)r.append(row(G.timeLabel(msg.at),msg.text))
}
function nearby(){
 const b=openPage('校园活动');for(let s of G.extras)b.append(row((s.id==='wall'?'♥ ':'')+s.name,Math.round(G.distance(s,G.player))+' 米',btn('指路',()=>{
 if(P.active){G.toast('当前正在引导委托');return}G.guide({...s.entry,name:s.name});G.panel(null)
 })))
}
function audioPrefs(){
 $('bgm').textContent=P.bgm?'播放中':'已暂停';$('soundSwitch').textContent=P.sfx?'已开启':'已关闭';$('chooseSong').value=P.music;
 $('bgm').classList.toggle('disabled',!P.bgm);$('soundSwitch').classList.toggle('disabled',!P.sfx);G.syncSounds();commit()
}
function playerPage(){
 const c=openPage('随身听');
 c.append(row('正在选择 · '+G.tracks[P.music],G.riding&&G.cabin(G.riding)&&P.radio!==false?'车载电台 · '+G.tracks[(P.music+2)%5]:'校园频道',btn(P.bgm?'暂停':'播放',()=>{P.bgm=!P.bgm;audioPrefs();playerPage()},'orange')));
 G.tracks.forEach((n,i)=>c.append(row('0'+(i+1)+'　'+n,['放克流行','轻柔钢琴','电子舞曲','国风律动','木吉他'][i],btn(i===P.music?'已选择':'切换',()=>{P.bgm=true;P.music=i;audioPrefs();playerPage()}))));
 c.append(row('车内音乐','可切换至车载电台或保留当前播放列表',btn(P.radio===false?'普通频道':'车载电台',()=>{P.radio=P.radio===false;audioPrefs();playerPage()})))
}
function vehicleView(it){tryOn(it)}
function trialContents(kind){
 return kind==='车库'?G.fleet:kind==='穿搭'?G.skins:kind==='用品'?G.articles.filter(o=>o.slot!=='food'):G.weapons
}
let previous=false,start=0,lastWidth=0,g0=0;
function entrance(it,speak=true){
 if(it.kind!=='穿搭'){G.sound('reward');return}
 G.sound('theme',it.tier);if(speak&&it.line)G.voice(it.line,it.tier)
}
function tryOn(it){
 if(!G.trying){previous=G.inLobby;G.panel(null);G.hideActors();G.leaveCampus();G.inLobby=true;G.stageOn(true)}
 G.parkVehicles();G.trying=it.id;
 const isCar=it.kind==='车库',wear=it.kind==='穿搭';
 G.trialBase=isCar?-.63:it.slot==='back'?Math.PI+.41:it.slot==='right'||it.kind==='武器'?-.67:it.slot==='left'?.69:-.09;
 G.previewAngle=G.trialBase;G.student();G.refreshId=(G.refreshId||0)+1;
 $('app').classList.add('previewing');$('cinema').hidden=false;
 const tier=it.tier??(isCar?it.family===4?3:1:it.price>=500?2:0);
 G.trialTier=tier;
 $('cinema').className='tier'+tier+(isCar?' carStage':'');
 $('tierTag').textContent=wear?ranks[it.tier]:it.kind;
 $('lookName').textContent=it.name;$('lookLine').textContent=wear?'“'+it.line+'”':it.info;
 $('leaveTry').textContent=wear?'退出试穿':'退出预览';
 const owned=G.owned(it.id),equipped=owned&&(P.car===it.id||P.skin===it.id||P.weapon===it.id||P.gear.includes(it.id));
 $('lookBuy').replaceChildren(btn(owned?equipped?(wear?'已穿戴':'已装备'):wear?'换上':isCar?'选用':'装备':it.id==='cat'?'图鉴解锁':'购买 · '+it.price+' 金币',()=>{
  if(!owned&&it.id==='cat'){endTry();album();return}
  if(G.itemAct(it.id)){endTry();G.panel(null)}
 },'orange',equipped));
 start=performance.now();G.renderer.shadowMap.needsUpdate=true;entrance(it)
}
function endTry(){
 if(!G.trying)return;
 G.parkVehicles();G.inLobby=previous;G.trying=null;G.previewAngle=.07;G.stageOn(previous);G.student();G.refreshId++;
 $('app').classList.remove('previewing');$('cinema').hidden=true;G.renderer.shadowMap.needsUpdate=true;G.reopenShop()
}
function previewFrame(dt){
 if(!G.trying)return;
 const it=goods(G.trying),t=(performance.now()-start)/1000,u=clamp(t/1.21,0,1),tier=G.trialTier;
 if(u<1)G.previewAngle=G.trialBase-2*Math.PI*(1-u)**3;
 const c=$('effects'),w=$('app').clientWidth,h=$('app').clientHeight,a=c.getContext('2d');
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 a.clearRect(0,0,w,h);a.save();a.translate(w/2,h*.51);a.globalCompositeOperation='lighter';
 const color=['#d5f3ff','#52ffd1','#cba7ff','#ffda76','#ffac37'][tier],amount=12+tier*24;
 if(tier>=2){
  let r=h*(.29+u*.19);a.strokeStyle=color;a.lineWidth=1.7;
  for(let n=0;n<3;n++){a.globalAlpha=(.27+.27*(1-u));a.beginPath();a.ellipse(0,h*.357,r*.87+n*15,r*.174+n*5,0,t*.67+n,t*.67+5.7+n);a.stroke()}
  a.globalAlpha=.4*(1-u);a.fillStyle='#fff1ad';a.fillRect(-w,-h,w*2,h*2);
  for(let n=0;n<32;n++){let angle=n*.196+t*.14;
    a.rotate(.196);a.globalAlpha=(1-u)*.58;a.fillStyle=color;a.fillRect(h*.143,0,h*(.38+Math.sin(n*67)*.12),h*.013)
  }
 }
 for(let i=0;i<amount;i++){
  const f=(t*.35+i*.843)%1,k=i*7.831+t*.417,r=h*(.09+f*.76);
  a.fillStyle=i%3?color:'#fffbea';a.globalAlpha=.76*Math.sin(f*Math.PI);
  a.beginPath();a.ellipse(Math.cos(k)*r*1.85,Math.sin(k)*r,tier>=3?4:2,1.32,k,0,Math.PI*2);a.fill()
 }
 a.restore()
}
function seasonInit(){
 const meter=()=>{$('fps').hidden=!P.showFPS;$('measureFrames').textContent=P.showFPS?'已开启':'已关闭';$('measureFrames').classList.toggle('chosen',!!P.showFPS)};
 $('measureFrames').onclick=()=>{P.showFPS=!P.showFPS;meter();commit()};meter();
 const handlers={medals:achievements,gifts:welfare,logDay:attendance,ranking:()=>rankings(),friends,mail:notices,wardrobe:G.wardrobe,jukebox:playerPage,leaveTry:endTry};
 for(let [id,fn] of Object.entries(handlers))$(id).onclick=fn;
 for(let [id,dir] of [['lookPrev',-1],['lookNext',1]])$(id).onclick=()=>{
  const cur=goods(G.trying),list=trialContents(cur.kind);
  tryOn(list[(list.indexOf(cur)+dir+list.length)%list.length])
 };
 $('bgm').onclick=()=>{P.bgm=!P.bgm;audioPrefs()};$('soundSwitch').onclick=()=>{P.sfx=!P.sfx;audioPrefs()};
 for(let [i,n] of G.tracks.entries()){const o=el('option','',n);o.value=i;$('chooseSong').append(o)}
 $('chooseSong').onchange=e=>{P.music=+e.target.value;P.bgm=true;audioPrefs()};
 audioPrefs();
 for(let [id,key] of Object.entries({map:'M',phone:'T',photo:'P',bagPlay:'B',jump:'空格',run:'Shift',attack:'左键',ride:'F',special:'C',interact:'R',stick:'WASD',leftLeg:'J',rightLeg:'K',brake:'空格',accept:'Enter'}))$(id).dataset.key=key
}
Object.assign(G,{vehicleView,btn,openPage,row,seasonInit,socialStats,phonePage,playerPage,tryOn,endTry,previewFrame,entrance,welfare,attendance,album,rankings,notices,friends,achievements,nearby})
})(H,THREE);
