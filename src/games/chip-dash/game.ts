// All versions use integer positions and 60 ticks per second. No wall clock,
// viewport or visual random numbers enter a recorded race.
export const powers = ['Flight', 'Shield', 'Magnet', 'Shock', 'Double'] as const
export type Power = typeof powers[number]
export const hazards = {
  car: [94, 45], piano: [68, 73], drone: [66, 38], card: [46, 66],
  cone: [38, 48], bin: [56, 60], bot: [52, 54], barrier: [78, 56],
} as const
export type Hazard = keyof typeof hazards
export type Item = { kind: Hazard | Power | 'chip', x: number, y: number }
export const buttons = { Jump: 1, Duck: 2, Power: 4, Fly: 8, Release: 16 } as const
// Slot one reuses the original Power bit. Each selection is independent,
// including when two fingers press different slots in the same tick.
export const slotButtons = [buttons.Power, 32, 64] as const
export type Recording = { version: 1 | 2 | 3 | 4, classic?: true, seed: number, taps: number[], ticks: number, chips: number, name: string }
export type Flash = { kind: 'jump' | 'duck' | 'ready' | 'full' | 'land' | 'break' | 'crash' | 'chip' | Power, x: number, y: number, power?: Power, reward?: number, shield?: boolean }
export const pullTicks = 18
export function start(seed: number, classic = false) {
  return {
    classic, thrust: false, duck: 0, ready: [] as (Power | undefined)[],
    pulls: [] as { x: number, y: number, tick: number }[],
    seed, random: seed, tick: 0, x: 0, y: 0, vy: 0, air: 0, dead: false, chips: 0,
    next: 610, section: 0, boost: -1, buffer: 0,
    items: [150, 200, 250, 300].map(x => ({ kind: 'chip', x, y: 32 } as Item)),
    timers: { Flight: 0, Shield: 0, Magnet: 0, Shock: 0, Double: 0 },
    taps: [] as number[], events: [] as Flash[],
  }
}
export type Run = ReturnType<typeof start>
function pick(r: Run, n: number) {
  r.random = (Math.imul(1664525, r.random) + 1013904223) >>> 0
  return Math.floor(r.random * n / 4294967296)
}

const types = Object.keys(hazards) as Hazard[]
function generate(r: Run) {
  const x = r.next
  const i = r.section++
  const kind = i === 0 ? 'car' : i === 1 ? (r.classic ? 'cone' : 'drone') : types[pick(r, types.length)]
  const flying = kind === 'drone' || kind === 'card'
  const high = flying && pick(r, 2)
  const low = !r.classic && flying && (kind === 'drone' || high)
  r.items.push({ kind, x, y: low ? 46 : high ? 116 : kind === 'drone' ? 34 : 0 })
  const stride = Math.floor(speed(x) * 6)
  for (let j = -3; j <= 3; j++) {
    r.items.push({ kind: 'chip', x: x + stride * j, y: low ? 17 : high ? 32 : 176 - j * j * 7 })
  }
  // A power sits in the landing zone between obstacles. Shuffle the first,
  // then rotate so every run offers all five and never repeats back to back.
  const gap = Math.max(650, 780 - Math.floor(x / 150)) + pick(r, 160)
  if (i % 3 === 0) {
    r.boost = r.boost < 0 ? pick(r, powers.length) : (r.boost + 1) % powers.length
    r.items.push({ kind: powers[r.boost], x: x + Math.round(gap / 2), y: 40 })
  } else {
    for (let j = -1; j <= 1; j++) r.items.push({ kind: 'chip', x: x + Math.round(gap / 2) + j * 48, y: 32 })
  }
  r.next += gap
}
function speed(x: number) { return Math.min(9, 5 + Math.floor(x / 7000)) }
export function metres(ticks: number) {
  // Distance is identical for all runners at a given tick, including ghosts.
  let x = 0
  for (let v = 5; v <= 9 && ticks > 0; v++) {
    const n = v === 9 ? ticks : Math.min(ticks, Math.ceil(((v - 4) * 7000 - x) / v))
    x += n * v
    ticks -= n
  }
  return Math.floor(x / 20)
}
function activate(r: Run, kind: Power) {
  r.timers[kind] = kind === 'Shield' ? 720 : 420
  r.events.push({ kind, x: r.x, y: r.y/2 + 32 })
}

// Store the button bits and tick together. Version 3 adds press and
// release edges so even a long jetpack burn only takes two entries.
function unit(version: Recording['version']) {
  return version === 1 ? 1 : version === 2 ? 8 : version === 3 ? 32 : 128
}
export function step(r: Run, input = 0, version: Recording['version'] = 4) {
  const legacy = version === 1
  if (r.dead) return
  r.events.length = 0
  if (input) r.taps.push(legacy ? r.tick : r.tick * unit(version) + input)
  r.tick++
  r.x += speed(r.x)
  while (r.next < r.x + 1600) generate(r)
  for (const p of powers) if (r.timers[p]) r.timers[p]--
  if (r.duck) r.duck--
  if (version === 4) {
    for (let slot=0; slot<slotButtons.length; slot++) {
      const power = r.ready[slot]
      if (power && (input & slotButtons[slot])) {
        r.ready[slot] = undefined
        activate(r,power)
      }
    }
  } else if (input & buttons.Power) {
    const power = r.ready.shift()
    if (power) activate(r,power)
  }
  if (!r.timers.Flight || input & (buttons.Release | buttons.Duck)) r.thrust = false
  if (input & buttons.Duck) {
    r.buffer = 0
    r.duck = 54
    if (r.y) r.vy = -36
    r.events.push({ kind: 'duck', x: r.x, y: r.y/2 })
  } else if (version >= 3 && r.timers.Flight && input & (buttons.Fly | buttons.Jump)) {
    r.buffer = r.duck = 0
    r.thrust = !!(input & buttons.Fly) && !(input & buttons.Release)
    r.vy = Math.max(8,r.vy)
    r.events.push({ kind:'jump', x:r.x, y:r.y/2 })
  } else if (input & buttons.Jump) {
    r.duck = 0
    r.buffer = 6
  }
  if (r.thrust) r.vy = Math.min(16,r.vy+2)
  if (r.buffer && (!r.y || (version < 3 && r.timers.Flight))) {
    r.vy = r.y ? 15 : r.timers.Flight ? 18 : legacy ? 24 : 26
    r.buffer = 0
    r.air = 0
    r.events.push({ kind: 'jump', x: r.x, y: r.y / 2 })
  }
  if (r.buffer) r.buffer--
  // Heights are half-pixels. Keep the original flight pulses for older tapes.
  if (r.y || r.vy) {
    r.air++
    r.y += r.vy
    if (version >= 3 && r.timers.Flight && !r.duck) {
      if (!r.thrust) r.vy = Math.max(-14,r.vy - (r.vy > 0 ? 2 : 1))
    } else if (!r.timers.Flight || r.tick % 2 === 0) r.vy--
    if (r.y > 520) { r.y = 520; r.vy = 0 }
    if (r.y <= 0) {
      r.y = r.vy = r.air = 0
      r.events.push({ kind: 'land', x: r.x, y: 0 })
    }
  }
  const feet = r.y / 2
  // Once a chip locks on it finishes its flight even if Magnet expires.
  // Original recordings awarded these chips immediately.
  while (r.pulls.length && r.tick - r.pulls[0].tick >= pullTicks) {
    r.pulls.shift()
    if (!legacy) r.chips += r.timers.Double ? 2 : 1
    r.events.push({ kind: 'chip', x: r.x, y: feet + (r.duck ? 16 : 30) })
  }
  for (let i = r.items.length - 1; i >= 0; i--) {
    const item = r.items[i]
    const { x, y, kind } = item
    const dx = Math.abs(x - r.x)
    if (x < r.x - 400) { r.items.splice(i, 1); continue }
    if (dx > 245) continue
    if (kind === 'chip') {
      const dy = Math.abs(y - feet - 30)
      if (dx <= 35 && dy <= 50) {
        r.chips += r.timers.Double ? 2 : 1
        r.events.push({ kind, x, y })
      } else if (r.timers.Magnet && dx * dx + dy * dy <= 240 ** 2) {
        r.pulls.push({ x, y, tick: r.tick })
        if (legacy) r.chips += r.timers.Double ? 2 : 1
      } else continue
    } else if (isPower(kind)) {
      if (dx > 38 || Math.abs(y - feet - 30) > 58) continue
      if (legacy || (version < 4 && (kind === 'Magnet' || kind === 'Double'))) {
        activate(r,kind)
      } else {
        const slot = version < 4 ? r.ready.length : slotButtons.findIndex((_,i) => !r.ready[i])
        if (slot < 0) {
          r.events.push({ kind: 'full', x, y })
        } else {
          r.ready[slot] = kind
          r.events.push({ kind: 'ready', power: kind, x, y })
        }
      }
    } else {
      const [w, h] = hazards[kind]
      if (dx >= w / 2 + 13 || feet + (r.duck ? 31 : 52) <= y || feet >= y + h - 4) continue
      if (!r.timers.Shock && !r.timers.Shield) {
        r.dead = true
        r.events.push({ kind: 'crash', x: r.x, y: feet + 30 })
        return
      }
      const shield = !!r.timers.Shield && (version >= 3 || !r.timers.Shock)
      if (shield) r.timers.Shield = 0
      const reward = version >= 3 && r.timers.Shock ? (r.timers.Double ? 10 : 5) : 0
      r.chips += reward
      r.events.push({ kind: 'break', x, y: y + h / 2, reward, shield })
    }
    r.items.splice(i, 1)
  }
}
export function isPower(kind: string): kind is Power {
  return powers.some(p => p === kind)
}
export function record(r: Run, name: string): Recording {
  return { version: 4, ...(r.classic && { classic: true as const }), name, seed: r.seed, taps: r.taps.slice(), ticks: r.tick, chips: r.chips }
}
export function playTick(r: Run, tape: Recording) {
  const next = tape.taps[r.taps.length]
  const scale = unit(tape.version)
  const action = tape.version === 1 ? buttons.Jump : next % scale
  step(r, Math.floor(next / scale) === r.tick ? action : 0, tape.version)
}
export function validTape(t: Recording) {
  if (t?.version !== 1 && t?.version !== 2 && t?.version !== 3 && t?.version !== 4) return false
  if (t.classic !== undefined && t.classic !== true) return false
  const scale = unit(t.version)
  return Number.isInteger(t.seed) && t.seed >= 0 && t.seed <= 0xffffffff &&
    Number.isSafeInteger(t.ticks) && t.ticks > 0 && Number.isSafeInteger(t.chips) && t.chips >= 0 &&
    typeof t.name === 'string' && t.name.length > 0 && t.name.length <= 20 && Array.isArray(t.taps) &&
    t.taps.every((n, i) => Number.isSafeInteger(n) && n >= 0 && n < t.ticks * scale &&
      (scale === 1 || n % scale !== 0) && (!i || Math.floor(n/scale) > Math.floor(t.taps[i-1]/scale)))
}
export function verify(t: Recording) {
  if (!validTape(t) || t.ticks > 108000) return false
  const r = start(t.seed, t.version === 1 || t.classic)
  while (!r.dead && r.tick < t.ticks) playTick(r, t)
  return r.dead && r.tick === t.ticks && r.chips === t.chips
}
export function rank(a: Recording, b: Recording) {
  return metres(b.ticks) - metres(a.ticks) || b.chips - a.chips
}
export function leaders(records: Recording[]) {
  const names = new Set<string>()
  return [...records].sort(rank).filter(t => {
    const id = t.name.toLowerCase()
    if (names.has(id)) return false
    names.add(id)
    return true
  })
}
