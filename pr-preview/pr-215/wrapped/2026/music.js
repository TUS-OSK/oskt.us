// 振り返りページの BGM。音源ファイルは使わず、ブラウザの Web Audio でその場で鳴らすオリジナル曲。
// ニ長調・92BPM・16小節のループ(最初の4小節はドラムなしのイントロ)。
const Music = (() => {
  const BPM = 92
  const STEP = 60 / BPM / 4 // 16分音符
  let ctx, master, verb, timer, step = 0, nextTime = 0, muted = false, started = false
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)

  // 小節ごとのコード(ベースの音 + 和音)
  const D = [38, [62, 66, 69]], A = [45, [61, 64, 69]], Bm = [47, [62, 66, 71]], G = [43, [62, 67, 71]],
    Fsm = [42, [61, 66, 69]], Acs = [37, [61, 64, 69]]
  const CHORDS = [D, Acs, Bm, G, D, A, G, A, G, A, Fsm, Bm, G, A, D, D]
  const _ = null
  const MELODY = [
    [74, _, 73, 74, 76, _, 74, _], [73, _, 71, _, 69, _, _, _], [71, _, 74, _, 78, _, 76, 74], [74, _, _, 71, _, 69, _, _],
    [66, 69, 74, _, 73, 74, 76, _], [76, _, 78, 76, 73, _, 69, _], [71, _, 74, _, 79, _, 78, 76], [76, _, _, _, 73, _, _, _],
    [79, _, 78, _, 76, _, 74, _], [76, _, 73, _, 69, _, 73, 76], [78, _, _, 76, 73, _, _, _], [74, _, 73, _, 71, _, _, _],
    [71, 74, 79, _, 78, _, 76, 74], [76, _, 81, _, 78, _, 76, _], [78, _, 76, 74, _, 73, 74, _], [74, _, _, _, _, _, _, _],
  ]

  function impulse(sec) {
    const len = ctx.sampleRate * sec
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    return buf
  }
  let noiseBuf
  function noise() {
    const s = ctx.createBufferSource()
    s.buffer = noiseBuf
    return s
  }
  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec)
  }
  function voice(type, freq, t, a, peak, dec, wet = 0.3, detune = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type
    o.frequency.value = freq
    o.detune.value = detune
    env(g, t, a, peak, dec)
    o.connect(g)
    g.connect(master)
    if (wet) {
      const s = ctx.createGain()
      s.gain.value = wet
      g.connect(s)
      s.connect(verb)
    }
    o.start(t)
    o.stop(t + a + dec + 0.05)
    return o
  }
  function pad(notes, t, len) {
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1100
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.035, t + 0.5)
    g.gain.setValueAtTime(0.035, t + len - 0.3)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.6)
    lp.connect(g)
    g.connect(master)
    const s = ctx.createGain()
    s.gain.value = 0.5
    g.connect(s)
    s.connect(verb)
    for (const n of notes) for (const dt of [-7, 7]) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = mtof(n - 12)
      o.detune.value = dt
      o.connect(lp)
      o.start(t)
      o.stop(t + len + 0.7)
    }
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.frequency.setValueAtTime(150, t)
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12)
    env(g, t, 0.003, 0.55, 0.28)
    o.connect(g)
    g.connect(master)
    o.start(t)
    o.stop(t + 0.35)
  }
  function snare(t, v = 0.11) {
    const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    f.type = 'bandpass'
    f.frequency.value = 1900
    env(g, t, 0.002, v, 0.16)
    s.connect(f)
    f.connect(g)
    g.connect(master)
    const r = ctx.createGain()
    r.gain.value = 0.4
    g.connect(r)
    r.connect(verb)
    s.start(t)
    s.stop(t + 0.2)
  }
  function hat(t, v) {
    const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    f.type = 'highpass'
    f.frequency.value = 7500
    env(g, t, 0.001, v, 0.045)
    s.connect(f)
    f.connect(g)
    g.connect(master)
    s.start(t)
    s.stop(t + 0.08)
  }

  function schedule(i, t) {
    const bar = Math.floor(i / 16) % 16
    const pos = i % 16
    const intro = i < 64
    const [bass, triad] = CHORDS[bar]
    if (pos === 0) pad(triad, t, STEP * 16)
    // アルペジオ
    const arp = [0, 1, 2, 1, 0, 2, 1, 2]
    const tones = [...triad, triad[0] + 12]
    voice('triangle', mtof(tones[arp[pos % 8]] + 12), t, 0.005, intro ? 0.035 : 0.028, 0.22, 0.45)
    // ベース
    if (!intro && (pos === 0 || pos === 6 || pos === 10)) {
      voice('triangle', mtof(bass), t, 0.01, 0.2, STEP * (pos === 0 ? 5 : 3), 0)
      voice('sine', mtof(bass - 12), t, 0.01, 0.14, STEP * 4, 0)
    }
    // メロディ(8分音符)
    if (pos % 2 === 0 && !(intro && bar < 2)) {
      const n = MELODY[bar][pos / 2]
      if (n) {
        let len = 1
        while (pos / 2 + len < 8 && MELODY[bar][pos / 2 + len] === null) len++
        const dec = Math.min(1.4, STEP * 2 * len + 0.25)
        voice('sine', mtof(n), t, 0.008, 0.13, dec, 0.35)
        voice('sine', mtof(n + 12), t, 0.004, 0.025, dec * 0.5, 0.35)
        voice('triangle', mtof(n), t, 0.01, 0.03, dec * 0.7, 0.2, 4)
      }
    }
    // ドラム
    if (!intro) {
      if (pos === 0 || pos === 8 || (pos === 10 && bar % 2 === 1)) kick(t)
      if (pos === 4 || pos === 12) snare(t)
      if (pos % 2 === 0) hat(t, pos % 4 === 0 ? 0.03 : 0.05)
      if (bar === 15 && pos >= 12) snare(t, 0.05 + (pos - 12) * 0.02)
    } else if (i >= 48 && pos % 2 === 0) {
      hat(t, 0.015 + (i - 48) * 0.0015)
    }
  }

  function tick() {
    while (nextTime < ctx.currentTime + 0.15) {
      schedule(step, nextTime)
      step++
      if (step >= 64 + 256) step = 64 // イントロのあとは16小節をくり返す
      nextTime += STEP
    }
  }

  return {
    start() {
      if (started) return
      started = true
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC()
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const nd = noiseBuf.getChannelData(0)
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
      const comp = ctx.createDynamicsCompressor()
      master = ctx.createGain()
      master.gain.setValueAtTime(0.0001, ctx.currentTime)
      master.gain.exponentialRampToValueAtTime(0.7, ctx.currentTime + 2.5)
      verb = ctx.createConvolver()
      verb.buffer = impulse(2.6)
      const vg = ctx.createGain()
      vg.gain.value = 0.55
      verb.connect(vg)
      vg.connect(comp)
      master.connect(comp)
      comp.connect(ctx.destination)
      nextTime = ctx.currentTime + 0.1
      timer = setInterval(tick, 25)
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) ctx.suspend()
        else if (!muted) ctx.resume()
      })
    },
    toggle() {
      if (!ctx) return false
      muted = !muted
      if (muted) ctx.suspend()
      else ctx.resume()
      return !muted
    },
  }
})()
