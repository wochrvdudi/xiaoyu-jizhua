// Pure simulation. World coordinates are in a 400 × 400 square. No browser dependencies.
;(function (root) {
  'use strict'
  const maps = ['灯火长街', '竹影水巷', '樱花小町', '雪夜古镇', '赤焰山城', '幻晶秘境']
  const towers = [
    ['辣椒', '喷火', '喷射火焰，溅射并灼烧附近敌人', 50, 12, 0.52, 122, '#ff6a2c'],
    ['冰粉', '减速', '冰晶爆裂，范围减速 44% 持续 2 秒', 45, 15, 0.78, 134, '#59e6ff'],
    ['鸡爪', '重击', '撕裂单体，额外造成 45% 首领伤害', 65, 52, 1.35, 184, '#ffc347'],
    ['大蒜', '群攻', '释放蒜气，同时击中射程内所有敌人', 60, 15, 0.94, 98, '#c4fa62'],
    ['奶茶', '增益', '为范围内其他攻击塔提升攻速，每级 24%', 60, 0, 0, 106, '#ff9aff'],
    ['烤串', '穿透', '竹签穿透同一直线上的所有敌人', 55, 26, 0.93, 163, '#ff9661'],
    ['玉米', '速射', '高速连射，每第 5 发造成三倍伤害', 55, 7, 0.24, 136, '#ffe960'],
    ['鲜虾', '弹射', '弹向附近目标，初始弹射 2 次，每级 +1', 70, 23, 0.94, 145, '#42bcff'],
  ].map(([name, tag, info, cost, atk, delay, range, color]) => ({
    name,
    tag,
    info,
    cost,
    atk,
    delay,
    range,
    color,
  }))
  const rules = [
    '怪物从四面均匀来袭，适合练习布塔',
    '怪物沿栈桥成对来袭，善用范围伤害',
    '每波有一侧来敌较多，架好穿透塔',
    '暴雪每 7 秒冻结全场怪物 1 秒',
    '小怪半血后移速提高 25%，注意补冰粉',
    '四面来敌，每 5 波出现一位首领',
  ]
  const bosses = ['竹林大王', '巨锤魔王', '幽火鬼王', '焰舞醒狮']
  const skills = ['召唤援兵', '震晕防御塔', '汲取生命', '狂怒冲刺']
  const mods = ['群怪数量 +20%', '怪物速度 +15%', '首领生命 +50%', '怪物生命 +20%']
  const perks = [
    ['猛火快炒', '全塔攻速 +22%', 13],
    ['秘制酱料', '全塔攻击 +24%', 5],
    ['一刀入魂', '暴击率 +14%，超出满暴部分转暴伤', 5],
    ['爆炒之王', '暴击倍率 +100%', 13],
    ['分裂弹', '主攻击多打 1 个目标，造成 60% 伤害', 15],
    ['连锁闪电', '主攻击追加 1 跳闪电，造成 55% 伤害', 15],
    ['加长竹签', '全塔射程 +15%', 5],
    ['油锅爆裂', '击杀时对周围造成死者 18% 生命的伤害', 13],
    ['热油淋面', '命中追加攻击力 18% 的灼烧伤害', 13],
    ['冰镇特调', '每层独立 20% 几率冻结目标 0.7 秒', 14],
    ['碎冰刃', '对减速或冻结目标增伤 55%', 14],
    ['霸王餐', '对首领伤害 +70%', 11],
    ['趁热吃', '对半血以上的目标增伤 38%', 13],
    ['收尾刀', '对半血及以下的目标增伤 50%', 5],
    ['开门红', '每波前 6 秒攻速 +48%', 6],
    ['紧急加餐', '目标距摊位 85 以内增伤 60%', 4],
    ['红油锅底', '辣椒伤害 +75%，火焰半径 +12', 13, 0],
    ['雪顶冰粉', '冰粉伤害 +95%，减速多 1 秒', 14, 1],
    ['虎皮凤爪', '鸡爪伤害 +90%', 5, 2],
    ['蒜香四溢', '大蒜伤害 +55%，半径 +15', 7, 3],
    ['双倍珍珠', '奶茶每级额外提升 16% 攻速', 9, 4],
    ['烈焰炭烤', '烤串伤害 +80%，贯穿宽度 +12', 13, 5],
    ['爆米花', '玉米伤害 +80%', 8, 6],
    ['龙虾盛宴', '鲜虾伤害 +50%，弹射 +1 次', 15, 7],
    ['开张大吉', '立即获得 95 铜钱', 8],
    ['日进斗金', '每波结束额外获得 20 铜钱', 8],
    ['老字号', '摊位耐久上限 +6，同时恢复 6 点', 4],
    ['暖胃汤', '每波恢复 2 点摊位耐久', 7],
    ['闪电风暴', '每 3 秒落雷，打击 3 个敌人，每层增加一轮', 15],
    ['冰封全场', '每 6 秒冻结全场 1 秒，每层 +1 秒', 14],
    ['灶神降临', '大招伤害 +80%，充能速度 +30%', 13],
    ['老火慢炖', '每波每过 1 秒攻击 +4%', 6],
    ['同心协力', '每种已建的塔提供 5% 伤害加成', 12],
    ['黄金火力', '每有 50 铜钱增伤 6%，每层最多 60%', 8],
    ['灼热追击', '对灼烧目标增伤 55%', 13],
    ['千锤百炼', '三星塔伤害 +55%', 11],
  ].map(([name, info, icon, tower], id) => ({ id, name, info, icon, tower }))
  const center = { x: 200, y: 200 }
  const dist = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2
  const pads = Array.from({ length: 12 }, (_, i) => {
    const a = (i < 4 ? i / 2 + 0.25 : (i - 4) / 4) * Math.PI,
      r = i < 4 ? 73 : 134
    return { x: 200 + r * Math.cos(a), y: 200 + r * Math.sin(a) }
  })
  const cost = (k, lv = 0) => Math.round(towers[k].cost * [1, 1.25, 1.9][lv])
  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
  }
  class Run {
    constructor({
      map = 0,
      mode = 'story',
      seed = Date.now(),
      levels = [0, 0, 0],
      unlocked = 5,
      emit = () => {},
    } = {}) {
      Object.assign(this, { map, mode, seed, levels, unlocked, emit })
      this.state = seed
      this.random = () => {
        this.state = (Math.imul(this.state, 1664525) + 1013904223) >>> 0
        return this.state / 4294967296
      }
      this.daily = mode === 'daily' ? seed % 4 : -1
      this.phase = 'ready'
      this.wave = this.done = this.kills = this.builds = this.bosses = 0
      this.cash = 175 + levels[2] * 15
      this.hp = this.max = 16 + levels[1] * 2
      this.t = 0
      this.charge = 65
      this.revived = false
      this.draws = 2
      this.slots = pads.map(() => null)
      this.mobs = []
      this.p = perks.map(() => 0)
      this.offers = []
      this.wait = 0
      this.id = 0
    }
    range(t) {
      return (
        towers[t.k].range * (1 + 0.15 * this.p[6]) + (t.lv - 1) * 9 + (t.k === 3 ? 15 * this.p[19] : 0)
      )
    }
    build(i, k) {
      if (!pads[i] || this.slots[i] || !towers[k] || k >= this.unlocked || this.cash < cost(k))
        return false
      this.cash -= cost(k)
      this.builds++
      this.slots[i] = { ...pads[i], k, lv: 1, cd: 0, shots: 0, stun: 0, spent: cost(k) }
      this.emit('build', pads[i])
      return true
    }
    upgrade(i) {
      let a = this.slots[i]
      if (!a || a.lv >= 3 || this.cash < cost(a.k, a.lv)) return false
      let c = cost(a.k, a.lv)
      this.cash -= c
      a.spent += c
      a.lv++
      this.emit('build', a)
      return true
    }
    sell(i) {
      if (!this.slots[i]) return
      this.cash += Math.floor(this.slots[i].spent * 0.8)
      this.slots[i] = null
    }
    start() {
      if (this.phase !== 'ready' || !this.slots.some((a) => a && a.k !== 4)) return false
      this.phase = 'fight'
      this.wave++
      this.t = this.spawnTime = this.spawned = 0
      this.count = Math.round((7 + this.wave * 1.35) * (this.daily === 0 ? 1.2 : 1))
      this.boss = this.wave % 5 === 0 ? (this.wave / 5 - 1) % 4 : -1
      this.nextStorm = 3
      this.nextIce = 6
      this.snow = 7
      this.emit('wave', this.boss)
      return true
    }
    spawn(kind, source) {
      const w = this.wave,
        b = kind >= 8,
        r = this.random
      // Docks send pairs down narrow lanes. The blossom market changes its busy gate every wave.
      let side = (this.spawned + this.wave + this.map) % 4,
        v = 65 + 270 * r()
      if (this.map === 1) {
        side = (Math.floor(this.spawned / 2) + w) % 4
        v = 180 + 40 * r()
      }
      if (this.map === 2 && this.spawned % 3 === 0) side = w % 4
      const x = source ? source.x : [v, 406, v, -6][side],
        y = source ? source.y : [-6, v, 406, v][side]
      const scale = [1, 1.35, 1.78, 2.57, 2.96, 1.88][this.map] * (this.daily === 3 ? 1.2 : 1)
      const base = (18 + 4 * w + 2.55 * w * w) * scale * Math.pow(1.1, Math.max(w - 20, 0))
      const hp = Math.ceil(
        base *
          (b
            ? (7 + w * 0.31) * (this.daily === 2 ? 1.5 : 1)
            : [1, 0.82, 0.67, 1.5, 1.15, 1.9, 1.28, 1.62][kind]) *
          (source ? 0.48 : 1),
      )
      const speed =
        (b ? 12.8 : [26, 38, 44, 20, 29, 17, 25, 28][kind]) *
        (1 + 0.012 * w) *
        (this.daily === 1 ? 1.15 : 1)
      let d = Math.max(1, Math.hypot(x - 200, y - 200))
      const m = {
        x,
        y,
        id: ++this.id,
        kind,
        boss: b,
        hp,
        max: hp,
        speed,
        d,
        dx: (200 - x) / d,
        dy: (200 - y) / d,
        slow: 0,
        freeze: 0,
        burn: 0,
        hot: 0,
        next: 2,
        rage: 0,
      }
      this.mobs.push(m)
      if (b) this.emit('boss', m)
      return m
    }
    bossSkill(m) {
      m.next = this.t + 4.3
      if (m.kind === 8) {
        for (let i = 0; i < 3; i++) this.spawn(1, { x: m.x + (i - 1) * 32, y: m.y + 20, boss: true })
      } else if (m.kind === 9) {
        this.slots
          .filter(Boolean)
          .sort((a, b) => dist(a, m) - dist(b, m))
          .slice(0, 3)
          .forEach((a) => (a.stun = this.t + 1.55))
      } else if (m.kind === 10) {
        m.hp = Math.min(m.max, m.hp + m.max * 0.12)
      } else m.rage = this.t + 1.15
      this.emit('skill', m)
    }
    damage(m, d, crit = false) {
      if (m.hp <= 0) return
      m.hp -= d
      this.emit('hit', m, d, crit)
      if (m.hp > 0) return
      this.kills++
      if (m.boss) this.bosses++
      this.cash += m.boss ? 30 : 3
      this.emit('die', m)
      if (this.p[7])
        for (const n of this.mobs)
          if (n.hp > 0 && dist(m, n) < 52 ** 2) this.damage(n, m.max * 0.18 * this.p[7])
    }
    ult() {
      if (this.phase !== 'fight' || this.charge < 100 || !this.mobs.length) return false
      this.charge = 0
      this.emit('ult', center)
      for (const m of this.mobs)
        this.damage(m, (65 + this.wave ** 2 * 2.6) * (1 + 0.8 * this.p[30]), true)
      return true
    }
    chain(a, m, count, d, lightning) {
      const used = [m]
      while (count-- > 0) {
        let target = null,
          best = 115 ** 2
        for (const n of this.mobs) {
          if (n.hp <= 0 || used.includes(n)) continue
          const r = dist(n, m)
          if (r < best) {
            target = n
            best = r
          }
        }
        if (!target) break
        this.emit('beam', m, target, lightning ? 8 : a.k)
        this.damage(target, d)
        used.push(target)
        m = target
      }
    }
    fire(a) {
      const k = a.k,
        p = this.p,
        s = towers[k],
        r = this.range(a),
        t = this.t
      let target = null
      for (const m of this.mobs)
        if (m.hp > 0 && (!target || target.d > m.d) && dist(a, m) <= r * r) target = m
      if (!target) return
      let haste = 1 + 0.22 * p[0] + (t < 6 ? 0.48 * p[14] : 0)
      for (const b of this.slots)
        if (b && b.k === 4 && b.stun <= t && dist(a, b) <= this.range(b) ** 2)
          haste += b.lv * (0.24 + 0.16 * p[20])
      a.cd = Math.max(-0.02, a.cd) + s.delay / haste
      a.shots++
      const crit = this.random() < 0.05 + 0.14 * p[2]
      const dmg =
        s.atk *
        [0, 1, 2.16, 4.44][a.lv] *
        (1 + 0.07 * this.levels[0]) *
        (1 +
          0.24 * p[1] +
          0.04 * p[31] * t +
          0.05 * p[32] * this.variety +
          0.06 * p[33] * Math.min(10, Math.floor(this.cash / 50))) *
        (1 + [0.75, 0.95, 0.9, 0.55, 0, 0.8, 0.8, 0.5][k] * p[16 + k]) *
        (crit ? 2 + p[3] + Math.max(0, 0.14 * p[2] - 0.95) : 1) *
        (a.lv === 3 ? 1 + 0.55 * p[35] : 1) *
        (k === 6 && a.shots % 5 === 0 ? 3 : 1)
      const strike = (m, mult = 1) => {
        let d =
          dmg *
          mult *
          (1 +
            (m.boss ? 0.7 * p[11] + (k === 2 ? 0.45 : 0) : 0) +
            (m.hp > m.max * 0.5 ? 0.38 * p[12] : 0.5 * p[13]) +
            (m.d < 85 ? 0.6 * p[15] : 0) +
            (m.slow > t || m.freeze > t ? 0.55 * p[10] : 0) +
            (m.hot > t ? 0.55 * p[34] : 0))
        if (k === 1) m.slow = t + 2 + p[17]
        if (p[9] && this.random() < 1 - 0.8 ** p[9]) m.freeze = Math.max(m.freeze, t + 0.7)
        if (k === 0 || p[8]) {
          m.hot = t + 1
          m.burn += d * ((k === 0 ? 0.28 : 0) + p[8] * 0.18)
        }
        this.damage(m, d, crit)
      }
      this.emit('beam', a, target, k)
      if (k === 3) this.emit('ring', a, r, s.color)
      if (k < 2) this.emit('ring', target, k === 0 ? 40 + p[16] * 12 : 47, s.color)
      strike(target)
      let extra = p[4]
      for (const m of this.mobs) {
        if (m === target || m.hp <= 0) continue
        if (k === 3 && dist(a, m) < r * r) strike(m)
        else if (k < 2 && dist(target, m) < (k === 0 ? 40 + p[16] * 12 : 47) ** 2)
          strike(m, k === 0 ? 0.76 : 0.65)
        else if (
          k === 5 &&
          Math.abs((target.x - a.x) * (m.y - a.y) - (target.y - a.y) * (m.x - a.x)) <
            (18 + 12 * p[21]) * Math.sqrt(dist(a, target)) &&
          (target.x - a.x) * (m.x - a.x) + (target.y - a.y) * (m.y - a.y) > 0
        )
          strike(m)
        else if (extra > 0 && dist(a, m) < r * r) {
          extra--
          this.emit('beam', a, m, k)
          strike(m, 0.6)
        }
      }
      if (k === 7) this.chain(a, target, 1 + a.lv + p[23], dmg * 0.82, false)
      if (p[5]) this.chain(a, target, p[5], dmg * 0.55, true)
    }
    step(dt) {
      if (this.phase === 'ready' && this.wave) {
        this.wait -= dt
        if (this.wait <= 0) this.start()
      }
      if (this.phase !== 'fight') return
      const t = (this.t += dt),
        p = this.p
      this.charge = Math.min(100, this.charge + dt * 4.8 * (1 + 0.3 * p[30]))
      if (this.spawned < this.count && t >= this.spawnTime) {
        let kind = Math.floor(this.random() * Math.min(8, 1 + Math.floor((this.wave + this.map) / 2)))
        this.spawn(this.spawned === 0 && this.boss >= 0 ? this.boss + 8 : kind)
        this.spawned++
        this.spawnTime += Math.min(0.73, (8 + this.wave * 0.19) / this.count)
      }
      if (t >= this.nextStorm && p[28]) {
        this.nextStorm += 3
        for (let i = 0; i < 3 * p[28]; i++) {
          const n = this.mobs[Math.floor(this.random() * this.mobs.length)]
          if (n && n.hp > 0) {
            this.emit('beam', { x: n.x - 18, y: n.y - 110 }, n, 8)
            this.damage(n, 25 + this.wave ** 2 * 0.7)
          }
        }
      }
      if (this.map === 3 && t >= this.snow) {
        this.snow += 7
        this.emit('ring', center, 300, '#86eaff')
        for (const m of this.mobs) m.freeze = Math.max(m.freeze, t + 1)
      }
      if (t >= this.nextIce && p[29]) {
        this.nextIce += 6
        this.emit('ring', center, 290, '#95ffff')
        for (const m of this.mobs) m.freeze = Math.max(m.freeze, t + p[29])
      }
      this.variety = p[32] ? new Set(this.slots.filter(Boolean).map((a) => a.k)).size : 0
      for (const a of this.slots) if (a && a.k !== 4 && a.stun <= t && (a.cd -= dt) <= 0) this.fire(a)
      for (let i = this.mobs.length - 1; i >= 0; i--) {
        const m = this.mobs[i]
        if (m.hp > 0 && m.burn > 0) {
          let amount = m.burn * Math.min(1, dt / Math.max(dt, m.hot - t))
          this.damage(m, amount)
          m.burn -= amount
        }
        if (m.hp <= 0) {
          this.mobs.splice(i, 1)
          continue
        }
        if (m.freeze > t) {
          m.lastX = m.x
          m.lastY = m.y
          continue
        }
        if (m.boss && m.next <= t) this.bossSkill(m)
        if (this.map === 4 && !m.boss && m.hp < m.max * 0.5 && m.rage === 0) {
          m.rage = 9999
          this.emit('ring', m, 25, '#ff5236')
        }
        const speed = m.speed * dt * (m.slow > t ? 0.56 : 1) * (m.rage > t ? (m.boss ? 2.7 : 1.25) : 1)
        m.lastX = m.x
        m.lastY = m.y
        m.d -= speed
        m.x += m.dx * speed
        m.y += m.dy * speed
        if (m.d < 25) {
          this.hp = Math.max(0, this.hp - (m.boss ? 8 : 1))
          this.emit('hurt', m)
          this.mobs.splice(i, 1)
          if (!this.hp) {
            this.phase = 'dead'
            return
          }
        }
      }
      if (!this.mobs.length && this.spawned === this.count) {
        this.done = this.wave
        this.cash += 40 + 20 * p[25]
        this.hp = Math.min(this.max, this.hp + 2 * p[27])
        for (const a of this.slots) if (a) a.stun = a.cd = 0
        this.wait = 5
        if (this.wave === 20 && this.mode !== 'endless') this.phase = 'won'
        else if (this.wave % 2 || this.wave % 5 === 0) this.roll()
        else this.phase = 'ready'
      }
    }
    revive() {
      if (this.phase !== 'dead' || this.revived) return
      this.revived = true
      this.hp = this.max
      this.charge = 100
      this.phase = 'fight'
    }
    roll() {
      this.phase = 'pick'
      const a = perks.filter((v) => v.tower == null || this.slots.some((b) => b && b.k === v.tower))
      this.offers = Array.from(
        { length: 3 },
        () => a.splice(Math.floor(this.random() * a.length), 1)[0].id,
      )
    }
    choose(id) {
      if (this.phase !== 'pick' || !this.offers.includes(id)) return false
      this.p[id]++
      if (id === 24) this.cash += 95
      if (id === 26) {
        this.max += 6
        this.hp += 6
      }
      this.phase = 'ready'
      this.offers = []
      return true
    }
  }
  root.Night = { maps, rules, towers, perks, bosses, skills, mods, pads, Run, cost, rng }
})(globalThis)
