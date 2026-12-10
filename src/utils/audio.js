// An original ~6 second sting, synthesised with Web Audio when the visitor clicks the disc.
// No audio file, no licensing question. Set site.transitionAudio to use your own file instead.
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 659.25] // A minor pentatonic
const SEQ = [0, 2, 4, 5, 7, 5, 4, 2, 1, 3, 5, 6, 7, 5]
const STEP = 0.28
const OFFSET = 0.2

export function playSting(src) {
  if (src) {
    const a = new Audio(src)
    a.play().catch(() => {})
    return { clock: () => a.currentTime, step: STEP, offset: OFFSET, stop: () => a.pause() }
  }
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  const ctx = new AC()
  ctx.resume?.()
  const t0 = ctx.currentTime + 0.05
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, t0)
  master.gain.exponentialRampToValueAtTime(0.35, t0 + 0.08)
  master.gain.setValueAtTime(0.35, t0 + 4.6)
  master.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.9)
  const len = ctx.sampleRate * 2
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5)
  }
  const verb = ctx.createConvolver()
  verb.buffer = buf
  const wet = ctx.createGain()
  wet.gain.value = 0.35
  master.connect(ctx.destination)
  master.connect(verb)
  verb.connect(wet)
  wet.connect(ctx.destination)
  const voice = (f, t, d, type, g) => {
    const o = ctx.createOscillator()
    const e = ctx.createGain()
    o.type = type
    o.frequency.value = f
    e.gain.setValueAtTime(0.0001, t)
    e.gain.exponentialRampToValueAtTime(g, t + 0.03)
    e.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(e)
    e.connect(master)
    o.start(t)
    o.stop(t + d + 0.05)
  }
  SEQ.forEach((n, i) => voice(SCALE[n], t0 + OFFSET + i * STEP, 0.9, 'triangle', 0.5))
  ;[110, 164.81, 220].forEach(f => voice(f, t0, 5.6, 'sine', 0.16))
  let closed = false
  const close = () => { if (!closed) { closed = true; ctx.close().catch(() => {}) } }
  setTimeout(close, 6500)
  return {
    ctx,
    clock: () => ctx.currentTime - t0,
    step: STEP,
    offset: OFFSET,
    stop: () => {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime)
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime)
        master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3)
      } catch { /* already closed */ }
      setTimeout(close, 400)
    },
  }
}
