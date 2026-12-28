// Inject platform services here when porting the web view to a native canvas scene.
const Save = {
  key:'xiaoyu:night:v1',
  available:true,
  read(){
    const base=Night.initial()
    try{
      const data=JSON.parse(localStorage.getItem(this.key))
      if(data&&data.day&&data.board&&data.total&&Array.isArray(data.owned))return {...base,...data}
    }catch{this.available=false}
    return base
  },
  write(state){
    try{
      localStorage.setItem(this.key,JSON.stringify(state))
      this.available=true
    }catch{this.available=false}
    return this.available
  }
}
const Sound = {
  unlock(){
    try{
      if(!this.ctx){
        const ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
        this.volume=ctx.createGain()
        this.volume.gain.value=.33
        this.volume.connect(ctx.destination)
        const decode=async(key)=>{
          const bytes=Uint8Array.from(atob(art[key].split(',')[1]),c=>c.charCodeAt(0))
          return ctx.decodeAudioData(bytes.buffer)
        }
        decode('pop').then(b=>this.bank=b).catch(()=>{})
        decode('night').then(b=>{
          this.bgm=ctx.createBufferSource()
          this.bgm.buffer=b
          this.bgm.loop=true
          this.bgm.connect(this.volume)
          this.bgm.start()
          this.sync()
        }).catch(()=>{})
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
    }catch{}
  },
  sync(){
    if(this.volume)this.volume.gain.setTargetAtTime(save.music&&!document.hidden?(playing()?.43:.31):0,this.ctx.currentTime,.08)
  },
  play(kind='tap',pitch=1){
    if(!this.bank||!save.sfx||document.hidden)return
    const clips={
      tap:[[.5,.21,1.42,.42]], bite:[[.5,.23,1,.76]], gold:[[0,.47,1.13,.85],[.5,.22,1,.6]],
      hot:[[1.5,1,.88,.66]],miss:[[1,.34,.73,.55],[.5,.26,.64,.6]],
      ice:[[0,.48,1.55,.65],[0,.48,1.01,.5,.11]], power:[[1.5,1,1.65,.53]],
      reward:[[0,.48,1,.8],[0,.48,1.26,.7,.12],[0,.48,1.51,.75,.23]],
      go:[[1,.28,1.03,.42],[.5,.2,.85,.5,.09],[0,.48,1.3,.7,.14]],
      end:[[1,.4,.82,.52],[1.5,1.06,.87,.63,.2]]
    }
    for(const [offset,length,rate,gain,delay=0] of clips[kind]||clips.tap){
      const ctx=this.ctx,node=ctx.createBufferSource(),v=ctx.createGain()
      node.buffer=this.bank
      node.playbackRate.value=rate*pitch
      node.connect(v)
      v.gain.value=gain
      v.connect(ctx.destination)
      node.start(ctx.currentTime+delay,offset,length)
    }
  }
}
const categories=['夜市闲聊','晒战绩','接爪攻略','许个愿']
const seeds=[
 ['脆皮团子',3,0,'要是夜市只能留一个摊位，我投虎皮鸡爪一票！你们呢？',18,['酸梅汤得有一席之地！','鸡爪要加一勺蒜。']],
 ['今晚不加辣',4,2,'磁铁只吸鸡爪，不吸辣椒。等金爪多的时候再开双倍，分数涨得飞快。',36,['磁铁加双倍，懂了！']],
 ['青团',1,3,'希望明天也能和喜欢的人一起逛夜市。',13,[]],
 ['月亮小兔',2,1,'第一次接到 20 连击，终于没被最后一根辣椒坑到！',21,['我还在挑战 10 连击…']]
]
class LocalTree {
  constructor(store,commit){
    this.store=store
    this.commit=commit
    if(!store.posts)store.posts=seeds.map(([name,skin,cat,body,likes,replies],i)=>({
      id:'demo'+i,name,skin,cat,body,likes,liked:false,at:Date.now()-(i+1)*1800000,
      replies:replies.map(body=>({name:'夜市食客',body}))
    }))
  }
  get(id){return this.store.posts.find(p=>p.id===id)}
  list({cat=-1,q='',hot=false}){
    const a=this.store.posts.filter(p=>(cat<0||p.cat===cat)&&[p.body,p.name,categories[p.cat]].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
    if(hot)a.sort((a,b)=>(b.likes+b.replies.length*2)-(a.likes+a.replies.length*2)||b.at-a.at)
    return a
  }
  author(anon){return {name:anon?'匿名食客':this.store.name,skin:anon?-1:this.store.skin,mine:true}}
  create({cat,body,anon}){
    if(!body.trim()||!categories[cat])return
    const post={id:'p'+Date.now().toString(36),...this.author(anon),cat,body:body.trim().slice(0,280),at:Date.now(),likes:0,liked:false,replies:[]}
    this.store.posts.unshift(post)
    this.commit()
    return post
  }
  like(id){
    const p=this.get(id)
    if(!p)return
    p.liked=!p.liked
    p.likes+=p.liked?1:-1
    this.commit()
  }
  reply(id,body,anon){
    const p=this.get(id)
    if(!p||!body.trim())return
    p.replies.push({...this.author(anon),body:body.trim().slice(0,140)})
    this.commit()
  }
  remove(id){
    this.store.posts=this.store.posts.filter(p=>p.id!==id||!p.mine)
    this.commit()
  }
}
const WebBridge = {
  // The preview never contacts an ad network. A reward requires explicit completion.
  rewarded(slot){return new Promise(resolve=>showAd(slot,resolve))},
  async copy(text){
    try{await navigator.clipboard.writeText(text);return true}catch{}
    const e=document.createElement('textarea')
    e.value=text
    document.body.appendChild(e)
    e.select()
    let ok=false
    try{ok=document.execCommand('copy')}catch{}
    e.remove()
    return ok
  },
  async share(text){
    if(navigator.share){
      try{await navigator.share({text,title:'小雨炸鸡爪'});return '已分享'}catch(e){if(e.name==='AbortError')return ''}
    }
    return await this.copy(text)?'挑战信息已复制':'请长按复制挑战码'
  }
}
