'use strict';
(function(G){
const ranks=['勇者','限定','史诗','传说','终极传说'];
const skins=[
 ['daily','日常装',0,0,'f4f0e4','26344b','c38647','hood','出发吧，今天去哪里？'],
 ['sport','运动装',0,90,'1b73dd','122844','f7f7fc','sport','再来一圈！'],
 ['study','学霸装',0,210,'223968','252641','edc980','study','先去图书馆。'],
 ['mint','薄荷同桌',0,260,'4bc9b4','254051','f8f9ed','hood','阳光正好。'],
 ['skate','街头滑手',0,320,'e84a31','262637','fffbed','cap','看我表演。'],
 ['ivy','林荫邮差',1,490,'457952','263e34','ffd46a','news','你的信，送到啦。'],
 ['club','社团主唱',1,530,'20233e','242437','fd799e','rock','下一首，唱给你听。'],
 ['coffee','咖啡师',1,580,'fcf4de','5d4239','925132','apron','这杯拿铁，少糖。'],
 ['sail','海风少年',1,660,'e1f2fd','22496c','388efa','sail','风来啦，一起远航。'],
 ['cat','校园猫王',1,0,'22223b','191833','f6ba54','cat','喵，今天也是我的主场。'],
 ['night','午夜车手',2,780,'131e36','171f34','48eadb','race','后视镜里，只留下风。'],
 ['snow','极地来信',2,850,'d7eaff','203c6d','79ceff','winter','第一场雪，我陪你看。'],
 ['gold','银杏来客',2,940,'dd8d19','523639','ffe387','cape','一叶知秋，幸会。'],
 ['violet','霓虹音浪',2,1120,'7732c1','231638','ff79d8','rock','听，心跳合上了节拍。'],
 ['ranger','赤焰队长',2,1280,'be2945','281a2b','ffad59','race','朝着终点，全速前进！'],
 ['star','星河旅人',3,1790,'162764','141932','66eaff','star','星河为路，奔向下一站。'],
 ['crane','云上白鹤',3,2080,'f5f6ed','456786','eab463','wing','踏云归来，仍是少年。'],
 ['dragon','金麟巡游',3,2380,'233431','153233','f4ce6a','crown','金鳞出水，万象更新。'],
 ['rose','绯红序章',3,2680,'801135','2f152b','ffb798','wing','此刻，为你拉开序幕。'],
 ['chef','夜市老板装',4,3690,'f5ac2c','262944','c71730','chef','小雨炸鸡爪，开摊啦！今天我请客。']
].map(([id,name,tier,price,c,p,a,look,line],i)=>({id,name,tier,price,c:'#'+c,p:'#'+p,a:'#'+a,look,line,kind:'穿搭',icon:'shirt',tint:'#'+c,info:id==='cat'?'五只猫与校训石集齐解锁':id==='star'?'第 3 天登录赠送':ranks[tier],index:i}));
const fleet=[
 ['bike','校园自行车',0,100,40,'188fe2'],['road','风行公路车',0,220,51,'ef5426'],['mtb','山野越野车',0,285,48,'54aa7b'],
 ['moto','晴蓝电动车',1,280,65,'16bdd5'],['sprint','红隼摩托',1,480,92,'e93235'],['knight','黑曜重机',1,740,112,'41475c'],
 ['sedan','白昼轿车',2,550,85,'dededc'],['taxi','青柠出租车',2,670,90,'ebb52d'],['eon','极光轿车',2,920,105,'19878b'],
 ['truck','旷野皮卡',3,830,91,'d57834'],['summit','雪峰皮卡',3,1180,103,'457083'],
 ['car','落日跑车',4,760,119,'f13727'],['lambo','兰博基尼',4,3980,169,'fcb913'],
 ['tuk','夜市三轮车',5,360,51,'169974'],['cargo','小雨送货车',5,430,58,'f4672f']
].map(([id,name,family,price,kmh,c],i)=>({id,name,family,price,kmh,tint:'#'+c,kind:'车库',icon:['bike','moto','car','truck','car','tuk'][family],info:['自行车','摩托车','轿车','皮卡','跑车','三轮车'][family]+' · '+kmh+' km/h'+(id==='lambo'?' · 第 7 天赠送':''),index:i}));
const articles=[
 ['tea','珍珠奶茶',20,'tea','eb963b','left',32],['pack','旅行书包',45,'pack','4467bc','back'],['phones','头戴耳机',75,'headset','4c50e5','ear'],['ball','篮球',55,'ball','f87322','right'],
 ['bun','小笼包',12,'food','ce895a','food',28],['apple','红苹果',8,'fruit','da3844','food',17],['burger','牛肉汉堡',25,'burger','d99128','food',54],['rice','照烧鸡排饭',35,'food','c0733b','food',80],['water','矿泉水',6,'bottle','318adb','food',12],['claw','小雨炸鸡爪',22,'food','e75123','food',49],['roll','鸡蛋灌饼',16,'burger','dc8037','food',35],['cake','草莓蛋糕',30,'cake','e25b80','food',63],['coffeeCup','冰美式',17,'tea','825a39','food',23],['bar','能量棒',12,'bar','8361bc','food',23],
 ['cap','海蓝棒球帽',52,'cap','286ccb','head'],['sun','偏光墨镜',65,'glasses','274263','eyes'],['hat','焦糖渔夫帽',72,'cap','c18449','head'],['scarf','枫红围巾',56,'scarf','c03a3c','neck'],['tie','学院领带',49,'tie','435c87','neck'],['watch','电子手表',66,'watch','4166a9','wrist'],['band','荧光腕带',42,'watch','18b88e','wrist'],
 ['case','画板背包',92,'pack','995848','back'],['guitar','木吉他',138,'guitar','c08240','back'],['umbrella','晴雨伞',48,'umbrella','1c8db4','right'],['book','精装笔记本',28,'book','26745c','left'],['racket','网球拍',60,'racket','35a579','right'],['lantern','琥珀提灯',88,'bulb','e99023','left'],['flower','向日葵',36,'flower','e69013','left'],['flag','社团彩旗',43,'flag','e74431','right'],['headband','运动发带',40,'cap','c44345','head']
].map(([id,name,price,icon,c,slot,power])=>({id,name,price,icon,slot,power,tint:'#'+c,kind:'用品',info:power?'饱腹 +'+power+' · 体力 +'+Math.ceil(power*.8):({head:'头饰',eyes:'眼镜',back:'背饰',left:'左手',right:'右手',neck:'领饰',ear:'耳饰',wrist:'腕饰'})[slot]+' · 可穿戴'}));
const weapons=[['hand','徒手',0,2.55,.47,1,'attack','455a73'],['glove','拳击手套',120,2.95,.35,1.4,'glove','dc4646'],['bat','棒球棍',235,3.6,.65,2.4,'bat','bb7732'],['hammer','充气锤',325,4.1,.7,3.1,'hammer','9254d9'],['spray','水弹发射器',520,11,.42,1.3,'spray','1086d2'],['pulse','脉冲发射器',810,16,.73,3.9,'spray','be5fec']].map(([id,name,price,range,cycle,force,icon,c])=>({id,name,price,range,cycle,force,icon,tint:'#'+c,kind:'武器',info:'射程 '+range+' m · '+(range>6?'远程':'近战')}));
const stuff=[...fleet,...articles,...weapons,...skins],byId=new Map(stuff.map(o=>[o.id,o]));
const goods=id=>byId.get(id),key='hebtuwalk.city.2';
let old={};try{old=JSON.parse(localStorage.getItem(key))||{}}catch{}
const P=G.profile=Object.assign({v:3,name:'小雨同学',coins:120,xp:0,done:0,skin:'daily',owned:['daily'],gear:[],car:'',minute:1008,sky:0,weatherLife:88,override:-1,selected:0,active:null,
 completed:[],cool:{},jobs:[],roll:0,weapon:'hand',stamina:100,hunger:100,badges:[],dist:0,photos:0,examBest:0,exams:0,found:[],wall:[],notes:[],days:[],daily:0,sign:'',notice:0,rank:0,bgm:true,sfx:true,music:0,food:{},club:0,events:0,roomDay:'',friends:Math.random().toString(36).slice(2,9).toUpperCase(),footprints:0,inventory:0,visits:0},old);
if(!P.owned.includes('hand'))P.owned.push('hand');
if(!goods(P.skin))P.skin='daily';
if(old.v!==3){
 if(P.active){P.active.legacy=true;P.active.code='old-'+P.active.id;P.active.title='上一程的委托';P.active.kind='继续委托'}
 if(P.owned.includes('tea'))P.food.tea=1;P.v=3
}
const level=()=>1+Math.floor(P.xp/100);
function commit(){
 try{localStorage.setItem(key,JSON.stringify(P))}catch{if(!G.storageWarning){G.storageWarning=true;G.toast?.('存档不可用，进度仅本次有效')}}
 G.stats?.()
}
function note(s){
 P.notes.unshift({text:s,at:Math.floor(P.minute)});P.notes.length=Math.min(24,P.notes.length)
}
function award(amount,msg,xp=12){
 P.coins+=amount;P.xp+=xp;const t=msg+(amount?'　+'+amount+' 金币':'');note(t);commit();G.toast(t);G.sound?.('reward')
}
function owned(id){return P.owned.includes(id)}
function grant(id){
 if(!owned(id))P.owned.push(id);
 if(goods(id).power)P.food[id]=(P.food[id]||0)+1
}
function eat(id){
 const it=goods(id);if(!it.power||!P.food[id])return;
 P.food[id]--;P.hunger=Math.min(100,P.hunger+it.power);P.stamina=Math.min(100,P.stamina+Math.ceil(it.power*.8));
 if(!P.food[id]){P.owned=P.owned.filter(x=>x!==id);P.gear=P.gear.filter(x=>x!==id);G.student()}
 commit();G.sound?.('reward');G.toast('已食用 · '+it.name+'　饱腹 '+Math.ceil(P.hunger)+'%')
}
function itemAct(id,extra=false){
 const it=goods(id);if(!it)return;
 const buying=!owned(id)||extra&&it.power;
 if(buying){
  if(id==='cat'){G.toast('找齐五只猫，并在校训石打卡');return false}
  if(P.coins<it.price){G.toast('还差 '+(it.price-P.coins)+' 金币');return false}
  P.coins-=it.price;grant(id);G.sound?.('buy')
 }
 if(it.kind==='穿搭'){P.skin=id;G.entrance?.(it)}
 if(it.kind==='用品'&&it.slot!=='food'){
   if(P.gear.includes(id)&&!buying)P.gear=P.gear.filter(x=>x!==id);
   else{P.gear=P.gear.filter(x=>goods(x)?.slot!==it.slot);P.gear.push(id);if(it.slot==='right')P.weapon='hand'}
 }
 if(it.kind==='武器'){P.weapon=id;if(id!=='hand')P.gear=P.gear.filter(x=>goods(x)?.slot!=='right')}
 if(it.kind==='车库'){
   if(G.riding&&id!==G.riding)G.endRide(true);P.car=id
 }else if(it.slot!=='food'){G.student();G.refreshId=(G.refreshId||0)+1;G.renderer.shadowMap.needsUpdate=true}
 commit();G.toast((buying?'购入 · ':it.kind==='用品'&&it.slot!=='food'&&!P.gear.includes(id)?'已卸下 · ':'已装备 · ')+it.name);return true
}
Object.assign(G,{ranks,skins,articles,fleet,weapons,stuff,goods,levelNo:level,commit,note,award,owned,grant,eat,itemAct})
})(H);
