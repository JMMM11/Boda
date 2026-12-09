// Música de fondo.
// 1) Si existe public/musica.mp3, se reproduce ese archivo en bucle.
// 2) Si no, se genera una melodía suave (estilo mandolina) con Web Audio.

export function createMusic(src) {
  let audioEl = null
  let ctx = null
  let master = null
  let timer = null
  let playing = false
  let step = 0

  async function hasFile() {
    try {
      const res = await fetch(src, { method: 'HEAD' })
      const type = res.headers.get('content-type') || ''
      return res.ok && type.startsWith('audio')
    } catch {
      return false
    }
  }

  // Progresión: Fa – Do – Rem – Sib (cálida y luminosa)
  const chords = [
    [65, 69, 72, 77],
    [60, 64, 67, 72],
    [62, 65, 69, 74],
    [58, 62, 65, 70],
  ]
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12)

  function pluck(time, midi, vel = 0.18, dur = 1.6) {
    const o1 = ctx.createOscillator()
    const o2 = ctx.createOscillator()
    const g = ctx.createGain()
    o1.type = 'triangle'
    o2.type = 'sine'
    o1.frequency.value = hz(midi)
    o2.frequency.value = hz(midi) * 2.001
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(vel, time + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
    o1.connect(g)
    o2.connect(g)
    g.connect(master)
    o1.start(time)
    o2.start(time)
    o1.stop(time + dur + 0.05)
    o2.stop(time + dur + 0.05)
  }

  function reverb() {
    const len = ctx.sampleRate * 2.6
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4)
    }
    const conv = ctx.createConvolver()
    conv.buffer = buf
    return conv
  }

  function schedule() {
    const beat = 0.32
    const now = ctx.currentTime + 0.05
    for (let i = 0; i < 8; i++) {
      const bar = Math.floor(step / 8) % chords.length
      const chord = chords[bar]
      const t = now + i * beat
      const pos = step % 8
      if (pos === 0) pluck(t, chord[0] - 12, 0.16, 2.6)
      const pattern = [0, 1, 2, 3, 2, 1, 2, 3]
      pluck(t, chord[pattern[pos]] + 12, pos === 0 ? 0.1 : 0.07)
      if (pos === 4 && Math.random() < 0.5) pluck(t, chord[3] + 12, 0.05, 2)
      step++
    }
    timer = setTimeout(schedule, beat * 8 * 1000 - 60)
  }

  async function start() {
    if (playing) return
    playing = true
    if (audioEl === null) audioEl = (await hasFile()) ? new Audio(src) : false
    if (audioEl) {
      audioEl.loop = true
      audioEl.volume = 0.5
      try { await audioEl.play() } catch { playing = false }
      return
    }
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    await ctx.resume()
    if (!master) {
      master = ctx.createGain()
      master.gain.value = 0.55
      const wet = ctx.createGain()
      wet.gain.value = 0.35
      const rv = reverb()
      master.connect(ctx.destination)
      master.connect(rv)
      rv.connect(wet)
      wet.connect(ctx.destination)
    }
    schedule()
  }

  function stop() {
    playing = false
    if (audioEl) audioEl.pause()
    clearTimeout(timer)
    if (ctx) ctx.suspend()
  }

  return {
    start,
    stop,
    toggle: () => (playing ? stop() : start()),
    get playing() { return playing },
  }
}
