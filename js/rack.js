'use strict';
/* 經典硬體效果：聲音處理的參數。逐取樣運算在 fxproc.js 後半，面板外觀在 rackui.js。
   機種是依公開資料重做的同類電路行為，名稱與外觀都是自己設計的，不是任何廠牌的產品 */
const oo = (...L) => ({ o: L.map(x => Array.isArray(x) ? x : [x, x]) }), sl = (k, n, d, ...L) => pr(k, n, 0, 0, d, oo(...L)), num = (k, n, a, b, d, m) => pr(k, n, a, b, d, m || {});
const ONOFF = [['off', '關'], ['on', '開']];
/* 需要專案調性與速度的效果，把它們一起送進處理器 */
const rk = (name, ext) => wk(name, x => { const set = x.set; x.set = (p, bpm, P) => { if (P) x.P = P; set(ext ? { ...p, ...ext(p, bpm, x.P) } : p, bpm); }; return x; });
/* 踏板的預設順序。實際順序存成文字放在參數 ord 裡，拖曳後改變；內容不完整時補回預設 */
const PEDALS = ['wah', 'comp', 'od', 'fuzz', 'phase', 'chor', 'dly', 'verb'], pedOrd = p => { const L = String(p.ord || '').split(',').filter((k, i, a) => PEDALS.includes(k) && a.indexOf(k) === i); return L.concat(PEDALS.filter(k => !L.includes(k))); };
const RACKFX = {
  fet: { n: 'FET 壓縮器', hint: '反應極快的壓縮器，鼓與人聲會更往前、更有衝勁。推高輸入就壓得更多。「全按」是把四個比率同時按下的爆裂音色。',
    params: [dB('in', '輸入', -20, 30, 6), dB('out', '輸出', -30, 18, -4), num('at', '起音', 1, 7, 4), num('re', '釋放', 1, 7, 5), sl('ra', '比率', '4', '4', '8', '12', '20', ['all', '全按']), pct('mix', '乾濕', 1)], make: rk('fx-fet') },
  opto: { n: '光學壓縮器', hint: '用光敏元件控制音量，壓得柔順自然。適合人聲、貝斯，只要轉一個旋鈕。',
    params: [num('pk', '壓縮量', 0, 100, 40, { st: 1 }), dB('gain', '增益', 0, 40, 4), sl('md', '模式', 'comp', ['comp', '壓縮'], ['lim', '限幅']), pct('hf', '高頻感應', 0), pct('mix', '乾濕', 1)], make: rk('fx-opto') },
  mu: { n: '真空管壓縮器', hint: '壓得越多、比率越高，動作圓滑又帶有真空管的厚度。放在主軌能把整首歌黏在一起。',
    params: [dB('in', '輸入', -12, 18, 0), dB('th', '臨界值', -40, 0, -20), sl('tc', '時間常數', '2', ...['1', '2', '3', '4', '5', '6'].map(k => [k, '時間 ' + k])), hz('sc', '低頻不觸發', 20, 300, 20), dB('out', '輸出', -18, 18, 2), pct('mix', '乾濕', 1)], make: rk('fx-mu') },
  tubeq: { n: '被動式等化器', hint: '同一個低頻可以同時加強和衰減，低音會更厚但不混濁，這是它最有名的用法。只是通過也會有真空管的溫暖。',
    params: [sl('lf', '低頻', '60', ['20', '20 Hz'], ['30', '30 Hz'], ['60', '60 Hz'], ['100', '100 Hz']), num('lb', '低頻加強', 0, 10, 0), num('la', '低頻衰減', 0, 10, 0), sl('hf', '高頻', '8', ['3', '3 kHz'], ['4', '4 kHz'], ['5', '5 kHz'], ['8', '8 kHz'], ['10', '10 kHz'], ['12', '12 kHz'], ['16', '16 kHz']), num('bw', '頻寬', 0, 10, 5), num('hb', '高頻加強', 0, 10, 0), sl('af', '高頻衰減點', '10', ['5', '5 kHz'], ['10', '10 kHz'], ['20', '20 kHz']), num('ha', '高頻衰減', 0, 10, 0), pct('dr', '真空管', .2), volP('out', '輸出', 0)], make: rk('fx-tubeq') },
  strip: { n: '混音台通道', hint: '大型混音台的一整條通道：高低切、四段等化、壓縮與噪音閘，一次處理完一軌。',
    params: [hz('hp', '低切', 16, 350, 16), hz('lp', '高切', 3000, 22000, 22000), hz('hf', '高頻', 1500, 16000, 8000), dB('hg', '高頻增益', -15, 15, 0), hz('mf', '中高頻', 600, 7000, 3000), dB('mg', '中高頻增益', -15, 15, 0), num('mq', '中高頻寬窄', .5, 4, 1.2), hz('nf', '中低頻', 200, 2500, 500), dB('ng', '中低頻增益', -15, 15, 0), num('nq', '中低頻寬窄', .5, 4, 1.2), hz('lf', '低頻', 30, 450, 100), dB('lg', '低頻增益', -15, 15, 0), dB('th', '壓縮臨界值', -40, 10, 10), pr('ra', '壓縮比率', 1, 20, 3, { u: ':1', log: 1 }), sec('re', '壓縮釋放', .05, 4, .2), dB('gt', '噪音閘', -80, 0, -80), volP('out', '輸出', 0)], make: rk('fx-strip') },
  vox: { n: '人聲通道', hint: '錄音室的人聲處理全放在一台：真空管前級、低切、壓縮、消齒音與等化。',
    params: [dB('gain', '前級增益', -10, 30, 0), pct('dr', '真空管', .25), sl('lc', '低切', '80', ['0', '平直'], ['80', '80 Hz'], ['120', '120 Hz']), dB('th', '壓縮臨界值', -50, 0, -18), sl('at', '起音', 'mf', ['s', '慢'], ['ms', '中慢'], ['m', '中'], ['mf', '中快'], ['f', '快']), sec('re', '釋放', .05, 2, .3), hz('df', '齒音頻率', 3000, 12000, 6500), pct('ds', '消齒音', .2), dB('lo', '厚度', -10, 10, 0), dB('mid', '鼻音', -10, 10, 0), dB('pre', '清晰度', -10, 10, 2), dB('air', '空氣感', -10, 10, 2), volP('out', '輸出', 0)], make: rk('fx-vox') },
  tune: { n: '自動校音', hint: '把人聲或單音旋律拉到正確的音高。速度調到 0 就是招牌的機械人聲，20–50 毫秒較自然。只適合一次一個音的聲音，會有約 10–20 毫秒的延遲。',
    params: [pr('type', '音階', 0, 0, 'proj', { get o() { return [...SCALE_O(), ['chromatic', '半音階']]; } }), pr('root', '根音', 0, 0, '0', { get o() { return NOTE.map((n, i) => [String(i), n]); } }), num('sp', '速度', 0, 200, 20, { st: 1, u: 'ms' }), pct('hu', '人性化', .2), num('tr', '移調', -12, 12, 0, { st: 1, u: 'st' }), pct('mix', '乾濕', 1)],
    make: rk('fx-tune', (p, bpm, P) => { const [r, S] = p.type === 'proj' && !P ? [0, SCALES.chromatic[1]] : scaleOf(p, P); return { mask: Array.from({ length: 12 }, (_, i) => S.includes(((i - r) % 12 + 12) % 12) ? 1 : 0) }; }) },
  amp: { n: '吉他音箱頭', hint: '真空管吉他音箱，連同喇叭與麥克風。拖曳麥克風可以改變收音位置：靠近中心較亮，往外較暗。',
    params: [sl('md', '機型', 'cl', ['cl', '清亮'], ['br', '英式'], ['hi', '高增益']), num('gain', '增益', 0, 10, 4), num('ba', '低音', 0, 10, 5), num('mi', '中音', 0, 10, 5), num('tr', '高音', 0, 10, 5), num('pr', '臨場', 0, 10, 4), num('rv', '彈簧殘響', 0, 10, 2), pct('mic', '麥克風位置', .3), dB('out', '輸出', -30, 12, 0)], make: rk('fx-amp') },
  echo: { n: '三磁頭回聲機', hint: '一圈磁帶經過三個放音頭，再加上彈簧殘響。轉動模式旋鈕選擇磁頭的組合，強度調高會不斷累積成漩渦。',
    params: [sl('md', '模式', '4', ['1', '磁頭 1'], ['2', '磁頭 2'], ['3', '磁頭 3'], ['4', '磁頭 2+3'], ['5', '磁頭 1＋殘響'], ['6', '磁頭 2＋殘響'], ['7', '磁頭 3＋殘響'], ['8', '磁頭 1+2＋殘響'], ['9', '磁頭 2+3＋殘響'], ['10', '磁頭 1+3＋殘響'], ['11', '全部＋殘響'], ['12', '只有殘響']), pr('rate', '間隔', 60, 400, 180, { u: 'ms', log: 1, st: 1 }), pr('sy', '對拍', 0, 0, 'on', { o: ONOFF }), pct('fb', '強度', .4, 0, 1.1), pct('ev', '回聲音量', .5), pct('rv', '殘響音量', .3), dB('ba', '低音', -12, 12, 0), dB('tr', '高音', -12, 12, 0), pct('wow', '飄動', .3)], make: rk('fx-echo', (p, bpm) => ({ spb: 60 / bpm })) },
  rotary: { n: '旋轉喇叭', hint: '高音號角與低音鼓各自旋轉，電風琴與吉他的經典音色。切換快慢時會像真的馬達一樣慢慢加速。',
    params: [sl('sp', '轉速', 'slow', ['off', '停止'], ['slow', '慢'], ['fast', '快']), pct('dr', '驅動', .25), pct('ac', '加速快慢', .5), pct('bal', '號角與低音鼓', .5), pct('mic', '麥克風距離', .4), pct('wid', '立體寬度', .8), pct('mix', '乾濕', 1)], make: rk('fx-rotary') },
  chamber: { n: '殘響室', hint: '把聲音放進真實的空間裡再收回來。選擇房間，再把麥克風拉遠或拉近。',
    params: [sl('rm', '房間', 'wood', ['wood', '木造錄音室'], ['tile', '石牆殘響室'], ['hall', '大教堂']), pct('mic', '麥克風距離', .4), pr('dec', '殘響長度', .3, 3, 1, { u: '×', log: 1 }), num('pd', '預延遲', 0, 200, 10, { st: 1, u: 'ms' }), hz('lc', '低切', 20, 800, 120), hz('hc', '高切', 1500, 20000, 9000), pct('wid', '寬度', 1, 0, 1.5), pct('mix', '乾濕', .3)], make: rk('fx-chamber') },
  reel: { n: '盤式磁帶機', hint: '讓聲音像錄在磁帶上：低頻更飽滿，尖銳的瞬間變圓潤。帶速越慢，音色越暗、越有味道。',
    params: [sl('sp', '帶速', '15', ['7', '7.5 ips'], ['15', '15 ips'], ['30', '30 ips']), dB('in', '錄音電平', -12, 24, 6), pct('bias', '偏壓', .5), pct('bump', '低頻隆起', .5), pct('wow', '抖動', .2), pct('no', '底噪', 0), volP('out', '輸出', 0)], make: rk('fx-reel') },
  board: { n: '效果踏板組', hint: '八顆踏板排在一塊板子上：哇音、延音、過載、法茲、相位、合唱、延遲、殘響。點一下踏板開關，左右拖曳踏板可以改變順序，聲音由左到右經過。燈亮的才有作用。',
    params: [sl('w1', '哇音', 'off', ...ONOFF), sl('wm', '哇音模式', 'ped', ['ped', '手動'], ['auto', '自動']), pct('wp', '哇音位置', .5), sl('c1', '延音', 'off', ...ONOFF), pct('cs', '延音強度', .5), pct('cv', '延音音量', .5), sl('o1', '過載', 'off', ...ONOFF), pct('od', '過載驅動', .4), pct('ot', '過載音色', .5), pct('ov', '過載音量', .5), sl('f1', '法茲', 'off', ...ONOFF), pct('fd', '法茲延音', .6), pct('ft', '法茲音色', .5), pct('fv', '法茲音量', .5),
      sl('p1', '相位', 'off', ...ONOFF), pr('pr', '相位速率', .05, 8, .5, { u: 'Hz', log: 1 }), pct('pd', '相位深度', .6), sl('h1', '合唱', 'off', ...ONOFF), pr('hr', '合唱速率', .1, 6, .8, { u: 'Hz', log: 1 }), pct('hd', '合唱深度', .5), sl('d1', '延遲', 'on', ...ONOFF), pr('dt', '延遲時間', 40, 800, 340, { u: 'ms', log: 1, st: 1 }), pct('df', '延遲回授', .35, 0, 1.05), pct('dm', '延遲混合', .25), sl('r1', '殘響', 'off', ...ONOFF), pr('rt', '殘響長度', .4, 6, 1.8, { u: 's', log: 1 }), pct('rm', '殘響混合', .3)],
    init: p => { p.ord = PEDALS.join(); }, make: ctx => boardMake(ctx) },
};

for (const k in RACKFX) { RACKFX[k].rack = 1; RACKFX[k].wk = k === 'board' ? 0 : 1; RACKFX[k].sub = '經典硬體'; }
FXG['經典硬體'] = Object.keys(RACKFX);
{ const g = { 經典硬體: FXG['經典硬體'], ...FXG }, o = { ...RACKFX, ...FX }; for (const k in FXG) delete FXG[k]; Object.assign(FXG, g); for (const k in FX) delete FX[k]; for (const g in FXG) for (const k of FXG[g]) FX[k] = o[k]; Object.assign(FX, o); }
/* 面板上的預設組合 */
const RKP = {
  fet: [['人聲靠前', { in: 10, at: 3, re: 6, ra: '4', out: -6 }], ['鼓組爆裂', { in: 18, at: 2, re: 7, ra: 'all', out: -12, mix: .5 }], ['小鼓衝勁', { in: 12, at: 1.5, re: 6, ra: '8', out: -7 }], ['貝斯穩定', { in: 9, at: 4, re: 5, ra: '4', out: -5 }]],
  opto: [['溫柔人聲', { pk: 45, gain: 8, md: 'comp' }], ['穩定貝斯', { pk: 55, gain: 10, md: 'comp', hf: 0 }], ['明顯壓縮', { pk: 75, gain: 16, md: 'lim' }]],
  mu: [['主軌黏合', { th: -18, tc: '5', in: 0, out: 1, sc: 90 }], ['鼓組匯流', { th: -22, tc: '1', in: 3, out: 1, sc: 60 }], ['溫暖上色', { th: -30, tc: '3', in: 6, out: -2, mix: .6 }]],
  tubeq: [['緊實低音', { lf: '60', lb: 5, la: 4 }], ['空氣感', { hf: '16', hb: 4, bw: 8 }], ['人聲清晰', { hf: '10', hb: 3, bw: 6, lf: '100', la: 3 }], ['去除刺耳', { af: '10', ha: 4 }]],
  strip: [['小鼓', { hp: 90, lg: 3, lf: 180, mg: 4, mf: 4500, hg: 3, th: -14, ra: 4, re: .15 }], ['大鼓', { lg: 5, lf: 60, ng: -5, nf: 350, mg: 4, mf: 3500, th: -12, ra: 4 }], ['人聲', { hp: 100, ng: -3, nf: 300, mg: 3, mf: 3000, hg: 3, hf: 10000, th: -20, ra: 3, re: .3 }], ['電話', { hp: 350, lp: 3000, mg: 6, mf: 1500 }]],
  vox: [['流行主唱', { th: -22, at: 'mf', pre: 3, air: 4, ds: .35, lc: '80' }], ['溫暖口白', { lo: 3, pre: 1, air: 1, th: -24, at: 'm', dr: .4 }], ['饒舌', { th: -28, at: 'f', re: .15, pre: 4, mid: -2, lc: '120' }]],
  tune: [['自然修正', { sp: 40, hu: .4 }], ['流行緊實', { sp: 15, hu: .15 }], ['機械人聲', { sp: 0, hu: 0 }]],
  amp: [['清亮節奏', { md: 'cl', gain: 3, tr: 6, rv: 3 }], ['藍調微破', { md: 'br', gain: 5, mi: 6 }], ['英式搖滾', { md: 'br', gain: 8, mi: 7, tr: 6, ba: 4 }], ['重金屬', { md: 'hi', gain: 8, mi: 4, ba: 6, tr: 6, pr: 6, rv: 0 }]],
  echo: [['復古撥弦', { md: '1', rate: 110, sy: 'off', fb: .15, ev: .5 }], ['雷鬼回聲', { md: '9', fb: .65, ev: .6, tr: -4 }], ['三頭節奏', { md: '11', fb: .4, ev: .5 }], ['無限漩渦', { md: '4', fb: 1.02, ev: .4, wow: .5 }]],
  rotary: [['慢速教堂', { sp: 'slow', dr: .1 }], ['快速搖滾', { sp: 'fast', dr: .5 }], ['人聲迷幻', { sp: 'slow', mix: .6, wid: 1 }]],
  chamber: [['鼓的房間', { rm: 'wood', mic: .5, dec: .8, mix: .3 }], ['經典人聲', { rm: 'tile', mic: .5, pd: 30, mix: .25 }], ['大教堂', { rm: 'hall', mic: .8, pd: 40, mix: .4 }]],
  reel: [['主軌修飾', { sp: '30', in: 3, bump: .4, wow: .05 }], ['溫暖鼓組', { sp: '15', in: 10, bump: .7 }], ['老舊錄音', { sp: '7', in: 14, wow: .7, no: .5, bias: .7 }]],
  board: [['放克哇音', { w1: 'on', wm: 'auto', c1: 'on', o1: 'off', d1: 'off', p1: 'on', pr: .35, pd: .4 }], ['藍調獨奏', { o1: 'on', od: .55, ot: .5, d1: 'on', dt: 380, dm: .2, r1: 'on', rm: .2 }], ['迷幻法茲', { o1: 'off', f1: 'on', fd: .75, p1: 'on', pr: .25, pd: .75, d1: 'on', dt: 460, df: .5, dm: .3 }], ['夢幻清音', { c1: 'on', o1: 'off', h1: 'on', hr: .6, hd: .6, d1: 'on', dt: 420, df: .45, dm: .35, r1: 'on', rt: 4, rm: .45 }], ['80 年代清音', { c1: 'on', cs: .7, o1: 'off', h1: 'on', hr: 1.1, hd: .7, d1: 'on', dt: 250, df: .2, dm: .15, r1: 'on', rt: 1.6, rm: .25 }]],
};

/* ───── 踏板組的聲音 ─────
   全部用瀏覽器內建的節點組成，不用 AudioWorklet：只要專案裡有一個 worklet，整首歌就會改到另一條執行緒上運算，較容易斷音。
   踏板第一次打開才建立，關掉後拆離；延遲與殘響關掉時只停止送入，尾音自然收完 */
/* 數值沒變就不重設，免得播放自動化時一直重算 */
const ps = (q, v, ctx) => { if (q.pv !== v) { q.pv = v; soft(q, v, ctx); } };
const pdCurve = {}, pdShape = (ctx, k, f, S, os) => {   // 輸入範圍 ±S 的曲線
  const w = ctx.createWaveShaper(), g = G(ctx, 1 / S), N = 16384; w.curve = pdCurve[k] ||= Float32Array.from({ length: N + 1 }, (_, i) => f((i / N * 2 - 1) * S)); w.oversample = os || 'none'; g.connect(w); return { in: g, out: w };
};
const pdQ = q => 20 * Math.log10(q), pdLv = v => (v * 2) ** 2, pdAbs = ctx => pdShape(ctx, 'abs', Math.abs, 1);
/* 噪音閘：破音會把樂器的底噪一起放大，所以沒在彈的時候收掉。約 -60 dB 以下關閉，彈下去立刻打開 */
const pdGate = ctx => {
  const g = G(ctx), v = G(ctx, 0), a = pdAbs(ctx), l = biq(ctx, 'lowpass', 14, pdQ(.5)), s = pdShape(ctx, 'gate', x => { const q = clamp((x * 1000 - .55) / 1.2, 0, 1); return q * q * (3 - 2 * q); }, .002); const m = G(ctx); m.channelCount = 1; m.channelCountMode = 'explicit';
  g.connect(v); chainN(g, m, a.in); chainN(a.out, l, s.in); s.out.connect(v.gain); return { in: g, out: v };
};
/* 打散聲音：左右互相加減並延遲一邊，總能量不變，也沒有回授迴圈。
   不要用節點搭「回授式全通」或讓延遲線互相回授：瀏覽器處理迴圈時延遲會隨機多 128 個取樣，某些和弦會被放大十幾分貝以上 */
const pdDif = (ctx, l, r, T) => { for (const t of T) { const d = ctx.createDelay(.1), a = G(ctx, Math.SQRT1_2), b = G(ctx, Math.SQRT1_2), v = G(ctx, -1); d.delayTime.value = t; r.connect(d); l.connect(a); d.connect(a); l.connect(b); d.connect(v).connect(b); l = a; r = b; } return [l, r]; };
/* 殘響的後段：八條各自獨立的回授延遲，左右用不同正負號混合再打散 */
const pdMix = (ctx, L, out) => { const [l, r] = [0, 1].map(c => { const n = G(ctx, Math.SQRT1_2); L.forEach((x, k) => x.connect(G(ctx, (c ? k ^ k >> 1 : k >> 1) & 1 ? -1 : 1)).connect(n)); return n; }); pdDif(ctx, l, r, [.0053, .0097, .0171]).forEach((n, c) => n.connect(out, 0, c)); };
const PDL = {
  wah(ctx) {
    const i = G(ctx), o = G(ctx), f = biq(ctx, 'bandpass', 340, 4.75), w = G(ctx, 8), d = G(ctx, .06), man = ctx.createConstantSource(), sum = G(ctx), a = pdAbs(ctx), m = G(ctx), lp = biq(ctx, 'lowpass', 7, pdQ(.5)), sen = G(ctx, 0), lim = pdShape(ctx, 'pos', x => clamp(x, 0, 1), 1), an = ctx.createAnalyser(); an.fftSize = 32;
    m.channelCount = 1; m.channelCountMode = 'explicit'; chainN(i, f, w, o); i.connect(d).connect(o); man.offset.value = 0; man.start(); man.connect(sum); chainN(i, m, a.in); chainN(a.out, lp, sen, lim.in); lim.out.connect(sum); sum.connect(G1(ctx, 3267, f.detune)); lim.out.connect(an); const b = new Float32Array(32);
    return { in: i, out: o, set(p) { const au = p.wm === 'auto'; ps(w.gain, au ? 4.6 : 8, ctx); ps(man.offset, au ? 0 : p.wp, ctx); ps(sen.gain, au ? 6.8 : 0, ctx); ps(f.Q, au ? 4.75 : 5.5 - p.wp * 1.5, ctx); }, m() { an.getFloatTimeDomainData(b); return b[31]; }, kill() { man.stop(); } };
  },
  comp(ctx) {
    const n = pdGate(ctx), c = ctx.createDynamicsCompressor(), g = G(ctx), s = pdShape(ctx, 'soft', x => Math.tanh(x * 1.2) / 1.2, 3, '2x'); c.ratio.value = 6; c.knee.value = 0; c.attack.value = .004; c.release.value = .22; chainN(n.out, c, g, s.in);
    return { in: n.in, out: s.out, set(p) { const t = -20 - p.cs * 26; ps(c.threshold, t, ctx); ps(g.gain, dg2(5 + p.cs * 17 + .6 * t * (1 - 1 / 6)) * pdLv(p.cv), ctx); } };   /* 內建壓縮器會自動補音量，先扣掉再加自己的 */
  },
  od(ctx) {
    const n = pdGate(ctx), h = biq(ctx, 'highpass', 720, pdQ(.5)), g = G(ctx), s = pdShape(ctx, 'od', x => Math.tanh(x) * .55, 8, '4x'), d = pdShape(ctx, 'thru', x => x, 4, '4x'), t = biq(ctx, 'lowpass', 2500, pdQ(.6)), o = G(ctx); chainN(n.in, d.in); chainN(n.out, h, g, s.in); d.out.connect(t); s.out.connect(t); t.connect(o);
    return { in: n.in, out: o, set(p) { ps(g.gain, 2.5 * 40 ** p.od, ctx); ps(t.frequency, 900 * 8 ** p.ot, ctx); ps(o.gain, pdLv(p.ov) * (1 - p.od * .35) * 1.5, ctx); } };
  },
  fuzz(ctx) {
    const n = pdGate(ctx), h = biq(ctx, 'highpass', 70, -3), g = G(ctx), s = pdShape(ctx, 'fuzz', x => Math.tanh(3.2 * Math.tanh(x + .06)) - Math.tanh(3.2 * Math.tanh(.06)), 6, '4x'), k = biq(ctx, 'highpass', 20, -3), l = biq(ctx, 'lowpass', 420, pdQ(.5)), u = biq(ctx, 'highpass', 1100, pdQ(.5)), a = G(ctx), b = G(ctx), o = G(ctx), c = biq(ctx, 'lowpass', 7500, pdQ(.6)); chainN(n.out, h, g, s.in); chainN(s.out, k, l, a, o); chainN(k, u, c, b, o);
    return { in: n.in, out: o, set(p) { ps(g.gain, 3 * 60 ** p.fd, ctx); ps(a.gain, (1 - p.ft) * 1.5, ctx); ps(b.gain, p.ft * 1.2, ctx); ps(o.gain, pdLv(p.fv) * .2, ctx); } };
  },
  phase(ctx) {
    const i = G(ctx), o = G(ctx, .68), l = osc(ctx, 'sine', .5), a = G(ctx), F = [0, 1, 2].map(() => biq(ctx, 'allpass', 620, .5)); chainN(i, ...F, o); i.connect(o); l.connect(a); for (const f of F) a.connect(f.detune); l.start();
    return { in: i, out: o, set(p) { put(l.frequency, p.pr, ctx); ps(a.gain, 1200 * (.6 + p.pd * 1.5), ctx); }, kill() { l.stop(); } };
  },
  chor(ctx) {
    const i = G(ctx), o = G(ctx), d = G(ctx, .85), sp = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2), l = osc(ctx, 'sine', .8), w = G(ctx, .7), t = biq(ctx, 'lowpass', 7000, pdQ(.5)); i.channelCount = 2; i.channelCountMode = 'explicit'; i.connect(d).connect(o); i.connect(sp);
    const A = [1, -1].map((s, c) => { const x = ctx.createDelay(.03), g = G(ctx, 0); x.delayTime.value = .0072; l.connect(g).connect(x.delayTime); sp.connect(x, c); x.connect(m, 0, c); return g; }); chainN(m, t, w, o); l.start();
    return { in: i, out: o, set(p) { put(l.frequency, p.hr, ctx); A.forEach((g, c) => ps(g.gain, (c ? -1 : 1) * p.hd * .0026, ctx)); }, kill() { l.stop(); } };
  },
  dly(ctx) {
    const i = G(ctx), s = pdShape(ctx, 'lim', Math.tanh, 4), d = ctx.createDelay(1), h = biq(ctx, 'highpass', 110, pdQ(.6)), l = biq(ctx, 'lowpass', 2900, pdQ(.6)), f = G(ctx, 0), o = G(ctx, 0); chainN(i, s.in); chainN(s.out, d, h, l, f, s.in); l.connect(o);
    return { in: i, out: o, set(p) { const t = SOFT ? SOFT.t : ctx.currentTime; if (this.on) d.delayTime.setTargetAtTime(p.dt / 1000, t, .1); else d.delayTime.value = p.dt / 1000; this.on = true; ps(f.gain, p.df, ctx); ps(o.gain, p.dm * 1.3, ctx); } };
  },
  /* 八條互相回授的延遲：每條出來先變暗、依殘響長度衰減，扣掉總和的四分之一再送回去。前面的全通讓高低頻先後到達，帶一點彈簧味 */
  verb(ctx) {
    const i = G(ctx), o = G(ctx, 0), h = biq(ctx, 'highpass', 160, pdQ(.6)), sp = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2), F = [500, 1100, 2300].map(f => biq(ctx, 'allpass', f, 5)); i.channelCount = 2; i.channelCountMode = 'explicit'; chainN(i, h, ...F, sp); m.connect(o);
    const T = [.0297, .0371, .0411, .0437, .0533, .0613, .0677, .0731], A = T.map((t, k) => { const d = ctx.createDelay(.1), l = biq(ctx, 'lowpass', 5200, pdQ(.5)), f = G(ctx, 0), n = G(ctx), a = G(ctx, .5); d.delayTime.value = t; for (const x of [n, a]) { x.channelCount = 1; x.channelCountMode = 'explicit'; } sp.connect(a, k & 1); chainN(a, n, d, l, f, n); return f; }); pdMix(ctx, A, m);
    return { in: i, out: o, set(p) { A.forEach((f, k) => ps(f.gain, 10 ** (-3 * T[k] / p.rt), ctx)); ps(o.gain, p.rm * 2.2, ctx); } };
  },
};
const G1 = (ctx, v, to) => { const g = G(ctx, v); g.connect(to); return g; }, dg2 = d => 10 ** (d / 20), PDSW = { wah: 'w1', comp: 'c1', od: 'o1', fuzz: 'f1', phase: 'p1', chor: 'h1', dly: 'd1', verb: 'r1' };
function boardMake(ctx) {
  const off = ctx instanceof OfflineAudioContext, I = G(ctx), O = G(ctx), U = {}; let ord = '', dead = false, T, P0;
  /* 每顆踏板：直通與效果兩條路，用短淡化切換 */
  for (const k of PEDALS) { const u = U[k] = { i: G(ctx), o: G(ctx), dry: G(ctx), send: G(ctx, 0), wet: G(ctx, 0), on: false }; u.tail = k === 'dly' || k === 'verb'; u.i.connect(u.dry).connect(u.o); }
  const wire = p => { I.disconnect(); for (const k of PEDALS) U[k].o.disconnect(); let n = I; for (const k of pedOrd(p)) { n.connect(U[k].i); n = U[k].o; } n.connect(O); };
  const flip = (k, on, p) => {
    const u = U[k]; if (!u.x) { if (!on) return; u.x = PDL[k](ctx); const z = INIT; INIT = true; u.x.set(p); INIT = z; u.send.connect(u.x.in); u.x.out.connect(u.wet).connect(u.o); } if (on) u.x.set(p); if (u.on === on) return; u.on = on; clearTimeout(u.t); if (on && !u.live) { u.live = true; u.i.connect(u.send); }
    ps(u.send.gain, on || !u.tail ? 1 : 0, ctx); if (u.tail) ps(u.wet.gain, 1, ctx); else { ps(u.wet.gain, on ? 1 : 0, ctx); ps(u.dry.gain, on ? 0 : 1, ctx); }
    if (!on && !off) u.t = setTimeout(() => { if (!u.on && u.live) { u.live = false; u.i.disconnect(u.send); } }, (SOFT ? Math.max(0, SOFT.t - ctx.currentTime) * 1000 : 0) + 400);
  };
  return { in: I, out: O, get m() { return P0?.wm === 'auto' && U.wah.on ? U.wah.x.m() : 0; }, set(p) {
    if (dead) return; P0 = p; const q = pedOrd(p).join(), z = INIT; if (!ord) INIT = true; if (!ord || off) { if (q !== ord) wire(p); ord = q; }
    else if (q !== ord) { ord = q; const t = ctx.currentTime; O.gain.cancelScheduledValues(t); O.gain.setTargetAtTime(0, t, .006); clearTimeout(T); T = setTimeout(() => { if (dead) return; wire(P0); O.gain.setTargetAtTime(1, ctx.currentTime + .05, .012); }, 60); }   /* 換順序時先短暫收小聲再換，避免爆音 */
    for (const k of PEDALS) flip(k, p[PDSW[k]] === 'on', p); INIT = z;
  }, kill() { dead = true; clearTimeout(T); I.disconnect(); O.disconnect(); for (const k of PEDALS) { clearTimeout(U[k].t); U[k].i.disconnect(); U[k].x?.kill?.(); U[k].x?.out.disconnect(); } } };
}
