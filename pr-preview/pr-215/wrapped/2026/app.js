// OSK 2026 振り返り。リンクの # の後ろ(ファイル名.鍵)でデータを開いて、スライドを組み立てる。
// # の後ろはサーバーに送られないので、鍵を知っているのはリンクを受け取った本人だけ。
;(async () => {
  const $ = (s, el = document) => el.querySelector(s)
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const fmt = (n) => Number(n || 0).toLocaleString('ja-JP')
  const gateTitle = $('#gateTitle')
  const fail = (msg) => {
    gateTitle.innerHTML = msg
    $('#gateNote').textContent = 'リンクは秘書ちゃんから届いた DM のものをそのまま開いてください。'
  }

  // 星
  const stars = document.createElement('div')
  stars.className = 'stars'
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('i')
    s.style.left = Math.random() * 100 + '%'
    s.style.top = Math.random() * 100 + '%'
    s.style.animationDelay = Math.random() * 3 + 's'
    s.style.opacity = 0.3 + Math.random() * 0.7
    stars.appendChild(s)
  }
  $('#gate').prepend(stars)

  // ---- データを開く ----
  const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0))
  async function open(file, key) {
    if (!/^[\w-]+$/.test(file)) throw new Error('bad file')
    const res = await fetch(`d/${file}.bin`, { cache: 'no-cache' })
    if (!res.ok) throw new Error('not found')
    const buf = new Uint8Array(await res.arrayBuffer())
    const k = await crypto.subtle.importKey('raw', b64(key), 'AES-GCM', false, ['decrypt'])
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, k, buf.slice(12))
    return JSON.parse(new TextDecoder().decode(plain))
  }
  const [file, key] = location.hash.slice(1).split('.')
  if (!file || !key) return fail('リンクが正しくないようです')
  let data, common
  try {
    data = await open(file, key)
    common = await open(data.common.file, data.common.key)
  } catch (e) {
    return fail('データを開けませんでした')
  }
  // 鍵をアドレスバーと履歴から消しておく(画面を見せたときに写らないように)
  history.replaceState(null, '', location.pathname)

  const { me, club, urs } = data
  const M = common.mascot
  const name = me.name || 'あなた'
  const m = me.messages

  // ---- 小さな部品 ----
  const hisyo = (expr, text) => `
    <div class="hisyo in" style="--d:${0.9}">
      <img src="${M[expr]}" alt="秘書ちゃん">
      <div class="bubble">${text}</div>
    </div>`
  const countUp = (el) => {
    const to = Number(el.dataset.to)
    const t0 = performance.now()
    const dur = 1400
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur)
      el.firstChild.nodeValue = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const MONTH_NOTE = {
    1: '年明けから走り出していたんですね。', 2: '寒い時期にもちゃんと顔を出してくれました。', 3: '春休み、のびのびしていましたね。',
    4: '新歓の季節、部がいちばんにぎやかだったころです。', 5: '新入生とわいわいしていた季節ですね。', 6: '梅雨でも部の中はカラッと元気でした。',
    7: '夏の始まりといっしょにエンジン全開でした。', 8: '夏休みも OSK を忘れずにいてくれました。', 9: '夏の終わりに、いちばん燃えていました。',
    10: '理大祭の準備で忙しかったころですね。', 11: '秋の夜長に、たくさんお話ししてくれました。', 12: '年の瀬まで駆け抜けてくれました。',
  }
  const WD = ['月', '火', '水', '木', '金', '土', '日']
  // 数字に意味をそえる
  const pace = (days) => days >= 300 ? 'ほぼ毎日' : days >= 52 ? `週に${Math.round(days / 52)}日くらい` : days >= 12 ? `月に${Math.round(days / 12)}日くらい` : ''
  const genko = (chars) => chars >= 400 ? `原稿用紙にすると約${fmt(Math.round(chars / 400))}枚分` : chars >= 140 ? 'ちょっとした作文くらい' : ''
  const movies = (h) => h >= 4 ? `映画にすると約${Math.round(h / 2)}本分` : ''
  const tilt = () => (Math.random() * 3 - 1.5).toFixed(2) + 'deg'
  const facts = (list, d0 = 0.5) => `<ul class="facts">${list.filter(Boolean).map((t, i) => `<li class="in" style="--d:${(d0 + i * 0.15).toFixed(2)};rotate:${(Math.random() * 1.2 - 0.6).toFixed(2)}deg">${t}</li>`).join('')}</ul>`
  const hand = (t) => (t ? `<span class="hand">${t}</span>` : '')
  const argmax = (a) => a.reduce((bi, v, i) => (v > a[bi] ? i : bi), 0)

  // ---- スライド ----
  const S = []
  const add = (theme, html, opts = {}) => S.push({ theme, html, ...opts })
  const T = {
    night: 'linear-gradient(165deg,#1b2353 0%,#0d1030 100%)',
    dawn: 'linear-gradient(170deg,#2b2a6e 0%,#7a3f7d 55%,#e0866b 100%)',
    sky: 'linear-gradient(165deg,#1d4d8f 0%,#1a2c66 60%,#141a44 100%)',
    rose: 'linear-gradient(160deg,#4a1d52 0%,#2a1745 60%,#151233 100%)',
    teal: 'linear-gradient(165deg,#0f4c5c 0%,#123456 60%,#101a3a 100%)',
    gold: 'linear-gradient(165deg,#5a3b12 0%,#3a2150 60%,#141030 100%)',
    mint: 'linear-gradient(160deg,#1f5b52 0%,#1b3a58 60%,#121838 100%)',
  }

  // 1. あいさつ
  add(T.dawn, `
    <img class="kv in" style="--d:.1" src="${common.kv}" alt="">
    <div class="kv-fade"></div>
    <div class="spacer"></div>
    ${me.avatar ? `<img class="avatar pop" style="--d:.2" src="${esc(me.avatar)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
    <div class="kicker in" style="--d:.4">OSK 2026 振り返り</div>
    <div class="h1 in" style="--d:.55">${esc(name)}様の<br>2026年</div>
    <p class="p in" style="--d:.7">今年もたくさん、ありがとうございました。<br>秘書ちゃんが見ていたあなたの一年を、いっしょに振り返りましょう。</p>
    <p class="note-foot in" style="--d:.9">右側をタップで次へ、左側で戻ります。長押しで一時停止。</p>
  `, { dur: 9 })

  // 2. 発言の数
  if (m.total > 0) {
    const pct = m.topPercent
    const rank = pct <= 5 ? '部でもトップクラスのおしゃべりさんです！' : pct <= 20 ? 'かなりよく話してくれた一人です。' : pct <= 50 ? '部の会話にしっかり参加してくれました。' : 'ひとことひとことを大事にしてくれました。'
    add(T.night, `
      <div class="kicker in">今年の発言</div>
      <div class="h2 in" style="--d:.15">${esc(name)}様が今年 Discord に書いたメッセージは</div>
      <div class="in" style="--d:.3"><span class="big count" data-to="${m.total}">0</span><span class="unit">件</span></div>
      ${facts([
        `書きこんだ日は <b>${fmt(m.days)}日</b>。${pace(m.days) ? `${hand(pace(m.days))}来てくれていました。` : ''}`,
        m.chars ? `書いた文字はぜんぶで <b>${fmt(m.chars)}字</b>。${genko(m.chars) ? `${hand(genko(m.chars))}です。` : ''}` : '',
        m.streak >= 3 ? `いちばん長いときは <b>${m.streak}日連続</b>で書きこんでいました。` : '',
        m.attachments ? `貼ってくれた画像やファイルは <b>${fmt(m.attachments)}個</b>。` : '',
      ], 0.55)}
      ${hisyo('surprise', rank)}
    `, { dur: 9, onShow: (el) => el.querySelectorAll('.count').forEach(countUp) })

    // 3. 月ごと
    const peakM = argmax(m.byMonth)
    const max = Math.max(...m.byMonth, 1)
    add(T.sky, `
      <div class="kicker in">月ごとの発言</div>
      <div class="h2 in" style="--d:.15">いちばん元気だったのは<br><span style="color:var(--gold)">${peakM + 1}月</span>でした</div>
      <div class="bars12 in" style="--d:.25">
        ${m.byMonth.map((v, i) => `<div><em class="${i === peakM ? 'peak' : ''}" style="--i:${i}" data-h="${Math.max(2, (v / max) * 100)}"></em><small>${i + 1}</small></div>`).join('')}
      </div>
      <p class="p in" style="--d:.5">${peakM + 1}月は ${fmt(m.byMonth[peakM])} 件。${MONTH_NOTE[peakM + 1]}</p>
      ${hisyo('inspiration', `部全体でも、いちばんにぎやかだったのは ${argmax(club.byMonth) + 1}月でした。`)}
    `, { dur: 6, onShow: (el) => setTimeout(() => el.querySelectorAll('.bars12 em').forEach((e) => (e.style.height = e.dataset.h + '%')), 50),
         onHide: (el) => el.querySelectorAll('.bars12 em').forEach((e) => (e.style.height = 0)) })

    // 4. 時間帯
    const peakH = argmax(m.byHour)
    const hmax = Math.max(...m.byHour, 1)
    const nightRatio = m.night / Math.max(1, m.total)
    const peakW = argmax(m.byWeekday)
    let label, comment
    if (nightRatio > 0.15 || peakH <= 4) { label = '夜ふかしさん'; comment = '深夜にもたくさん書いていましたね。…ちゃんと寝てくださいね？' }
    else if (peakH < 10) { label = '朝型さん'; comment = '朝からえらいです！ 一日のスタートがはやいですね。' }
    else if (peakH < 18) { label = '昼間の住人'; comment = '授業のあいまにのぞいてくれていたのかな。' }
    else { label = '夜型さん'; comment = '一日の終わりに、部に帰ってきてくれていたんですね。' }
    const segs = m.byHour.map((v, h) => {
      const a0 = ((h / 24) * 360 - 90) * (Math.PI / 180), a1 = (((h + 1) / 24) * 360 - 90) * (Math.PI / 180)
      const r0 = 46, r1 = 46 + (v / hmax) * 52
      const p = (r, a) => `${150 + r * Math.cos(a)},${150 + r * Math.sin(a)}`
      return `<path class="seg" d="M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z"
        fill="${h === peakH ? '#ffd36e' : h < 5 ? '#9b8cff' : '#5ee6f0'}" opacity="${0.35 + (v / hmax) * 0.65}"/>`
    }).join('')
    add(T.rose, `
      <div class="kicker in">よく書いていた時間</div>
      <div class="h2 in" style="--d:.15">あなたは<span style="color:var(--gold)">${label}</span></div>
      <svg class="clock pop" style="--d:.3" viewBox="0 0 300 300">
        <circle cx="150" cy="150" r="44" fill="rgba(255,255,255,.08)"/>
        ${segs}
        ${[0, 6, 12, 18].map((h) => { const a = ((h / 24) * 360 - 90) * (Math.PI / 180); return `<text x="${150 + 30 * Math.cos(a)}" y="${154 + 30 * Math.sin(a)}" fill="rgba(255,255,255,.7)" font-size="11" text-anchor="middle">${h}</text>` }).join('')}
      </svg>
      <p class="p in center" style="--d:.5">いちばん多かったのは <b style="color:#fff">${peakH}時台</b>、曜日なら <b style="color:#fff">${WD[peakW]}曜日</b> でした。</p>
      ${hisyo(nightRatio > 0.15 ? 'serious' : 'smug', comment)}
    `, { dur: 6 })

    // 5. よくいた場所
    if (m.topChannels.length && m.total >= 10) {
      add(T.teal, `
        <div class="kicker in">よくいた場所</div>
        <div class="h2 in" style="--d:.15">あなたの居場所は<br><span style="color:var(--cyan)">#${esc(m.topChannels[0].name)}</span></div>
        <div class="podium">
          ${m.topChannels.map((c, i) => `<div class="item in" style="--d:${0.3 + i * 0.15}"><span class="rank">${i + 1}</span><span class="name">#${esc(c.name)}</span><span class="n">${fmt(c.n)}件</span></div>`).join('')}
        </div>
        ${hisyo('smile', `#${esc(m.topChannels[0].name)} に来ると、${esc(name)}様に会える気がしていました。`)}
      `, { dur: 6 })
    }

    // 6. いちばん反応をもらった発言
    if (m.best) {
      add(T.dawn, `
        <div class="kicker in">いちばん反応をもらった発言</div>
        <div class="spacer"></div>
        <div class="quote taped pop" style="--d:.25;rotate:${tilt()}">${esc(m.best.text)}
          <div class="meta"><span>#${esc(m.best.channel)}・${esc(m.best.date)}</span><span class="react">❤ ${m.best.n} リアクション</span></div>
        </div>
        <p class="p in center" style="--d:.8">${hand(`今年もらったリアクションは、ぜんぶで ${fmt(m.reactions)} 個`)}</p>
        <div class="spacer"></div>
        ${hisyo('shy', 'みんな、ちゃんと見ています。わたしも、この発言が好きです。')}
      `, { dur: 12 })
    }

    // 7. 仲間と絵文字
    if ((m.partners.length || m.emoji.length) && m.total >= 10) {
      add(T.mint, `
        <div class="kicker in">いっしょに話した仲間</div>
        ${m.partners.length ? `<div class="h2 in" style="--d:.15">よくやりとりしていたのは</div>
        <div class="chips">${m.partners.map((p, i) => `<span class="chip pop" style="--d:${0.3 + i * 0.12}">${esc(p.name)}様<small>${p.n}回</small></span>`).join('')}</div>` : ''}
        ${m.emoji.length ? `<div class="kicker in" style="--d:.7;margin-top:10px">よく使った絵文字</div>
        <div class="chips">${m.emoji.map((e, i) => `<span class="chip pop" style="--d:${0.8 + i * 0.08};font-size:20px">${e.startsWith('custom:') ? `<img src="https://cdn.discordapp.com/emojis/${esc(e.slice(7))}.webp?size=64" alt="" style="width:24px;height:24px;vertical-align:middle" referrerpolicy="no-referrer">` : esc(e)}</span>`).join('')}</div>` : ''}
        ${hisyo('smile', '返信やメンションでつながった人たちです。来年もいっしょに楽しみましょう！')}
      `, { dur: 6 })
    }
  }

  // 7.5 競プロ(AtCoder)
  const ac = me.atcoder
  if (ac) {
    const CH = { 灰: '#a0a0a0', 茶: '#c07a35', 緑: '#3fb950', 水: '#3fd0d0', 青: '#6f8cff', 黄: '#e0d23f', 橙: '#ff9b3d', 赤: '#ff5a5a' }
    const chip = (r, c) => `<span style="color:${CH[c]};font-weight:900">${r}</span>`
    const curve = ac.curve.length ? [ac.start, ...ac.curve] : []
    let chart = ''
    if (curve.length >= 2) {
      const lo = Math.max(0, Math.min(...curve) - 150), hi = Math.max(...curve) + 150
      const W = 300, H = 130, x = (i) => 10 + (i / (curve.length - 1)) * (W - 20), y = (v) => H - 8 - ((v - lo) / (hi - lo)) * (H - 16)
      const bands = [[0, 400, '灰'], [400, 800, '茶'], [800, 1200, '緑'], [1200, 1600, '水'], [1600, 2000, '青'], [2000, 2400, '黄'], [2400, 2800, '橙'], [2800, 5000, '赤']]
        .filter(([a, b]) => b > lo && a < hi)
        .map(([a, b, c]) => `<rect x="0" width="${W}" y="${y(Math.min(b, hi))}" height="${y(Math.max(a, lo)) - y(Math.min(b, hi))}" fill="${CH[c]}" opacity=".16"/>`).join('')
      const d = curve.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
      chart = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;border-radius:12px;background:rgba(0,0,0,.2)">${bands}
        <path class="draw" d="${d}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="${x(curve.length - 1)}" cy="${y(curve[curve.length - 1])}" r="5" fill="${CH[ac.endColor]}" stroke="#fff" stroke-width="2"/></svg>`
    }
    const diff = ac.end - ac.start
    const said = ac.endColor !== ac.startColor && diff > 0 ? `${ac.endColor}色に届きましたね…！ おめでとうございます！` :
      diff >= 100 ? `レートが ${diff} も上がっています。すごい成長です！` :
      ac.ac >= 100 ? `${fmt(ac.ac)} 問の AC、毎日の積み重ねの結果ですね。` : '一問一問、ちゃんと向き合っていましたね。'
    add(T.night, `
      <div class="kicker in">競プロ・AtCoder(${esc(ac.id)})</div>
      <div class="h2 in" style="--d:.15">${ac.contests ? `今年は <span style="color:var(--gold)">${ac.contests}</span> 回コンテストに出ました` : `今年は <span style="color:var(--gold)">${fmt(ac.ac)}</span> 問を解きました`}</div>
      ${ac.rated ? `<p class="p in" style="--d:.25">レート ${chip(ac.start, ac.startColor)} → ${chip(ac.end, ac.endColor)}${diff ? `(${diff > 0 ? '+' : ''}${diff})` : ''}</p>` : ''}
      ${chart ? `<div class="pop" style="--d:.35">${chart}</div>` : ''}
      ${facts([
        ac.ac ? `AC した問題は <b>${fmt(ac.ac)}問</b>。${ac.ac >= 52 ? hand(`週に約${Math.round(ac.ac / 52)}問のペース`) + 'です。' : ''}` : '',
        ac.acDays ? `AC した日は <b>${ac.acDays}日</b>${ac.acStreak >= 3 ? `、いちばん長いときは <b>${ac.acStreak}日連続</b>` : ''}でした。` : '',
      ], 0.5)}
      <div class="podium">
        ${ac.best ? `<div class="item in" style="--d:.7"><span class="rank" style="font-size:22px">🏅</span><span style="flex:1"><b style="display:block;font-size:14px">最高パフォーマンス ${chip(ac.best.perf, ac.best.color)}</b><span class="n">${esc(ac.best.name)}・${ac.best.place}位</span></span></div>` : ''}
        ${ac.hardest ? `<div class="item in" style="--d:.8"><span class="rank" style="font-size:22px">⛰️</span><span style="flex:1"><b style="display:block;font-size:14px">解いたいちばん難しい問題</b><span class="n">${esc(ac.hardest.problem.toUpperCase().replace('_', ' '))}(difficulty ${chip(ac.hardest.diff, ac.hardest.color)})</span></span></div>` : ''}
      </div>
      ${hisyo(diff > 0 ? 'surprise' : 'smile', said)}
    `, { dur: 9 })
  }

  // 8. 部室
  const r = me.room
  if (r.days) {
    const wmax = Math.max(...r.byWeekday, 1)
    const peakW = argmax(r.byWeekday)
    add(T.gold, `
      <div class="kicker in">部室</div>
      <div class="h2 in" style="--d:.15">部室の鍵を開けてくれた日</div>
      <div class="in" style="--d:.25"><span class="big count" data-to="${r.days}" style="font-size:80px">0</span><span class="unit">日</span></div>
      ${facts([
        `開けていた時間は <b>${r.hours}時間</b>。${movies(r.hours) ? hand(movies(r.hours)) + 'です。' : ''}`,
        r.closes ? `最後に戸じまりしてくれたのは <b>${r.closes}回</b>。` : '',
        r.longest ? `いちばん長くいた日は ${esc(r.longest.date)} の <b>${r.longest.h}時間</b>でした。` : '',
      ], 0.4)}
      <div class="bars12 in" style="--d:.6;height:110px">
        ${r.byWeekday.map((v, i) => `<div><em class="${i === peakW ? 'peak' : ''}" style="--i:${i}" data-h="${Math.max(3, (v / wmax) * 100)}"></em><small>${WD[i]}</small></div>`).join('')}
      </div>
      <p class="p in" style="--d:.75">よく来ていたのは<b style="color:#fff">${WD[peakW]}曜日</b>。${r.earliest ? `いちばん早く開けたのは <b style="color:#fff">${esc(r.earliest)}</b>` : ''}${r.latest ? `、いちばん遅く閉めたのは <b style="color:#fff">${esc(r.latest)}</b> でした。` : '。'}</p>
      ${hisyo('serious', r.days >= 10 ? 'みんなの居場所を、何度も開けてくれてありがとうございます。' : '部室の明かりをつけてくれて、ありがとうございます。')}
    `, { dur: 9, onShow: (el) => { el.querySelectorAll('.count').forEach(countUp); setTimeout(() => el.querySelectorAll('.bars12 em').forEach((e) => (e.style.height = e.dataset.h + '%')), 50) },
         onHide: (el) => el.querySelectorAll('.bars12 em').forEach((e) => (e.style.height = 0)) })
  }

  // 9. 秘書ちゃんとの思い出
  if (me.hisyochan.replies || me.achievements.length) {
    const a = me.achievements.slice(innerHeight < 720 ? -6 : -9).reverse()
    add(T.night, `
      <div class="kicker in">秘書ちゃんとの思い出</div>
      ${me.hisyochan.replies ? `<div class="h2 in" style="--d:.15">わたしがお返事した回数</div>
      <div class="in" style="--d:.25"><span class="big count" data-to="${me.hisyochan.replies}" style="font-size:72px">0</span><span class="unit">回</span></div>` : ''}
      ${a.length ? `<div class="kicker in" style="--d:.45">今年とった実績 ${me.achievements.length} 個</div>
      <div class="badges">${a.map((x, i) => `<div class="badge pop" style="--d:${0.5 + i * 0.06}"><div class="e">${esc(x.emoji)}</div><div class="t">${esc(x.title)}</div><div class="dt">${esc(x.date)}</div></div>`).join('')}</div>` : ''}
      ${hisyo('shy', me.hisyochan.replies >= 50 ? 'こんなにたくさん話しかけてくれて…すごくうれしかったです。' : '話しかけてくれて、ありがとうございました！')}
    `, { dur: 9, onShow: (el) => el.querySelectorAll('.count').forEach(countUp) })
  }

  // 10. ガチャ
  if (me.gacha.pulls) {
    const cards = me.gacha.urs.filter((u) => urs[u.id])
    const n = cards.length
    add(T.rose, `
      <div class="kicker in">秘書ちゃんガチャ</div>
      <div class="h2 in" style="--d:.15">${fmt(me.gacha.pulls)} 回まわして、UR は <span style="color:var(--gold)">${me.gacha.ur}</span> 回</div>
      ${n ? `<div class="cards">${cards.map((u, i) => {
        const off = i - (n - 1) / 2
        return `<div class="card" style="--i:${i};--x:${off * Math.min(56, 200 / Math.max(1, n - 1))}px;--r:${off * Math.min(9, 30 / Math.max(1, n - 1))}deg;background-image:url(${urs[u.id]})" title="${esc(u.name)}"></div>`
      }).join('')}</div>
      <p class="p in center" style="--d:.9">はじめての UR は ${esc(cards[0].date)} の「${esc(cards[0].name.replace('秘書ちゃん ', ''))}」でした。</p>` : `
      <div class="row in" style="--d:.3"><div class="stat"><b>${me.gacha.ssr}</b><span>SSR</span></div><div class="stat"><b>${fmt(me.oskc.spent)}</b><span>使った OSKC</span></div></div>`}
      ${hisyo(n ? 'surprise' : 'smug', n ? 'わたしのいろんな姿、大事にしてくださいね。' : '来年こそ UR が来ますように…！')}
    `, { dur: 9 })
  }

  // 11. そのほかの記録
  const extras = []
  if (me.voice.days) extras.push(['🎧', '通話', `${me.voice.days} 日参加${me.voice.streak > 1 ? `(最長 ${me.voice.streak} 日連続)` : ''}`])
  if (me.bottle.sent || me.bottle.read) extras.push(['🍾', 'ボトルメール', `流した ${me.bottle.sent} 通・拾った ${me.bottle.read} 通${me.bottle.replies ? `・拾われた ${me.bottle.replies} 回` : ''}`])
  if (me.quiz) extras.push(['📝', 'クイズ', `${me.quiz.n} 問に挑戦して ${me.quiz.ok} 問正解${me.quiz.top ? `(得意は${esc(me.quiz.top)})` : ''}`])
  if (me.mathstat) extras.push(['📐', '数理統計の課題', `${me.mathstat} 回提出`])
  if (me.reviews) extras.push(['📖', '本のレビュー', `${me.reviews} 冊`])
  if (me.oskc.earned) extras.push(['🪙', 'OSKC', `今年かせいだ ${fmt(me.oskc.earned)} OSKC${me.oskc.top ? `(いちばんは「${esc(me.oskc.top)}」)` : ''}`])
  if (extras.length) {
    add(T.teal, `
      <div class="kicker in">そのほかの記録</div>
      <div class="h2 in" style="--d:.15">こんなこともしていました</div>
      <div class="podium">
        ${extras.map((x, i) => `<div class="item in" style="--d:${0.3 + i * 0.12}"><span class="rank" style="font-size:24px">${x[0]}</span><span style="flex:1"><b style="display:block;font-size:15px">${x[1]}</b><span class="n">${x[2]}</span></span></div>`).join('')}
      </div>
      ${hisyo('inspiration', 'こつこつ積み重ねたもの、ぜんぶ覚えています。')}
    `, { dur: 9 })
  }

  // 12. 部全体
  add(T.sky, `
    <div class="photos">${['ml-writing-together', 'stat-whiteboard-study', 'kyopro-standings'].map((f, i) => `<img class="pop" style="--d:${0.1 + i * 0.15};--r:${[-6, 3, 8][i]}deg" src="/images/activity/${f}.jpg" alt="">`).join('')}</div>
    <div class="kicker in">OSK の 2026年</div>
    <div class="h2 in" style="--d:.15">部全体では、こんな一年でした</div>
    <div class="grid2">
      ${[
        ['💬', fmt(club.messages), 'メッセージ'],
        ['🙋', fmt(club.speakers) + ' 人', '発言した人'],
        ['🔥', club.peakDay.date, `いちばん盛り上がった日(${club.peakDay.n}件)`],
        ['🔑', club.roomDays + ' 日', `部室が開いた日(のべ ${club.roomHours} 時間)`],
        ['🎰', fmt(club.gachaPulls) + ' 回', `ガチャ(UR ${club.gachaUr} 回)`],
        ['🍾', fmt(club.bottles) + ' 通', 'ボトルメール'],
      ].map((s, i) => `<div class="stat pop" style="--d:${0.25 + i * 0.1}"><b style="font-size:22px">${s[0]} ${s[1]}</b><span>${s[2]}</span></div>`).join('')}
    </div>
    ${hisyo('smug', `いちばんにぎやかなチャンネルは #${esc(club.topChannel)} でした。みんなでつくった一年です。`)}
  `, { dur: 9 })

  // 12.5 さいしょとさいごの発言
  if (m.first || m.last) {
    const q = (x, label, d) => `
      <div class="kicker in" style="--d:${d}">${label}</div>
      <div class="quote taped in" style="--d:${d + 0.1};rotate:${tilt()};font-size:15px">${esc(x.text)}
        <div class="meta"><span>#${esc(x.channel)}</span><span>${esc(x.date)}</span></div>
      </div>`
    add(T.dawn, `
      ${m.first ? q(m.first, '今年さいしょの発言', 0.1) : ''}
      ${m.first && m.last ? `<div class="between in center" style="--d:.6">${hand('…そして、一年たって')}</div>` : ''}
      ${m.last ? q(m.last, '今年さいごの発言', 0.8) : ''}
      ${hisyo('smile', m.first && m.last ? 'ここから始まって、ここまで来ました。ぜんぶ、あなたの一年です。' : 'ここから、あなたの一年が始まりました。')}
    `, { dur: 12 })
  }

  // 12.9 ため
  add('linear-gradient(180deg,#05060f,#0b0d22)', `
    <div class="spacer"></div>
    <div class="h2 center hush">2026年の<br>あなたは…</div>
    <div class="spacer"></div>
  `, { dur: 3 })

  // 13. タイプ
  add(T.gold, `
    <div class="kicker in center">あなたのタイプ</div>
    <div class="spacer"></div>
    <div class="type-emoji pop" style="--d:.5">${esc(me.type.emoji)}</div>
    <div class="type-name pop" style="--d:.8">${esc(me.type.name)}</div>
    <p class="p in center" style="--d:1.1;color:#fff">${esc(me.type.desc)}</p>
    <div class="btns in" style="--d:1.4"><button class="btn" id="save">画像で保存する</button></div>
    <div class="spacer"></div>
  `, { onShow: () => confetti(), dur: 12 })

  // 13.5 秘書ちゃんからの手紙
  if (me.letter) {
    const paras = me.letter.trim().split(/\n\s*\n/).map((t) => `<p${/^[―—-]/.test(t) ? ' class="sign"' : ''}>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')
    add(T.night, `
      <div class="kicker in">秘書ちゃんからの手紙</div>
      <div class="letter in" style="--d:.3">${paras}</div>
      <div class="btns in" style="--d:1"><button class="btn ghost" id="toEnd">つぎへ</button></div>
    `, { dur: 0 })
  }

  // 14. おわり
  add(T.dawn, `
    <img class="kv kv-out in" src="${common.kv}" alt="">
    <div class="kv-fade"></div>
    <div class="spacer"></div>
    <div class="h1 in center">2027年も<br>よろしくお願いします！</div>
    <p class="p in center" style="--d:.3">よいお年を。来年も、OSK でたくさん会えますように。</p>
    <div class="btns in" style="--d:.6"><button class="btn ghost" id="again">もう一度見る</button></div>
    ${hisyo('smile', `${esc(name)}様、今年も一年おつかれさまでした！`)}
    <p class="note-foot in" style="--d:1.2">※ ガチャ・ボトルメール・通話などは、秘書ちゃんが記録を始めてからの数字です。このページはあなた専用です。リンクはほかの人に渡さないでください。<br>BGM 音源: Upright Piano KW (FreePats, CC0) / MuseScore_General.sf2 (MIT, © Frank Wen, Michael Cowgill, S. Christian Collins) — <a href="CREDITS.txt" target="_blank" style="color:inherit;position:relative;z-index:15">詳細</a></p>
  `, { dur: 0 })

  // ---- 組み立てと進行 ----
  const slidesEl = $('#slides')
  const barsEl = $('#bars')
  S.forEach((s, i) => {
    const el = document.createElement('section')
    el.className = 'slide'
    el.style.setProperty('--slide-bg', s.theme)
    el.innerHTML = s.html
    slidesEl.appendChild(el)
    s.el = el
    barsEl.appendChild(Object.assign(document.createElement('i'), { innerHTML: '<b></b>' }))
  })
  let cur = -1, timer = null, paused = false
  function show(i) {
    if (i < 0 || i >= S.length) return
    if (cur >= 0) {
      S[cur].el.classList.remove('on')
      S[cur].onHide?.(S[cur].el)
    }
    cur = i
    const s = S[i]
    // アニメーションを最初から流し直す
    s.el.querySelectorAll('.in,.pop').forEach((e) => { e.style.animation = 'none'; e.offsetHeight; e.style.animation = '' })
    s.el.classList.add('on')
    s.onShow?.(s.el)
    document.getElementById('bg').style.background = s.theme
    ;[...barsEl.children].forEach((b, j) => { b.className = j < i ? 'done' : j === i ? '' : '' })
    const bar = barsEl.children[i]
    const dur = s.dur ?? 9
    clearTimeout(timer)
    if (dur) {
      bar.style.setProperty('--dur', dur + 's')
      requestAnimationFrame(() => (bar.className = 'now'))
      timer = setTimeout(() => !paused && show(cur + 1), dur * 1000)
    } else bar.className = 'done'
  }
  const next = () => show(cur + 1)
  const prev = () => show(cur - 1)
  $('#tapR').addEventListener('click', next)
  $('#tapL').addEventListener('click', prev)
  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') next()
    if (e.key === 'ArrowLeft') prev()
  })
  // 長押しで一時停止
  let holdT
  const stage = $('#stage')
  stage.addEventListener('pointerdown', () => { holdT = setTimeout(() => { paused = true; barsEl.classList.add('paused'); clearTimeout(timer) }, 350) })
  stage.addEventListener('pointerup', () => {
    clearTimeout(holdT)
    if (paused) {
      paused = false
      barsEl.classList.remove('paused')
      const dur = S[cur].dur ?? 9
      if (dur) timer = setTimeout(next, 3000)
    }
  })
  document.addEventListener('click', (e) => {
    if (e.target.id === 'again') show(0)
    if (e.target.id === 'save') saveImage()
    if (e.target.id === 'toEnd') next()
  })
  const mute = $('#mute')
  mute.addEventListener('click', (e) => { e.stopPropagation(); mute.classList.toggle('off', !Music.toggle()) })

  gateTitle.innerHTML = `${esc(name)}様の<br>一年の準備ができました`
  const startBtn = $('#start')
  startBtn.classList.remove('hidden')
  startBtn.addEventListener('click', () => {
    Music.start()
    mute.classList.remove('hidden')
    $('#gate').classList.remove('on')
    setTimeout(() => $('#gate').remove(), 600)
    show(0)
  })

  // ---- 紙ふぶき ----
  function confetti() {
    const cv = $('#fx'), cx = cv.getContext('2d')
    cv.width = innerWidth * devicePixelRatio
    cv.height = innerHeight * devicePixelRatio
    cx.scale(devicePixelRatio, devicePixelRatio)
    const colors = ['#5ee6f0', '#ffd36e', '#ff9ec7', '#ffffff', '#9b8cff']
    const ps = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 3,
      c: colors[(Math.random() * colors.length) | 0], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
    }))
    let f = 0
    ;(function loop() {
      cx.clearRect(0, 0, innerWidth, innerHeight)
      for (const p of ps) {
        p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c
        cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore()
      }
      if (++f < 200) requestAnimationFrame(loop)
      else cx.clearRect(0, 0, innerWidth, innerHeight)
    })()
  }

  // ---- 画像で保存(SNS 用のカード) ----
  async function saveImage() {
    await document.fonts.ready
    const W = 1080, H = 1350
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const c = cv.getContext('2d')
    const g = c.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#2b2a6e'); g.addColorStop(0.55, '#5a2f6d'); g.addColorStop(1, '#e0866b')
    c.fillStyle = g; c.fillRect(0, 0, W, H)
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`; c.fillRect(Math.random() * W, Math.random() * H * 0.6, 3, 3) }
    const F = (w, s) => `${w} ${s}px 'Zen Maru Gothic', sans-serif`
    c.textAlign = 'center'
    c.fillStyle = '#5ee6f0'; c.font = F(700, 38); c.fillText('OSK 2026 振り返り', W / 2, 120)
    c.fillStyle = '#fff'; c.font = F(900, 64); c.fillText(`${name}様の2026年`, W / 2, 210)
    c.font = '200px sans-serif'; c.fillText(me.type.emoji, W / 2, 470)
    c.font = F(900, 92); c.fillStyle = '#ffd36e'; c.fillText(me.type.name, W / 2, 610)
    const stats = [
      [fmt(m.total), '発言'], [m.days + '日', '発言した日'],
      me.gacha.pulls ? [fmt(me.gacha.pulls), 'ガチャ'] : [me.voice.days + '日', '通話'],
    ]
    stats.forEach((s, i) => {
      const x = W / 2 + (i - 1) * 320
      c.fillStyle = 'rgba(255,255,255,.12)'
      c.beginPath(); c.roundRect(x - 140, 690, 280, 190, 30); c.fill()
      c.fillStyle = '#fff'; c.font = F(900, 66); c.fillText(s[0], x, 790)
      c.fillStyle = 'rgba(255,255,255,.75)'; c.font = F(700, 32); c.fillText(s[1], x, 845)
    })
    const img = new Image()
    img.src = M.smile
    await img.decode()
    c.drawImage(img, W - 420, H - 430, 400, 400)
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = F(700, 40)
    c.fillText('来年もよろしくお願いします！', 70, H - 180)
    c.fillStyle = 'rgba(255,255,255,.7)'; c.font = F(500, 30); c.fillText('OSK × 秘書ちゃん', 70, H - 110)
    const a = document.createElement('a')
    a.download = `osk2026_${me.type.key}.png`
    a.href = cv.toDataURL('image/png')
    a.click()
  }
})()
