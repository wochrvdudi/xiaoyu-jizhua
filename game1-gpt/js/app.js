const {MODES,SKINS,RARITY,TASKS,ACHIEVE,GIFTS,BOOSTS}=Night
const $=id=>document.getElementById(id)
const img=(id,cls='')=>`<img class="${cls}" src="${art[typeof id==='number'?'i'+id:id]}" alt="" draggable="false">`
const icons={
  gear:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M10 1h4l.9 2.9 1.7.8 2.9-1.1 2.2 3.5-2 2.1.3 1.5 2.9 1v3.7l-3 .9-.8 1.2.8 2.5-3.2 2-2.4-2.1-1.8.2-1.5 2.6-3.5-1 .1-3L6 17.4l-2.9.2-1.7-3.4 2.2-2-.1-1.8L1.8 8l2.3-3.3 3.1.8 1.9-1.2z M16.1 12a4.1 4.1 0 1 0-8.2 0 4.1 4.1 0 1 0 8.2 0"/>',
  infinite:'<path stroke-width="3.3" d="M12 12C7 4 2 5 2 12s5 8 10 0 10-7 10 0-5 8-10 0Z"/>',
  clock:'<circle cx="12" cy="13" r="8.6"/><path d="M12 8v5l3 2M10 1h4m4.6 5.5 1.8-2"/>',
  play:'<path d="M6 3Q4 2 4 5v14q0 3 2 2l15-8q1-1 0-2Z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 6v12m8-12v12" stroke-width="4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6" stroke-width="3"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  heart:'<path d="M12 21 3 12C-3 4 8-1 12 6c4-7 15-2 9 6Z" fill="currentColor"/>',
  comment:'<path d="M21 11a9 8 0 0 1-9 8H9l-5 2 1-5A9 8 0 1 1 21 11Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  video:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="M10 9v6l5-3z" fill="currentColor"/>'
}
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
const esc=s=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]))
const coins=n=>`<span class="money">${img(3)}${n.toLocaleString('en-US')}</span>`
const avatar=i=>`<div class="avatar">${img(i<0?10:'skin'+i)}</div>`
const button=(id,label,cls='btn',attr='')=>`<button type="button" class="${cls}" data-do="${id}" ${attr}>${label}</button>`
const menu=(id,label,i,dot=false)=>button(id,img(i)+'<b>'+label+'</b>','menu'+(dot?' dot':''))
const toast=(msg)=>{
  if(!msg)return
  clearTimeout(toast.timeout)
  $('toast').textContent=msg
  $('toast').className='show'
  toast.timeout=setTimeout(()=>$('toast').className='',1950)
}
save=Save.read()
const persist=()=>{if(!Save.write(save))toast('存档空间不足，本次仅临时保存')}
const roll=()=>{if(!Night.rollover(save,Date.now()))return false;persist();return true}
roll()
const tree=new LocalTree(save,persist)
const scene=$('scene'),lobby=$('lobby'),overlay=$('overlay')
scene.style.backgroundImage='url('+art.market+')'
let panel='',rankMode=save.mode,challenge=null,activePost='',modeFilter=0,peek=0,adResolve
const navState={q:'',cat:-1,hot:false}
const ready=(items,info)=>items.some((v,i)=>info[v[2]]>=v[3]&&!info.claimed.includes(i))
const sparkles=[[23,39,4],[73,42,6],[42,30,3],[35,33,5],[70,28,3],[19,29,3.4],[78,38,3],[26,53,3],[74,54,4],[39,46,3],[12,77,5],[86,81,4],[82,72,2.4]]
function home(){
  const {skin,mode,day,total}=save
  lobby.innerHTML=`
    <div class="top">
    ${button('profile',avatar(skin)+'<div><span>'+esc(save.name)+'</span><small>Lv.'+(1+Math.floor(total.caught/50))+'</small></div>','profile')}
    ${button('tasks',img(3)+save.coins.toLocaleString('en-US'),'coins','aria-label="金币和任务"')}
    ${button('settings',svg('gear'),'circle','aria-label="设置"')}
    </div>
    ${img('title','logo')}
    <div class="floaty f1">${img(0)}</div><div class="floaty f2">${img(1)}</div><div class="floaty f3">${img(2)}</div>
    ${sparkles.map(([x,y,w],i)=>`<i class="twinkle" style="left:${x}%;top:${y}%;font-size:${w}cqw;animation-delay:-${i*.41}s">✦</i>`).join('')}
    ${button('bounce',img('skin'+skin),'hero','aria-label="'+SKINS[skin][0]+'"')}
    <div class="side left">${menu('sign','签到',4,!day.signed)}${menu('tasks','任务',5,ready(TASKS,day))}</div>
    <div class="side right">${menu('gift','7日福利',7,save.gifts.length<7&&!save.gifts.includes(day.key))}${menu('achieve','成就',6,ready(ACHIEVE,total))}</div>
    <div class="best ctr">${img(9)}<span>最高分</span><strong>${save.best[mode]}</strong></div>
    <div class="modes">${MODES.map((s,i)=>button('mode:'+i,svg(i?'clock':'infinite')+s,i===mode?'on':'','aria-pressed="'+(i===mode)+'"')).join('')}</div>
    ${button('start',svg('play')+'<b>开始游戏</b><i class="glint">✦</i>','start')}
    <nav class="dock">${menu('shop','皮肤商店',8)}${menu('rank','排行榜',9)}${menu('tree','夜市树洞',10)}${menu('challenge','好友挑战',11)}</nav>`
}
home()
document.addEventListener('pointerdown',()=>Sound.unlock(),{passive:true})
document.addEventListener('keydown',()=>Sound.unlock())
loadSprites()
bindField()

const switcher=(name,title)=>button('toggle:'+name,`<span>${title}</span><i class="toggle ${save[name]?'enabled':''}"></i>`,'switch row','role="switch" aria-checked="'+save[name]+'"')
const disabled=v=>v?'disabled':''
const heading=(title,small)=>`<h3>${title}</h3><p class="sub">${small}</p>`
const tabs=(id,list,sel)=>`<div class="tabbar">${list.map((v,i)=>button(id+':'+i,v,i===sel?'picked':'')).join('')}</div>`
const timeText=at=>new Date(at+28800000).toISOString().slice(11,16)
function closePanel(){
  overlay.hidden=true
  overlay.innerHTML=''
  panel=''
  $('play').inert=false
  if(!lobby.hidden)lobby.inert=false
}
function openPanel(key,keep=false){
  roll()
  const prev=panel
  const scroll=keep?$('body')?.scrollTop||0:0
  const game=!!run
  const mandatory=['revive','result','pause'].includes(key)
  const back=({post:'tree',compose:'tree',detail:'shop',poster:'result',quit:'pause',rules:game?'pause':'settings',invite:game?'result':'challenge'})[key]
  let title='',body='',foot='',symbol=null
  panel=key
  const small=(id,s)=>button(id,s,'btn light')
  const mx=save.day
  switch(key){
    case 'profile':
      title='我的摊位'
      body=`<div class="bigface">${avatar(save.skin)}</div>
        ${heading(SKINS[save.skin][0]+' · Lv.'+(1+Math.floor(save.total.caught/50)),'再吃 '+(50-save.total.caught%50)+' 只鸡爪升级')}
        <div class="stats">${stat('游戏局数',save.total.plays)}${stat('吃掉鸡爪',save.total.caught)}${stat('最高连击',save.total.high)}</div>
        <label class="field">昵称（最多 6 个字）<input maxlength="6" id="name" value="${esc(save.name)}"></label>`
      foot=button('rename','保存昵称')
      break
    case 'settings':
      title='游戏设置'
      body=switcher('music','背景音乐')+switcher('sfx','游戏音效')+switcher('shake','画面震动')+'<p class="note">'+(Save.available?'游戏进度和树洞内容保存在当前浏览器。':'浏览器存储不可用，本次进度仅在当前页面有效。')+'</p>'
      foot=button('rules','玩法说明')
      break
    case 'rules':
      title='接爪秘籍'
      body=`<div class="foods ctr rules">${img(0)} +10 ${img(1)} +30 ${img(2)} −20</div>
      <div class="copy"><p>按住屏幕左右拖动，让鸡爪落进嘴里。也可以用方向键移动，用 1、2、3 释放道具。</p>
      <p>漏掉鸡爪扣 1 条命，漏掉辣椒没事。吃到辣椒扣 20 分。漏爪和吃辣都会断连。</p>
      <p>每 3 连击，单爪多得 2 分，最多加 10 分。限时赛 60 秒，无尽赛一直加速到最高难度。两种模式都是 3 条命。</p>
      <p>每局每件道具可用一次。</p>${['冰冻 · 5 秒减速','磁铁 · 7 秒吸爪','双倍 · 8 秒得分翻倍'].map((v,i)=>'<div class="who">'+img(i+12)+v+'</div>').join('')}</div>`
      break
    case 'sign':{
      title='每日签到';symbol=4
      const days=mx.signed||save.lastSign===mx.key-1?save.signStreak:0
      const amt=30+Math.min(6,days)*10
      body=`<div class="rewardpic">${img(3)}</div>
       ${heading('已连续签到 '+days+' 天','每天多得 10 金币，最高每天 90 金币')}
       <div class="ribbon">${mx.signed?'今天已领 '+(30+10*Math.min(6,days-1))+' 金币':'今日奖励 '+amt+' 金币'}</div>
       <p class="note">每天 00:00 刷新，中断后从第一天重新计算。</p>`
      foot=button('claim:sign:0',mx.signed?'明天再来':'签到领金币','btn',disabled(mx.signed))
      break
    }
    case 'tasks':
    case 'achieve':{
      const day=key==='tasks',info=day?mx:save.total,items=day?TASKS:ACHIEVE
      title=day?'每日任务':'我的成就';symbol=day?5:6
      body=`<div class="row"><span class="sub">${day?'每天 00:00 刷新':'已达成 '+items.filter(a=>info[a[2]]>=a[3]).length+' / '+items.length}</span>${coins(save.coins)}</div>`+items.map(([name,desc,k,n,amt],i)=>{
        const taken=info.claimed.includes(i),done=info[k]>=n
        return `<article class="card row"><div class="grow"><h3>${name}</h3><p>${desc}</p>
        <div class="progress"><i style="width:${Math.min(info[k]/n*100,100)}%"></i><b>${Math.min(info[k],n)} / ${n}</b></div></div>
        <div class="payout">${coins(amt)}${button('claim:'+key+':'+i,taken?'已领取':done?'领取':'未完成','tiny',disabled(taken||!done))}</div></article>`
      }).join('')
      break
    }
    case 'gift':{
      title='7日福利';symbol=7
      const n=save.gifts.length,got=save.gifts.includes(mx.key)
      body=heading('累计来夜市，领 1,210 金币','每天领一次，断签也保留进度')+`<div class="giftgrid">${GIFTS.map((v,i)=>`<div class="giftbox ${i===n&&!got?'today':''} ${i<n?'done':''}">
      第 ${i+1} 天 ${img(i===6?7:3)}<b>${i<n?'已领取':'× '+v}</b></div>`).join('')}</div>`
      foot=button('claim:gift:'+n,n>=7?'已全部领取':got?'明天再来':'领取 '+GIFTS[n]+' 金币','btn',disabled(got||n>=7))
      break
    }
    case 'shop':
      title='皮肤商店';symbol=8
      body=`<div class="row"><span>已收集 ${save.owned.length} / 9</span>${coins(save.coins)}</div>
        <div class="skinlist">${SKINS.map(([name,r,c],i)=>button('detail:'+i,`
        <span class="tag">${RARITY[r]}</span>${img('skin'+i)}<b>${name}</b>
        <div>${save.skin===i?'使用中':save.owned.includes(i)?'已拥有':coins(c)}</div>`,'skin r'+r+(save.skin===i?' wearing':''))).join('')}</div>`
      break
    case 'detail':{
      const [name,r,c]=SKINS[peek],owned=save.owned.includes(peek)
      title=name
      body=`<div class="row"><span>${RARITY[r]}皮肤</span>${coins(save.coins)}</div>
      <div class="preview r${r}">${img('skin'+peek)}</div><p class="sub">${['虎头虎脑，胃口不小！','呱！这只鸡爪是我的。','胡萝卜哪有鸡爪香！','竹子吃腻啦，换个口味。','我可没有认错亲戚！','嘴大就是我的超能力。','变！把辣椒变成鸡爪。','锣鼓一响，醒狮开饭！','东海龙宫，今夜加餐！'][peek]}</p>`
      foot=(r===3?small('preview','登场预览'):'')+button('equip',save.skin===peek?'使用中':owned?'换上':coins(c)+' 解锁','btn',disabled(save.skin===peek))
      break
    }
    case 'rank':{
      title='每日排行榜';symbol=9
      const {scores,yesterday}=save.board,win=yesterday[rankMode]
      body=tabs('rankmode',MODES,rankMode)+`
      <div class="winner row">${img(9)}<div class="grow"><small>昨日榜首</small><h3>${win?esc(win.name):'虚位以待'}</h3></div><b>${win?win.score+' 分':''}</b></div>
      <div class="row"><b>今日战绩</b><span class="sub">本机 · 23:59:59 换榜</span></div>
      ${scores[rankMode].map((v,i)=>`<div class="entry row"><strong>${i+1}</strong>${avatar(v.skin)}<div class="grow leftText">${esc(v.name)}<p class="sub">${timeText(v.at)} · ${v.combo} 连击</p></div><b>${v.score} 分</b></div>`).join('')||empty(9,'今天还没人上榜','来接第一只鸡爪吧！')}`
      foot=button('playmode:'+rankMode,'去冲榜')
      break
    }
    case 'challenge':
      title='好友挑战';symbol=11
      body=tabs('filter',MODES,modeFilter)+`<div class="card invite">
      ${heading('我的最高分　'+save.best[modeFilter],'把挑战码发给好友，看看谁接得更多')}
      <strong class="code">${Night.codeFor(modeFilter,save.best[modeFilter])}</strong>
      ${button('sharecode','分享挑战码','tiny')}</div>
      <label class="field">接受好友挑战<input id="code" placeholder="输入挑战码或粘贴邀请" maxlength="512" autocomplete="off"></label>
      <p class="note">挑战码包含模式和目标分数，好友在自己的设备输入即可挑战。</p>`
      foot=button('challengego','接受挑战')
      break
    case 'tree':
      title='夜市树洞';symbol=10
      body=`<div class="search">${svg('search')}<input id="search" placeholder="搜帖子、分类或昵称" maxlength="40" value="${esc(navState.q)}"></div>
        <div class="chips">${['全部',...categories].map((v,i)=>button('cat:'+(i-1),v,navState.cat===i-1?'current':'')).join('')}</div>
        <div class="row treehead"><div>${button('sort:0','最新',!navState.hot?'current':'')}${button('sort:1','热门榜',navState.hot?'current':'')}</div><span class="sub">本机树洞</span></div>
        <div id="posts">${posts()}</div>`
      foot=button('compose','＋　发帖子')
      break
    case 'compose':
      title='发个帖子'
      body=`<label class="field">分类<select id="category">${categories.map((v,i)=>`<option value="${i}" ${i===navState.cat?'selected':''}>${v}</option>`).join('')}</select></label>
        <textarea id="postText" maxlength="280" rows="6" placeholder="今晚夜市有什么新鲜事？"></textarea>
        <div class="row">${anon()}<span class="sub">最多 280 字</span></div>
        <p class="note">内容仅保存在本机。请勿发布个人隐私信息。</p>`
      foot=button('publish','发布')
      break
    case 'post':{
      title='树洞详情'
      const p=tree.get(activePost)
      if(!p)return openPanel('tree')
      body=postCard(p,true)+`<div class="row"><b>全部评论 · ${p.replies.length}</b>${p.mine?button('remove','删除帖子','danger'):''}</div>`+
      (p.replies.map(c=>`<div class="reply"><b>${esc(c.name)}</b><p>${esc(c.body)}</p></div>`).join('')||'<div class="note">来坐第一个小板凳吧。</div>')
      foot=`<div class="replybar"><input id="replyText" maxlength="140" placeholder="说点什么…" autocomplete="off"><div class="row">${anon()}${button('reply','评论','tiny')}</div></div>`
      break
    }
    case 'pause':
      title='休息一下'
      body=heading(MODES[run.mode]+' · '+run.score+' 分','左右拖动接鸡爪，记得避开辣椒！')+switcher('music','背景音乐')+switcher('sfx','游戏音效')+`<div class="pair">${button('rules','玩法说明','link')}${button('quit','退出本局','link')}</div>`
      foot=button('resume','继续游戏')
      break
    case 'quit':
      title='退出本局？'
      body=heading('本局不会结算','退出后，本局的分数和金币将不会保存。')
      foot=small('exit','退出本局')+button('resume','继续游戏')
      break
    case 'revive':
      title='再吃一口？'
      body=`<div class="rewardpic heart">${img(15)}</div>`+heading(run.score+' 分 · '+run.high+' 连击','每局可复活一次，恢复 1 条命')
      foot=small('finish','直接结算')+button('revivead',svg('video')+' 广告复活')
      break
    case 'result':{
      title=run.status==='time'?'时间到！':'本局结算'
      body=`<div class="sub">${MODES[run.mode]} · ${Math.floor(run.elapsed)} 秒</div>
      <div class="finalscore">${run.score}<small> 分</small></div>
      ${challenge?'<div class="ribbon">'+(run.score>challenge.score?'挑战成功！':run.score===challenge.score?'打成平手！':'继续加油！')+' 目标 '+challenge.score+' 分</div>':run.record?'<div class="ribbon">刷新个人纪录！</div>':''}
      <div class="stats">${stat('接到鸡爪',run.caught)}${stat('最高连击',run.high)}${stat('获得金币','+'+run.earned*(run.doubled?2:1))}</div>
      ${button('doublead',svg('video')+(run.doubled?' 已领双倍金币':' 广告双倍金币'),'btn bonus',disabled(run.doubled))}
      <div class="pair donate">${button('poster',img(6)+'分享海报','link')}${button('invite',img(11)+'好友挑战','link')}</div>`
      foot=small('exit','回大厅')+button('again','再来一局')
      break
    }
    case 'invite':
      title='好友挑战';symbol=11
      body=heading(MODES[run.mode]+' · '+run.score+' 分','请好友在「好友挑战」中输入挑战码')+`<strong class="code">${Night.codeFor(run.mode,run.score)}</strong>`
      foot=button('sharecode','分享挑战码')
      break
    case 'poster':
      title='战绩海报'
      body='<img id="poster" alt="本局分享海报"><p class="sub">可长按图片保存或转发</p>'
      foot=button('download','保存海报')+(navigator.share&&navigator.canShare?button('shareposter','分享海报'):'')
      break
  }
  overlay.hidden=false
  lobby.inert=true
  $('play').inert=true
  overlay.innerHTML=`<section class="sheet ${prev===key?'still':''}" role="dialog" aria-modal="true" aria-label="${title}">
    <header>${back?button(back,svg('back'),'back','aria-label="返回"'):''}
    <h2 class="ink">${symbol!==null?img(symbol):''}${title}</h2>
    ${mandatory?'':button(game&&back?back:'close',svg('close'),'close','aria-label="关闭"')}</header>
    <div id="body">${body}</div>${foot?'<footer>'+foot+'</footer>':''}
  </section>`
  $('body').scrollTop=scroll
  if(key==='poster'){
    $('poster').src=poster()
    const share=overlay.querySelector('[data-do="shareposter"]')
    if(share&&!navigator.canShare({files:[posterFile()]}))share.remove()
  }
}
function stat(k,v){return `<div><b>${v}</b><small>${k}</small></div>`}
function empty(icon,s,small){return `<div class="emptymsg">${img(icon)}${heading(s,small)}</div>`}
function anon(){return '<label class="anon"><input type="checkbox" id="anon"> 匿名</label>'}
function posts(){
  return tree.list(navState).map(p=>postCard(p,false)).join('')||empty(10,'没有找到帖子','换个关键词，或者来发一条吧。')
}
function postCard(p,detail){
  const more='post:'+p.id
  return `<article class="post card"><div class="row">${avatar(p.skin)}
    <div class="leftText grow"><b>${esc(p.name)}</b><small>${p.mine?'我的 · ':''}${new Date(p.at+28800000).toISOString().slice(5,10)} ${timeText(p.at)}</small></div>
    <span class="cat">${categories[p.cat]}</span></div>
    ${detail?'<p>'+esc(p.body)+'</p>':button(more,esc(p.body),'postText')}
    <div class="actions">${button('like:'+p.id,svg('heart')+p.likes,p.liked?'liked':'')}${button(detail?'focus':more,svg('comment')+p.replies.length,'')}</div></article>`
}

let revealTimer
function reveal(id,done){
  panel='reveal'
  overlay.hidden=false
  overlay.innerHTML=`<section class="legend ${id===8?'sea':''}">
    <div class="rays"></div><div class="legendburst">${Array.from({length:34},(_,i)=>`<i style="--a:${i*137}deg;--d:${(i%9)*.083}s">✦</i>`).join('')}</div>
    <p class="ink">✦　传说降临　✦</p>${img('skin'+id)}
    <h2 class="ink">${SKINS[id][0]}</h2>${button('skip','跳过 ›','skip')}</section>`
  Sound.play('reward')
  let ended=false
  function end(){
    if(ended)return
    ended=true
    clearTimeout(revealTimer)
    done()
  }
  $('overlay').querySelector('.skip').onclick=e=>{e.stopPropagation();end()}
  revealTimer=setTimeout(end,2600)
}
function poster(){
  const c=document.createElement('canvas'),x=c.getContext('2d')
  c.width=720;c.height=1120
  x.drawImage(sprites.market,0,0,720,1120)
  x.drawImage(sprites.title,34,40,652,235)
  x.drawImage(sprites['skin'+save.skin],181,285,358,402)
  x.textAlign='center';x.lineJoin='round'
  function textAt(str,y,size,color='#fff3c7',border='#5d1b0a'){
    x.font='900 '+size+'px Rain,sans-serif'
    x.lineWidth=size*.15
    if(border){x.strokeStyle=border;x.strokeText(str,360,y,655)}
    x.fillStyle=color
    x.fillText(str,360,y,655)
  }
  x.fillStyle='#45100ce8'
  x.fillRect(38,712,644,359)
  x.lineWidth=4;x.strokeStyle='#ffdb7a';x.strokeRect(44,718,632,347)
  textAt(save.name+'  ·  '+MODES[run.mode],782,37)
  textAt(run.score+' 分',897,104,'#ffdc4c')
  textAt('吃掉 '+run.caught+' 只鸡爪   ·   最高 '+run.high+' 连击',951,33)
  textAt('挑战码  '+Night.codeFor(run.mode,run.score),1029,40,'#ffda70')
  return c.toDataURL('image/png')
}
function posterFile(){
  const bytes=Uint8Array.from(atob($('poster').src.split(',')[1]),c=>c.charCodeAt(0))
  return new File([bytes],'小雨炸鸡爪-'+run.score+'分.png',{type:'image/png'})
}
function showAd(slot,resolve){
  const n=$('ad')
  adResolve=ok=>{
    n.hidden=true
    n.innerHTML=''
    adResolve=null
    resolve(ok)
  }
  n.hidden=false
  n.innerHTML=`<section class="sheet"><header><h2 class="ink">激励视频预览</h2></header>
    <div class="adbody">${img(slot==='revive'?15:3)}${heading(slot==='revive'?'复活一次':'本局金币翻倍','网页演示广告位，未接入真实广告。')}</div>
    <footer>${button('skipad','放弃','btn light')}${button('watch','模拟看完')}</footer></section>`
}
function redraw(key=panel){
  persist()
  home()
  openPanel(key,true)
}
function refreshDate(){
  if(!roll())return
  home()
  if(['tasks','gift','sign','rank'].includes(panel))openPanel(panel)
}
setInterval(refreshDate,1000)
document.addEventListener('input',e=>{
  if(e.target.id==='search'){
    navState.q=e.target.value
    $('posts').innerHTML=posts()
  }
  if(e.target.id==='code'){
    const code=e.target.value.match(/\bXY[ET]-[PN][0-9A-Z]{1,5}\b/i)
    if(code)e.target.value=code[0].toUpperCase()
  }
})
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.key!=='Enter')return
  const id={code:'challengego',name:'rename',replyText:'reply'}[e.target.id]
  if(id)overlay.querySelector('[data-do="'+id+'"]')?.click()
})
document.addEventListener('click',async e=>{
  const control=e.target.closest('button[data-do]')
  if(!control||control.disabled)return
  const [a,b,c]=control.dataset.do.split(':'),i=Number(b)
  if(adResolve){
    if(a==='watch'||a==='skipad')adResolve(a==='watch')
    return
  }
  if(panel==='reveal')return
  if(!['power','start','again'].includes(a))Sound.play()
  roll()
  switch(a){
    case 'close':closePanel();break
    case 'bounce':
      if(control.classList.contains('hop'))break
      Sound.play('bite',1.42)
      control.classList.add('hop')
      setTimeout(()=>control.classList.remove('hop'),610)
      break
    case 'mode':
      if(save.mode===i)return
      save.mode=i
      persist()
      lobby.querySelectorAll('.modes button').forEach((n,j)=>{n.classList.toggle('on',i===j);n.setAttribute('aria-pressed',String(i===j))})
      lobby.querySelector('.best strong').textContent=save.best[i]
      if(i===1)toast('限时 60 秒 · 3 条命')
      break
    case 'start':begin();break
    case 'playmode':save.mode=i;persist();begin();break
    case 'pause':pauseRun();break
    case 'power':if(playing())run.activate(i);break
    case 'resume':resumeRun();break
    case 'exit':exitRun();break
    case 'again':begin(challenge);break
    case 'finish':finishRun();break
    case 'revivead':
      if(await WebBridge.rewarded('revive')&&run.revive()){
        updateHUD();resumeRun();Sound.play('reward');toast('复活成功 · +1 条命')
      }
      break
    case 'doublead':
      if(await WebBridge.rewarded('double')&&Night.double(save,run)){
        persist();openPanel('result');Sound.play('reward');toast('额外获得 '+run.earned+' 金币')
      }
      break
    case 'rename':{
      const name=$('name').value.trim()
      if(!name)return toast('昵称不能为空')
      save.name=name;persist();home();closePanel();toast('昵称已保存')
      break
    }
    case 'toggle':
      save[b]=!save[b];persist();Sound.sync()
      control.setAttribute('aria-checked',String(save[b]))
      control.querySelector('i').classList.toggle('enabled',save[b])
      break
    case 'claim':{
      const n=Night.claim(save,b,Number(c))
      if(n){Sound.play('reward');redraw();toast('获得 '+n+' 金币')}
      break
    }
    case 'detail':peek=i;openPanel(a);break
    case 'preview':reveal(peek,()=>openPanel('detail'));break
    case 'equip':
      if(!Night.equip(save,peek))return toast('金币不足，去做任务赚金币吧')
      persist();home();Sound.play('reward')
      if(peek>=7)reveal(peek,closePanel)
      else{closePanel();toast('已换上「'+SKINS[peek][0]+'」')}
      break
    case 'rank':rankMode=save.mode;openPanel(a);break
    case 'rankmode':rankMode=i;openPanel('rank');break
    case 'challenge':modeFilter=save.mode;openPanel(a);break
    case 'filter':modeFilter=i;openPanel('challenge');break
    case 'sharecode':{
      const m=run?run.mode:modeFilter,score=run?run.score:save.best[m]
      const code=Night.codeFor(m,score)
      const publicPage=location.protocol==='https:'&&!location.hostname.endsWith('.preview.chatgpt.site')&&!location.hostname.endsWith('--preview.chatgpt.site')
      const extra=publicPage?'\n'+location.origin+location.pathname+'?challenge='+code:''
      toast(await WebBridge.share('来《小雨炸鸡爪》挑战我的'+MODES[m]+' '+score+' 分！挑战码 '+code+extra))
      break
    }
    case 'challengego':{
      const chal=Night.parseCode($('code').value)
      if(!chal)return toast('挑战码有误，请检查后重试')
      begin(chal)
      break
    }
    case 'shareposter':{
      try{await navigator.share({files:[posterFile()],title:'小雨炸鸡爪'})}
      catch(err){if(err.name!=='AbortError')toast('无法直接分享，请保存海报后转发')}
      break
    }
    case 'download':{
      const link=document.createElement('a')
      link.href=$('poster').src
      link.download='小雨炸鸡爪-'+run.score+'分.png'
      link.click()
      break
    }
    case 'cat':navState.cat=i;openPanel('tree');break
    case 'sort':navState.hot=!!i;openPanel('tree');break
    case 'publish':{
      const p=tree.create({cat:Number($('category').value),body:$('postText').value,anon:$('anon').checked})
      if(!p)return toast('请先写点内容')
      Object.assign(navState,{cat:-1,q:'',hot:false})
      activePost=p.id;openPanel('post');toast('已发布到本机树洞')
      break
    }
    case 'post':activePost=b;openPanel(a);break
    case 'focus':$('replyText').focus();break
    case 'reply':
      if(!$('replyText').value.trim())return toast('请输入评论')
      tree.reply(activePost,$('replyText').value,$('anon').checked)
      openPanel('post')
      $('body').scrollTop=$('body').scrollHeight
      break
    case 'remove':
      if(control.textContent==='删除帖子'){
        control.textContent='确认删除'
        setTimeout(()=>control.textContent='删除帖子',3000)
      }else{tree.remove(activePost);openPanel('tree')}
      break
    case 'like':
      tree.like(b)
      control.classList.toggle('liked',tree.get(b).liked)
      control.innerHTML=svg('heart')+tree.get(b).likes
      if(panel==='tree'&&navState.hot)$('posts').innerHTML=posts()
      break
    default:openPanel(a)
  }
})
const inviteCode=new URLSearchParams(location.search).get('challenge')||''
if(Night.parseCode(inviteCode)){
  modeFilter=Night.parseCode(inviteCode).mode
  openPanel('challenge')
  $('code').value=inviteCode
  history.replaceState(null,'',location.pathname)
}
if(!Save.available)toast('存档不可用，仅本次有效')
