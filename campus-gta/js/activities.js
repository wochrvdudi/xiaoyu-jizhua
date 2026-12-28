'use strict';
(function(G){
const {profile:P,$,shuffle,pick}=G;
const questions=[
'河北省省会是？|石家庄|唐山|保定|承德','太阳系中体积最大的行星是？|木星|地球|土星|金星','《背影》的作者是？|朱自清|鲁迅|胡适|巴金','中国古代四大发明中用于辨别方向的是？|指南针|造纸术|火药|印刷术','标准大气压下纯水的沸点约为？|100℃|90℃|80℃|120℃','中文成语「三顾茅庐」中被拜访的人是？|诸葛亮|周瑜|曹操|赵云','世界上面积最大的海洋是？|太平洋|大西洋|印度洋|北冰洋','下列哪种是哺乳动物？|鲸|海马|金鱼|鲨鱼','三角形内角和在欧氏平面上是？|180°|90°|270°|360°','二进制 101 等于十进制的？|5|3|4|6',
'每年有几个节气？|24|12|16|36','最小的质数是？|2|0|1|3','光在真空中每秒大约传播多少千米？|30 万|3 万|300|300 万','月球是地球的什么？|天然卫星|恒星|行星|彗星','下列哪位是唐代诗人？|杜甫|陆游|苏轼|辛弃疾','《西游记》中唐僧的大徒弟是谁？|孙悟空|猪八戒|沙悟净|白龙马','哪种气体在空气中含量最多？|氮气|氧气|氢气|二氧化碳','世界地球日是？|4 月 22 日|5 月 1 日|6 月 1 日|3 月 12 日','五线谱中代表停顿的符号是？|休止符|升号|谱号|降号','澳大利亚首都是？|堪培拉|悉尼|墨尔本|珀斯',
'世界上最高的山峰是？|珠穆朗玛峰|黄山|泰山|庐山','长江最终注入哪个海？|东海|渤海|黄海|南海','足球比赛每队开场通常上场几人？|11|9|10|12','篮球三分线外命中得几分？|3|1|2|4','「但愿人长久」出自谁的词？|苏轼|柳永|李清照|岳飞','1 千瓦时等于多少度电？|1|10|100|1000','《清明上河图》的作者是？|张择端|齐白石|吴道子|徐悲鸿','地球自转一周约为？|24 小时|12 小时|30 天|365 天','「岁寒三友」中不包括？|兰|松|竹|梅','下列哪一个是长度单位？|光年|牛顿|瓦特|千克','河北师范大学校训是？|怀天下 求真知|自强不息 厚德载物|知行合一|求是创新','正常年份的二月有几天？|28|29|30|31','一年中最后一个节气是？|大寒|冬至|立冬|霜降','《红楼梦》中的贾宝玉住在？|怡红院|蘅芜苑|潇湘馆|稻香村','元素符号 Au 对应的是？|金|银|铜|铁','圆周率保留两位小数为？|3.14|3.41|3.15|3.24'
];
const postLines=['感谢今天在食堂帮我捡到饭卡的同学！','今天的晚霞，想和你再看一次。','谁也喜欢下雨天去图书馆？','我在操场跑了两圈，你在我心里跑了一天。','第四餐厅的麻辣香锅，值得排队！','留在湖畔的那把伞，已经交到失物招领处。','想找一起练琴的搭子。','愿所有认真准备考试的人都有好运！','想在毕业前和你再走一遍林荫道。'];
const pad=n=>String(n).padStart(2,'0'),time=m=>pad(Math.floor(m/60))+':'+pad(Math.floor(m%60));
function npcPost(){
 let msg=pick(postLines.filter(t=>!P.wall.slice(0,4).some(o=>o.msg===t)));
 P.wall.unshift({name:pick(['北门阿南','湖边的橘子','研一的小李','风铃草','晚风','星星学长']),msg,at:Math.floor(P.minute)});
 let n=0;P.wall=P.wall.filter(w=>w.mine||++n<=34)
}
function boardPage(){
 if(!P.wall.length){for(let i=0;i<4;i++)npcPost();G.commit()}
 const root=G.openPage('♥  洗月湖表白墙','messages');
 let form=G.el('form','formLine'),inp=G.el('input');inp.placeholder='写下此刻想说的话…';inp.maxLength=92;
 const b=G.btn('贴到墙上',null,'orange');b.type='submit';form.append(inp,b);
 form.onsubmit=e=>{e.preventDefault();const msg=inp.value.trim();if(!msg)return;
 P.wall.unshift({name:P.name,msg,at:Math.floor(P.minute),mine:true});G.commit();boardPage()};
 root.append(form,G.el('small','muted','仅保存在此浏览器，同学的留言由游戏生成。'));
 for(let w of P.wall)root.append(G.row(w.name+(w.mine?' · 我':' · 同学')+'　'+time(w.at),w.msg))
}
function examination(){
 const set=shuffle(questions).slice(0,10);let i=0,score=0,busy=false,deadline=performance.now()+90000;
 const box=G.openPage('考试周 · 常识挑战','testPaper');
 const head=G.el('div','lineStat'),tip=G.el('b'),clock=G.el('b'),area=G.el('div','paper');
 head.append(tip,clock);box.append(head,area);
 let done=false,next=0;
 function finish(){
  if(done)return;done=true;clearInterval(timer);clearTimeout(next);
  P.exams++;P.examBest=Math.max(P.examBest,score);
  const cash=score*21+(score===10?200:0);
  G.award(cash,'考试 '+score+'/10',score*5);
  box.replaceChildren(G.el('div','bigNumber',score+' / 10'),G.el('h3','',score===10?'全对！额外获得 200 金币':'考试结束'),G.el('p','','本次奖学金　'+cash+' 金币'),G.btn('走出考场',()=>G.panel(null),'orange'))
 }
 function show(){
  if(i===10){finish();return}
  busy=false;tip.textContent='第 '+(i+1)+' / 10 题　答对 '+score+' 题';
  let [title,...choices]=set[i].split('|');area.replaceChildren(G.el('h3','',title));
  const grid=G.el('div','answers');area.append(grid);
  shuffle(choices).forEach((s,n)=>{
   const b=G.btn('ABCD'[n]+'　'+s,()=>{
     if(busy||done)return;if(performance.now()>=deadline){finish();return}
     busy=true;if(s===choices[0]){score++;G.sound('reward')}else b.classList.add('wrong');
     for(let opt of grid.children)if(opt.dataset.good)opt.classList.add('correct');
     i++;next=setTimeout(show,480)
   },'answer');
   if(s===choices[0])b.dataset.good='yes';grid.append(b)
  })
 }
 const timer=setInterval(()=>{const rem=Math.ceil((deadline-performance.now())/1000);clock.textContent='剩余 '+rem+' 秒';if(rem<=0)finish()},100);
 G.cleanPage=()=>{clearInterval(timer);clearTimeout(next)};show()
}
const dateKey=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
function roomPage(){
 const root=G.openPage('宿舍 · 我的房间');
 const tip=G.el('p','tipline','室友小林　“'+pick(['你回来啦。今天社团怎么样？','有空一起吃饭吗？','今晚早点休息，明天第一节有课。'])+'”');
 root.append(tip,G.row('上床睡觉','休息 8 小时，恢复全部体力',G.btn('睡觉',()=>{
  G.panel(null);if(!G.sleep()){P.stamina=100;P.hunger=Math.max(12,P.hunger-7);P.minute=(P.minute+480)%1440;G.tired=false;G.commit();G.toast('一觉醒来 · '+time(P.minute))}
 })),G.row('聊聊天','听听室友今天的发现',G.btn('聊天',()=>{
  tip.textContent='小林　“'+pick(['湖边的留言板有新消息。','听枫林里有只小猫！','小雨老板的炸鸡爪要趁热吃。','社团今天在四方广场弹吉他。','门禁从晚上十一点开始。'])+'”'
 })));
 const today=dateKey(),got=P.roomDay===today;
 root.append(G.row('室友的每日委托',got?'今天的委托已接取':P.active?'先做完手上的委托':'帮小林取回落在活动中心的充电器。',G.btn(got?'已接':'接日常',()=>{
 if(got||P.active)return;const b=G.roomAt(G.player.x,G.player.z);if(!b)return;
 P.roomDay=today;P.selected=11;
 P.active={id:11,kind:'借充电器',title:'室友的充电器',code:'room'+today,index:0,points:[{x:-210,z:67,name:'师生活动中心',action:'拿充电器'},{x:b.x+b.nx*3,z:b.z+b.nz*3,name:b.name,action:'交还室友'}],reward:105+17*P.done,limit:0};
 G.note('接取室友日常');G.commit();G.panel(null)
 },'orange',got||!!P.active)))
}
function clubGame(type){
 const hoop=type==='hoops',root=G.openPage(hoop?'篮球社 · 定点投篮':'吉他社 · 草坪弹唱','clubPanel');
 const status=G.el('b','lineStat'),c=G.el('canvas','courtArt');c.width=820;c.height=208;
 const a=c.getContext('2d');let hits=0,round=0,t0=0,shotAt=0,offset=0,ok=false,finished=false,frame,wait=true;
 const total=hoop?7:12,cycle=hoop?1800:1000;let lastBeat=-1;
 const sub=G.el('div','tipline',hoop?'准星靠近篮圈时点投篮，共 7 球。':'音符到达金线时点弹唱，共 12 拍。');
 const key=G.btn('准备开始',()=>{
  if(wait){wait=false;t0=performance.now();key.textContent=hoop?'投篮':'弹唱';if(!hoop)G.concert(true);return}
  if(finished||performance.now()<shotAt+560)return;
  const dt=performance.now()-t0;
  const beat=Math.floor(dt/cycle);
  if(!hoop&&lastBeat===beat)return;lastBeat=beat;
  offset=hoop?Math.cos(dt/cycle*TAU)*272:((dt%cycle)/cycle-.5)*715;
  ok=Math.abs(offset)<(hoop?68:110);round++;shotAt=performance.now();
  if(ok){hits++;G.sound('reward')}else G.sound('bounce');
  if(!hoop&&ok)G.voice(pick(['啦！','嘿！','哟！']),2)
 },'orange playBtn');
 const TAU=Math.PI*2;
 function draw(now){
  const elapsed=wait?0:now-t0,k=Math.min(1,(now-shotAt)/560);
  if((round===total&&k>=1)||!hoop&&elapsed>=total*cycle){
   finished=true;G.concert(false);
   const amount=hits*(hoop?17:10)+(hits===total?60:0);
   if(hits>0)P.club++;G.award(amount,'社团活动 · 命中 '+hits+' 次',hits*3);
   root.replaceChildren(G.el('div','bigNumber',hits+' / '+total),G.el('h3','','奖励 '+amount+' 金币'),G.btn('离开',()=>G.panel(null),'orange'));return
  }
  status.textContent='命中 '+hits+'　·　'+(hoop?'剩余 '+(total-round)+' 球':'第 '+Math.min(12,Math.floor(elapsed/1000)+1)+' / 12 拍');
  const grad=a.createLinearGradient(0,0,820,230);grad.addColorStop(0,hoop?'#12577f':'#28145c');grad.addColorStop(1,hoop?'#228fa5':'#993c87');
  a.fillStyle=grad;a.fillRect(0,0,820,208);a.fillStyle='#fcdb6488';a.fillRect(hoop?342:300,0,hoop?136:220,208);
  a.fillStyle='#ffde72';a.fillRect(407,0,6,208);a.strokeStyle='#ffffff58';a.lineWidth=2;
  for(let y=34;y<=184;y+=34){a.beginPath();a.moveTo(0,y);a.lineTo(820,y);a.stroke()}
  const disc=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,TAU);a.fill()};
  if(hoop){
   a.strokeStyle='#ffeede';a.lineWidth=5;a.strokeRect(349,13,122,51);a.lineWidth=8;a.strokeStyle='#f77426';a.beginPath();a.ellipse(410,68,65,11,0,0,TAU);a.stroke();
   const x=410+(k<1?offset*(ok?1-k*.63:1):Math.cos(elapsed/cycle*TAU)*272),y=164-(k<1?Math.sin(k*Math.PI*.78)*143:0);
   disc(x,y,30,'#612715');disc(x,y,27,'#ff892e');a.fillStyle='#723d25';a.fillRect(x-27,y-2,54,4);a.fillRect(x-2,y-27,4,54)
  }else{
   for(let i=0;i<12;i++){
    const x=410+((i+.5)*1000-elapsed)*.715;
    if(x>0&&x<820){let y=34+i%5*34;disc(x,y,21,'#fff3c6');disc(x,y,15,'#ff72c4')}
   }
   a.font='bold 22px sans-serif';a.fillStyle='white';a.fillText(['晚风绕过窗台','灯火映入湖面','和你并肩向前','把青春唱一遍'][Math.floor(elapsed/3000)]||'',21,192)
  }
  frame=requestAnimationFrame(draw)
 }
 root.append(status,c,sub,key);frame=requestAnimationFrame(draw);
 G.cleanPage=()=>{cancelAnimationFrame(frame);if(!hoop)G.concert(false)}
}
Object.assign(G,{npcPost,boardPage,examination,roomPage,clubGame,dateKey,timeLabel:time})
})(H);
