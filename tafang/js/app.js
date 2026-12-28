'use strict'
const { Run, towers, maps, bosses, skills, perks, pads, cost, mods } = Night
const { profile: P, save, fx, day, refresh } = Platform
const $ = (s) => document.querySelector(s)
const icon = (n, type = '', cls = '') =>
  '<i class="icon ' +
  type +
  ' ' +
  cls +
  '" style="background-position:' +
  ((n % 4) * 100) / 3 +
  '% ' +
  (Math.floor(n / 4) * 100) / (type === 't' ? 5 : 3) +
  '%"></i>'
const button = (id, name, cls = 'mini', disabled = false) =>
  '<button class="' +
  cls +
  '" data-a="' +
  id +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  name +
  '</button>'
const row = (name, info, action = '', image = '', cls = '') =>
  '<div class="row ' +
  cls +
  '">' +
  image +
  '<div>' +
  name +
  '<small>' +
  info +
  '</small></div>' +
  action +
  '</div>'
const total = (arr, f) => arr.map(f).join('')
const coins = (n) => icon(8) + ' ' + n
const modal = $('#modal'),
  overlay = $('#overlay'),
  home = $('#home'),
  game = $('#game')
let map = Math.min(P.cleared, 4),
  run = null,
  screen = '',
  timer,
  resumeAd = null
let selected = 0,
  spot = -1,
  speed = 1,
  result = null,
  scene
const open = (id, title, html, close = 'close') => {
  overlay.classList.toggle('lower', id === 'tower')
  const old = screen === id ? $('.scroll')?.scrollTop : 0
  screen = id
  overlay.hidden = false
  modal.innerHTML =
    '<div class="heading">' +
    title +
    '</div>' +
    (close ? button(close, '×', 'close') : '') +
    '<div class="scroll">' +
    html +
    '</div>'
  $('.scroll').scrollTop = old || 0
}
function hide() {
  overlay.hidden = true
  screen = ''
}
function toast(msg) {
  clearTimeout(timer)
  $('#toast').hidden = false
  $('#toast').innerHTML = msg
  timer = setTimeout(() => ($('#toast').hidden = true), 1550)
}
const giftAmounts = [60, 90, 120, 160, 200, 250, 500]
function tasks(daily) {
  return daily
    ? [
        ['开张大吉', '完成 1 局守摊', 'games', 1, 50],
        ['百发百中', '击退 80 只小怪或首领', 'kills', 80, 65],
        ['多点开花', '建造 10 座塔', 'builds', 10, 80],
      ]
    : [
        ['小试牛刀', '累计建造 5 座塔', 'builds', 5, 60],
        ['夜市克星', '累计击退 500 只怪物', 'kills', 500, 130],
        ['首领猎手', '打败 10 位首领', 'bosses', 10, 200],
        ['初露锋芒', '通过灯火长街', 'cleared', 1, 180],
        ['常胜掌柜', '通过全部五张地图', 'cleared', 5, 650],
        ['夜市传奇', '累计守住 300 波', 'waves', 300, 500],
      ]
}
function hasTasks(d) {
  const s = d ? P.daily : P
  return tasks(d).some((a, i) => s[a[2]] >= a[3] && !s.claimed.includes(i))
}
function lobby() {
  refresh()
  const lv = Math.floor(P.waves / 20) + 1
  $('#gold').textContent = P.gold.toLocaleString()
  $('#jade').textContent = P.jade
  $('#level').textContent = 'Lv.' + lv
  $('.xp b').style.width = 10 + (P.waves % 20) * 4.5 + '%'
  $('#place').textContent = '第 ' + (map + 1) + ' 关 · ' + maps[map]
  $('#play').textContent = map > P.cleared ? '查看解锁' : '开始守摊'
  const side = (id, k, txt, dot = false) =>
    button(id, icon(k) + '<span>' + txt + '</span>', dot ? 'dot' : '')
  $('#left').innerHTML =
    side('sign', 0, '签到', P.sign !== day()) +
    side('tasks', 2, '任务', hasTasks(true)) +
    side('ach', 3, '成就', hasTasks(false))
  $('#right').innerHTML =
    side('gifts', 1, '七日福利', P.gift < Math.min(P.logged, 7)) +
    side('rank', 11, '排行') +
    side('daily', 6, '每日挑战')
}
function init() {
  $('.avatar').innerHTML = icon(12)
  $('.settings').innerHTML = icon(10)
  $('.money').insertAdjacentHTML('afterbegin', icon(8))
  $('.wallet button:nth-child(2)').insertAdjacentHTML('afterbegin', icon(9))
  $('.embers').innerHTML = Array.from(
    { length: 25 },
    (_, i) =>
      '<b style="left:' +
      Math.random() * 100 +
      '%;animation-delay:-' +
      i * 0.73 +
      's;scale:' +
      (0.36 + Math.random() * 0.52) +
      '"></b>',
  ).join('')
  $('nav').innerHTML = total(['商店', '强化', '守摊', '图鉴', '无尽'], (n, i) =>
    button(
      ['shop', 'growth', 'maps', 'book', 'endless'][i],
      icon([8, 5, 4, 7, 15][i]) + '<span>' + n + '</span>',
      i === 2 ? 'active' : '',
    ),
  )
  lobby()
  if (!Platform.writable) toast('无法写入存档，请检查浏览器权限')
}
function quest(d) {
  const s = d ? P.daily : P
  open(
    d ? 'tasks' : 'ach',
    d ? '每日任务' : '成就册',
    total(tasks(d), ([name, info, k, n, v], i) => {
      const got = s.claimed.includes(i)
      return row(
        name + ' · ' + coins(v),
        info + '　' + Math.min(s[k], n) + '/' + n,
        button((d ? 'claim' : 'medal') + ':' + i, got ? '已领取' : '领取', 'mini', got || s[k] < n),
        icon(d ? 2 : 3),
      )
    }) + (d ? '<p>每日零点刷新，对局结算时计入进度</p>' : ''),
  )
}
function settings() {
  open(
    'settings',
    '游戏设置',
    total(['背景音乐', '游戏音效', '画面震动'], (n, i) =>
      row(n, '', button('toggle:' + i, P[['music', 'sound', 'shake'][i]] ? '开启' : '关闭')),
    ) +
      '<p>本地存档 · ' +
      (Platform.writable ? '自动保存' : '保存失败') +
      '<br>清除浏览器数据将失去进度</p>' +
      button('help', '玩法说明', 'big'),
    run ? 'pause' : 'close',
  )
}
function growth() {
  open(
    'growth',
    '摊位强化',
    '<p>持有金币　' +
      coins(P.gold) +
      '</p>' +
      total(['火候', '耐久', '备货'], (n, i) => {
        let l = P.levels[i],
          price = 100 + 70 * l
        return row(
          n + '　Lv.' + l,
          ['攻击力 +7%', '摊位耐久 +2', '初始铜钱 +15'][i] + ' / 级',
          button('level:' + i, l === 10 ? '已满级' : coins(price), 'mini', l >= 10),
          icon([13, 4, 8][i]),
        )
      }) +
      '<p>强化永久生效，最高 10 级</p>' +
      button('shop', '解锁新塔', 'big'),
  )
}
function shop() {
  open(
    'shop',
    '夜市商店',
    '<p>' +
      coins(P.gold) +
      '　　 ' +
      icon(9) +
      ' ' +
      P.jade +
      '</p>' +
      total(towers.slice(5), (a, i) =>
        row(
          a.name + ' · ' + a.tag,
          a.info,
          button(
            'buy:' + i,
            P.unlocked > i + 5 ? '已拥有' : coins(220 + i * 120),
            'mini',
            P.unlocked !== i + 5,
          ),
          icon(5 + i, 't'),
        ),
      ) +
      row('金币袋', '兑换 100 金币', button('trade', icon(9) + ' 10'), icon(8)) +
      '<p>依次解锁新塔，玉佩可通过签到与七日福利获得</p>',
  )
}
function chooseMap() {
  open(
    'maps',
    '选择街区',
    total(maps.slice(0, 5), (name, i) =>
      row(
        '第 ' + (i + 1) + ' 关 · ' + name,
        i > P.cleared ? '通过上一关后解锁' : '最佳 ' + P.best[i] + ' / 20<br>' + Night.rules[i],
        button('map:' + i, i > P.cleared ? '未解锁' : '选择', 'mini', i > P.cleared),
        '<img class="thumb" src="' + Platform.asset('map' + i + '.webp') + '">',
        map === i ? 'on' : '',
      ),
    ),
  )
}
function showBook(id) {
  const a = towers[id]
  open(
    'book',
    '夜市图鉴',
    '<div class="cards">' +
      total(towers, (a, i) =>
        button('book:' + i, icon(i, 't') + a.name, 'row ' + (i === id ? 'on' : '')),
      ) +
      '</div><div class="line">' +
      [0, 8, 16].map((n) => icon(id + n, 't', 'portrait')).join(' › ') +
      '</div><strong>' +
      a.name +
      ' · ' +
      a.tag +
      (id >= P.unlocked ? '（商店解锁）' : '') +
      '</strong><p>' +
      a.info +
      '<br>初始射程 ' +
      a.range +
      (a.atk ? '　攻击 ' + a.atk + '　间隔 ' + a.delay + ' 秒' : '') +
      '</p>' +
      '<div class="line">' +
      button('monsters', '怪物志') +
      button('glossary', '词条图鉴') +
      '</div>',
  )
}
function perkIcon(a) {
  return a.tower == null ? icon(a.icon) : icon(a.tower, 't')
}
function glossary(active = false) {
  open(
    'glossary',
    active ? '本局词条' : '词条图鉴',
    total(perks, (a, i) =>
      active && !run.p[i] ? '' : row(a.name + (active ? ' × ' + run.p[i] : ''), a.info, '', perkIcon(a)),
    ) || '<p>守住第一波后，可选择首个词条</p>',
    active ? 'close' : 'book',
  )
}
function modePage(daily) {
  let id = daily ? 'daily' : 'endless'
  open(
    id,
    daily ? '每日挑战' : '无尽模式',
    icon(daily ? 6 : 15, '', 'portrait') +
      '<p>' +
      (daily
        ? '幻晶秘境 · 20 波<br>今日效果　' +
          mods[day() % 4] +
          '<br>固定种子，今日首胜 ' +
          coins(300) +
          (P.daily.won ? '（已领）' : '')
        : '幻晶秘境 · 无尽波次<br>每 5 波出现首领，20 波后怪物持续增强<br>最高记录　' +
          Math.max(0, ...P.runs.filter((x) => x.mode === 'endless').map((x) => x.done)) +
          ' 波') +
      '</p>' +
      button('begin:' + id, '进入挑战', 'big'),
  )
}
function reward(g, j = 0) {
  P.gold += g
  P.jade += j
  save()
  fx('win')
  lobby()
  toast('获得 ' + coins(g) + (j ? '　' + icon(9) + ' ' + j : ''))
}
function handle(id, arg) {
  const n = Number(arg || 0)
  if (!run) refresh()
  switch (id) {
    case 'close':
      hide()
      if (!run) lobby()
      break
    case 'settings':
      settings()
      break
    case 'toggle': {
      const key = ['music', 'sound', 'shake'][n]
      P[key] = !P[key]
      Platform.sync()
      save()
      settings()
      break
    }
    case 'profile':
      open(
        'profile',
        '喵掌柜',
        icon(12, '', 'portrait') +
          '<p>掌柜等级　Lv.' +
          (1 + Math.floor(P.waves / 20)) +
          '<br>累计守摊 ' +
          P.games +
          ' 局　守住 ' +
          P.waves +
          ' 波<br>击退 ' +
          P.kills +
          ' 只怪物　击败 ' +
          P.bosses +
          ' 位首领<br>每守住 20 波升 1 级</p>' +
          button('help', '玩法说明', 'big'),
      )
      break
    case 'help':
      open(
        'help',
        '守摊指南',
        '<p>先选下方食材，再点空位布塔。<br>点击已建的塔可以进化或出售。<br>击杀赚铜钱，铜钱仅本局有效。<br>小怪进摊扣 1 点耐久，首领扣 8 点。<br>每 5 波都有首领，守住 20 波通关。<br>蓄满火力后，点击爆炒攻击全场。<br>波间挑选词条，同名效果可叠加。<br>结算赚金币，回到大厅永久强化。</p>',
        run ? 'pause' : 'close',
      )
      break
    case 'sign':
      open(
        'sign',
        '今日签到',
        icon(0, '', 'portrait') +
          '<p>开摊好礼　' +
          coins(80) +
          '　' +
          icon(9) +
          ' 3</p>' +
          button('check', P.sign === day() ? '今日已签' : '签到领取', 'big', P.sign === day()),
      )
      break
    case 'check':
      if (P.sign !== day()) {
        P.sign = day()
        reward(80, 3)
        hide()
      }
      break
    case 'gifts':
      open(
        'gifts',
        '七日福利',
        '<p>累计登录七天，领取全部好礼</p>' +
          total(giftAmounts, (v, i) =>
            row(
              '第 ' + (i + 1) + ' 天',
              coins(v) + '　' + icon(9) + ' ' + (i + 2),
              button(
                'gift:' + i,
                i < P.gift ? '已领取' : i >= P.logged ? '未到达' : '领取',
                'mini',
                i !== P.gift || i >= P.logged,
              ),
              icon(1),
            ),
          ),
      )
      break
    case 'gift':
      if (n === P.gift && n < P.logged && n < 7) {
        P.gift++
        reward(giftAmounts[n], n + 2)
        handle('gifts')
      }
      break
    case 'tasks':
    case 'ach':
      quest(id === 'tasks')
      break
    case 'claim':
    case 'medal': {
      const d = id === 'claim',
        s = d ? P.daily : P,
        [, , k, num, v] = tasks(d)[n]
      if (!s.claimed.includes(n) && s[k] >= num) {
        s.claimed.push(n)
        reward(v)
        quest(d)
      }
      break
    }
    case 'rank':
      open(
        'rank',
        '本机排行',
        '<p>按守住波数和击退数排序 · 最佳十局</p>' +
          (total(P.runs.slice(0, 10), (a, i) =>
            row(
              i + 1 + '　' + a.name,
              a.date + ' · 击退 ' + a.kills,
              '<strong>' + a.done + ' 波</strong>',
              i < 3 ? icon(11) : '',
            ),
          ) || '<p>还没有战绩，开始第一局吧！</p>'),
      )
      break
    case 'growth':
      growth()
      break
    case 'level': {
      let l = P.levels[n],
        v = 100 + 70 * l
      if (l >= 10 || P.gold < v) return toast('金币不足')
      P.gold -= v
      P.levels[n]++
      save()
      fx('win')
      growth()
      lobby()
      break
    }
    case 'shop':
      shop()
      break
    case 'trade':
      if (P.jade < 10) return toast('玉佩不足')
      P.jade -= 10
      reward(100)
      shop()
      break
    case 'buy':
      if (P.unlocked === 5 + n && P.gold >= 220 + n * 120) {
        P.gold -= 220 + n * 120
        P.unlocked++
        save()
        lobby()
        shop()
        fx('win')
        toast('解锁 ' + towers[5 + n].name)
      } else toast('金币不足')
      break
    case 'maps':
      chooseMap()
      break
    case 'map':
      if (n <= P.cleared) {
        map = n
        hide()
        lobby()
      }
      break
    case 'prev':
    case 'next':
      map = (map + (id === 'prev' ? 4 : 1)) % 5
      lobby()
      break
    case 'book':
      showBook(n)
      break
    case 'monsters':
      open(
        'monsters',
        '怪物志',
        total(
          ['馋嘴鬼', '蒙面鼠', '夜蝠', '山猪', '浣熊', '刺龟', '跳跳包', '赤小鬼', ...bosses],
          (v, i) =>
            row(
              v,
              i < 8
                ? ['普通', '疾跑', '飞速', '厚血', '敏捷', '重甲', '耐打', '精英'][i]
                : '首领 · ' + skills[i - 8],
              '',
              icon(i, 'm'),
            ),
        ),
        'book',
      )
      break
    case 'glossary':
      glossary()
      break
    case 'endless':
    case 'daily':
      modePage(id === 'daily')
      break
    case 'play':
      if (map > P.cleared) chooseMap()
      else begin('story')
      break
    case 'begin':
      begin(arg)
      break
    default:
      battleAction(id, n)
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')
  if (a && !a.disabled) {
    $('#toast').hidden = true
    fx()
    handle(...a.dataset.a.split(':'))
  }
})
init()
const canvas = $('canvas')
let animation,
  last = 0,
  carry = 0,
  prevHUD = '',
  prevTime = 0,
  slowFrames = 0,
  lastBackup = 0
function backup() {
  if (!run || result) return
  P.pending = JSON.parse(JSON.stringify(run))
  save()
}
function begin(mode, restore = false) {
  clearTimeout(scene?.notice)
  $('#alert').style.opacity = 0
  cancelAnimationFrame(animation)
  Platform.theme('battle')
  hide()
  home.hidden = true
  game.hidden = false
  speed = 1
  result = null
  run = new Run({
    map: mode === 'story' ? map : 5,
    levels: P.levels.slice(),
    mode,
    unlocked: P.unlocked,
    seed: mode === 'daily' ? day() : Date.now(),
  })
  if (restore) {
    Object.assign(run, P.pending)
    if (mode === 'story') map = run.map
  }
  scene = new View(canvas, run)
  scene.resize()
  $('.arena').style.backgroundImage = 'url(' + Platform.asset('map' + run.map + '.webp') + ')'
  $('#deck').innerHTML = total(towers, (a, i) =>
    button(
      'tower:' + i,
      icon(i, 't') +
        '<b>' +
        a.tag +
        '</b><small>' +
        a.name +
        '</small><span>' +
        (i < run.unlocked ? icon(14, 'm') + a.cost : '待解锁') +
        '</span>',
      'tile',
    ),
  )
  $('#ult').innerHTML = icon(13) + '<strong></strong>'
  selected = restore && run.builds ? -1 : 0
  spot = -1
  prevHUD = ''
  slowFrames = 0
  lastBackup = last = performance.now()
  carry = 0
  update()
  backup()
  if (mode === 'story' && run.map > 0 && !restore) scene.say(Night.rules[run.map])
  if (run.phase === 'pick') pick()
  if (run.phase === 'dead') death()
  animation = requestAnimationFrame(frame)
}
function update() {
  const r = run,
    fight = r.phase === 'fight',
    lv = Math.floor(r.charge),
    secs = Math.max(0, Math.ceil(r.wait))
  const boss = r.mobs.find((a) => a.boss)
  const count = r.p.reduce((a, b) => a + b, 0)
  const key = [
    r.phase,
    r.wave,
    r.cash,
    r.hp,
    lv,
    secs,
    r.kills,
    speed,
    selected,
    count,
    boss ? Math.ceil((100 * boss.hp) / boss.max) : 0,
    r.spawned,
    r.slots.filter(Boolean).length,
  ].join(',')
  if (key === prevHUD) return
  prevHUD = key
  const w = r.phase === 'ready' ? r.done + 1 : r.wave
  $('#wave').textContent =
    (r.mode === 'story' ? maps[r.map] : r.mode === 'daily' ? '每日挑战' : '无尽') +
    '　' +
    w +
    (r.mode === 'endless' ? ' 波' : ' / 20')
  $('#progress').style.width = (fight ? (r.spawned / r.count) * 100 : 0) + '%'
  $('#speed').textContent = '×' + speed
  $('#list').innerHTML = icon(7) + ' ' + count
  $('#life').innerHTML = icon(15, 'm') + r.hp + ' / ' + r.max
  $('#cash').innerHTML = icon(14, 'm') + r.cash
  $('#kill').innerHTML = icon(0, 'm') + r.kills
  const a = towers[selected] || towers[0]
  $('#notice').textContent = boss
    ? bosses[boss.kind - 8] +
      ' · ' +
      skills[boss.kind - 8] +
      '　' +
      Math.ceil((boss.hp / boss.max) * 100) +
      '%'
    : !r.builds
      ? '已选' + a.name + '，点击场上「+」布塔'
      : selected >= 0
        ? a.name + ' · ' + a.info
        : '点击塔进化或出售，点击空位选择食材'
  Array.from($('#deck').children).forEach((b, i) => {
    const cls =
      'tile' +
      (i >= r.unlocked ? ' lock' : cost(i) > r.cash ? ' off' : '') +
      (i === selected ? ' selected' : '')
    if (b.className !== cls) b.className = cls
  })
  $('#go').textContent = fight
    ? '第 ' + r.wave + ' 波 · 剩余 ' + (r.count - r.spawned + r.mobs.length)
    : r.done
      ? '下一波　' + secs + 's'
      : '迎 战'
  $('#go').classList.toggle('mid', fight)
  $('#ult').style.setProperty('--f', lv / 100)
  $('#ult').classList.toggle('ready', lv === 100)
  $('#ult strong').textContent = '爆炒 ' + (lv === 100 ? '就绪' : lv + '%')
}
function frame(now) {
  if (!run) return
  const real = (now - last) / 1000
  last = now
  if (!screen) {
    if (real > 0.023 && real < 0.12 && slowFrames++ === 55) {
      scene.compact = true
      scene.resize()
    }
    const delta = Math.min(0.105, Math.max(0, real))
    carry += delta * speed
    const prev = run.phase
    while (carry >= 1 / 30 && !screen) {
      run.step(1 / 30)
      carry -= 1 / 30
      if (run.phase === 'pick') {
        backup()
        pick()
      }
      if (run.phase === 'dead') {
        backup()
        death()
      }
      if (run.phase === 'won') settle()
    }
    if (prev !== run.phase || now - lastBackup > 5000) {
      backup()
      lastBackup = now
    }
    if (now - prevTime > 84 || prev !== run.phase) {
      update()
      prevTime = now
    }
    scene.draw(delta, selected, spot, Math.min(1, carry * 30))
  }
  animation = requestAnimationFrame(frame)
}
function tap(i) {
  if (!run || screen) return
  $('#alert').style.opacity = 0
  $('#toast').hidden = true
  if (run.slots[i]) {
    spot = i
    scene.draw(0, selected, spot)
    const a = run.slots[i],
      s = towers[a.k]
    const power = [0, 1, 2.16, 4.44]
    const stat = (l) => (s.atk ? Math.round(s.atk * power[l]) : l * (24 + 16 * run.p[20]) + '%')
    const detail =
      (s.atk ? '基础攻击 ' : '攻速加成 ') + stat(a.lv) + (a.lv < 3 ? ' → ' + stat(a.lv + 1) : '')
    open(
      'tower',
      s.name + ' · ' + '★'.repeat(a.lv),
      '<div class="line">' +
        icon(a.k + (a.lv - 1) * 8, 't', 'portrait') +
        '<p>' +
        s.info +
        '<br>射程 ' +
        Math.round(run.range(a)) +
        '　' +
        detail +
        '<br>持有铜钱 ' +
        icon(14, 'm') +
        run.cash +
        '</p></div><div class="line">' +
        button('sell', '出售 +' + Math.floor(a.spent * 0.8), 'mini red') +
        (a.lv < 3
          ? button('upgrade', '进化 ' + icon(14, 'm') + cost(a.k, a.lv), 'big')
          : '<p>已达到最高阶</p>') +
        '</div>',
      'deselect',
    )
  } else if (selected < 0) {
    spot = i
    toast('选择下方的塔，在此建造')
  } else if (run.build(i, selected)) {
    spot = -1
    selected = -1
    update()
    backup()
  } else toast('铜钱不足，击退怪物赚取铜钱')
}
canvas.addEventListener('click', (e) => {
  const box = canvas.getBoundingClientRect(),
    x = ((e.clientX - box.left) / box.width) * 400,
    y = ((e.clientY - box.top) / box.height) * 400
  let best = -1,
    d = 30
  pads.forEach((p, i) => {
    let v = Math.hypot(x - p.x, y - p.y)
    if (v < d) {
      best = i
      d = v
    }
  })
  if (best >= 0) tap(best)
  else if (Math.hypot(x - 200, y - 200) < 40) handle('help')
  else if (run) {
    selected = run.builds ? -1 : 0
    spot = -1
    update()
  }
})
function pick() {
  selected = -1
  spot = -1
  open(
    'pick',
    '秘方三选一',
    '<p>守住第 ' +
      run.wave +
      ' 波 · 同名效果可叠加</p>' +
      total(run.offers, (i) => {
        const a = perks[i]
        return button(
          'choose:' + i,
          perkIcon(a) +
            '<div>' +
            a.name +
            (run.p[i] ? '　×' + (run.p[i] + 1) : '') +
            '<small>' +
            a.info +
            '</small></div>',
          'row pick',
        )
      }) +
      button('reroll', '▷ 广告免费重抽 · ' + run.draws, 'mini red', !run.draws),
    '',
  )
}
function pause() {
  backup()
  open(
    'pause',
    '休息一下',
    '<p>' +
      maps[run.map] +
      '　·　已守住 ' +
      run.done +
      ' 波<br>' +
      Night.rules[run.map] +
      '<br>已击退 ' +
      run.kills +
      ' 只怪物</p>' +
      button('close', '继续守摊', 'big') +
      '<div class="line">' +
      button('help', '玩法说明') +
      button('settings', '游戏设置') +
      '</div>' +
      button('leave', '结束本局', 'mini red'),
  )
}
function ad(slot, yes, no) {
  Platform.rewarded(
    slot,
    (name, done) => {
      resumeAd = done
      open(
        'ad',
        '激励视频',
        icon(6, '', 'portrait') +
          '<p>广告位预览 · ' +
          name +
          '<br>网页版仅模拟观看，不播放真实广告</p>' +
          button('finish', '模拟看完', 'big') +
          button('cancel', '取消', 'mini red'),
        'cancel',
      )
    },
    (ok) => {
      resumeAd = null
      hide()
      if (ok) {
        yes()
        backup()
      } else no()
    },
  )
}
function death() {
  if (run.revived) return settle()
  open(
    'dead',
    '摊位失守',
    icon(0, 'm', 'portrait') +
      '<p>守住 ' +
      run.done +
      ' 波　击退 ' +
      run.kills +
      ' 只怪物<br>复活可回满耐久与大招，每局一次</p>' +
      button('revive', '▷ 广告复活', 'big') +
      button('settle', '直接结算', 'mini red'),
    '',
  )
}
function settle() {
  if (result) return
  refresh()
  const r = run,
    win = r.phase === 'won',
    story = r.mode === 'story'
  const dailyBonus = r.mode === 'daily' && win && !P.daily.won && r.seed === day()
  const first = win && story && r.map === P.cleared
  const g = Math.floor(r.kills * 0.35 + r.done * 5) + (first ? 160 : 0) + (dailyBonus ? 300 : 0)
  let title = win ? '守摊成功' : r.phase === 'dead' ? '摊位失守' : '本局结算'
  result = { title, g, doubled: false, first }
  P.gold += g
  P.pending = null
  P.games++
  P.daily.games++
  P.bosses += r.bosses
  P.waves += r.done
  for (const key of ['kills', 'builds']) {
    P[key] += r[key]
    P.daily[key] += r[key]
  }
  if (dailyBonus) P.daily.won = true
  if (story) {
    P.best[r.map] = Math.max(P.best[r.map], r.done)
    if (first) {
      P.cleared++
      map = Math.min(4, P.cleared)
    }
  }
  if (g > 0) {
    P.runs.push({
      name: story ? maps[r.map] : r.mode === 'daily' ? '每日挑战' : '无尽',
      mode: r.mode,
      kills: r.kills,
      done: r.done,
      date: new Date().toLocaleDateString('zh-CN'),
    })
    P.runs.sort((a, b) => b.done - a.done || b.kills - a.kills)
    P.runs = P.runs.slice(0, 50)
  }
  save()
  if (win) fx('win')
  showResult()
}
function showResult() {
  const a = result
  open(
    'end',
    a.title,
    icon(run.phase === 'won' ? 3 : 12, '', 'portrait') +
      '<p>守住 ' +
      run.done +
      ' 波　击退 ' +
      run.kills +
      ' 只怪物<br>打败 ' +
      run.bosses +
      ' 位首领' +
      (a.first ? '<br>' + (P.cleared < 5 ? '已解锁 · ' + maps[P.cleared] : '五大夜市全部通关！') : '') +
      '</p>' +
      '<div class="prize">' +
      coins(a.g * (a.doubled ? 2 : 1)) +
      '</div>' +
      (a.g && !a.doubled ? button('double', '▷ 广告双倍', 'big') : '') +
      '<div class="line">' +
      button('home', '返回大厅') +
      button('retry', '再来一局') +
      '</div>',
    '',
  )
}
function battleAction(id, n) {
  switch (id) {
    case 'speed':
      speed = speed === 1 ? 2 : 1
      update()
      break
    case 'tower':
      if (n >= run.unlocked) return toast('在大厅商店解锁' + towers[n].name)
      selected = n
      if (spot >= 0) tap(spot)
      update()
      break
    case 'deselect':
      spot = -1
      hide()
      break
    case 'upgrade':
      if (!run.upgrade(spot)) return toast('铜钱不足')
      spot = -1
      hide()
      update()
      backup()
      break
    case 'sell':
      run.sell(spot)
      spot = -1
      hide()
      update()
      backup()
      break
    case 'go':
      if (run.phase === 'fight') return pause()
      if (!run.start()) return toast('请先在「+」建造攻击塔')
      selected = -1
      spot = -1
      update()
      break
    case 'ult':
      if (!run.ult()) return toast(run.charge < 100 ? '火力蓄满后可爆炒全场' : '等待怪物出现')
      break
    case 'list':
      glossary(true)
      break
    case 'choose':
      if (run.choose(n)) {
        fx('win')
        hide()
        backup()
      }
      break
    case 'reroll':
      if (run.draws)
        ad(
          '免费重抽词条',
          () => {
            run.draws--
            run.roll()
            pick()
          },
          pick,
        )
      break
    case 'finish':
    case 'cancel':
      if (resumeAd) resumeAd(id === 'finish')
      break
    case 'pause':
      pause()
      break
    case 'leave':
      open(
        'leave',
        '结束本局',
        '<p>立即结算并领取已获得的金币？</p>' + button('settle', '确认结算', 'big'),
        'pause',
      )
      break
    case 'revive':
      ad('原地复活', () => run.revive(), death)
      break
    case 'settle':
      settle()
      break
    case 'double':
      ad(
        '双倍金币',
        () => {
          if (!result.doubled) {
            result.doubled = true
            P.gold += result.g
            save()
            fx('win')
          }
          showResult()
        },
        showResult,
      )
      break
    case 'retry':
      if (run.mode === 'story') map = run.map
      begin(run.mode)
      break
    case 'home':
      Platform.theme('night')
      clearTimeout(scene.notice)
      $('#alert').style.opacity = 0
      run = scene = result = null
      hide()
      game.hidden = true
      home.hidden = false
      lobby()
      break
    case 'resume':
      begin(P.pending.mode, true)
      break
    case 'discard':
      P.pending = null
      save()
      hide()
      break
  }
}
window.addEventListener('resize', () => scene?.resize())
window.addEventListener('pagehide', backup)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && run && !result) {
    backup()
    if (!screen) pause()
  }
  if (!document.hidden && !run) lobby()
})
if (P.pending)
  open(
    'resume',
    '继续营业',
    '<p>' +
      maps[P.pending.map] +
      ' · 已守住 ' +
      P.pending.done +
      ' 波</p>' +
      button('resume', '继续守摊', 'big') +
      button('discard', '放弃本局', 'mini red'),
    '',
  )
