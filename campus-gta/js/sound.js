'use strict';
(function(G){
const P=G.profile,names=['放学路上','湖畔微光','午夜环线','春风入弦','草坪音乐会'];
let ctx,bgm,unlocked=false,current=-1,rain,engine,walkDistance=0,track,club=false;
const cache=[],seek=[];function pauseTrack(){
 if(!bgm)return;
 if(current>=0){
   if(bgm.audio)seek[current]=bgm.audio.currentTime;
   else if(bgm.node)seek[current]=(ctx.currentTime-bgm.start)%bgm.node.buffer.duration
 }
 bgm.stop();bgm=null;current=-1
}
function load(i){
 if(cache[i])return cache[i];
 return cache[i]=new Promise(resolve=>{
   try{
     const url='sound/'+i+'.b64';
     fetch(url).then(r=>r.text()).then(t=>{const bin=atob(t.trim()),buf=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)buf[k]=bin.charCodeAt(k);return ctx.decodeAudioData(buf.buffer)}).then(buf=>resolve({buf})).catch(()=>resolve(null))
   }catch{resolve(null)}
 })
}
function play(i,vol,loop,offset=0,duration=0){
 const h={rate:1,stop(){this.off=true;try{this.node?.stop();this.audio?.pause()}catch{}},set(v,r=1){this.rate=r;this.vol=v;
 if(this.node){this.out.gain.setTargetAtTime(v,ctx.currentTime,.09);this.node.playbackRate.setTargetAtTime(r,ctx.currentTime,.093)}
 if(this.audio){this.audio.volume=Math.min(1,v);this.audio.playbackRate=r}}};
 if(!ctx)return h;
 load(i).then(m=>{
  if(!m||h.off)return;
  if(m.audio){
   const a=h.audio=loop?m.audio:m.audio.cloneNode();a.loop=loop;a.currentTime=offset;a.volume=h.vol??vol;
   a.play().catch(()=>{});if(duration)setTimeout(()=>h.stop(),duration*1000);return
  }
  h.start=ctx.currentTime-offset;const s=h.node=ctx.createBufferSource(),v=h.out=ctx.createGain();
  s.buffer=m.buf;s.loop=loop;if(i===6){s.loopStart=3.62;s.loopEnd=7.73}
  if(i===5)s.loopEnd=8.91;
  s.connect(v);v.connect(ctx.destination);v.gain.value=h.vol??vol;s.playbackRate.value=h.rate;
  if(duration)s.start(0,offset,duration);else s.start(0,offset)
 });return h
}
function music(){
 if(!unlocked)return;
 const want=club?4:(G.riding&&G.cabin(G.riding)&&P.radio!==false?(P.music+2)%5:P.music);
 if(!P.bgm||document.hidden){pauseTrack();return}
 if(want===current)return;
 pauseTrack();current=want;bgm=play(want,club?.58:G.riding?.33:.215,true,club?0:(seek[want]||0))
}
function syncSounds(){
 music();if(!P.sfx||document.hidden){rain?.stop();rain=null;engine?.stop();engine=null;window.speechSynthesis?.cancel()}
}
function sound(k,n=0){
 if(!ctx||!P.sfx)return;
 const tone=(pitch,end,length,vol,delay=0,type='sine')=>{
  const s=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay;
  s.type=type;s.frequency.setValueAtTime(pitch,t);s.frequency.exponentialRampToValueAtTime(end,t+length);
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+length);
  s.connect(v);v.connect(ctx.destination);s.start(t);s.stop(t+length+.01)
 };
 if(k==='hit'){tone(166,42,.254,.43,0,'triangle');tone(60,24,.19,.34)}
 else if(k==='door'){tone(153,42,.19,.31,0,'triangle');tone(670,91,.08,.077,.037,'square')}
 else if(k==='theme'){tone(132,42,1.2,.23);for(let i=0;i<2+n*2;i++)tone(685+i*154,1030+i*179,.43+i*.06,.074,i*.07)}
 else if(k==='buy'||k==='reward'){tone(748,1245,.24,.12);tone(1490,1930,.44,.09,.086)}
 else if(k==='bounce')tone(208,71,.27,.25);
 else if(k==='shot')tone(860,97,.21,.18,0,'triangle');
 else if(k==='meow'){tone(550,918,.145,.136,0,'triangle');tone(916,516,.437,.118,.12,'triangle')}
 else tone(737,413,.083,.073)
}
function voice(s,tier=1){
 if(!P.sfx||!('speechSynthesis' in window))return;
 try{
 const u=new SpeechSynthesisUtterance(s),v=window.speechSynthesis;
 const list=v.getVoices().filter(w=>w.lang?.toLowerCase().startsWith('zh'));
 if(list.length)u.voice=list[tier%list.length];u.lang='zh-CN';u.pitch=[1.08,1.03,1,.95,.88][tier];u.rate=.98+tier*.03;v.cancel();v.speak(u)
 }catch{}
}
function hear(dt,speed,indoors){
 if(!ctx||!P.sfx||document.hidden)return;
 const wet=G.rain.value&&!indoors&&!G.inLobby;
 if(wet&&!rain)rain=play(5,.31,true);
 if(!wet&&rain){rain.stop();rain=null}
 if(G.riding&&G.goods(G.riding).family>0){
   if(!engine)engine=play(6,.52,true);
   const f=Math.min(1,Math.abs(G.velocity||0)*3.6/G.goods(G.riding).kmh);
   engine.set(.31+f*.44,1+f*1.71+Math.sin(f*18)*.12)
 }else if(engine){engine.stop();engine=null}
 if(!G.riding&&!G.player.jumping&&!G.inLobby){
   walkDistance+=speed*dt;
   if(walkDistance>.78+Math.min(1,speed/9)*.66){walkDistance=0;play(7,indoors?.23:.19,false,[.026,.72,1.46,2.22,3.05,3.81][Math.floor(Math.random()*6)],.331)}
 }
}
function setupSound(){
 function unlock(e){
  try{
    if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    if(!unlocked){unlocked=true;music();load(7);load(6)}
    if(e.target.closest?.('button')&&!e.repeat)sound('click')
  }catch{}
 }
 window.addEventListener('pointerdown',unlock,true);window.addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',syncSounds)
}
Object.assign(G,{setupSound,tracks:names,hear,voice,sound,music,syncSounds,concert:on=>{if(on!==club){pauseTrack();club=on;music()}}})
})(H);
