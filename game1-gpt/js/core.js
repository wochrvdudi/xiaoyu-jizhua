/* Platform-independent game model. All horizontal coordinates are in [0, 1].
   Vertical position 0 is spawn, 1 is the mouth. Time is in seconds. */
const Night = (() => {
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
  const MODES=['无尽模式','限时模式']
  const BOOSTS=['冰冻','磁铁','双倍']
  const DUR=[5,7,8]
  const SKINS=[
    ['虎头小雨',0,0],['荷塘小呱',0,120],['草莓兔兔',0,160],
    ['糯米团子',1,280],['金鸡报晓',1,360],['深海大嘴',1,450],
    ['星愿魔法师',2,680],['醒狮贺岁',3,1080],['东海龙王',3,1580]
  ]
  const RARITY=['普通','稀有','史诗','传说']
  class Round {
    constructor(mode=0,rng=Math.random){
      this.mode=mode
      this.rng=rng
      this.x=this.target=.5
      this.lives=3
      this.score=this.combo=this.high=this.elapsed=this.caught=this.gold=this.serial=0
      this.drops=[]
      this.boost=[0,0,0]
      this.used=[false,false,false]
      this.next=.24
      this.status='play'
      this.revived=false
      this.events=[]
    }
    aim(x){this.target=clamp(x,.083,.917)}
    activate(i){
      if(this.status!=='play'||!DUR[i]||this.used[i]) return false
      this.used[i]=true
      this.boost[i]=DUR[i]
      this.events.push({type:'boost',i,x:this.x})
      return true
    }
    get speed(){return .39+Math.min(.79,this.elapsed*.008)}
    get remaining(){return Math.max(0,Math.ceil(60-this.elapsed))}
    spawn(){
      const n=++this.serial
      const r=this.rng()
      const type=n<3?0:n===3?1:n===4?2:r<.155?1:r<.345?2:0
      let x=n===1?.5:.09+this.rng()*.82
      // Bound the distance to the next meal. Peppers get their own time slot.
      if(type!==2 && this.lastFood!==undefined) x=clamp(x,this.lastFood-.58,this.lastFood+.58)
      if(type!==2) this.lastFood=x
      this.drops.push({x,y:0,type,id:n})
      this.next+=Math.max(.43,1.04-this.elapsed*.008)*(.94+this.rng()*.12)
    }
    ingest(d){
      const pepper=d.type===2
      const ok=Math.abs(this.x-d.x)<=(pepper?.079:.115)
      if(!ok&&pepper) return
      let points=0, type
      if(!ok){
        this.lives--
        this.combo=0
        type='miss'
        if(!this.lives)this.status='lost'
      }else if(pepper){
        points=-20
        this.combo=0
        type='hot'
      }else{
        this.caught++
        if(d.type===1)this.gold++
        this.combo++
        this.high=Math.max(this.combo,this.high)
        const bonus=Math.min(10,Math.floor(this.combo/3)*2)
        points=((d.type?30:10)+bonus)*(this.boost[2]>0?2:1)
        type=d.type?'gold':'bite'
      }
      this.score+=points
      this.events.push({type,points,x:ok?this.x:d.x,combo:this.combo})
    }
    step(dt){
      if(this.status!=='play')return
      this.elapsed+=dt
      if(this.mode && this.elapsed>=60-1e-8){
        this.status='time'
        this.elapsed=60
        return
      }
      this.x+=clamp((this.target-this.x)*(1-Math.exp(-30*dt)),-dt*3.4,dt*3.4)
      const fall=dt*(this.boost[0]>0?.34:1)
      this.next-=fall
      if(this.next<=0)this.spawn()
      for(let i=this.drops.length-1;i>=0;i--){
        const d=this.drops[i]
        d.y+=this.speed*fall
        if(this.boost[1]>0&&d.type!==2&&d.y>.48){
          d.x+=(this.x-d.x)*Math.min(1,dt*(3+38*d.y**6))
          if(d.y>.985)d.x=this.x
        }
        if(d.y>=1){
          this.drops.splice(i,1)
          this.ingest(d)
          if(this.status!=='play')break
        }
      }
      for(let i=0;i<3;i++)this.boost[i]=Math.max(0,this.boost[i]-dt)
    }
    revive(){
      if(this.status!=='lost'||this.revived)return false
      this.revived=true
      this.lives=1
      this.drops.length=0
      this.next=.25
      this.status='play'
      return true
    }
  }

  // Midnight in China, with the leaderboard closing one second early.
  const dateKey=(now,board=false)=>Math.floor((now+28800000+(board?1000:0))/86400000)
  const freshDay=key=>({key,claimed:[],plays:0,caught:0,gold:0,high:0,tools:0,signed:false})
  const initial=(now=Date.now())=>({
    name:'小雨',coins:200,skin:0,owned:[0],mode:0,
    music:true,sfx:true,shake:true,
    day:freshDay(dateKey(now)),signStreak:0,lastSign:null,gifts:[],
    board:{key:dateKey(now,true),scores:[[],[]],yesterday:[null,null]},
    total:{plays:0,caught:0,gold:0,high:0,tools:0,claimed:[]},best:[0,0],posts:null
  })
  function rollover(s,now){
    const key=dateKey(now,true), day=dateKey(now)
    let changed=false
    if(s.board.key!==key){
      const yesterday=s.board.scores.map(a=>key===s.board.key+1?a[0]||null:null)
      s.board={key,scores:[[],[]],yesterday}
      changed=true
    }
    if(s.day.key!==day){s.day=freshDay(day);changed=true}
    return changed
  }
  function settle(s,g,now=Date.now()){
    if(g.paid||g.status==='play')return false
    rollover(s,now)
    const mode=g.mode
    const coins=Math.max(5,Math.floor(g.score/8)+g.gold*2)
    g.paid=true
    g.earned=coins
    g.record=g.score>s.best[mode]
    s.coins+=coins
    s.best[mode]=Math.max(s.best[mode],g.score)
    for(const group of [s.total,s.day]){
      group.plays++
      group.high=Math.max(group.high,g.high)
      group.caught+=g.caught
      group.gold+=g.gold
      group.tools+=g.used.filter(Boolean).length
    }
    const list=s.board.scores[mode]
    list.push({name:s.name,skin:s.skin,score:g.score,at:now,combo:g.high})
    list.sort((a,b)=>b.score-a.score||a.at-b.at)
    list.length=Math.min(50,list.length)
    return true
  }
  function double(s,g){
    if(!g.paid||g.doubled)return false
    s.coins+=g.earned
    g.doubled=true
    return true
  }
  const TASKS=[
    ['开张大吉','完成 1 局游戏','plays',1,30],['手疾嘴快','单局达到 5 连击','high',5,50],
    ['金爪猎手','累计吃到 3 只金爪','gold',3,60],['花式开吃','使用 5 次道具','tools',5,50],
    ['夜市常客','累计吃到 50 只鸡爪','caught',50,100]
  ]
  const ACHIEVE=[
    ['第一口真香','吃到第一只鸡爪','caught',1,30],['金色传说','累计吃到 10 只金爪','gold',10,100],
    ['一口气不带停','单局达到 20 连击','high',20,180],['百爪不厌','累计吃到 100 只鸡爪','caught',100,150],
    ['夜市小霸王','单局达到 50 连击','high',50,300],['镇摊之宝','完成 50 局游戏','plays',50,500]
  ]
  const GIFTS=[60,80,100,120,150,200,500]
  function claim(s,t,i=0){
    let reward
    if(t==='sign'){
      if(s.day.signed)return 0
      s.signStreak=s.lastSign===s.day.key-1?s.signStreak+1:1
      s.lastSign=s.day.key
      s.day.signed=true
      reward=30+10*Math.min(6,s.signStreak-1)
    }else if(t==='gift'){
      if(i!==s.gifts.length||!GIFTS[i]||s.gifts.includes(s.day.key))return 0
      s.gifts.push(s.day.key)
      reward=GIFTS[i]
    }else{
      const day=t==='tasks', list=day?TASKS:ACHIEVE, info=day?s.day:s.total
      if(!list[i]||info.claimed.includes(i)||info[list[i][2]]<list[i][3])return 0
      info.claimed.push(i)
      reward=list[i][4]
    }
    s.coins+=reward
    return reward
  }
  function equip(s,i){
    if(!SKINS[i])return false
    if(!s.owned.includes(i)){
      if(s.coins<SKINS[i][2])return false
      s.coins-=SKINS[i][2]
      s.owned.push(i)
    }
    s.skin=i
    return true
  }
  const codeFor=(mode,score)=>'XY'+(mode?'T':'E')+'-'+(score<0?'N':'P')+Math.abs(score).toString(36).toUpperCase()
  function parseCode(str){
    const match=str.trim().toUpperCase().match(/^XY([TE])-([NP])([0-9A-Z]{1,5})$/)
    return match?{mode:+(match[1]==='T'),score:(match[2]==='N'?-1:1)*parseInt(match[3],36)}:null
  }
  return {Round,MODES,BOOSTS,DUR,SKINS,RARITY,clamp,dateKey,initial,rollover,settle,double,TASKS,ACHIEVE,GIFTS,claim,equip,codeFor,parseCode}
})()
if(typeof module!=='undefined')module.exports=Night
