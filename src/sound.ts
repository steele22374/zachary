import type { Fighter, Item, Special } from './game'

// Start audio from a tap so the game also works with browser autoplay restrictions.
let context: AudioContext | undefined
let muted = false

function audio() {
  if (muted || !window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
    return context
  } catch {
    // A browser without an available audio device can still play the game.
    return
  }
}

export function mute(value: boolean) {
  muted = value
  if (value) {
    // Drop queued notes too, so they won't play when sound is switched back on.
    void context?.close().catch(() => {})
    context = undefined
  } else {
    collect(1)
  }
}

function note(hz: number, end: number, duration: number, delay = 0,
              volume = .09, type: OscillatorType = 'sine') {
  const ctx = audio()
  if (!ctx) return
  const t = ctx.currentTime + delay
  const voice = ctx.createOscillator()
  const gain = ctx.createGain()
  voice.type = type
  voice.frequency.setValueAtTime(hz, t)
  voice.frequency.exponentialRampToValueAtTime(end, t + duration)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + .008)
  gain.gain.exponentialRampToValueAtTime(.0001, t + duration)
  voice.connect(gain).connect(ctx.destination)
  voice.start(t)
  voice.stop(t + duration)
}

function rumble(duration: number, cutoff: number, delay = 0) {
  const ctx = audio()
  if (!ctx) return
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  const t = ctx.currentTime + delay
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(cutoff, t)
  filter.frequency.exponentialRampToValueAtTime(100, t + duration)
  gain.gain.setValueAtTime(.28, t)
  gain.gain.exponentialRampToValueAtTime(.001, t + duration)
  noise.connect(filter).connect(gain).connect(ctx.destination)
  noise.start(t)
}

export function collect(count: number, delay = 0) {
  const notes = count > 1 ? [784, 988, 1175, 1568] : [988, 1480]
  notes.forEach((hz, i) => note(hz, hz, .24, delay + i * .075, .065))
}

export function itemSound(item: Item) {
  switch (item) {
    case 'freezy': {
      // A cascade of little glass bells.
      const bells = [2093, 1568, 1319, 1047]
      bells.forEach((hz, i) => note(hz, hz * .98, .24, i * .065, .055))
      break
    }
    case 'bomb':
      note(680, 110, .38, 0, .14, 'triangle')
      note(205, 54, .16, .24, .13)
      break
    case 'dynamite':
      for (const delay of [0, .1, .2, .3]) {
        rumble(.08, 6200, delay)
        note(850, 240, .08, delay, .08, 'triangle')
      }
      break
    case 'nuke':
      note(130, 870, .4, 0, .12, 'triangle')
      note(196, 1305, .4, 0, .06)
      break
  }
}

export function launch(source: Fighter | Item, special: Special) {
  if (typeof source === 'string') return itemSound(source)
  if (special === 'miss') {
    note(780, 125, .43, 0, .13)
    return
  }
  if (special === 'charge') {
    for (const hz of [196, 294]) {
      note(hz, hz * 1.5, .32, 0, .11, 'triangle')
    }
    rumble(.4, 2400)
    return
  }
  if (source.name === 'dog') {
    for (const delay of [0, .14]) {
      note(325, 740, .055, delay, .1, 'triangle')
      note(740, 185, .13, delay + .035, .16, 'triangle')
    }
  } else {
    const pitch = { mini: 840, middle: 620, boss: 420 }[source.rank]
    note(pitch, 95, .32, 0, .15, 'triangle')
    note(pitch * 1.5, 150, .22, .065, .07)
    rumble(.24, 3400)
  }
}

export function impact(source: Fighter | Item, amount: number, reward: number, special: Special) {
  if (special === 'miss') {
    collect(reward, .16)
    return
  }
  if (special === 'distract') {
    for (const delay of [0, .08, .16]) note(580, 1100, .1, delay, .08)
  }
  if (source === 'freezy') {
    note(1661, 1661, .32)
    note(2217, 2217, .22, .04, .045)
    return
  }
  // Shield clang, with a longer ring for a complete block.
  note(520, 460, .17, 0, .12, 'triangle')
  note(1174, 1160, amount ? .13 : .4, .012, .065)
  if (typeof source === 'string') {
    const length = { bomb: .24, dynamite: .4, nuke: .66 }[source]
    rumble(length, 2100)
    note(180, 42, length, 0, .22)
    if (source === 'dynamite') rumble(.19, 2800, .095)
    if (source === 'nuke') note(96, 36, .55, .1, .19)
  }
  if (reward) collect(reward, .16)
}
