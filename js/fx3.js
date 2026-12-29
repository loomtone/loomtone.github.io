'use strict';
/* 第二批效果。逐取樣運算的部分在 fxproc.js，這裡是參數、瀏覽器內建節點做的效果，以及新的 MIDI 效果 */
const dB = (k, n, a, b, d) => pr(k, n, a, b, d, { u: 'dB' }), pct = (k, n, d, a = 0, b = 1) => pr(k, n, a, b, d, { u: '%' }), hz = (k, n, a, b, d) => pr(k, n, a, b, d, { u: 'Hz', log: 1 }), sec = (k, n, a, b, d) => pr(k, n, a, b, d, { u: 's', log: 1 });
/* 單聲道來源先變成兩聲道，左右才能分開處理 */
const two = n => { n.channelCount = 2; n.channelCountMode = 'explicit'; return n; };
const wk = (name, more) => { const f = workFx(name, more); return c => { const x = f(c); two(x.in); return x; }; };

Object.assign(FX, {
  lim: { n: '限幅器', wk: 1, hint: '音量絕不超過上限，適合放在主軌最後，避免爆音。拉高增益可以讓整體更大聲。', params: [dB('gain', '增益', 0, 24, 0), dB('ce', '上限', -18, 0, -.5), sec('re', '釋放', .01, 1, .12)], make: wk('fx-lim') },
  gate: { n: '噪音閘', wk: 1, hint: '音量低於臨界值就關掉聲音，去除錄音空檔的底噪，或讓殘響收得乾脆。', params: [dB('th', '臨界值', -70, 0, -40), sec('at', '起始', .0002, .1, .001), sec('ho', '保持', .001, 1, .05), sec('re', '釋放', .005, 2, .1), dB('fl', '關閉時音量', -80, 0, -80)], make: wk('fx-gate') },
  trans: { n: '瞬態塑形', wk: 1, hint: '單獨加強或減弱敲擊的瞬間與之後的尾音，不受音量大小影響，很適合鼓。', params: [pct('at', '起音', .4, -1), pct('su', '尾音', 0, -1), volP('out', '輸出', 0)], make: wk('fx-trans') },
  phaser: { n: '相位器', wk: 1, hint: '一排會移動的凹陷掃過聲音，產生旋轉、流動的感覺。', params: [hz('rate', '速率', .02, 10, .35), pct('dep', '深度', .7), hz('f', '中心頻率', 100, 5000, 700), pct('fb', '回授', .4, 0, .92), pr('st', '級數', 0, 0, '6', { o: [['4', '4'], ['6', '6'], ['8', '8'], ['12', '12']] }), pct('mix', '乾濕', .5)], make: wk('fx-phaser') },
  flanger: { n: '鑲邊器', wk: 1, hint: '和延遲極短的自己混在一起，產生噴射機般的掃動。回授轉到負值，音色較空洞。', params: [hz('rate', '速率', .02, 8, .25), pct('dep', '深度', .6), pr('d', '延遲', .1, 10, 1, { u: 'ms', log: 1 }), pct('fb', '回授', .5, -.95, .95), pct('mix', '乾濕', .5)], make: wk('fx-flanger') },
  vib: { n: '音高顫音', hint: '讓音高規律地上下起伏。深度是音高偏移量，100 音分等於一個半音。', params: [hz('rate', '速率', 1, 12, 5), pr('dep', '深度', 0, 100, 25, { st: 1, u: '音分' })],
    make(ctx) { const d = ctx.createDelay(.1), l = osc(ctx, 'sine', 5), g = G(ctx, 0); d.delayTime.value = .003; l.connect(g).connect(d.delayTime); l.start(); return { in: d, out: d, set(p) { const a = (Math.pow(2, p.dep / 1200) - 1) / (2 * Math.PI * p.rate); put(l.frequency, p.rate, ctx); soft(g.gain, a, ctx); soft(d.delayTime, a + .001, ctx); }, kill() { l.stop(); } }; } },
  tape: { n: '磁帶延遲', hint: '每次回聲都更暗、更溫暖，音高還會輕微飄動。播放中改變時間會有磁帶變速的滑音。', params: [pr('time', '時間', 0, 0, '0.75', { o: SYNC }), pct('fb', '回授', .5, 0, .95), hz('tone', '音色', 300, 12000, 2800), pct('wow', '飄動', .3), pct('dr', '飽和', .4), pct('mix', '乾濕', .35)],
    make(ctx) {
      const x = wet(ctx), i = G(ctx), s = ctx.createWaveShaper(), o = G(ctx), d = ctx.createDelay(5), h = biq(ctx, 'highpass', 120, .5), f = biq(ctx, 'lowpass', 2800, .5), g = G(ctx, .4), a = osc(ctx, 'sine', .7), b = osc(ctx, 'sine', 5.3), ga = G(ctx, 0), gb = G(ctx, 0);
      const c = new Float32Array(4097); for (let k = 0; k < 4097; k++) c[k] = Math.tanh((k / 2048 - 1) * 8); s.curve = c; two(x.i); chainN(x.i, i, s, o, d, h, f, g, i); f.connect(x.w); a.connect(ga).connect(d.delayTime); b.connect(gb).connect(d.delayTime); a.start(); b.start();
      return { in: x.i, out: x.o, set(p, bpm) { const k = 1 + p.dr * 3; soft(i.gain, k / 8, ctx); soft(o.gain, 1 / k, ctx); { const t = +p.time * 60 / bpm; if (INIT) d.delayTime.value = t; else d.delayTime.setTargetAtTime(t, SOFT ? SOFT.t : ctx.currentTime, .08); } soft(g.gain, p.fb, ctx); soft(f.frequency, p.tone, ctx); soft(ga.gain, p.wow * .0022, ctx); soft(gb.gain, p.wow * .00012, ctx); x.mix(p.mix); }, kill() { a.stop(); b.stop(); i.disconnect(); } };
    } },
  vinyl: { n: '黑膠磁帶', wk: 1, hint: '加入轉速飄移、變窄的頻寬與爆豆雜訊，做出老唱片的質感。沒有聲音時雜訊會自動淡出。', params: [pct('no', '雜訊', .3), pct('wob', '飄移', .3), pct('age', '老舊', .45), dB('dr', '驅動', 0, 24, 4), volP('out', '輸出', 0)], make: wk('fx-vinyl') },
  cab: { n: '吉他音箱', hint: '模擬吉他音箱的頻率特性。放在失真後面，刺耳的電流聲會變成音箱裡傳出的聲音。', params: [pr('md', '音箱', 0, 0, 'c212', { o: [['c112', '1×12 小型'], ['c212', '2×12 清亮'], ['c412', '4×12 厚實'], ['bass', '貝斯箱']] }), pct('mic', '收音位置', .3), dB('low', '低頻', -12, 12, 0), volP('out', '輸出', 0)],
    make(ctx) { const h = biq(ctx, 'highpass', 80, .8), l = biq(ctx, 'peaking', 140, .9), m = biq(ctx, 'peaking', 600, .8), r = biq(ctx, 'peaking', 3500, 1.1), a = biq(ctx, 'lowpass', 6000, -2.7), b = biq(ctx, 'lowpass', 6000, 2.3), o = G(ctx); chainN(h, l, m, r, a, b, o); return { in: h, out: o, set(p) { const C = CABS[p.md], k = Math.pow(2, (.5 - p.mic) * 1.3); soft(h.frequency, C[0], ctx); soft(l.frequency, C[1], ctx); soft(l.gain, C[2] + p.low, ctx); soft(m.frequency, C[3], ctx); soft(m.gain, C[4], ctx); soft(r.frequency, C[5], ctx); soft(r.gain, C[6] * (1.4 - p.mic * 1.4), ctx); soft(a.frequency, C[7] * k, ctx); soft(b.frequency, C[7] * k, ctx); soft(o.gain, db2g(p.out), ctx); } }; } },
  util: { n: '工具', hint: '調整增益與立體聲寬度，或切換單聲道、左右對調與反相。寬度 0% 是單聲道，100% 是原樣。', params: [volP('gain', '增益', 0), pct('wid', '寬度', 1, 0, 2), pr('md', '聲道', 0, 0, 'st', { o: [['st', '立體聲'], ['mono', '單聲道'], ['l', '只用左'], ['r', '只用右'], ['swap', '左右對調']] }), pr('ph', '反相', 0, 0, 'off', { o: [['off', '關'], ['l', '左'], ['r', '右'], ['lr', '左右']] })],
    make(ctx) { const i = two(G(ctx)), s = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2), g = [0, 1, 2, 3].map(() => G(ctx, 0)), o = G(ctx); i.connect(s); g.forEach((n, k) => { s.connect(n, k & 1); n.connect(m, 0, k >> 1); }); m.connect(o); return { in: i, out: o, set(p) { const a = (1 + p.wid) / 2, b = (1 - p.wid) / 2, M = { st: [a, b, b, a], mono: [.5, .5, .5, .5], l: [1, 0, 1, 0], r: [0, 1, 0, 1], swap: [b, a, a, b] }[p.md]; g.forEach((n, k) => soft(n.gain, M[k] * (p.ph.includes(k >> 1 ? 'r' : 'l') ? -1 : 1), ctx)); soft(o.gain, db2g(p.gain), ctx); } }; } },
  rep: { n: '節奏重複', wk: 1, hint: '每隔一段時間抓住一小段聲音，快速重複播放。只在播放時作用。', params: [pr('int', '間隔', 0, 0, '4', { o: [['1', '1 拍'], ['2', '2 拍'], ['4', '4 拍'], ['8', '8 拍'], ['16', '16 拍']] }), pr('pos', '從第幾拍', 0, 0, '3', { o: [['0', '1'], ['1', '2'], ['2', '3'], ['3', '4']] }), pr('grid', '重複單位', 0, 0, '0.25', { get o() { return RATES.filter(r => +r[0] <= 1 && r[0] !== '0.75'); } }), pr('len', '持續', 0, 0, '1', { o: [['0.5', '半拍'], ['1', '1 拍'], ['2', '2 拍'], ['4', '4 拍']] }), pct('ch', '機率', 1), pct('dec', '衰減', 0, 0, .9), pr('pit', '每次降調', 0, 12, 0, { st: 1, u: 'st' }), pr('md', '模式', 0, 0, 'ins', { o: [['ins', '取代原聲'], ['add', '疊加']] })],
    make: wk('fx-rep', (x, ctx) => {
      const set = x.set; let cnt = 0; x.set = (p, bpm) => set({ ...p, spb: 60 / bpm }, bpm);
      x.tick = (t, gb) => { const p = x.p, n = +p.int; if (x.n && Math.abs(gb % n - +p.pos % n) < EPS && Math.random() < p.ch) x.n.parameters.get('trig').setValueAtTime(++cnt, t); };
      x.reset = () => { cnt = 0; if (x.n) { const q = x.n.parameters.get('trig'); q.cancelScheduledValues(0); q.setValueAtTime(0, ctx.currentTime); } }; return x;
    }) },
  shift: { n: '移頻', wk: 1, hint: '把所有頻率加上或減去固定的赫茲數，破壞泛音關係，產生金屬、鐘聲般的音色。數值很小時像緩慢的相位掃動。', params: [pr('md', '模式', 0, 0, 'ring', { o: [['ring', '環形調變'], ['up', '往上移'], ['down', '往下移']] }), hz('f', '頻率', .1, 4000, 220), pct('mix', '乾濕', .5)], make: wk('fx-shift') },
  reso: { n: '共鳴器', wk: 1, hint: '像對著一組調好音的弦發聲，讓鼓或雜音也帶有音高。', params: [pr('note', '根音', 24, 84, 48, { st: 1, note: 1 }), pr('md', '和弦', 0, 0, 'fifth', { o: [['one', '單一音'], ['oct', '八度'], ['fifth', '五度與八度'], ['maj', '大三和弦'], ['min', '小三和弦'], ['m7', '小七和弦']] }), sec('dec', '衰減', .1, 8, 1.2), pct('tone', '明亮度', .6), pct('mix', '乾濕', .5)], make: wk('fx-reso') },
});
/* 各款音箱：低切、箱體共鳴（頻率、增益）、中頻凹陷、清晰度、高切 */
const CABS = { c112: [95, 170, 3, 500, -2, 2800, 5, 4800], c212: [80, 140, 2, 600, -3, 3400, 6, 5800], c412: [70, 110, 5, 450, -4, 2500, 5, 4400], bass: [40, 75, 4, 500, -3, 1800, 2, 3200] };
/* 素材庫與選單的分組順序 */
const FXG = { 等化與濾波: ['eq', 'eq8', 'deq', 'filter', 'env'], 動態: ['comp', 'lim', 'gate', 'trans', 'duck'], 失真與質感: ['sat', 'dist', 'crush', 'cab', 'vinyl'], 調變: ['chorus', 'phaser', 'flanger', 'vib', 'pan'], 空間: ['delay', 'tape', 'reverb'], 工具與特效: ['util', 'rep', 'shift', 'reso'] };
{ const o = { ...FX }; for (const k in FX) delete FX[k]; for (const g in FXG) for (const k of FXG[g]) { FX[k] = o[k]; FX[k].sub = g; } Object.assign(FX, o); }
for (const k in FX) { const mk = FX[k].make; FX[k].make = c => { const x = mk(c), set = x.set; let done; x.set = (p, bpm) => { if (done || SOFT) return set(p, bpm); done = INIT = true; try { set(p, bpm); } finally { INIT = false; } }; return x; }; }

/* ───── MIDI 效果 ───── */
const HARM = [['0', '無'], ['2', '上三度'], ['3', '上四度'], ['4', '上五度'], ['5', '上六度'], ['7', '上八度'], ['-2', '下三度'], ['-3', '下四度'], ['-4', '下五度'], ['-5', '下六度'], ['-7', '下八度']];
/* 五聲、藍調與半音階沒有七個音級，改用相近的大調或小調來算度數 */
const seven = (p, P) => { const [r, S] = scaleOf(p, P), t = p.type === 'proj' ? P.scale.type : p.type; return [r, S.length === 7 ? S : SCALES[/^(pmin|blues)$/.test(t) ? 'minor' : 'major'][1]]; };
const degree = (q, d, r, S) => { let x = ((q - r) % 12 + 12) % 12, i = S.length - 1; while (S[i] > x) i--; const n = i + d, o = Math.floor(n / 7); return q - x + S[n - o * 7] + o * 12; };
/* 連打：把長度 d 的音切成一個個短音。rate 是開頭的間隔，end 是結尾的間隔 */
function rollHits(d, p) { const o = [], a = +p.rate, b = +p.end || a; for (let t = 0; t < d - .01 && o.length < 256;) { const x = t / d, st = a * Math.pow(b / a, x); o.push([t, Math.min(st * p.gate, d - t), x]); t += st; } return o; }
Object.assign(MFX, {
  harm: { n: '調內和聲', hint: '依音階加上和聲，不會跑出調外。選「跟隨專案」時使用曲子目前的調性，這裡的根音不作用。', params: [pr('h1', '和聲 1', 0, 0, '2', { o: HARM }), pr('h2', '和聲 2', 0, 0, '0', { o: HARM }), pr('type', '音階', 0, 0, 'proj', { get o() { return SCALE_O(); } }), pr('root', '根音', 0, 0, '0', { get o() { return NOTE.map((n, i) => [String(i), n]); } }), pct('vel', '力度', .8, .1)],
    map(e, p, P) { const [r, S] = seven(p, P); return [e, ...[...new Set([+p.h1, +p.h2])].filter(Boolean).map(d => ({ ...e, p: degree(e.p, d, r, S), v: vel(e.v * p.vel) }))]; } },
  human: { n: '人性化', hint: '讓每個音的時間、力度與長度有些微誤差，聽起來像真人彈奏。時間是最多提早或延後多少。', params: [pr('tm', '時間', 0, 40, 10, { st: 1, u: 'ms' }), pr('ve', '力度', 0, 40, 10, { st: 1 }), pct('ln', '長度', .1, 0, .5)],
    map(e, p, P) { const R = () => Math.random() * 2 - 1, live = e.d === Infinity; return [{ ...e, s: live ? e.s : e.s + R() * p.tm / 1000 * P.bpm / 60, v: vel(e.v + R() * p.ve), d: live ? e.d : Math.max(.03, e.d * (1 + R() * p.ln)) }]; } },
  prob: { n: '機率', hint: '每個音有一定機率不發聲，讓重複的片段每次都有變化。', params: [pct('ch', '發聲機率', .7), pr('keep', '一定保留', 0, 0, 'bar', { o: [['no', '無'], ['bar', '小節開頭'], ['beat', '每拍開頭']] })],
    map(e, p, P) { const n = p.keep === 'bar' ? P.sig : 1, x = e.s % n; return p.keep !== 'no' && e.d < Infinity && Math.min(x, n - x) < .02 || Math.random() < p.ch ? [e] : []; } },
  roll: { n: '連打', hint: '把長音切成連續快速的重複音，可以越打越快、漸強或漸弱。現場彈奏時按住就會一直連打，力度與速度維持不變。', params: [pr('rate', '速率', 0, 0, '0.25', { o: RATES }), pr('end', '結尾速率', 0, 0, '0', { get o() { return [['0', '不變'], ...RATES]; } }), pct('dyn', '漸強漸弱', 0, -1), pct('gate', '音長', .8, .05)],
    map(e, p) { return rollHits(e.d, p).map(([t, d, x]) => ({ ...e, s: e.s + t, d: Math.max(.02, d), v: vel(e.v * (p.dyn > 0 ? 1 - p.dyn * .9 * (1 - x) : 1 + p.dyn * .9 * x)), sw: t ? false : e.sw })); } },
  nudge: { n: '音符延遲', hint: '整軌往後或往前一點點。鼓稍微提早會更有衝勁，稍微延後會更慵懶。現場彈奏時只能延後。', params: [pr('ms', '時間', -40, 200, 0, { st: 1, u: 'ms' })],
    map: (e, p, P) => [{ ...e, s: e.s + (e.d === Infinity ? Math.max(0, p.ms) : p.ms) / 1000 * P.bpm / 60 }] },
  mono: { n: '單音', hint: '同時只發出一個音，新的音會切斷前一個。適合貝斯與主奏。', params: [pr('pri', '優先', 0, 0, 'last', { o: [['last', '最新的音'], ['high', '最高的音'], ['low', '最低的音']] })],
    /* 有狀態：st.cur 是正在響的音。mo 標記同一個音衍生出來的事件，發聲時切斷其他標記的音 */
    run(st, evs, p, live) {
      const g = p.pri === 'low' ? -1 : 1, by = new Map(), out = []; for (const e of evs) { const k = Math.round(e.s * 1e4), o = by.get(k); if (!o || (e.p - o.p) * g > 0) by.set(k, e); }
      for (const e of [...by.values()].sort((a, b) => a.s - b.s)) { const c = st.cur, on = c && (live ? c.e === Infinity : c.e < Infinity && c.e > e.s + EPS && c.s < e.s - EPS); if (p.pri !== 'last' && on && (c.p - e.p) * g > 0) continue; const mo = st.cur = { p: e.p, s: e.s, e: e.s + e.d }; out.push({ ...e, mo }); } return out;
    } },
});
MPRE.push(['和聲：上三度與上五度', 'harm', { h1: '2', h2: '4' }], ['連打：漸強小鼓滾奏', 'roll', { rate: '0.125', dyn: .85 }], ['連打：越來越快', 'roll', { rate: '0.5', end: '0.125', dyn: .4 }], ['人性化：輕微', 'human', { tm: 6, ve: 6, ln: .05 }]);
