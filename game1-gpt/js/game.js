let run=null,paused=false,lastTick=0,loop=0,acc=0,keys=new Set(),dragId=null
const sprites={}
let ctx,W=414,H=840,pixelScale=1, maxPixels=680, sampleFrames=0, sampleSeconds=0
const atlas={}
let lastHUD=''
// Bake a small in-game copy. Full-resolution images remain available to the poster.
function cacheSprite(key,image){
  const food=key[0]==='i',tile=document.createElement('canvas')
  tile.width=food?116:218
  tile.height=food?124:248
  const g=tile.getContext('2d')
  g.imageSmoothingQuality='high'
  if(food){
    g.shadowColor=key==='i1'?'#ffdd18':'#fff0ae'
    g.shadowBlur=5
    g.drawImage(image,6,6,104,112)
  }
  g.drawImage(image,6,6,tile.width-12,tile.height-12)
  atlas[key]=tile
}
const fx={parts:[],texts:[],shake:0,bounce:0,hot:0,flash:0}
const playing=()=>run&&run.status==='play'&&!paused
function loadSprites(){
  for(const [key,url] of Object.entries(art)){
    if(!url.startsWith('data:image'))continue
    const image=new Image()
    if(/^(i[012]|skin\d)$/.test(key))image.onload=()=>cacheSprite(key,image)
    image.src=url
    sprites[key]=image
  }
}
function sizeField(){
  const canvas=$('field'),r=canvas.getBoundingClientRect()
  if(!r.width||!r.height)return
  H=W*r.height/r.width
  pixelScale=Math.min(window.devicePixelRatio||1,2,maxPixels/r.width)
  canvas.width=Math.round(r.width*pixelScale)
  canvas.height=Math.round(r.height*pixelScale)
  ctx=canvas.getContext('2d')
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  if(run)draw()
}
function bindField(){
  const canvas=$('field')
  function target(e){
    const r=canvas.getBoundingClientRect()
    run.aim((e.clientX-r.left)/r.width)
  }
  canvas.onpointerdown=e=>{
    if(!playing()||dragId!==null)return
    dragId=e.pointerId
    canvas.setPointerCapture(dragId)
    target(e)
  }
  canvas.onpointermove=e=>{if(playing()&&dragId===e.pointerId)target(e)}
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(dragId===e.pointerId)dragId=null}
  window.addEventListener('keydown',e=>{
    if(!playing()||e.repeat)return
    if(e.key==='Escape'||e.key===' '){e.preventDefault();pauseRun()}
    if(['1','2','3'].includes(e.key))run.activate(Number(e.key)-1)
    keys.add(e.key.toLowerCase())
  })
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  window.addEventListener('blur',pauseRun)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRun();Sound.sync();if(!document.hidden)refreshDate()})
  window.addEventListener('resize',sizeField)
}
function begin(chal=null,withIntro=true){
  if(withIntro&&save.skin>=7)return reveal(save.skin,()=>begin(chal,false))
  cancelAnimationFrame(loop)
  closePanel()
  challenge=chal
  run=new Night.Round(challenge?challenge.mode:save.mode)
  lobby.hidden=true
  $('play').hidden=false
  $('stage').classList.add('inGame')
  $('hud').innerHTML=`<div class="life flex">${img(15).repeat(3)}</div>
    <div class="scorebox"><div id="score" class="ink">0</div><span id="combo" class="ink"></span></div>
    <div id="time" class="time ctr"></div>
    ${button('pause',svg('pause'),'circle','aria-label="暂停"')}`
  $('powers').innerHTML=BOOSTS.map((v,i)=>button('power:'+i,img(12+i)+'<b>'+v+'</b>','power','id="power'+i+'"')).join('')
  $('hint').innerHTML=`<div class="guide">←　左右拖动，张嘴接爪　→</div><div class="foods ctr">${img(0)} +10 ${img(1)} +30 ${img(2)} −20</div>${challenge?'<p>挑战目标　'+challenge.score+' 分</p>':''}`
  $('hint').style.opacity=1
  Object.assign(fx,{parts:[],texts:[],shake:0,bounce:0,hot:0,flash:0})
  sizeField()
  lastHUD=''
  updateHUD()
  Sound.play('go')
  resumeRun()
}
function pauseRun(){
  if(!playing())return
  paused=true
  keys.clear()
  dragId=null
  cancelAnimationFrame(loop)
  Sound.sync()
  openPanel('pause')
}
function resumeRun(){
  if(!run||run.status!=='play')return
  closePanel()
  paused=false
  keys.clear()
  dragId=null
  lastTick=performance.now()
  sampleFrames=sampleSeconds=0
  acc=0
  Sound.sync()
  cancelAnimationFrame(loop)
  loop=requestAnimationFrame(tick)
}
function exitRun(){
  cancelAnimationFrame(loop)
  paused=false
  run=challenge=null
  $('play').hidden=true
  $('stage').classList.remove('inGame')
  lobby.hidden=false
  closePanel()
  roll()
  home()
  Sound.sync()
}
function tick(t){
  if(!playing())return
  const dt=Night.clamp((t-lastTick)/1000,0,.15)
  lastTick=t
  // Limit fill cost on slow devices without modifying the physical simulation.
  if(maxPixels>490 && (sampleSeconds+=dt,++sampleFrames>=100)){
    if(sampleSeconds>1.86){maxPixels-=100;sizeField()}
    sampleFrames=sampleSeconds=0
  }
  const dir=Number(keys.has('arrowright')||keys.has('d'))-Number(keys.has('arrowleft')||keys.has('a'))
  if(dir)run.aim(run.target+dir*dt*1.3)
  acc+=dt
  while(acc>=1/120){
    run.step(1/120)
    acc-=1/120
  }
  stepEffects(dt)
  for(const e of run.events)effect(e)
  run.events.length=0
  updateHUD()
  draw()
  if(run.status==='play')loop=requestAnimationFrame(tick)
  else{
    keys.clear()
    dragId=null
    Sound.sync()
    if(run.status==='lost'&&!run.revived)openPanel('revive')
    else finishRun()
  }
}
function finishRun(){
  if(!Night.settle(save,run))return
  persist()
  Sound.play(run.record?'reward':'end')
  openPanel('result')
}
function updateHUD(){
  if(run.elapsed<3.5)$('hint').style.opacity=Night.clamp((2.43-run.elapsed)*2,0,1)
  const sec=run.mode?run.remaining:Math.floor(run.elapsed)
  const key=[run.score,run.combo,run.lives,sec,Math.ceil(run.boost[0]),Math.ceil(run.boost[1]),Math.ceil(run.boost[2])].join('/')
  if(key===lastHUD)return
  lastHUD=key
  function put(id,str){const n=$(id);if(n.textContent!==str)n.textContent=str}
  put('score',String(run.score))
  put('combo',run.combo>1?run.combo+' 连击！':challenge?'目标 '+challenge.score:'')
  put('time',(run.mode?'':'∞ ')+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))
  $('time').classList.toggle('urgent',!!run.mode&&sec<11)
  for(let i=0;i<3;i++){
    const b=$('power'+i),t=run.boost[i]
    if(b.disabled!==run.used[i])b.disabled=run.used[i]
    b.classList.toggle('lit',t>0)
    const s=t>0?Math.ceil(t)+' 秒':run.used[i]?'已用':BOOSTS[i]
    if(b.lastChild.textContent!==s)b.lastChild.textContent=s
    const heart=$('hud').firstElementChild.children[i]
    heart.classList.toggle('empty',i>=run.lives)
  }
}
function stepEffects(dt){
  for(const k of ['shake','bounce','flash','hot'])fx[k]=Math.max(0,fx[k]-dt)
  for(let i=fx.parts.length-1;i>=0;i--){
    const p=fx.parts[i]
    p.t-=dt
    if(p.t<=0){fx.parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=510*dt
  }
  for(let i=fx.texts.length-1;i>=0;i--)if((fx.texts[i].t-=dt)<=0)fx.texts.splice(i,1)
}
function effect(e){
  const {x,type,i,points,combo}=e
  const bad=type==='hot'||type==='miss', tool=type==='boost', star=type==='gold'||combo%5===0&&!bad
  const color=bad?'#ff674a':tool?['#acffff','#ffc8f7','#ffde3d'][i]:star?'#fff137':'#fff7cf'
  const label=bad?(type==='hot'?'好辣！−20':'漏接 −1命'):tool?BOOSTS[i]+'！':(type==='gold'?'金爪 ':'')+'+'+points
  Sound.play(tool?(i===0?'ice':'power'):type, type==='bite'?1+Math.min(12,combo)*.025:1)
  if(bad){fx.shake=.23;fx.hot=.3}
  else if(star){fx.flash=.18;fx.shake=.09}
  fx.bounce=.22
  fx.texts.push({x:Night.clamp(x*W,69,W-69),label,t:.86,color})
  const count=bad?10:star||tool?36:17
  for(let j=0;j<count&&fx.parts.length<100;j++){
    const dir=Math.random()*Math.PI*2,v=60+Math.random()*215
    fx.parts.push({x:x*W,y:H*.73,t:.37+Math.random()*.43,vx:Math.cos(dir)*v,vy:Math.sin(dir)*v-88,r:2+Math.random()*5,c:j%3===0?'#fff':j%3===1?color:bad?'#ff3925':tool?color:'#ffa420',star:j%3===2})
  }
}
function stamp(key,x,y,w,h,rot=0){
  const im=atlas[key]||sprites[key]
  if(!im?.width)return
  if(atlas[key]){w*=im.width/(im.width-12);h*=im.height/(im.height-12)}
  ctx.save()
  ctx.translate(x,y);ctx.rotate(rot)
  ctx.drawImage(im,-w/2,-h/2,w,h)
  ctx.restore()
}
function glint(x,y,r,c){
  ctx.fillStyle=c
  ctx.beginPath()
  ctx.moveTo(x,y-r);ctx.lineTo(x+r*.28,y-r*.28);ctx.lineTo(x+r*.8,y)
  ctx.lineTo(x+r*.28,y+r*.28);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.28,y+r*.28)
  ctx.lineTo(x-r*.8,y);ctx.lineTo(x-r*.28,y-r*.28);ctx.closePath();ctx.fill()
}
function draw(){
  const t=run.elapsed,x=run.x*W,y=H*.73
  ctx.clearRect(0,0,W,H)
  ctx.save()
  if(fx.shake&&save.shake)ctx.translate((Math.random()-.5)*fx.shake*54,(Math.random()-.5)*fx.shake*46)
  if(run.boost[0]||fx.hot||fx.flash){
    ctx.fillStyle=fx.hot?'rgba(255,45,19,'+fx.hot*.68+')':fx.flash?'rgba(255,221,51,'+fx.flash+')':'rgba(65,216,255,.21)'
    ctx.fillRect(-8,-8,W+16,H+16)
    if(run.boost[0])for(let i=1;i<34;i++)glint(i*173%W,(t*61+i*127)%H,2+i%4,'#bbffff')
  }
  const jump=Math.sin(fx.bounce/.22*Math.PI),walk=Math.sin(t*7)
  const rh=129+walk*2-jump*8, rw=114+jump*9
  ctx.fillStyle='#51200f77'
  ctx.beginPath();ctx.ellipse(x,y+64,54,10,0,0,7);ctx.fill()
  if(run.boost[1]||run.boost[2]){
    ctx.strokeStyle=run.boost[1]?'#ffe7ef':'#fff573'
    ctx.lineWidth=3
    for(let i=0;i<2;i++){
      const u=(t*1.7+i*.5)%1
      ctx.globalAlpha=u
      ctx.beginPath();ctx.ellipse(x,y,120-u*75,98-u*56,0,0,7);ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  stamp('skin'+save.skin,x,y-6*jump,rw,rh,Night.clamp((run.target-run.x)*.7,-.15,.15))
  for(const d of run.drops){
    const dx=d.x*W,dy=H*(.092+.638*d.y)
    const type=d.type,angle=Math.sin(t*3+d.id)*.37
    const eating=Math.abs(d.x-run.x)<.1&&d.y>.943
    const r=(type===1?30:type===2?22:27)*(d.y<.06?.65+d.y*5.84:eating?1-(d.y-.943)*9:1)
    ctx.fillStyle=['#ffcc70','#ffeb55','#ff9886'][type]
    ctx.globalAlpha=.63
    for(let j=-1;j<=1;j++){
      const top=dy-r*(1.1+(j+1)*.27+.18*Math.sin(9*t+j))
      ctx.beginPath()
      ctx.ellipse(dx+j*r*.34,top,1.4,j===0?r*.6:r*.32,0,0,7)
      ctx.fill()
    }
    ctx.globalAlpha=1
    if(type===1){
      for(let j=0;j<5;j++)glint(dx+31*Math.cos(j*1.26+t*3),dy+33*Math.sin(j*1.26+t*3),3+j%3,'#fff26a')
    }
    stamp('i'+type,dx,dy,r*1.88,2*r,angle)
  }
  for(const p of fx.parts){
    ctx.globalAlpha=Math.min(1,p.t*3)
    if(p.star)glint(p.x,p.y,p.r*1.6,p.c)
    else{ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r*.77,0,7);ctx.fill()}
  }
  ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=6
  ctx.font='900 27px Rain,sans-serif'
  for(const s of fx.texts){
    const dy=y-67-(.86-s.t)*112
    ctx.globalAlpha=Math.min(1,s.t*3.5)
    ctx.strokeStyle='#501a0d';ctx.fillStyle=s.color
    ctx.strokeText(s.label,s.x,dy);ctx.fillText(s.label,s.x,dy)
  }
  ctx.restore()
}
