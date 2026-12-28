// Web adapter. Replace storage, day, sound, lifecycle and rewarded video on WeChat.
;(function (root) {
  const asset = (name) => root.NIGHT_ASSETS?.[name] || 'assets/' + name
  const key = 'night-market.1'
  const day = () => {
    let d = new Date()
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
  }
  let profile = {
    gold: 320,
    jade: 12,
    levels: [0, 0, 0],
    unlocked: 5,
    cleared: 0,
    best: [0, 0, 0, 0, 0],
    kills: 0,
    bosses: 0,
    builds: 0,
    waves: 0,
    games: 0,
    logged: 0,
    sign: 0,
    gift: 0,
    claimed: [],
    daily: {},
    runs: [],
    music: true,
    sound: true,
    shake: true,
  }
  let writable = true
  try {
    Object.assign(profile, JSON.parse(localStorage.getItem(key)) || {})
  } catch {
    writable = false
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(profile))
      writable = true
    } catch {
      writable = false
    }
  }
  function refresh() {
    if (profile.daily.day === day()) return
    profile.daily = { day: day(), games: 0, builds: 0, kills: 0, claimed: [], won: false }
    profile.logged++
    save()
  }
  refresh()
  let music = new Audio(asset('night.mp3'))
  music.loop = true
  music.volume = 0.36
  const audio = {},
    last = {}
  for (const name of ['pop', 'hit', 'roar', 'win']) {
    const a = new Audio(asset(name + '.mp3'))
    a.preload = 'auto'
    audio[name] = a
  }
  function fx(name = 'pop', rate = 1) {
    const now = performance.now()
    if (!profile.sound || document.hidden || now - last[name] < (name === 'hit' ? 165 : 65)) return
    last[name] = now
    const a = audio[name]
    a.volume = name === 'hit' ? 0.19 : 0.52
    a.currentTime = 0
    a.playbackRate = rate
    a.play().catch(() => {})
  }
  function theme(name) {
    music.pause()
    music.volume = name === 'night' ? 0.36 : 0.19
    music.src = asset(name + '.mp3')
    sync()
  }
  function sync() {
    if (!profile.music || document.hidden) music.pause()
    else if (music.paused) music.play().catch(() => {})
  }
  document.addEventListener('pointerdown', sync)
  document.addEventListener('visibilitychange', sync)
  // The test adapter requires an explicit completed-view action. Never credit a cancellation.
  function rewarded(slot, showMock, onClosed) {
    showMock(slot, (finished) => onClosed(finished === true))
  }
  root.Platform = {
    asset,
    day,
    profile,
    save,
    refresh,
    fx,
    sync,
    theme,
    rewarded,
    get writable() {
      return writable
    },
  }
})(globalThis)
