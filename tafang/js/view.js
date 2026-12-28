// Canvas renderer. References to simulation entities are read-only.
;(function (root) {
  const { pads, towers, bosses, skills } = Night
  const rand = Math.random,
    tau = 2 * Math.PI
  const images = {}
  for (const k of ['t', 'm', 'stall', 'i', 'pad']) {
    const img = new Image()
    img.src = Platform.asset(k + '.webp')
    images[k] = img
  }
  const drawn = (img) => img.complete && img.naturalWidth
  class View {
    constructor(canvas, run) {
      this.c = canvas.getContext('2d')
      this.run = run
      this.particles = []
      this.shots = []
      this.texts = []
      this.rings = []
      this.anim = new WeakMap()
      this.shake = this.flare = 0
      this.clock = 0
      this.notice = null
      this.compact = false
      run.emit = (...args) => this.event(...args)
    }
    resize() {
      const canvas = this.c.canvas
      const size = Math.round(
        Math.min(this.compact ? 560 : 900, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
      )
      if (size && canvas.width !== size) {
        canvas.width = canvas.height = size
      }
      this.c.setTransform(canvas.width / 400, 0, 0, canvas.height / 400, 0, 0)
    }
    say(text) {
      const el = document.querySelector('#alert')
      clearTimeout(this.notice)
      el.textContent = text
      el.style.opacity = 1
      this.notice = setTimeout(() => (el.style.opacity = 0), 1250)
    }
    burst(a, color, n) {
      const p = this.particles
      for (let i = 0; i < n && p.length < (this.compact ? 56 : 150); i++) {
        const r = rand() * tau,
          v = rand() * 100 + 26
        p.push({
          x: a.x,
          y: a.y,
          vx: Math.cos(r) * v,
          vy: Math.sin(r) * v - 50,
          t: 0.25 + rand() * 0.3,
          color: i % 2 ? color : '#fff7a8',
          w: 1.2 + rand() * 2.3,
        })
      }
    }
    text(a, label, color, big = false) {
      if (this.texts.length < (this.compact ? 14 : 28))
        this.texts.push({ x: a.x + rand() * 18 - 9, y: a.y - 13, t: 0.62, label, color, big })
    }
    event(type, a, b, k) {
      const fx = Platform.fx
      switch (type) {
        case 'wave':
          this.say(a >= 0 ? '首领来袭 · ' + bosses[a] : '第 ' + this.run.wave + ' 波')
          break
        case 'boss':
          fx('roar')
          this.shake = 4
          break
        case 'skill':
          this.text(a, skills[a.kind - 8], '#ffbfef', true)
          this.event('ring', a, 90, '#fc62b7')
          this.shake = 3
          break
        case 'ult':
          this.flare = 0.34
          this.shake = 7
          fx('roar', 1.63)
          this.burst(a, '#ff6a11', 70)
          this.event('ring', a, 300, '#ff9a15')
          break
        case 'hurt':
          this.shake = 4
          fx('hit', 0.55)
          this.text(a, a.boss ? '耐久 -8' : '耐久 -1', '#ff6761', true)
          break
        case 'hit':
          if (b < 1) break
          if (k || !this.anim.has(a))
            this.text(a, Math.round(b) + (k ? '!' : ''), k ? '#ffda35' : '#fff', k)
          this.anim.set(a, 0.09)
          break
        case 'die':
          this.burst(a, '#ff921e', a.boss ? 32 : 9)
          if (a.boss) {
            this.shake = 5
            fx('win')
            this.text(a, '+30', '#ffdc58', true)
          }
          break
        case 'build':
          fx('pop', 1.5)
          this.burst(a, '#6fff95', 20)
          this.event('ring', a, 47, '#ffdd79')
          break
        case 'ring':
          if (this.rings.length < 18) this.rings.push({ x: a.x, y: a.y, r: b, color: k, t: 0.36 })
          break
        case 'beam':
          if (this.shots.length > 40) break
          this.anim.set(a, 0.11)
          this.shots.push({ x: a.x, y: a.y - 6, u: b.x, v: b.y, k, t: 0.19 })
          this.burst(b, towers[k]?.color || '#e676ff', 3)
          fx('hit', 1 + rand() * 0.6)
          break
      }
    }
    sprite(type, id, x, y, size, h = size) {
      const img = images[type]
      if (!drawn(img)) return
      const d = img.naturalWidth / 4
      this.c.drawImage(
        img,
        (id % 4) * d + 1,
        Math.floor(id / 4) * d + 1,
        d - 2,
        d - 2,
        x - size / 2,
        y - h / 2,
        size,
        h,
      )
    }
    circle(x, y, r, color, stroke) {
      const c = this.c
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      if (color) {
        c.fillStyle = color
        c.fill()
      }
      if (stroke) {
        c.strokeStyle = stroke
        c.lineWidth = 1.6
        c.stroke()
      }
    }
    label(txt, x, y, color = '#fff6ca', size = 13) {
      const c = this.c
      c.font = '900 ' + size + 'px sans-serif'
      c.lineWidth = 3
      c.lineJoin = 'round'
      c.textAlign = 'center'
      c.strokeStyle = '#371426'
      c.strokeText(txt, x, y)
      c.fillStyle = color
      c.fillText(txt, x, y)
    }
    shadow(x, y, r) {
      const c = this.c
      c.fillStyle = '#0d092559'
      c.beginPath()
      c.ellipse(x, y, r, r * 0.4, 0, 0, tau)
      c.fill()
    }
    beam(s) {
      const c = this.c,
        f = s.t / 0.19,
        color = towers[s.k]?.color || '#bc7aff'
      c.globalAlpha = Math.min(1, f * 1.5)
      c.beginPath()
      c.moveTo(s.x, s.y)
      if (s.k === 8)
        for (let i = 1; i < 6; i++)
          c.lineTo(
            s.x + ((s.u - s.x) * i) / 6 + rand() * 13 - 6,
            s.y + ((s.v - s.y) * i) / 6 + rand() * 13 - 6,
          )
      c.lineTo(s.u, s.v)
      c.strokeStyle = color
      c.lineWidth = s.k === 0 ? 7 : 4
      c.stroke()
      c.strokeStyle = '#fffad8'
      c.lineWidth = 1.4
      c.stroke()
      let x = s.u + (s.x - s.u) * f,
        y = s.v + (s.y - s.v) * f
      if (s.k === 0 || s.k === 1) this.sprite('i', 13 + s.k, x, y, 19)
      else if (s.k !== 8) this.circle(x, y, 4, 'white', color)
      c.globalAlpha = 1
    }
    draw(dt, selected, spot, blend = 1) {
      const r = this.run,
        c = this.c,
        t = (this.clock += dt)
      c.clearRect(-1, -1, 402, 402)
      c.save()
      c.lineCap = 'round'
      if (this.shake > 0 && Platform.profile.shake)
        c.translate((rand() - 0.5) * this.shake, (rand() - 0.5) * this.shake)
      this.shake = Math.max(0, this.shake - 23 * dt)
      const focus = spot >= 0 && r.slots[spot]
      if (focus) this.circle(focus.x, focus.y, r.range(focus), '#55ffea24', '#97ffe8')
      for (let i = 0; i < pads.length; i++) {
        let a = r.slots[i],
          { x, y } = pads[i]
        if (!a) {
          const lit = selected >= 0 && r.cash >= costOf(selected)
          c.globalAlpha = r.phase === 'ready' || lit ? 1 : 0.56
          if (i === spot) this.circle(x, y, 25, '#fff14a55', '#ffe477')
          this.shadow(x, y + 9, 20)
          if (drawn(images.pad)) c.drawImage(images.pad, x - 20, y - 13, 40, 28)
          this.label('+', x, y + 6, lit ? '#ffffa2' : '#fff6d6', lit ? 22 + 2 * Math.sin(4 * t) : 21)
          c.globalAlpha = 1
          continue
        }
        const v = this.anim.get(a) || 0
        if (v > 0) this.anim.set(a, v - dt)
        if (a.k === 4) this.circle(x, y, 22 + 3 * Math.sin(t * 4), '#f677ee2e', '#ff99dc')
        this.shadow(x, y + 14, 22)
        this.sprite('t', a.k + 8 * (a.lv - 1), x, y - 5 - v * 20, 44 + a.lv * 3 + v * 45)
        this.label('★'.repeat(a.lv), x, y + 21, '#ffdf42', 11)
        if (a.stun > r.t) this.label('眩晕', x, y, '#f4b1ff', 15)
      }
      this.shadow(200, 221, 38)
      if (drawn(images.stall)) c.drawImage(images.stall, 160, 157 + Math.sin(t * 3), 80, 72)
      c.fillStyle = '#301329'
      c.fillRect(170, 228, 60, 8)
      c.fillStyle = r.hp > r.max * 0.33 ? '#88fc52' : '#ff4f35'
      c.fillRect(172, 230, (56 * r.hp) / r.max, 4)
      for (const m of r.mobs) {
        const v = this.anim.get(m) || 0
        if (v > 0) this.anim.set(m, v - dt)
        const sz = (m.boss ? 67 : m.kind === 2 ? 31 : 38) * (v > 0 ? 1.08 : 1)
        const x = m.x + ((m.lastX ?? m.x) - m.x) * (1 - blend)
        const y = m.y + ((m.lastY ?? m.y) - m.y) * (1 - blend) - Math.abs(Math.sin(t * 7 + m.id)) * 4,
          w = sz * 0.76
        this.shadow(x, m.y + sz * 0.34, sz * 0.4)
        if (m.hot > r.t || m.rage > r.t) this.circle(x, y, sz * 0.5, '#ff512e6e', '#fe7a15')
        this.sprite('m', m.kind, x, y, sz)
        if (m.slow > r.t || m.freeze > r.t)
          this.circle(x, y, sz * 0.5, m.freeze > r.t ? '#74eeff86' : '#74eeff3a', '#7dfeff')
        if (m.boss || m.hp < m.max) {
          c.fillStyle = '#361025'
          c.fillRect(x - w / 2, y - sz * 0.58, w, 5)
          c.fillStyle = m.boss ? '#f940ab' : '#ff5440'
          c.fillRect(x - w / 2 + 1, y - sz * 0.58 + 1, ((w - 2) * m.hp) / m.max, 3)
        }
      }
      if (!this.compact && r.map >= 2 && r.map <= 4) {
        const color = ['', '', '#ffbee2', '#fff9ec', '#ffbd3a'][r.map]
        for (let i = 0; i < 18; i++) {
          const x = (i * 139 + 24 * Math.sin(t + i) + 40) % 400,
            y = (i * 73 + t * (28 + i)) % 400
          c.globalAlpha = 0.54 + 0.31 * Math.sin(t * 3 + i)
          this.circle(x, r.map === 4 ? 400 - y : y, 1 + (i % 3) * 0.48, color)
        }
        c.globalAlpha = 1
      }
      if (this.flare > 0) {
        const d = (1 - this.flare / 0.34) * 260
        for (let i = 0; i < 14; i++) {
          const theta = (tau * i) / 14 + d / 280
          this.sprite('i', 13, 200 + Math.cos(theta) * d, 200 + Math.sin(theta) * d, 35 + d * 0.13)
        }
        this.flare -= dt
        c.fillStyle = 'rgba(255,169,35,' + Math.max(0, this.flare * 1.6) + ')'
        c.fillRect(0, 0, 400, 400)
      }
      for (const list of [this.shots, this.particles, this.rings, this.texts]) {
        for (let i = list.length - 1; i >= 0; i--) {
          const a = list[i]
          a.t -= dt
          if (a.t <= 0) {
            list[i] = list[list.length - 1]
            list.pop()
            continue
          }
          if (list === this.shots) this.beam(a)
          else if (list === this.particles) {
            a.x += a.vx * dt
            a.y += a.vy * dt
            a.vy += 186 * dt
            c.globalAlpha = Math.min(1, a.t * 5)
            this.circle(a.x, a.y, a.w, a.color)
          } else if (list === this.rings) {
            c.globalAlpha = a.t * 2
            this.circle(a.x, a.y, a.r * (1 - (a.t / 0.36) ** 2), a.color + '38', a.color)
          } else {
            a.y -= dt * 53
            c.globalAlpha = Math.min(1, a.t * 4)
            this.label(
              a.label,
              Math.max(23, Math.min(377, a.x)),
              Math.max(18, a.y),
              a.color,
              a.big ? 18 : 13,
            )
          }
          c.globalAlpha = 1
        }
      }
      c.restore()
    }
  }
  const costOf = Night.cost
  root.View = View
})(globalThis)
