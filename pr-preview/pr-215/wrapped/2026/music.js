// 振り返りページの BGM(bgm.mp3)を、切れ目なくループさせて鳴らす。
// 曲はサンプル音源(FreePats Upright Piano KW・MuseScore_General.sf2)で作ったオリジナル(80BPM・32小節)。
// <audio loop> だと mp3 の前後の無音でループの継ぎ目が切れるので、Web Audio でループ位置を指定する。
const Music = (() => {
  const LOOP_END = 96 // 80BPM・32小節
  let ctx, gain, muted = false, started = false
  // 「はじめる」を押す前から読みこんでおく
  const data = fetch('bgm-00ed8e2e.mp3').then((r) => r.arrayBuffer()).catch(() => null)

  return {
    async start() {
      if (started) return
      started = true
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC() // クリックの中で作る(iPhone で音を出すため)
      gain = ctx.createGain()
      gain.gain.value = 0
      gain.connect(ctx.destination)
      const buf = await data
      if (!buf) return
      const audio = await ctx.decodeAudioData(buf)
      const src = ctx.createBufferSource()
      src.buffer = audio
      src.loop = true
      src.loopStart = 0
      src.loopEnd = Math.min(LOOP_END, audio.duration)
      src.connect(gain)
      src.start()
      gain.gain.setValueAtTime(0, ctx.currentTime)
      gain.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 2)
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
