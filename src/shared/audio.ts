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
    chime(1)
  }
}

export function note(hz: number, end: number, duration: number, delay = 0,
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

export function rumble(duration: number, cutoff: number, delay = 0) {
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

export function chime(count: number, delay = 0) {
  const notes = count > 1 ? [784, 988, 1175, 1568] : [988, 1480]
  notes.forEach((hz, i) => note(hz, hz, .24, delay + i * .075, .065))
}
