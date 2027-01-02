'use strict';
/* 音訊引擎：混音軌、合成音色、效果、排程器。線上播放與離線匯出共用同一套程式。 */
const STEP = 0.125;               // 排程最小單位（拍）
const EPS = 1e-6;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const db2g = d => d <= -60 ? 0 : Math.pow(10, d / 20);
/* 推桿：最底是靜音，最高 +12 dB */
const pos2db = x => x <= 0 ? -60 : 12 - 72 * Math.pow(1 - x, 1.6);
const db2pos = d => 1 - Math.pow((12 - d) / 72, 1 / 1.6);
const cents = hz => 1200 * Math.log2(hz / 440);
const pos2cut = x => 40 * Math.pow(450, x);          // 40 Hz – 18 kHz
const cut2pos = f => Math.log(f / 40) / Math.log(450);

const SAMPLES = new Map();        // id -> {name, buf, bytes}
const bufCache = new WeakMap();   // ctx -> 雜訊與金屬聲緩衝
function noiseBufs(ctx) {
  let c = bufCache.get(ctx); if (c) return c;
  const sr = ctx.sampleRate, mk = (len, f) => { const b = ctx.createBuffer(1, len * sr | 0, sr), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / sr); return b; };
  let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1;
  const fr = [205.3, 304.4, 369.6, 522.7, 540, 800].map(x => x * 1.7);
  c = { noise: mk(2, rnd), metal: mk(2, t => { let v = 0; for (const f of fr) v += (t * f % 1) < .5 ? 1 : -1; return v / 6 * .75 + rnd() * .25; }) };
  bufCache.set(ctx, c); return c;
}
const irCache = new Map();
function impulse(ctx, dec, damp) {
  dec = Math.round(dec * 10) / 10; damp = Math.round(damp * 10) / 10;
  const key = [ctx.sampleRate, dec, damp].join(); if (irCache.has(key)) return irCache.get(key);
  const sr = ctx.sampleRate, n = Math.max(1, dec * sr | 0), b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let s = 7919 * (c + 1), lp = 0;
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647; const x = i / n, k = 1 - damp * (.35 + .6 * x);
      lp += ((s / 1073741823.5 - 1) - lp) * k; d[i] = lp * Math.pow(1 - x, 3.2) * Math.min(1, i / (sr * .004));
    }
  }
  if (irCache.size > 24) irCache.clear();
  irCache.set(key, b); return b;
}

/* 保持音高的時間伸縮（WSOLA）。k = 輸出長度 / 輸入長度 */
const stretchCache = new WeakMap();
function stretched(ctx, buf, k) {
  k = Math.round(k * 1000) / 1000; if (Math.abs(k - 1) < .004) return buf;
  let m = stretchCache.get(buf); if (!m) stretchCache.set(buf, m = new Map());
  if (m.has(k)) return m.get(k);
  const N = 2048, H = N / 2, R = 480, inL = buf.length, outL = Math.ceil(inL * k), out = ctx.createBuffer(buf.numberOfChannels, outL + N, buf.sampleRate);
  const ref = buf.getChannelData(0), ch = [], od = []; for (let c = 0; c < buf.numberOfChannels; c++) { ch.push(buf.getChannelData(c)); od.push(out.getChannelData(c)); }
  const w = new Float32Array(N); for (let i = 0; i < N; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
  let prev = 0;
  for (let o = 0, f = 0; o < outL; o += H, f++) {
    let a = Math.round(o / k);
    if (f) {
      const nat = prev + H; let best = -Infinity, bo = 0;
      for (let d = -R; d <= R; d += 12) { let s = 0; for (let i = 0; i < H; i += 16) s += (ref[a + d + i] || 0) * (ref[nat + i] || 0); if (s > best) { best = s; bo = d; } }
      a += bo;
    }
    for (let c = 0; c < ch.length; c++) { const x = ch[c], y = od[c]; for (let i = 0; i < N; i++) { const j = a + i; if (j >= 0 && j < inL) y[o + i] += x[j] * (f ? w[i] : i < H ? 1 : w[i]); } }
    prev = a;
  }
  if (m.size > 6) m.clear(); m.set(k, out); return out;
}

/* ───── 音訊效果 ───── */
const pr = (k, n, min, max, def, o = {}) => ({ k, n, min, max, def, ...o });
/* 各種音量旋鈕共用的範圍：最左是靜音，最右 +24 dB */
const volP = (k, n, def) => pr(k, n, -60, 24, def, { u: 'dB', mu: 1 });
const SYNC = [['0.25', '1/16'], ['0.5', '1/8'], ['0.75', '1/8 附點'], ['1', '1/4'], ['1.5', '1/4 附點'], ['2', '1/2']];
const G = (ctx, v = 1) => { const g = ctx.createGain(); g.gain.value = v; return g; };
const chainN = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[n.length - 1]; };
/* 自動化排程時用 SOFT 指定套用的時刻 t 與平滑時間 c；平常立即套用 */
/* INIT：效果剛建立時直接就定位，不用平滑，匯出的開頭才不會有參數滑動 */
let SOFT = null, INIT = false;
const soft = (p, v, ctx) => INIT ? void (p.value = v) : p.setTargetAtTime(v, SOFT ? SOFT.t : ctx.currentTime, SOFT ? SOFT.c : .015);
const put = (p, v, ctx) => { if (SOFT) soft(p, v, ctx); else p.value = v; };
/* 旋鈕數值與 0–1 位置的換算 */
const kn = (q, v) => q.log ? Math.log(v / q.min) / Math.log(q.max / q.min) : (v - q.min) / (q.max - q.min), kv = (q, x) => { let v = q.log ? q.min * Math.pow(q.max / q.min, x) : q.min + x * (q.max - q.min); if (q.st) v = Math.round(v / q.st) * q.st; return clamp(v, q.min, q.max); };
const wet = (ctx) => { const i = G(ctx), o = G(ctx), d = G(ctx), w = G(ctx, 0); i.connect(d).connect(o); w.connect(o); return { i, o, d, w, mix(m) { soft(d.gain, Math.cos(m * Math.PI / 2), ctx); soft(w.gain, Math.sin(m * Math.PI / 2), ctx); } }; };
const biq = (ctx, type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; if (f) b.frequency.value = f; if (q != null) b.Q.value = q; return b; };
const osc = (ctx, type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; };
const DISTC = { od: x => x > 0 ? Math.tanh(x) : Math.tanh(x * 1.4) * .85, dist: x => x / Math.pow(1 + Math.abs(x) ** 5, .2), fuzz: x => x > 0 ? 1 - Math.exp(-5 * x) : -.7 * (1 - Math.exp(3 * x)), fold: x => Math.sin(clamp(x, -7, 7) * Math.PI / 2) };
const FX = {
  eq: { n: '三段等化', params: [pr('lo', '低頻', -24, 12, 0, { u: 'dB' }), pr('mid', '中頻', -24, 12, 0, { u: 'dB' }), pr('hi', '高頻', -24, 12, 0, { u: 'dB' }), pr('mf', '中頻點', 200, 5000, 1000, { u: 'Hz', log: 1 }), pr('hp', '低切', 20, 800, 20, { u: 'Hz', log: 1 })],
    make(ctx) { const h = biq(ctx, 'highpass', 20, .7), l = biq(ctx, 'lowshelf', 180), m = biq(ctx, 'peaking', 1000, .8), t = biq(ctx, 'highshelf', 4500); chainN(h, l, m, t); return { in: h, out: t, set(p) { ps(h.frequency, p.hp, ctx); ps(l.gain, p.lo, ctx); ps(m.gain, p.mid, ctx); ps(m.frequency, p.mf, ctx); ps(t.gain, p.hi, ctx); } }; } },
  filter: { n: '自動濾波', params: [pr('type', '類型', 0, 0, 'lowpass', { o: [['lowpass', '低通'], ['highpass', '高通'], ['bandpass', '帶通']] }), pr('cut', '頻率', 40, 18000, 2000, { u: 'Hz', log: 1 }), pr('res', '共振', 0, 20, 4), pr('rate', 'LFO 速率', .05, 12, .5, { u: 'Hz', log: 1 }), pr('amt', 'LFO 量', 0, 4, 1, { u: '八度' })],
    make(ctx) { const f = biq(ctx, 'lowpass', 2000), l = osc(ctx, 'sine', .5), g = G(ctx, 0); l.connect(g).connect(f.detune); l.start(); return { in: f, out: f, set(p) { f.type = p.type; soft(f.frequency, p.cut, ctx); soft(f.Q, p.res, ctx); put(l.frequency, p.rate, ctx); soft(g.gain, p.amt * 1200, ctx); }, kill() { l.stop(); } }; } },
  comp: { n: '壓縮器', params: [pr('th', '臨界值', -60, 0, -20, { u: 'dB' }), pr('ra', '比率', 1, 20, 4, { u: ':1' }), pr('at', '起始', .001, .2, .01, { u: 's', log: 1 }), pr('re', '釋放', .02, 1, .15, { u: 's', log: 1 }), pr('mk', '補償', -24, 36, 0, { u: 'dB' })],
    make(ctx) { const c = ctx.createDynamicsCompressor(), g = G(ctx); c.connect(g); return { in: c, out: g, set(p) { put(c.threshold, p.th, ctx); put(c.ratio, p.ra, ctx); put(c.attack, p.at, ctx); put(c.release, p.re, ctx); soft(g.gain, db2g(p.mk), ctx); } }; } },
  sat: { n: '飽和', params: [pr('dr', '驅動', 0, 36, 8, { u: 'dB' }), volP('out', '輸出', -4), pr('mix', '乾濕', 0, 1, 1, { u: '%' })],
    make(ctx) { const x = wet(ctx), g = G(ctx), s = ctx.createWaveShaper(), o = G(ctx); const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * 2.2); s.curve = c; s.oversample = '2x'; chainN(x.i, g, s, o, x.w); return { in: x.i, out: x.o, set(p) { soft(g.gain, db2g(p.dr) * .45, ctx); soft(o.gain, db2g(p.out), ctx); x.mix(p.mix); } }; } },
  /* 前級低切 → 驅動 → 波形塑形（四倍取樣，減少刺耳的摺疊雜音）→ 去直流 → 音色 */
  dist: { n: '失真 Distortion', params: [pr('md', '類型', 0, 0, 'dist', { o: [['od', '過載'], ['dist', '失真'], ['fuzz', '法茲'], ['fold', '摺疊']] }), pr('dr', '驅動', 0, 48, 24, { u: 'dB' }), pr('low', '低切', 20, 800, 90, { u: 'Hz', log: 1 }), pr('tone', '音色', 500, 18000, 5500, { u: 'Hz', log: 1 }), volP('out', '輸出', -10), pr('mix', '乾濕', 0, 1, 1, { u: '%' })],
    make(ctx) { const x = wet(ctx), h = biq(ctx, 'highpass', 90, .6), g = G(ctx), s = ctx.createWaveShaper(), dc = biq(ctx, 'highpass', 18, .6), f = biq(ctx, 'lowpass', 5500, .6), o = G(ctx); let md; s.oversample = '4x'; chainN(h, g, s, dc, f, o, x.w); return { wet: h, dry: x.d, in: x.i, out: x.o, set(p) { if (md !== p.md) { md = p.md; const F = DISTC[md], c = new Float32Array(8193); for (let i = 0; i < 8193; i++) c[i] = F((i / 4096 - 1) * 8); s.curve = c; } soft(h.frequency, p.low, ctx); soft(g.gain, db2g(p.md === 'fold' ? p.dr * .4 : p.dr) / 8, ctx); soft(f.frequency, p.tone, ctx); soft(o.gain, db2g(p.out), ctx); x.mix(p.mix); } }; } },
  crush: { n: '位元壓縮', params: [pr('bits', '位元', 2, 12, 6, { st: 1 }), pr('tone', '音色', 300, 18000, 9000, { u: 'Hz', log: 1 }), pr('mix', '乾濕', 0, 1, .6, { u: '%' })],
    make(ctx) { const x = wet(ctx), s = ctx.createWaveShaper(), f = biq(ctx, 'lowpass', 9000); let last; chainN(x.i, s, f, x.w); return { in: x.i, out: x.o, set(p) { if (last !== p.bits) { last = p.bits; const q = Math.pow(2, p.bits - 1), c = new Float32Array(8193); for (let i = 0; i < 8193; i++) c[i] = Math.round((i / 4096 - 1) * q) / q; s.curve = c; } soft(f.frequency, p.tone, ctx); x.mix(p.mix); } }; } },
  chorus: { n: '合唱', params: [pr('rate', '速率', .05, 6, .8, { u: 'Hz', log: 1 }), pr('dep', '深度', 0, 1, .4, { u: '%' }), pr('mix', '乾濕', 0, 1, .4, { u: '%' })],
    make(ctx) { const x = wet(ctx), m = ctx.createChannelMerger(2), l = osc(ctx, 'sine', .8), gs = [G(ctx, 0), G(ctx, 0)]; gs.forEach((g, i) => { const d = ctx.createDelay(.1); d.delayTime.value = .014 + i * .006; l.connect(g).connect(d.delayTime); x.i.connect(d).connect(m, 0, i); }); m.connect(x.w); l.start(); return { in: x.i, out: x.o, set(p) { put(l.frequency, p.rate, ctx); soft(gs[0].gain, p.dep * .006, ctx); soft(gs[1].gain, -p.dep * .006, ctx); x.mix(p.mix); }, kill() { l.stop(); } }; } },
  pan: { n: '自動聲像', params: [pr('rate', '速率', .05, 16, 2, { u: 'Hz', log: 1 }), pr('amt', '量', 0, 1, .6, { u: '%' }), pr('md', '模式', 0, 0, 'pan', { o: [['pan', '左右'], ['trem', '顫音']] })],
    make(ctx) { const p0 = ctx.createStereoPanner(), g0 = G(ctx), l = osc(ctx, 'sine', 2), a = G(ctx, 0), b = G(ctx, 0); l.connect(a).connect(p0.pan); l.connect(b).connect(g0.gain); p0.connect(g0); l.start(); return { in: p0, out: g0, set(p) { put(l.frequency, p.rate, ctx); const t = p.md === 'trem'; soft(a.gain, t ? 0 : p.amt, ctx); soft(b.gain, t ? p.amt / 2 : 0, ctx); soft(g0.gain, t ? 1 - p.amt / 2 : 1, ctx); }, kill() { l.stop(); } }; } },
  delay: { n: '乒乓延遲', params: [pr('time', '時間', 0, 0, '0.75', { o: SYNC }), pr('fb', '回授', 0, .92, .45, { u: '%' }), pr('tone', '音色', 300, 16000, 4500, { u: 'Hz', log: 1 }), pr('mix', '乾濕', 0, 1, .3, { u: '%' })],
    make(ctx) { const x = wet(ctx), a = ctx.createDelay(5), b = ctx.createDelay(5), f = biq(ctx, 'lowpass', 4500, .3), h = biq(ctx, 'highpass', 150, .3), g = G(ctx, .4), m = ctx.createChannelMerger(2), mono = G(ctx); mono.channelCount = 1; mono.channelCountMode = 'explicit'; chainN(x.i, mono, h, f, a, b, g, h); a.connect(m, 0, 0); b.connect(m, 0, 1); m.connect(x.w); return { in: x.i, out: x.o, set(p, bpm) { const t = +p.time * 60 / bpm; const at = SOFT ? SOFT.t : ctx.currentTime; a.delayTime.setTargetAtTime(t, at, .03); b.delayTime.setTargetAtTime(t, at, .03); soft(g.gain, p.fb, ctx); soft(f.frequency, p.tone, ctx); x.mix(p.mix); } }; } },
  reverb: { n: '殘響', params: [pr('dec', '衰減', .3, 8, 2.4, { u: 's', log: 1, aq: 24 }), pr('damp', '阻尼', 0, 1, .5, { u: '%', aq: 10 }), pr('pre', '前延遲', 0, .15, .015, { u: 's' }), pr('mix', '乾濕', 0, 1, .3, { u: '%' })],
    make(ctx) { const x = wet(ctx), d = ctx.createDelay(.3), h = biq(ctx, 'highpass', 180, .3), mk = n => { const g = G(ctx), c = ctx.createConvolver(); if (n) c.buffer = n; h.connect(g).connect(c).connect(x.w); return { g, c, n }; }; chainN(x.i, d, h); let cur = mk(), old = []; return { in: x.i, out: x.o, set(p) {
      const n = impulse(ctx, p.dec, p.damp); if (n !== cur.n) {
        if (!SOFT || !cur.n) cur.c.buffer = cur.n = n;
        else {   // 自動化換殘響長度時，新舊兩個接力，舊的尾音自然收完，不會有爆音
          const now = SOFT.t; old = old.filter(o => o.t + 9 > ctx.currentTime || (o.g.disconnect(), o.c.disconnect(), false)); cur.g.gain.setTargetAtTime(0, now, .01); cur.t = now; old.push(cur); const i = old.findIndex(o => o.n === n);
          if (i >= 0) cur = old.splice(i, 1)[0]; else { cur = mk(n); cur.g.gain.setValueAtTime(0, ctx.currentTime); } cur.g.gain.setTargetAtTime(1, now, .01);
        } } soft(d.delayTime, p.pre, ctx); x.mix(p.mix); } }; } },
  duck: { n: '節拍閃避', params: [pr('amt', '量', 0, 1, .7, { u: '%' }), pr('rate', '週期', 0, 0, '1', { o: [['0.5', '1/8'], ['1', '1/4'], ['2', '1/2']], if: p => !p.src }), pr('rel', '回復', .03, .4, .11, { u: 's', log: 1 })],
    make(ctx) { const g = G(ctx); let q, on; const dip = t => { g.gain.setTargetAtTime(1 - q.amt, t, .004); g.gain.setTargetAtTime(1, t + .03, q.rel); }; return { in: g, out: g, set(p) { q = p; }, link(v) { on = v; }, note(t) { if (on) dip(t); }, tick(t, gb) { if (!on && gb % +q.rate < EPS) dip(t); }, reset() { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(1, ctx.currentTime, .02); } }; } },
};
const fxDef = type => { const p = {}; for (const q of FX[type].params) p[q.k] = q.def; FX[type].init?.(p); return p; };

/* ───── 樂器參數 ───── */
const WAVES = [['sine', '正弦'], ['triangle', '三角'], ['sawtooth', '鋸齒'], ['square', '方波']];
const ADSR = [pr('a', '起音', .001, 4, .005, { u: 's', log: 1 }), pr('d', '衰減', .01, 5, .3, { u: 's', log: 1 }), pr('s', '延持', 0, 1, .6, { u: '%' }), pr('r', '釋放', .01, 6, .2, { u: 's', log: 1 })];
const CUT = pr('cut', '截止', 40, 18000, 8000, { u: 'Hz', log: 1 }), GAIN = volP('gain', '音量', -8);
const INST = {
  synth: { n: '類比合成器', params: [
    pr('w1', '振盪 1', 0, 0, 'sawtooth', { o: WAVES }), pr('w2', '振盪 2', 0, 0, 'sawtooth', { o: WAVES }), pr('mix', '1↔2', 0, 1, .4, { u: '%' }), pr('semi', '2 音程', -24, 24, 0, { st: 1, u: 'st' }), pr('det', '失諧', 0, 60, 10, { u: 'ct' }),
    pr('uni', '疊音', 1, 5, 1, { st: 1 }), pr('sub', '次低音', 0, 1, 0, { u: '%' }), pr('noi', '雜訊', 0, 1, 0, { u: '%' }),
    pr('ft', '濾波', 0, 0, 'lowpass', { o: [['lowpass', '低通'], ['highpass', '高通'], ['bandpass', '帶通']] }), CUT, pr('res', '共振', 0, 20, 1), pr('fe', '濾波包絡', -6, 6, 0, { u: '八度' }), pr('fd', '濾波衰減', .02, 4, .3, { u: 's', log: 1 }),
    ...ADSR, pr('lr', 'LFO 速率', .05, 16, 3, { u: 'Hz', log: 1 }), pr('la', 'LFO→濾波', 0, 3, 0, { u: '八度' }), GAIN] },
  fm: { n: 'FM 合成器', params: [pr('ra', '倍率', .5, 12, 2, { st: .5 }), pr('ix', '調變量', 0, 12, 3), pr('md', '調變衰減', .02, 6, .6, { u: 's', log: 1 }), pr('ms', '調變延持', 0, 1, .2, { u: '%' }), pr('det', '失諧', 0, 40, 4, { u: 'ct' }), CUT, pr('res', '共振', 0, 20, .5), ...ADSR, GAIN] },
  sampler: { n: '取樣器', params: [pr('root', '根音', 24, 96, 60, { st: 1, note: 1 }), pr('st', '起點', 0, .95, 0, { u: '%' }), pr('loop', '循環', 0, 0, 'off', { o: [['off', '關'], ['on', '開']] }), CUT, pr('res', '共振', 0, 20, .5), ...ADSR, GAIN] },
  multi: { n: '實錄音色', params: [pr('tune', '移調', -24, 24, 0, { st: 1, u: 'st' }), pr('cut', '截止', 40, 18000, 18000, { u: 'Hz', log: 1 }), pr('res', '共振', 0, 20, .5), ...ADSR, GAIN] },
  drum: { n: '鼓組機架', params: [] },
};
const instDef = type => { const p = {}; for (const q of INST[type].params) p[q.k] = q.def; return p; };

/* ───── 鼓聲合成 ───── */
const DRUM = {
  kick(c, o, t, p, v) { const f = 48 * p.tu, s = osc(c, 'sine', f), g = G(c, 0), d = .42 * p.de; s.frequency.setValueAtTime(f * 4.2, t); s.frequency.exponentialRampToValueAtTime(f * 1.4, t + .035); s.frequency.exponentialRampToValueAtTime(f, t + .13); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + .03, d / 3); s.connect(g).connect(o); s.start(t); s.stop(t + d * 2 + .1); nz(c, o, 'noise', t, .012, 'highpass', 2500, v * .25); },
  snare(c, o, t, p, v) { for (const [f, a] of [[185, .5], [330, .3]]) { const s = osc(c, 'triangle', f * p.tu), g = G(c, 0); s.frequency.setValueAtTime(f * p.tu * 1.5, t); s.frequency.exponentialRampToValueAtTime(f * p.tu, t + .03); g.gain.setValueAtTime(v * a, t); g.gain.setTargetAtTime(0, t, .035 * p.de); s.connect(g).connect(o); s.start(t); s.stop(t + .4 * p.de); } nz(c, o, 'noise', t, .19 * p.de, 'highpass', 1500 * p.tu, v * .55); },
  clap(c, o, t, p, v) { for (const d of [0, .011, .023]) nz(c, o, 'noise', t + d, .02, 'bandpass', 1300 * p.tu, v * .9, 1.4); nz(c, o, 'noise', t + .032, .2 * p.de, 'bandpass', 1300 * p.tu, v * .9, 1.1); },
  rim(c, o, t, p, v) { for (const f of [1700, 480]) { const s = osc(c, 'triangle', f * p.tu), g = G(c, 0); g.gain.setValueAtTime(v * .5, t); g.gain.setTargetAtTime(0, t, .012 * p.de); s.connect(g).connect(o); s.start(t); s.stop(t + .15 * p.de + .02); } },
  hat(c, o, t, p, v) { return nz(c, o, 'metal', t, .06 * p.de, 'highpass', 7200 * p.tu, v * .55); },
  open(c, o, t, p, v) { return nz(c, o, 'metal', t, .42 * p.de, 'highpass', 6800 * p.tu, v * .5); },
  shaker(c, o, t, p, v) { nz(c, o, 'noise', t, .07 * p.de, 'bandpass', 6500 * p.tu, v * .5, 1.2, .018); },
  tom(c, o, t, p, v) { const f = 110 * p.tu, s = osc(c, 'sine', f), g = G(c, 0); s.frequency.setValueAtTime(f * 1.9, t); s.frequency.exponentialRampToValueAtTime(f, t + .09); g.gain.setValueAtTime(v * .8, t); g.gain.setTargetAtTime(0, t + .02, .11 * p.de); s.connect(g).connect(o); s.start(t); s.stop(t + .8 * p.de + .1); },
  cow(c, o, t, p, v) { const b = biq(c, 'bandpass', 900 * p.tu, 2), g = G(c, 0); g.gain.setValueAtTime(v * .45, t); g.gain.setTargetAtTime(0, t + .02, .07 * p.de); for (const f of [562, 845]) { const s = osc(c, 'square', f * p.tu); s.connect(b); s.start(t); s.stop(t + .5 * p.de + .05); } b.connect(g).connect(o); },
  crash(c, o, t, p, v) { nz(c, o, 'metal', t, 1.6 * p.de, 'highpass', 4200 * p.tu, v * .45); nz(c, o, 'noise', t, 1.1 * p.de, 'highpass', 6000 * p.tu, v * .2); },
  ride(c, o, t, p, v) { nz(c, o, 'metal', t, .8 * p.de, 'bandpass', 8200 * p.tu, v * .7, .9); },
};
function nz(c, o, buf, t, dec, ft, f, v, q = .7, att = .001) {
  const s = c.createBufferSource(), b = biq(c, ft, Math.min(f, 18000), q), g = G(c, 0), len = dec * 2.2 + .05; s.buffer = noiseBufs(c)[buf];
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setTargetAtTime(0, t + att, dec / 3);
  s.connect(b).connect(g).connect(o); s.loop = true; s.start(t, Math.random()); s.stop(t + len); return g;
}

/* 匯入的音檔：音高改變播放速度，衰減小於 1 時提早收尾 */
DRUM.smp = (c, o, t, p, v) => { const b = SAMPLES.get(p.smp)?.buf; if (!b) return; const R = region(c, b, { ...p, loop: 'off' }), g = G(c, v), d = R.len / p.tu, s = playRegion(c, R, p.tu, t, g); if (p.de < .99) g.gain.setTargetAtTime(0, t + d * p.de * .5, d * p.de / 6); g.connect(o); s.go(t); if (p.de < .99) s.stop(t + d * p.de * 1.6); return g; };

/* 只有 hi-hat 會互相干擾：踩閉（c）會收掉還在響的開鈸（o）。其他鼓件各響各的 */
/* 鼓格設成「跟著音符」時，音符結束後多快收掉 */
const PADREL = .015;
const isHat = p => p.s === 'open' ? 'o' : p.s === 'hat' || p.s === 'hatr' ? 'c' : p.s === 'smp' && /^cc0:([vrug]h|m[689]h)\d/.test(p.smp) ? p.ch : null;
/* ───── 一條混音軌 ───── */
class Strip {
  constructor(eng, id) {
    const c = this.c = eng.ctx; this.eng = eng; this.id = id;
    this.in = G(c); this.vb = G(c); this.pre = G(c); this.vb.connect(this.pre); this.pre.connect(this.in); this.vol = G(c); this.mute = G(c); this.pan = c.createStereoPanner(); this.an = c.createAnalyser(); this.an.fftSize = 1024;
    this.post = G(c); chainN(this.vol, this.mute, this.pan, this.post, this.an); this.tap = G(c); this.in.connect(this.tap); this.tap.connect(this.vol);   /* tap：效果之後、推桿之前，給其他音軌的效果偵測用。立體空間接在 pan 與 post 之間 */
    if (!eng.offline) { const sp = this.sp = c.createChannelSplitter(2); this.post.connect(sp); this.lr = [0, 1].map(i => { const a = c.createAnalyser(); a.fftSize = 1024; sp.connect(a, i); return a; }); }   /* 量條用：左右聲道分開量 */
    this.cut = G(c); this.cs = c.createConstantSource(); this.cs.offset.value = cents(8000); this.cs.connect(this.cut);
    this.segs = []; this.fk = null; this.eff = null; this.ak = ''; this.seq = false; this.sends = []; this.fx = []; this.sig = ''; this.voices = new Set(); this.rt = { cur: null, q: null, over: false, src: null };
  }
  /* 排程中的音符與音檔走所屬片段的匯流排，其餘走一般的 */
  out(t) { if (this.seq) for (let i = this.segs.length - 1; i >= 0; i--) if (this.segs[i].t <= t) return this.segs[i].bus; return this.vb; }
  /* 套用裝置參數。e 是自動化算出來的音軌（沒有自動化時為 null，會還原成旋鈕上的數值） */
  dev(tr, e, t, c = .01) { if (!e && !this.eff) return; const k = e?.sig || ''; this.eff = e?.tr || null; if (k === this.ak) return; this.ak = k; SOFT = { t, c }; try { this.apply(e?.tr || tr); } finally { SOFT = null; } }
  apply(tr) {
    const c = this.c; for (const f of this.fx) { const x = tr.fx.find(x => x.id === f.id); if (x) f.set(x.p, this.eng.bpm, this.eng.P); }
    if (tr.inst) this.setAmp(tr.inst); const p = tr.inst?.p; if (p?.cut) {
      if (!this.cs.on) { this.cs.on = true; this.cs.start(); } soft(this.cs.offset, cents(p.cut), c);
      if (!this.lfo && p.la > 0) { this.lfo = osc(c, 'sine', 3); this.lg = G(c, 0); this.lfo.connect(this.lg).connect(this.cut); this.lfo.start(); }   /* 用到擺動才建立，沒用到的音軌不必一直算 */
      if (this.lfo) { put(this.lfo.frequency, p.lr || 1, c); soft(this.lg.gain, (p.la || 0) * 1200, c); }
    }
  }
  sync(tr, audible) {
    const c = this.c, P = this.eng.P, sig = tr.fx.map(f => f.id + f.type + f.on).join();
    if (sig !== this.sig) {
      this.sig = sig; const old = this.fx; this.in.disconnect(); for (const f of old) { f.out.disconnect(); }
      this.fx = tr.fx.filter(f => f.on).map(f => { const o = old.find(x => x.id === f.id) || FX[f.type].make(c); o.id = f.id; return o; });
      for (const f of old) if (!this.fx.includes(f)) f.kill?.();
      let n = this.in; for (const f of this.fx) { n.connect(f.in); n = f.out; } n.connect(this.tap);
    }
    /* 播放中由自動化控制的參數不要被旋鈕數值蓋掉 */
    const A = this.eng.playing ? this.eng.autoOf(tr, this, this.eng.sp, this.eng.gb, true) : null, on = !!A, au = k => on && A.auto?.[k]?.length && !aHeld(tr, k), E = on && this.eff && autoEff(A, this.eng.sp); this.eff = E ? E.tr : null; this.ak = E ? E.sig : ''; const rel = !on && this.rel > c.currentTime; if (rel) SOFT = { t: this.rel, c: .1 }; try { this.apply(E ? E.tr : tr);
    if (!au('vol')) soft(this.vol.gain, db2g(tr.vol), c); if (tr.sp?.on) soft(this.pan.pan, 0, c); else if (!au('pan')) soft(this.pan.pan, tr.pan, c); this.space(tr, au);   /* 立體空間開著時，聲像就是空間的左右位置 */
    (tr.sends || []).forEach((v, i) => this.sends[i] && !au(i ? 'sb' : 'sa') && soft(this.sends[i].gain, v * v, c)); } finally { if (rel) SOFT = null; }
    soft(this.mute.gain, audible ? 1 : 0, c);
    if (tr.inst) this.warm(tr);
  }
  /* 停止所有發聲，換上新的聲部匯流排 */
  hush() { this.eng.midi?.hush(this.id); const c = this.c, o = this.vb, t = c.currentTime; o.gain.setValueAtTime(1, t); o.gain.linearRampToValueAtTime(0, t + .03); setTimeout(() => { o.disconnect(); this.spc?.drop?.(o); }, 80); for (const v of this.voices) v.kill(t + .05); this.voices.clear(); this.pm = null; this.vb = G(c); this.vb.connect(this.pre); this.rt.src = null; this.segs = []; this.fk = null; for (const f of this.fx) f.reset?.(); }
  kill() { this.hush(); this.pre.disconnect(); this.amp?.all.forEach(n => n.disconnect()); this.in.disconnect(); this.pan.disconnect(); this.post.disconnect(); this.spc?.kill(); this.spc = null; this.an.disconnect(); this.sp?.disconnect(); this.cs.on && this.cs.stop(); this.lfo?.stop(); for (const f of this.fx) f.kill?.(); }
  /* 鼓組每一格各有一個量表，第一次敲到才建立；停止時整組換新 */
  padAn(i) { const L = this.pm ||= []; if (!L[i]) { L[i] = this.c.createAnalyser(); L[i].fftSize = 1024; if (this.pt?.[i]) L[i].connect(this.pt[i]); } return L[i]; }
  /* 單一鼓件的聲音，給效果偵測用 */
  padTap(i) { const L = this.pt ||= []; if (!L[i]) { L[i] = G(this.c); this.pm?.[i]?.connect(L[i]); } return L[i]; }
  padPeak(i) { const a = this.pm?.[i]; if (!a) return 0; const b = this.pb ||= new Float32Array(1024); a.getFloatTimeDomainData(b); let m = 0; for (let k = 0; k < 1024; k++) { const v = Math.abs(b[k]); if (v > m) m = v; } return m; }
  /* 立體空間：開啟時聲音先經過空間定位再到混音，關閉時直接通過 */
  space(tr, au) {
    const q = tr.sp?.on ? tr.sp : null, k = !!q && kitOn(tr); if (!!q !== !!this.spc || q && k !== !!this.spc.kit) { this.pan.disconnect(); this.spc?.kill(); if (q) { this.spc = k ? mkKit(this.eng, this) : mkSpace(this.eng, this.post); this.pan.connect(this.spc.in); } else { this.spc = null; this.pan.connect(this.post); } }
    if (q) this.spc.set(q, k => au(k) || k === 'sx' && au('pan'), this.eng.P.room, tr);
  }
  /* ch：0 左、1 右，不給就是兩聲道混合 */
  peak(ch) { const b = this.pb ||= new Float32Array(1024); (ch == null ? this.an : this.lr[ch]).getFloatTimeDomainData(b); let m = 0; for (let i = 0; i < 1024; i++) { const a = Math.abs(b[i]); if (a > m) m = a; } return m; }

  /* 發聲。off 為 null 時持續到呼叫 release。 */
  note(tr, pitch, vel, t, off) {
    const v0 = this.voice(tr, pitch, vel, t, off), mo = this.eng.midi?.note(this.id, pitch, vel, t, off), h = mo ? { ...v0, release(x) { v0?.release(x); mo(x); } } : v0; if (!h) return h; /* 完整播放時，跟著音符開關的效果（包絡）也要等聲音自然結束 */
    const w = fullLen(this.c, tr.inst, pitch), R = this.fx.map(f => !f.src && f.note?.(t, off == null || !w ? off : Math.max(off, t + w))).filter(Boolean), K = (this.eng.lk?.get(this.id) || []).filter(f => f.src.pad == null || f.src.pad === pitch - 36).map(f => f.note(t, off)).filter(Boolean); if (!R.length && !K.length) return h;
    return { ...h, release(x) { h.release(x); for (const r of R) r(w ? Math.max(x, t + w) : x); for (const r of K) r(x); } };
  }
  voice(tr, pitch, vel, t, off) {
    const c = this.c, inst = tr.inst; if (!inst) return null;
    const v = (vel / 127) ** (1.5 * (inst.p?.vs ?? 1));
    if (inst.type === 'drum') {
      const pad = inst.pads[pitch - 36]; if (!pad) return null;
      const o = G(c, db2g(pad.vol)), pn = c.createStereoPanner(), ks = this.spc?.pad?.(pitch - 36, this.out(t)), gt = pad.full === 'off' ? G(c, 1) : null; pn.pan.value = ks ? 0 : pad.pan || 0; if (pad.a > .0011) { o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(db2g(pad.vol), t + pad.a); } (pad.cut < 17500 ? o.connect(biq(c, 'lowpass', pad.cut, .7)) : o).connect(gt || pn); gt?.connect(pn); pn.connect(ks || this.out(t)); if (!this.eng.offline || this.pt?.[pitch - 36]) pn.connect(this.padAn(pitch - 36));
      const hh = isHat(pad); if (hh === 'c' && this.oh) { this.oh.gain.cancelScheduledValues(t); this.oh.gain.setTargetAtTime(0, t, .008); this.oh = null; }
      const g = DRUM[pad.s](c, o, t, { tu: Math.pow(2, pad.tu / 12), de: pad.full === 'on' && pad.s === 'smp' ? Math.max(1, pad.de) : pad.de, smp: pad.smp, st: pad.st, en: pad.en, rev: pad.rev }, v * .9); if (g && hh === 'o' && pad.full !== 'on') this.oh = g; if (gt && off != null) gt.gain.setTargetAtTime(0, off, PADREL);
      /* 鼓聲結束後把這一下用到的節點拆掉，不然會一直留在音訊線上，越打越耗運算，最後聲音斷斷續續 */
      if (!this.eng.offline) { const b = pad.s === 'smp' && SAMPLES.get(pad.smp)?.buf; setTimeout(() => { o.disconnect(); pn.disconnect(); }, (Math.max(0, t - c.currentTime) + (b ? b.duration / Math.pow(2, pad.tu / 12) + .3 : 1 + 6 * Math.max(1, pad.de || 1))) * 1000); }
      return { release(x) { if (gt && off == null) gt.gain.setTargetAtTime(0, x, PADREL); } };
    }
    if (this.eng.offline) for (const w of this.voices) if (w.end < t) this.voices.delete(w);
    let live = 0; for (const x of this.voices) if (!x.bk) live++; if (live > (this.eng.eco ? 14 : 28)) { let w = null; for (const x of this.voices) if (!x.bk) if (!w || (x.end ?? Infinity) < (w.end ?? Infinity)) w = x; w.choke(t, inst.p.full === 'on' ? .03 : .005); this.voices.delete(w); }   /* 同時發聲太多時，先收最快要結束的，長音才不會被中途切斷 */
    const p = inst.p, amp = G(c, 0), f = biq(c, p.ft || 'lowpass', 440, p.res), src = [], hz = 440 * Math.pow(2, (pitch - 69 + (p.fine || 0) / 100) / 12), pk = v * (inst.type === 'pluck' ? 1 : db2g(p.gain)) * .5, A = p.a ?? .0015, R = p.r;
    if (!p.fe) f.detune.automationRate = 'k-rate';   /* 沒有濾波包絡時每 128 個取樣算一次係數就夠，運算量少很多 */
    this.cut.connect(f.detune); f.connect(amp).connect(this.out(t));
    const env = (g, peak, a, d, s) => {
      g.setValueAtTime(0, t); if (off != null && off < t + a) { g.linearRampToValueAtTime(peak * (off - t) / a, off); return; }
      g.linearRampToValueAtTime(peak, t + a); g.setTargetAtTime(peak * s, t + a, d / 3);
    };
    env(amp.gain, pk, A, p.d ?? 1, p.s ?? 1);
    if (inst.type === 'synth') {
      if (p.fe) { const e = c.createConstantSource(); e.offset.setValueAtTime(p.fe * 1200, t); e.offset.setTargetAtTime(0, t, p.fd / 3); e.connect(f.detune); src.push(e); }
      const pre = this.nbPre, U = pre ? 0 : p.uni | 0, lv = 1 / Math.sqrt(U); if (pre) { const n = c.createBufferSource(); n.buffer = pre; n.connect(G(c, 2)).connect(f); src.push(n); }   /* 振盪器的部分已經預先算好（見 bake.js），這裡只留濾波與音量 */
      for (let i = 0; i < U; i++) {
        const sp = U > 1 ? i / (U - 1) * 2 - 1 : 0; let dst = f;
        if (U > 1) { dst = c.createStereoPanner(); dst.pan.value = sp * .7; dst.connect(f); }
        for (const [w, l, s, dt] of [[p.w1, 1 - p.mix, 0, -.5], [p.w2, p.mix, p.semi, .5]]) if (l > .01) { const o = osc(c, w, hz * Math.pow(2, s / 12)), g = G(c, l * lv * (w === 'sine' || w === 'triangle' ? 1.5 : 1)); o.detune.value = p.det * (U > 1 ? sp + dt * .3 : dt); o.connect(g).connect(dst); src.push(o); }
      }
      if (!pre && p.sub > .01) { const o = osc(c, 'sine', hz / 2), g = G(c, p.sub * 1.4); o.connect(g).connect(f); src.push(o); }
      if (!pre && p.noi > .01) { const n = c.createBufferSource(), g = G(c, p.noi * .7); n.buffer = noiseBufs(c).noise; n.loop = true; n.connect(g).connect(f); src.push(n); }
    } else if (inst.type === 'fm') {
      for (const s of p.det > .5 ? [-1, 1] : [0]) {
        const o = osc(c, 'sine', hz), m = osc(c, 'sine', hz * p.ra), mg = G(c, 0), pn = c.createStereoPanner(), g = G(c, s ? .8 : 1.3); o.detune.value = m.detune.value = s * p.det; pn.pan.value = s * .5;
        const ix = p.ix * hz * (.4 + .6 * v); mg.gain.setValueAtTime(ix, t); mg.gain.setTargetAtTime(ix * p.ms, t, p.md / 3); m.connect(mg).connect(o.frequency); o.connect(g).connect(pn).connect(f); src.push(o, m);
      }
    } else if (VOICE[inst.type]) VOICE[inst.type](c, p, hz, pitch, v, t, f, src, this);
    else if (inst.type === 'sampler') {
      const b = SAMPLES.get(inst.sample)?.buf; if (!b) { amp.disconnect(); this.cut.disconnect(f.detune); return null; }
      src.push(playRegion(c, region(c, b, { ...p, loop: p.full === 'on' ? 'off' : p.loop || 'off' }), Math.pow(2, (pitch - p.root + (p.fine || 0) / 100) / 12), t, f));
    }
    else if (inst.type === 'multi') {
      /* 取最接近的錄音音高再微調；彈得輕時音色也較暗 */
      const bs = LIBBUF.get(inst.lib), q = pitch + p.tune; if (!bs) { amp.disconnect(); this.cut.disconnect(f.detune); return null; }
      const k = zoneAt(inst.lib, q), z = LIB[inst.lib].z[k]; f.detune.value = (v - 1) * 1500; src.push(playRegion(c, region(c, bs[k], p.full === 'on' ? { ...p, loop: 'off' } : p, [z[3], z[4]]), Math.pow(2, (q - z[0] + (p.fine || 0) / 100) / 12), t, f));
    }
    for (const s of src) s.go ? s.go(t) : s.start(t + (s.dly || 0));
    const set = this.voices, cut = this.cut, me = { p: pitch, seq: off != null,
      choke(x, k = .005) { amp.gain.setTargetAtTime(0, x, k); me.kill(x + k * 8); },
      kill(x) { me.end = x; for (const s of src) try { s.stop(x); } catch { } },
      release(x) { const g = amp.gain; if (x < t + A) { g.cancelScheduledValues(x); g.setValueAtTime(pk * Math.max(0, x - t) / A, x); } g.setTargetAtTime(0, x, R / 4); f._r?.(x); me.kill(x + R * 1.5 + .03); }
    };
    if (off != null) { amp.gain.setTargetAtTime(0, off, R / 4); f._r?.(off); me.kill(off + R * 1.5 + .03); }
    set.add(me); src[src.length - 1].onended = () => { set.delete(me); for (const x of [f, f._c]) try { if (x) cut.disconnect(x.detune); } catch { } amp.disconnect(); };
    return me;
  }
}

/* ───── 編曲音符的長度 ───── */
/* 片段 a 從 pos 拍開始時，音高 p 的音是否正延續中；傳回還剩幾拍 */
const heldAt = (a, p) => { const c = a.clip, pos = a.off % c.len; let r = 0; for (const n of c.notes || []) if (n.p === p && !n.m && n.s < c.len && n.s < pos - EPS) r = Math.max(r, n.s + n.d - pos); return r > EPS ? r : 0; };
/* 從片段 a 的第 x 拍起、長 d 拍的音實際要響多久：
   後面緊接的片段裡是同一個音的延續（例如分割過）就連著響；片段在內容的結尾處結束，尾音照樣響完，跟 Session 一致；
   片段是在內容中間被剪短的，就停在剪開的地方。tie 收到每個連過去的接點（距離音頭幾拍） */
function arrDur(tr, a, x, p, d, tie, at = 0) {
  const left = a.len - x; if (d <= left + EPS) return d; const end = a.start + a.len, b = !a.fo && tr.arr.find(b => Math.abs(b.start - end) < EPS && !b.fi && !b.mu && b.clip.notes), h = b && heldAt(b, p);
  if (h) { tie?.(at + left); return left + arrDur(tr, b, 0, p, h, tie, at + left); }
  const e = (a.off + a.len) % a.clip.len; return e < EPS || a.clip.len - e < EPS ? d : left;
}

/* ───── 引擎與排程器 ───── */
const limC = {};
class Engine {
  constructor(ctx, P, offline) {
    this.ctx = ctx; this.P = P; this.offline = offline; this.strips = new Map(); this.playing = false; this.gb = 0; this.sp = 0; this.nt = 0; this.hist = []; this.look = 0; this.lag = 0; this.rec = false; this.on = () => { }; this.metro = false; this.skip = new WeakMap(); this.hot = new Set(); this.listen = 'mix';
    this.mkLim(); this.click = G(ctx, .5); this.click.connect(ctx.destination);
    this.sync(); if (!offline) this.timer = setInterval(() => this.tick(), 25);
  }
  /* 主軌的防爆音限幅，高低兩段分開處理，大鼓不會壓到小鼓和鈸。
     先用慢速的音量偵測，把許多樂器疊在一起後持續過大的部分整體降下來（不削波形，沒有破音）；單下鼓點太短，不會觸發它。
     瞬間的尖峰再交給快速限幅，最後的曲線只是保險 */
  mkLim() {
    const c = this.ctx, a = this.lim = G(c), sum = G(c, db2g(-15 * .95 * .6)), w = c.createWaveShaper(), k = .88, l = .97;
    for (const [ty, T, rel] of [['lowpass', .5, .12], ['highpass', .34, .03]]) {
      const i = G(c), n = G(c, 1 / 3), p = c.createWaveShaper(), f = biq(c, 'lowpass', 2.5, -6), g = c.createWaveShaper(), v = G(c, 0), d = c.createDynamicsCompressor();
      p.curve = limC.p ||= Float32Array.from({ length: 8193 }, (_, i) => (i / 4096 - 1) ** 4); g.curve = limC[ty] ||= Float32Array.from({ length: 65537 }, (_, i) => Math.min(1, T / Math.max(1e-9, Math.max(0, i / 32768 - 1) * 81) ** .25));
      d.threshold.value = -15; d.ratio.value = 20; d.knee.value = 0; d.attack.value = .002; d.release.value = rel; chainN(a, biq(c, ty, 250, -3.01), biq(c, ty, 250, -3.01), i, n, p, f, g); g.connect(v.gain); chainN(i, v, G(c, .25), d, sum);
    }
    w.curve = limC.c ||= Float32Array.from({ length: 16385 }, (_, i) => { const x = (i / 8192 - 1) * 4, q = Math.abs(x); return Math.sign(x) * (q < k ? q : k + (l - k) * Math.tanh((q - k) / (l - k))); }); w.oversample = '4x'; chainN(sum, w, c.destination); this.limOut = w;
  }
  /* 濾波器、殘響等節點只要收過一次無效數值就會永遠無聲，只能整組重建；播放與錄音的狀態保留 */
  sick() { const b = this.sb ||= new Float32Array(32); for (const s of this.strips.values()) { s.an.getFloatTimeDomainData(b); if (!Number.isFinite(b[31]) || !Number.isFinite(b[0])) return true; } return false; }
  revive() { const R = new Map([...this.strips].map(([id, s]) => [id, s.rt])); for (const s of this.strips.values()) s.kill(); this.strips.clear(); roomKill(this); this.lim.disconnect(); this.mkLim(); this.sync(); for (const [id, r] of R) { const s = this.strips.get(id); if (s) s.rt = Object.assign(r, { src: null }); } }
  all() { return [this.P.master, ...this.P.returns, ...(this.P.groups || []), ...this.P.tracks]; }
  /* 目前位置的速度。只聽 Session 時不看編曲上的速度變化 */
  get bpm() { return this.bpmIn(this.sp); }
  bpmIn(sp) { return this.listen === 'ses' ? this.P.bpm : bpmAt(this.P, sp); }
  sync() {
    const P = this.P, list = this.all(), GR = P.groups || [], solo = P.tracks.some(t => t.solo) || GR.some(g => g.solo), S = this.strips, gOf = t => t.grp ? GR.find(g => g.id === t.grp) : null;
    for (const [id, s] of S) if (!list.some(t => t.id === id)) { s.kill(); S.delete(id); }
    list.forEach((t, i) => {
      t.auto ||= {}; let s = S.get(t.id);
      if (!s) { s = new Strip(this, t.id); S.set(t.id, s); if (!i) s.an.connect(this.lim); else { if (i > P.returns.length) P.returns.forEach((r, k) => { const g = s.sends[k] = G(this.ctx, 0); s.post.connect(g).connect(S.get(r.id).in); }); } }
      /* 群組裡的音軌先匯到群組，再到主軌 */
      if (i) { const to = S.get(gOf(t)?.id)?.in || S.get(P.master.id).in; if (s.to !== to) { if (s.to) s.an.disconnect(s.to); s.an.connect(s.to = to); } }
      if (s.arps) for (const id of s.arps.keys()) if (!t.mfx?.some(f => f.id === id && f.on)) s.arps.delete(id);
      const isTr = i > P.returns.length, g = gOf(t), ok = t.isGrp ? t.solo || P.tracks.some(x => x.grp === t.id && x.solo) : t.solo || g?.solo; try { s.sync(t, !t.mute && !g?.mute && (!isTr || !solo || ok)); s.bad = ''; } catch (e) { s.bad = String(e?.message || e); }
    });
    lkSync(this); roomSync(this);
  }
  tick1(t, hi) { const o = osc(this.ctx, 'square', hi ? 1600 : 1000), g = G(this.ctx, .25); g.gain.setTargetAtTime(0, t + .01, .008); o.connect(g).connect(this.click); o.start(t); o.stop(t + .07); return o; }
  /* count：先數幾拍才開始 */
  play(sp, count = 0) { if (this.playing) return; if (sp != null) this.sp = sp; this.sp = Math.round(this.sp / STEP) * STEP; this.playing = true; this.free = null; this.gb = this.sp; this.nt = this.ctx.currentTime + .06; const cb = 60 / this.bpm, cs = varS(this.P) ? barAt(this.P, this.sp).s : this.P.sig; this.cb = null; this.pre = Array.from({ length: count }, (_, i) => this.tick1(this.nt + i * cb, (count - i) % cs === 0)); this.nt = this.t0 = this.nt + count * cb; this.hist = []; this.skip = new WeakMap(); for (const s of this.strips.values()) { s.ch = null; s.tied = null; s.rt.last = null; if (s.rt.cur) s.rt.cur.start = this.gb; if (s.rt.q) s.rt.q.at = this.gb; } if (this.rec) this.beginRec(); this.tick(); }
  stop() { if (!this.playing) return; const p = this.pos(); for (const o of this.pre || []) try { o.stop(); } catch { } this.pre = null; this.halt = this.ctx.currentTime; this.commit(null, p); for (const s of this.strips.values()) if (s.rt.rec) this.finRec(s, Math.max(s.rt.rec.start + 1, Math.ceil(p.gb / this.P.sig - EPS) * this.P.sig)); if (this.rec) { this.sp = Math.ceil(p.sp * 4 - EPS) / 4; this.endRec(); } this.mic?.log?.sweep(); this.halt = null; this.playing = false; for (const s of this.strips.values()) { s.rt.q = null; this.arpCut(s); s.hush(); this.autoHold(s, this.ctx.currentTime); } this.sp = p.sp; this.sync(); if (!this.offline) setTimeout(() => this.playing || this.sync(), Math.max(300, (this.nt - this.ctx.currentTime) * 1000 + 20) + 450);   /* 等已預排的自動化過去，再還原一次 */
    this.on('stop'); }
  pos() {
    if (!this.playing) return { gb: this.sp, sp: this.sp }; const t = this.ctx.currentTime, h = this.hist; while (h.length > 1 && h[1].t <= t) h.shift();
    const e = h[0]; if (!e) return { gb: this.gb, sp: this.sp }; const d = clamp((t - e.t) / e.spb, 0, STEP); return { gb: e.gb + d, sp: e.sp + d };
  }
  launch(id, slot, o = {}) {
    const s = this.strips.get(id), q = o.now ? 0 : +this.P.quant, at = !this.playing ? this.gb : q ? Math.ceil((this.gb - EPS) / q) * q : this.gb;
    s.rt.q = { slot, at, ...o }; if (!this.playing && slot >= 0) this.play();
  }
  /* 播完目前這一輪循環就停；還沒停之前再叫一次就取消 */
  endLoop(id) {
    const s = this.strips.get(id), r = s.rt, c = r.cur && this.P.tracks.find(t => t.id === id).clips[r.cur.slot]; if (!c) return; if (r.q?.end) { r.q = null; return; }
    r.q = { slot: -1, end: true, at: r.cur.start + Math.max(1, Math.ceil((this.gb - r.cur.start) / c.len - EPS)) * c.len };
  }
  stopTrack(id) { const s = this.strips.get(id); if (!this.playing) { s.rt.cur = null; s.rt.over = true; s.rt.q = null; } else this.launch(id, -1); }
  backToArr(id) { for (const t of this.P.tracks) if (!id || id === t.id) { const s = this.strips.get(t.id), r = s.rt; if (r.rec) this.finRec(s, this.gb); if (this.rec) this.arEnd(t, s); this.aaEnd(t, s); r.q = null; r.cur = null; r.over = false; this.arpCut(s); this.stopSrc(s, this.nt || 0); } }
  /* 聆聽範圍：mix 兩邊都聽（Session 優先）、ses 只聽 Session、arr 只聽編曲。src 傳回某軌此刻的聲音來源 */
  src(r, m = this.listen) { return m === 'arr' ? 'a' : r.cur ? 's' : r.over || m === 'ses' ? '' : 'a'; }
  setListen(m) { const o = this.listen; if (m === o) return; this.listen = m; for (const t of this.P.tracks) { const s = this.strips.get(t.id); if (s && this.src(s.rt, o) !== this.src(s.rt, m)) { this.arpCut(s); s.hush(); } } this.sync(); setTimeout(() => this.sync(), 200); }
  /* 平常提前 0.18 秒排好聲音。畫面忙到計時器遲到時，依遲到的時間多排一些（最多 0.7 秒），之後慢慢縮回來 */
  tick() {
    const w = performance.now() / 1000, g = w - (this.tw ?? w); this.tw = w; this.lag = Math.max(this.lag * .9995, g > .06 && g < 2 ? g : 0); if (!this.playing) return this.freeTick();
    const now = this.ctx.currentTime, late = now - this.nt; if (late > .3 || late > .012 && !this.rec) { this.nt = now + .03; for (const s of this.strips.values()) if (s.rt.src?.n) s.rt.src.key = null; }   /* 已經來不及的音往後順延，不要擠在一起爆出來 */
    const to = now + Math.max(this.look, .18, Math.min(.7, this.lag * 1.5 + .1)); while (this.nt < to) this.chunk();
  }

  chunk() {
    const P = this.P, t = this.nt, L = P.loop;
    if (L.on && !this.noLoop && (!this.rec || this.recLoop()) && this.sp >= L.end - EPS && this.sp < L.end + STEP / 2) { if (this.rec) this.nextPass(t); this.sp = L.start; for (const s of this.strips.values()) if (!s.rt.cur || this.listen === 'arr') { this.arpCut(s); this.stopSrc(s, t); } }
    /* 速度改變：延遲等效果跟著換算，正在播的音檔從目前的位置接著用新速度播 */
    const bpm = this.bpm, spb = 60 / bpm; if (this.cb !== bpm) { const was = this.cb; this.cb = bpm; if (was) { SOFT = { t, c: .01 }; try { for (const tr of this.all()) { const s = this.strips.get(tr.id); if (s) { s.apply(s.eff || tr); if (s.rt.src?.n && s.rt.src.warp !== 'raw') s.rt.src.key = null; } } } finally { SOFT = null; } } }
    const gb = this.gb, sp = this.sp; this.hist.push({ t, gb, sp, spb });
    if (this.metro && gb % 1 < EPS) this.tick1(t, (varS(P) && this.listen !== 'ses' ? barAt(P, sp).beat : gb % P.sig) < EPS);
    for (const s of this.strips.values()) for (const f of s.fx) f.tick?.(t, gb);
    /* 主軌與傳送軌只有自動化，沒有片段 */
    for (const tr of [...P.returns, ...(P.groups || []), P.master]) { const s = this.strips.get(tr.id); if (!s) continue; if (this.src(s.rt) === 'a') this.automate(tr, s, sp, t, spb); else this.autoEnd(tr, s, t); }
    for (const tr of P.tracks) try {   /* 一軌出錯時只有那一軌受影響，其他音軌照常播放 */
      const s = this.strips.get(tr.id), r = s.rt; if (!s) continue;
      if (r.cur && !r.q && !r.rec && this.listen !== 'arr' && flDue(tr.clips[r.cur.slot], r.cur.start, gb)) { const z = flNext(tr.clips, r.cur.slot, tr.clips[r.cur.slot].fl.a); if (z !== r.cur.slot) r.q = { slot: z, at: gb }; }
      if (r.q && gb >= r.q.at - EPS) {
        const q = r.q; r.q = null;
        if (r.rec) { this.finRec(s, gb); if (q.slot === r.cur?.slot) { this.on('launch'); } }
        if (!(q.fin && r.cur)) {
          if (this.rec) this.arEnd(tr, s);
          this.aaEnd(tr, s); this.stopSrc(s, t); this.arpCut(s); r.over = true;
          if (q.rec && tr.type === 'audio') { const c = { ...audioClip(uid(), tr.name, P.sig), pend: true }; tr.clips[q.slot] = c; r.rec = { slot: q.slot, start: gb, clip: c, t0: t, h: this.mic?.log?.open({ k: 's', tr: tr.id, trn: tr.name, slot: q.slot, bpm: this.bpm, t0: t, id: c.sample, clip: c }) }; this.mic?.hold.add(t); }
          else if (q.rec) { const c = { id: uid(), name: tr.name, len: P.sig, notes: [] }; tr.clips[q.slot] = c; r.rec = { slot: q.slot, start: gb, clip: c }; }
          r.cur = q.slot >= 0 && tr.clips[q.slot] ? { slot: q.slot, start: gb } : null;
          if (this.rec && r.cur) r.ar = { start: sp, clip: tr.clips[q.slot] };
          this.on('launch');
        }
      }
      if (r.rec) { const c = r.rec.clip; c.len = Math.max(c.len, Math.ceil((gb - r.rec.start + STEP * 2) / P.sig) * P.sig); }
      /* 這一步裡要播的片段。編曲片段可以從任何位置開始或結束，所以一步之內可能有好幾段：at 起點、n 長度（拍） */
      let segs = []; const arr = this.src(r) === 'a';
      if (r.cur && this.listen === 'arr' && !tr.clips[r.cur.slot]) r.cur = null;
      if (r.cur && this.listen !== 'arr') { const clip = tr.clips[r.cur.slot]; if (!clip) { r.cur = null; this.arpCut(s); this.stopSrc(s, t); } else segs = [{ clip, pos: (gb - r.cur.start) % clip.len, at: 0, n: STEP, left: Infinity, key: 's' + r.cur.start + '/' + r.cur.slot }]; }
      else if (arr) {
        for (const a of tr.arr) { const end = a.start + a.len; if (a.mu || a.start >= sp + STEP - EPS || end <= sp + EPS) continue; const at = Math.max(0, a.start - sp), x = sp + at - a.start; segs.push({ a, x, clip: a.clip, pos: (a.off + x) % a.clip.len, at, n: Math.min(STEP, end - sp) - at, left: a.len - x, key: 'a' + a.id }); }
        this.automate(tr, s, sp, t, spb);
      }
      if (!arr) { if (this.autoOf(tr, s, sp, gb)) this.automate(tr, s, sp, t, spb); else this.autoEnd(tr, s, t); s.segs = []; s.fk = null; s.ch = null; }
      if (r.aa) segs = [];
      if (!segs.length) { if (r.src) this.stopSrc(s, t); if (tr.mfx?.length) { s.seq = true; this.emit(s.eff || tr, s, [], gb, t, spb); s.seq = false; } continue; }
      const evs = []; let midi = false; s.seq = true;
      for (const g of segs) {
        const { clip } = g; if (g.a) this.fade(s, g, t, spb); if (clip.notes) midi = true; if (g.a && clip.notes) this.chase(tr, s, g, gb, t + g.at * spb, evs);
        let o = g.at, rem = g.n, p = clip.len - g.pos < EPS ? 0 : g.pos;
        while (rem > EPS) {
          const m = Math.min(rem, clip.len - p);
          if (clip.notes) { for (const n of clip.notes) if (n.s >= p - EPS && n.s < p + m - EPS && n.s < clip.len && !n.m && !(this.skip.get(n) > gb)) { const d = o + n.s - p; evs.push({ p: n.p, v: n.v, s: gb + d, d: g.a ? arrDur(tr, g.a, g.x + d - g.at, n.p, n.d, y => (s.tied ||= new Set()).add(n.p + '@' + Math.round((gb + d + y) * 1e3))) : n.d, sw: swung(n) }); } }
          else if (clip.sample && (p < EPS || !r.src || r.src.key !== g.key)) this.startSrc(s, clip, p, t + o * spb, g.key, spb, g.left, clip.warp === 'raw' && varT(P) && arr ? secAt(P, sp + o) - secAt(P, Math.max(0, sp + o - p)) : null, y => secAt(P, sp + o + y) - secAt(P, sp + o));
          o += m; rem -= m; p = 0;
        }
        if (r.src && g.at + g.n < STEP - EPS) this.stopSrc(s, t + (g.at + g.n) * spb);
      }
      if (midi || tr.mfx?.length) this.emit(s.eff || tr, s, evs, gb, t, spb); s.seq = false;
    } catch (e) { const s = this.strips.get(tr.id); if (s) { s.seq = false; s.bad = String(e?.message || e); } }
    this.gb += STEP; this.sp += STEP; this.nt += STEP * spb;
  }
  /* 播放位置剛進到片段（按下播放、循環跳回、換到下一個片段）時，補上正在延續中的音；前一個片段已經連過來的就不重彈 */
  chase(tr, s, g, gb, t, evs) {
    const { a, clip, x, pos } = g, cont = s.ch && s.ch.id === a.id && Math.abs(s.ch.x - x) < 1e-3, b = gb + g.at; s.ch = { id: a.id, x: x + g.n }; if (cont || tr.inst?.type === 'drum') return;
    for (const n of clip.notes) {
      if (n.m || n.s >= clip.len || this.skip.get(n) > gb) continue; const r = Math.max(n.s < pos - EPS ? n.s + n.d - pos : 0, a.off + x >= clip.len - EPS ? n.s + n.d - clip.len - pos : 0); if (r < .02 || s.tied?.has(n.p + '@' + Math.round(b * 1e3))) continue;
      if (tr.inst?.p?.full !== 'on') for (const v of s.voices) if (v.seq && v.p === n.p && v.end > t) v.release(t);
      evs.push({ p: n.p, v: n.v, s: b, d: arrDur(tr, a, x, n.p, r, y => (s.tied ||= new Set()).add(n.p + '@' + Math.round((b + y) * 1e3))) });
    }
  }
  /* 這一刻生效的自動化（音軌加上正在播的片段） */
  autoOf(tr, s, sp, gb, end) { return autoAt(tr, s.rt, this.src(s.rt) === 'a', sp, gb, end); }
  automate(tr, s, sp, t, spb) {
    const c = STEP * spb / 3, gb = this.gb, A = this.autoOf(tr, s, sp, gb), B = this.autoOf(tr, s, sp + STEP, gb + STEP, true) || tr, g = A.cg, l = s.cl, fresh = s.asp == null;
    const jump = !fresh && (Math.abs(s.asp - sp) > EPS || !g !== !l || g && (g.clip !== l.clip || !g.hold !== !l.hold || Math.abs(g.pos - l.pos) > 1e-3)); s.asp = sp + STEP; s.cl = B.cg;
    /* 剛開始播放或循環跳回時，先在聲音出來之前就定位，否則開頭會用推桿的音量響一下，漸強聽起來就像突然變大聲。
       取消排程會連推桿的初始值一起清掉，所以沒有自動化的參數要由 autoRel 補回來，匯出才不會忽略音量 */
    if (fresh || jump) { const now = this.ctx.currentTime, u = Math.max(now, t - (fresh && this.src(s.rt) === 'a' ? .05 : .012)), w = Math.max(.001, (t - u) / 6); if (fresh && this.autoCount(A)) { for (const q of this.mixQ(s)) q.cancelScheduledValues(u); s.mk = [...AMIX]; } s.dev(tr, autoEff(A, sp), fresh && s.rel > u ? s.rel + .001 : u, w); this.autoRel(tr, s, A, u, w); this.autoMix(A, s, sp, u, w); s.rel = 0; }
    s.dev(tr, autoEff(B, sp + STEP), AHOLD.has(tr.id) ? this.ctx.currentTime + .005 : t, c); this.autoRel(tr, s, B, t, c); this.autoMix(B, s, sp + STEP, t, c);
  }
  /* 不再由自動化控制的混音參數回到推桿的位置 */
  autoRel(tr, s, A, t, c) {
    const L = A ? AMIX.filter(k => A.auto[k]?.length) : []; for (const k of s.mk || []) {
      if (L.includes(k) || aHeld(tr, k)) continue; const set = (p, v) => p?.setTargetAtTime(v, t, c);
      if (k === 'vol') set(s.vol.gain, db2g(tr.vol)); else if (k === 'sa' || k === 'sb') { const i = k === 'sa' ? 0 : 1; if (s.sends[i]) set(s.sends[i].gain, tr.sends[i] ** 2); } else if (!s.spc) { if (k === 'pan') set(s.pan.pan, tr.pan); } else if (tr.sp && !(k === 'pan' && L.includes('sx'))) { const x = SPAX[k] || 'x'; s.spc.auto(x, tr.sp[x], t, c); }
    } s.mk = L;
  }
  /* 手動接管一個參數：取消已經排好的自動化，馬上改聽旋鈕 */
  autoTake(id, k) {
    const s = this.strips.get(id), n = this.ctx.currentTime, q = s && (k === 'vol' ? s.vol.gain : k === 'pan' ? !s.spc && s.pan.pan : k === 'sa' ? s.sends[0]?.gain : k === 'sb' ? s.sends[1]?.gain : null);
    if (q) { if (q.cancelAndHoldAtTime) q.cancelAndHoldAtTime(n); else { const v = q.value; q.cancelScheduledValues(n); q.setValueAtTime(v, n); } } this.sync();
  }
  mixQ(s) { return [s.vol.gain, ...s.sends.filter(Boolean).map(g => g.gain), ...(s.spc ? [] : [s.pan.pan])]; }
  autoCount(tr) { return AMIX.some(k => tr.auto?.[k]?.length); }
  autoMix(tr, s, x, t, c) {
    for (const k of AMIX) {
      const a = tr.auto[k]; if (!a?.length || aHeld(tr, k)) continue; const v = autoVal(a, x), set = (p, x) => p.setTargetAtTime(x, t, c);
      if (k === 'vol') set(s.vol.gain, db2g(pos2db(v))); else if (k === 'pan') { if (!s.spc) set(s.pan.pan, v * 2 - 1); else if (!tr.auto.sx?.length) s.spc.auto('x', v * 2 - 1, t, c); } else if (SPAX[k]) s.spc?.auto(SPAX[k], v * 2 - 1, t, c); else if (s.sends[k === 'sa' ? 0 : 1]) set(s.sends[k === 'sa' ? 0 : 1].gain, v * v);
    }
  }
  /* 音軌改播 Session 片段：自動化不再作用，回到推桿與旋鈕的數值 */
  autoEnd(tr, s, t) { s.dev(tr, null, t); if (s.asp == null) return; s.asp = s.cl = null; this.autoRel(tr, s, null, t, .01); }
  /* 停止：取消還沒發生的自動化並停在當下的音量，等尾音過去再慢慢回到推桿的位置 */
  autoHold(s, now) { if (s.asp == null) return; s.asp = null; s.rel = Math.max(now + .3, this.nt + .02); for (const q of this.mixQ(s)) { if (q.cancelAndHoldAtTime) q.cancelAndHoldAtTime(now); else { const v = q.value; q.cancelScheduledValues(now); q.setValueAtTime(v, now); } } }
  /* 編曲片段各有一條自己的匯流排，淡入淡出就做在上面，尾音也跟著淡出，現場彈奏不受影響 */
  fade(s, g, t, spb) {
    const { a, x } = g, t0 = t + g.at * spb, has = a.fi > 0 || a.fo > 0; let f = s.fk;
    if (!f || f.id !== a.id || f.vb !== s.vb || Math.abs(f.x - x) > 1e-3) { f = s.fk = { id: a.id, vb: s.vb, bus: G(this.ctx, fadeAt(a, x)), t: t0 - 1e-4 }; f.bus.connect(s.vb); s.segs = s.segs.slice(-3).concat(f); }
    if (has || f.on) { const p = f.bus.gain; if (!f.on) p.setValueAtTime(fadeAt(a, x), t0); for (let i = 1; i <= 4; i++) p.linearRampToValueAtTime(fadeAt(a, x + g.n * i / 4), t0 + g.n * i / 4 * spb); f.on = true; }
    f.x = x + g.n;
  }
  startSrc(s, clip, pos, t, key, spb, left, el, sec) {
    this.stopSrc(s, t); const smp = SAMPLES.get(clip.sample); if (!smp?.buf) { s.rt.src = { key }; return; }
    const c = this.ctx, q = srcOf(this.P.tracks.find(t => this.strips.get(t.id) === s), clip), n = c.createBufferSource(), g = G(c, 0), k = Math.pow(2, ((clip.tr || 0) + (q.tune || 0)) / 12); let b = smp.buf, rate = k, want = clip.sb * spb;
    if (clip.warp === 'beats') { b = stretched(c, b, want * k / b.duration); } else if (clip.warp === 'pitch') rate = b.duration / want * k;
    const R = region(c, b, { ...q, loop: 'off' }), lv = db2g(clip.gain || 0), off = (el ?? pos * spb) * rate, end = t + Math.min((R.len - off) / rate, el != null ? sec(Math.min(clip.len - pos, left ?? Infinity)) : Math.min(clip.len - pos, left ?? Infinity) * spb), A = Math.max(.004, q.a || 0);
    n.buffer = R.b; n.playbackRate.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + A); if (q.r > .0031 || R.cut) { const x = Math.max(t + A, end - (q.r || .003)); if (end > x) { g.gain.setValueAtTime(lv, x); g.gain.linearRampToValueAtTime(0, end); } } n.connect(g).connect(s.out(t));
    if (off < R.len - .001) n.start(t, R.off + off, R.len - off); else { s.rt.src = { key }; return; }
    s.rt.src = { key, n, g, id: clip.sample, warp: clip.warp }; const v = { kill(x) { try { n.stop(x); } catch { } } }; s.voices.add(v); n.onended = () => { s.voices.delete(v); g.disconnect(); };
  }
  stopSrc(s, t) { const r = s.rt.src; s.rt.src = null; if (!r?.n) return; r.g.gain.setTargetAtTime(0, t, .004); try { r.n.stop(t + .04); } catch { } }

  /* 錄音 */
  /* 音符實際用到第幾拍（整小節）。有音頭的小節一定算；尾音超過小節線不到半拍的不算 */
  recEnd(N) { const S = this.P.sig; return Math.max(...N.map(n => Math.max(Math.floor(n.s / S + EPS) + 1, Math.ceil((n.s + n.d - .5) / S - EPS)))) * S; }
  /* 去掉前後沒有彈奏的小節，傳回開頭去掉幾拍。第一個音稍微搶拍（1/8 拍內）時算在下一小節 */
  recTrim(c) { const S = this.P.sig; if (!c.notes.length) return 0; const a = Math.floor((Math.min(...c.notes.map(n => n.s)) + .125) / S) * S; if (a && a < c.len - EPS) { for (const n of c.notes) n.s = Math.max(0, n.s - a); c.len -= a; c.len = Math.min(c.len, this.recEnd(c.notes)); return a; } c.len = Math.min(c.len, this.recEnd(c.notes)); return 0; }
  finRec(s, gb) { const r = s.rt, slot = r.rec?.slot; if (!r.rec) return; this.commit(s, { ...this.pos(), gb }); const rc = r.rec.clip; rc.len = Math.max(1, Math.round(gb - r.rec.start) || 1); if (rc.notes) { this.wrap(rc); const full = rc.len, a = this.recTrim(rc); r.last = { clip: rc, start: r.rec.start + a, end: gb, max: full - a }; } if (r.rec.t0 != null) { const c = r.rec.clip; c.sb = c.len; delete c.pend; this.take(c.sample, c.name, r.rec.t0, c.len, undefined, r.rec.h, c); if (!r.src?.n) r.src = null; } r.rec = null; this.on('rec', { k: 's', t: this.P.tracks.find(t => this.strips.get(t.id) === s), n: rc.notes ? rc.notes.length : -1, bars: +(rc.len / this.P.sig).toFixed(2), slot }); }
  take(id, name, t0, beats, sec = beats * 60 / this.bpm, h, clip) { const end = this.halt ?? Infinity; this.mic?.log?.done(h, { id, clip, t1: t0 + sec, end }); this.mic?.finish(id, name, t0, t0 + sec, end, h); }
  aaNew(tr, start, t0) { this.mic?.hold.add(t0); return { start, t0, h: this.mic?.log?.open({ k: 'a', tr: tr.id, trn: tr.name, start, t0 }) }; }
  /* 編曲音訊錄音收尾 */
  aaEnd(tr, s) { const a = s.rt.aa; s.rt.aa = null; if (!a) return; const len = this.sp - a.start; if (len < .25 || this.halt != null && this.halt < a.t0 + .1) { /* 下一輪只是先排好、還沒真的開始就停止：不留下無聲的版本 */ this.mic?.hold.delete(a.t0); this.mic?.log?.drop(a.h); return this.keepPass(tr, s, null); } const id = uid(); const c = audioClip(uid(), tr.name, len), sec = secAt(this.P, this.sp) - secAt(this.P, a.start); c.len = len; if (bpmAt(this.P, a.start) !== bpmAt(this.P, this.sp - STEP)) c.warp = 'raw'; this.take(c.sample, c.name, a.t0, len, sec, a.h, c); return this.keepPass(tr, s, { id, start: a.start, len, off: 0, clip: c }); }
  /* 開著循環錄音時一輪接一輪地錄。有音軌正在播 Session 片段時維持一路錄到底 */
  recLoop() { return this.recSp < this.P.loop.end - EPS && !this.P.tracks.some(t => this.strips.get(t.id)?.rt.cur); }
  nextPass(t) {
    (this.pass ||= []).push(this.gb); for (const tr of this.P.tracks) { const s = this.strips.get(tr.id), r = s?.rt; if (!r?.aa) continue; const a = r.aa, len = this.sp - a.start; if (len >= .25) { const c = audioClip(uid(), tr.name, len); c.len = len; if (bpmAt(this.P, a.start) !== bpmAt(this.P, this.sp - STEP)) c.warp = 'raw'; this.take(c.sample, c.name, a.t0, len, secAt(this.P, this.sp) - secAt(this.P, a.start), a.h, c); (r.ps ||= []).push({ id: uid(), start: a.start, len, off: 0, clip: c }); } else { this.mic?.hold.delete(a.t0); this.mic?.log?.drop(a.h); } r.aa = this.aaNew(tr, this.P.loop.start, t); }
    this.recAt = this.P.loop.start;
  }
  /* 同一段錄過不只一次時，每一次都留成錄音版本；主要的編曲放最新而且夠完整的那一次。lo、hi 是這次錄到的範圍 */
  keepPass(tr, s, last) {
    const L = [...(s.rt.ps || []), ...(last ? [last] : [])]; s.rt.ps = null; if (!L.length) return; const mx = Math.max(...L.map(a => a.len)), use = L.findLast(a => a.len >= mx / 2), lo = Math.min(...L.map(a => a.start)), hi = Math.max(...L.map(a => a.start + a.len)), hit = a => a.start < hi - EPS && a.start + a.len > lo + EPS;
    const T = tr.takes ||= [], old = tr.arr.filter(a => hit(a) && !T.some(k => k.id === a.tk)); if (L.length < 2 && !old.length && !T.some(hit)) { if (!T.length) delete tr.takes; placeClip(tr, use); return use.id; }
    const add = a => { const k = { id: uid(), start: a.start, len: a.len, off: a.off || 0, name: `版本 ${tr.takeN = (tr.takeN || 0) + 1}`, clip: structuredClone(a.clip) }; T.push(k); return k; }; for (const a of old) a.tk = add(a).id; const N = L.map(a => [a, add(a)]); tr.tv = true; use.tk = N.find(x => x[0] === use)[1].id; use.clip = structuredClone(use.clip); placeClip(tr, use); return use.id;
  }
  beginRec() { this.recSp = this.recAt = this.sp; this.pass = []; for (const t of this.P.tracks) { const s = this.strips.get(t.id), r = s.rt; if (t.type === 'audio' && t.arm && this.mic?.on && !r.cur && !(r.q?.slot >= 0)) r.aa = this.aaNew(t, this.sp, this.nt); r.ar = r.cur && t.clips[r.cur.slot] ? { start: this.sp, clip: t.clips[r.cur.slot], off: (this.gb - r.cur.start) % t.clips[r.cur.slot].len } : null; r.an = []; r.ai = []; r.ps = null; } }
  arEnd(tr, s) { const r = s.rt, a = r.ar; r.ar = null; if (a && this.sp - a.start > EPS) { const id = uid(); (r.ai ||= []).push(id); placeClip(tr, { id, start: a.start, len: this.sp - a.start, off: a.off || 0, clip: structuredClone(a.clip) }); } }
  endRec() {
    if (!this.rec) return; if (this.playing) this.commit(null, this.pos()); this.rec = false; const S = this.P.sig, sum = { k: 'a', n: 0, names: [], clips: 0, audio: 0, at: Infinity, sel: [] };
    for (const t of this.P.tracks) { const s = this.strips.get(t.id); this.arEnd(t, s); if (s.rt.aa) sum.audio++; const au = this.aaEnd(t, s); if (au) sum.sel.push({ t, id: au }); const n = s.rt.an || [], it = (s.rt.ai || []).map(id => t.arr.find(a => a.id === id)).filter(Boolean); s.rt.an = s.rt.ai = null; sum.clips += it.length; if (n.length) { if (!s.rt.cur) s.rt.over = false; sum.n += n.length; sum.names.push(t.name); sum.at = Math.min(sum.at, ...n.map(x => x.s)); const pid = it.length ? null : this.midiPass(t, s, n); if (it.length) this.putNotes(t, n, it.filter(a => a.clip.notes)); const x = Math.min(...n.map(x => x.s)), a = t.arr.find(a => pid ? a.id === pid : a.start <= x + EPS && x < a.start + a.len - EPS); if (a) sum.sel.push({ t, id: a.id }); } }
    this.on('rec', sum);
  }
  /* MIDI：依彈奏的時間分成一輪一輪，各自變成片段後交給 keepPass */
  midiPass(t, s, n) {
    const B = this.pass || [], G = B.map(() => []).concat([[]]); for (const x of n) { let i = 0; while (i < B.length && x.g >= B[i] - EPS) i++; delete x.g; G[i].push(x); } const L = P => { const q = { id: 'x', name: t.name, type: t.type, inst: t.inst, arr: [] }; this.putNotes(q, P, []); return q.arr; };
    const R = G.filter(g => g.length).flatMap(g => { const a = L(g); if (B.length) for (const x of a) { const z = this.P.loop.start, e = this.P.loop.end; if (x.start >= z - EPS && x.start < e - EPS) { const d = x.start - z; x.clip.notes.forEach(m => m.s += d); x.start = z; x.len = x.clip.len = e - z; x.clip.notes = x.clip.notes.filter(m => m.s < x.len - EPS); for (const m of x.clip.notes) m.d = Math.min(m.d, x.len - m.s); } } return a; }); if (!R.length) return null; s.rt.ps = R.slice(0, -1); return this.keepPass(t, s, R[R.length - 1]);
  }
  /* 把彈奏的音寫進編曲。it 是這次錄音時正在播的片段：彈在它上面的音併進去（先把循環攤平），其餘的另外成為新片段 */
  putNotes(t, n, it) {
    const G = new Map(), add = (k, x) => G.has(k) ? G.get(k).push(x) : G.set(k, [x]);
    for (const x of n) { const a = it.find(a => x.s >= a.start - EPS && x.s < a.start + a.len - EPS); add(a || Math.max(0, ...it.map(a => a.start + a.len).filter(e => e <= x.s + EPS)), x); }
    for (const [a, N] of G) {
      if (typeof a === 'number') { const hi = Math.min(...it.map(i => i.start).filter(s => s > N[0].s)), b0 = Math.max(a, barAt(this.P, Math.min(...N.map(x => x.s))).t), b1 = Math.min(hi, varS(this.P) ? Math.max(...N.map(n => Math.max(barAt(this.P, n.s).e, nextBar(this.P, n.s + n.d - .5)))) : this.recEnd(N)); placeClip(t, { id: uid(), start: b0, len: b1 - b0, off: 0, clip: { id: uid(), name: t.name, len: b1 - b0, notes: N.map(x => ({ ...x, s: x.s - b0 })) } }); continue; }
      const c = a.clip, out = []; for (const m of c.notes) if (m.s < c.len) { const h = m.s + m.d - a.off; if (m.s < a.off - EPS && h > EPS) out.push({ ...m, s: 0, d: Math.min(h, a.len) }); for (let s = m.s - a.off; s < a.len - EPS; s += c.len) if (s > -EPS) out.push({ ...m, s: Math.max(0, s), d: arrDur(t, a, Math.max(0, s), m.p, m.d), sw: swung(m) }); }
      a.clip = { ...c, id: uid(), len: a.len, notes: [...out, ...N.map(x => ({ ...x, s: Math.max(0, x.s - a.start) }))] }; a.off = 0;
    }
  }
  noteOn(tr, p, v) {
    const s = this.strips.get(tr.id); if (!s) return null; const born = this.ctx.currentTime, at = { ...this.pos(), early: this.playing && born < this.t0 - .15 }, h = this.liveNote(s.eff || tr, s, p, v), k = { tr, s, p, v, at }; if (this.playing) this.hot.add(k);
    return { tr, p, v, h, at, off: () => { h?.release(Math.max(this.ctx.currentTime, born + .12)); if (this.hot.delete(k)) this.capture(tr, s, p, v, at, this.pos()); } };
  }
  /* 錄音結束時手還按著的音，先寫進去，不等放開 */
  commit(s, b) { for (const k of [...this.hot]) if (!s || k.s === s) { this.hot.delete(k); this.capture(k.tr, k.s, k.p, k.v, k.at, b); } }
  /* 對齊後落在循環終點的音，等於下一輪的開頭；留在終點就永遠不會播 */
  wrap(c) { for (const n of c.notes) if (n.s >= c.len - EPS) n.s = Math.max(0, n.s % c.len < EPS || c.len - n.s % c.len < EPS ? 0 : n.s % c.len); }
  capture(tr, s, p, v, a, b) {
    if (!this.playing || !tr.arm || a.early) return; const r = s.rt, q = this.P.recq, d = Math.max(.125, b.gb - a.gb), rq = x => q ? Math.round(x / q) * q : x; let n;
    if (r.rec) { n = { p, s: Math.max(0, rq(a.gb - r.rec.start)), d, v }; r.rec.clip.notes.push(n); }
    else if (r.last && a.gb >= r.last.start && a.gb < r.last.end - EPS && r.last.clip.notes) { const c = r.last.clip; n = { p, s: Math.max(0, rq(a.gb - r.last.start)), d, v }; c.notes.push(n); if (n.s >= r.last.max - EPS) n.s = 0; else c.len = Math.min(r.last.max, Math.max(c.len, this.recEnd([n]))); this.wrap(c); }   // 收尾前最後一刻彈的音
    else if (this.over && r.cur && tr.clips[r.cur.slot]?.notes) { const c = tr.clips[r.cur.slot]; n = { p, s: rq(((a.gb - r.cur.start) % c.len + c.len) % c.len) % c.len, d, v }; c.notes.push(n); this.dubN = (this.dubN || 0) + 1; }
    else if (this.rec) { a.rec = 1; (r.an ||= []).push({ p, s: Math.max(0, rq(a.sp)), d, v, g: a.gb }); return; }
    if (n) { a.rec = 1; /* 已經錄進片段，「找回剛才的彈奏」就不再算 */ this.skip.set(n, this.gb + .5); this.on('note', tr); }
  }
}
/* 奇數的十六分音符受搖擺影響；寫回的音符可用 n.sw 指定 */
const swung = n => n.sw ?? Math.floor(n.s * 4 + EPS) % 2 === 1;
/* 淡入 fi、淡出 fo 是拍數，ic、oc 是弧度（-1 慢起，0 直線，1 快起）。x 是距片段開頭幾拍，傳回 0–1 的音量 */
const fadeLen = a => { const i = Math.min(a.fi || 0, a.len); return [i, Math.min(a.fo || 0, a.len - i)]; };
const fadeCv = (x, c = 0) => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(x, Math.pow(4, -c));
function fadeAt(a, x) { const [i, o] = fadeLen(a), y = a.len - x; return (x < i ? fadeCv(x / i, a.ic) : 1) * (y < o ? fadeCv(y / o, a.oc) : 1); }
function autoVal(a, x, hold) { if (hold) { let v = a[0].v; for (const p of a) if (p.t <= x + EPS) v = p.v; return v; }
  if (x <= a[0].t) return a[0].v; for (let i = 1; i < a.length; i++) if (x < a[i].t) { const p = a[i - 1], q = a[i]; return p.v + (q.v - p.v) * (x - p.t) / (q.t - p.t); } return a[a.length - 1].v; }

/* ───── 編曲區段工具 ───── */
let uidN = 0; const uid = () => (Date.now().toString(36) + (uidN++).toString(36) + Math.random().toString(36).slice(2, 5));
function clearRange(tr, s, e, keep) {
  const out = []; for (const a of tr.arr) {
    const ae = a.start + a.len; if (keep?.has(a.id) || ae <= s + EPS || a.start >= e - EPS) { out.push(a); continue; }
    if (a.start < s - EPS) out.push({ ...a, len: s - a.start, fo: 0 }); if (ae > e + EPS) out.push({ ...a, id: a.start < s - EPS ? uid() : a.id, clip: structuredClone(a.clip), start: e, len: ae - e, off: (a.off + e - a.start) % a.clip.len, fi: 0 });
  } tr.arr = out;
}
function placeClip(tr, a) { clearRange(tr, a.start, a.start + a.len, new Set([a.id])); if (!tr.arr.some(x => x.id === a.id)) tr.arr.push(a); tr.arr.sort((x, y) => x.start - y.start); }

/* ───── 匯出 ───── */
/* dry：不經過最後的限幅器，用來把片段轉成音訊。開頭有 0.05 秒的預備時間 */
async function renderBuf(P, from, to, { scene, prog, dry, tail = 2.5, sr = 44100, ab } = {}) {
  const base = tail; tail = Math.max(tail, fullTail(new OfflineAudioContext(1, 1, sr), P.tracks));
  if (scene != null && varT(P)) P = { ...P, marks: [] }; const dur = secAt(P, to) - secAt(P, from) + tail, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new Off(2, Math.ceil((dur + .06) * sr), sr);
  if ([...P.tracks, ...(P.groups || []), ...P.returns, P.master].some(t => t.fx.some(f => f.on && FX[f.type].wk))) await fxMod(ctx).job;
  const e = new Engine(ctx, structuredClone(P), true); e.noLoop = true; e.playing = true; if (dry) { const m = e.strips.get(P.master.id).an; m.disconnect(); m.connect(ctx.destination); } e.gb = e.sp = from; e.nt = .05;
  if (scene != null) for (const t of e.all()) { const r = e.strips.get(t.id).rt; r.over = true; r.cur = t.clips?.[scene] ? { slot: scene, start: from } : null; }
  /* 分段排程：每秒暫停一次，只建立接下來要用的節點，長曲才算得快；不支援 suspend 的瀏覽器一次排完 */
  /* 有裝置自動化時每 0.1 秒停一次，讓不能預排的參數也對準時間 */
  const fine = [...P.tracks, ...(P.groups || []), ...P.returns, P.master].some(t => [t.auto, ...(t.arr || []).map(a => a.clip.auto), ...(t.clips || []).map(c => c?.auto)].some(A => A && Object.keys(A).some(k => k.includes(':') && A[k].length))), H = fine ? .1 : 1, LA = fine ? .15 : .3;
  let fin = false; const fill = t => { while (e.sp < to - EPS && e.nt < t) e.chunk(); if (!fin && e.sp >= to - EPS) { fin = true; for (const s of e.strips.values()) e.stopSrc(s, e.nt); } };
  let lazy = !!ctx.suspend; if (lazy) try { for (let k = 1; k * H < Math.min(dur, dur - tail + .5); k++) { const t = k * H; ctx.suspend(t).then(async () => { if (ab?.on) return; try { fill(t + H + LA); if (fine) await fxAck(e); prog?.(t / dur); } finally { ctx.resume(); } }); } } catch { lazy = false; }
  fill(lazy ? H + LA : Infinity);
  /* 取消時停在暫停點，不再往下算 */
  if (ab?.on) throw new Error('abort'); const run = ctx.startRendering(), out = ab ? await Promise.race([run, new Promise((_, no) => { ab.stop = () => { ab.on = true; no(new Error('abort')); }; })]) : await run; if (tail <= base) return out;
  /* 為了完整播放而多算的尾巴，沒有聲音的部分剪掉 */
  let n = Math.ceil((dur - tail + base + .06) * sr); for (let i = 0; i < 2; i++) { const d = out.getChannelData(i); let k = d.length; while (k > n && Math.abs(d[k - 1]) < 1e-4) k--; n = Math.max(n, k); } if (n >= out.length) return out;
  const cut = new AudioBuffer({ length: n, sampleRate: sr, numberOfChannels: 2 }); for (let i = 0; i < 2; i++) cut.copyToChannel(out.getChannelData(i).subarray(0, n), i); return cut;
}
/* WAV：16、24 位元整數或 32 位元浮點；單聲道或立體聲 */
function encodeWav(ch, sr, bits = 16) {
  const n = ch[0].length, k = ch.length, w = bits / 8, v = new DataView(new ArrayBuffer(44 + n * k * w)), S = (o, x) => { for (let i = 0; i < x.length; i++) v.setUint8(o + i, x.charCodeAt(i)); };
  S(0, 'RIFF'); v.setUint32(4, 36 + n * k * w, true); S(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, bits === 32 ? 3 : 1, true); v.setUint16(22, k, true); v.setUint32(24, sr, true); v.setUint32(28, sr * k * w, true); v.setUint16(32, k * w, true); v.setUint16(34, bits, true); S(36, 'data'); v.setUint32(40, n * k * w, true);
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < k; c++, o += w) {
    if (w === 2) v.setInt16(o, clamp(ch[c][i], -1, 1) * 32767, true); else if (w === 4) v.setFloat32(o, ch[c][i], true);
    else { const x = Math.round(clamp(ch[c][i], -1, 1) * 8388607); v.setUint8(o, x & 255); v.setInt16(o + 1, x >> 8, true); }
  }
  return v.buffer;
}
/* 範圍 a–b（拍）；sc 不為 null 時是該場景的一輪。範圍裡沒有音符就傳回 null */
function renderMidi(P, a = 0, b = 1e9, sc = null) {
  const T = 480, vl = n => { const o = [n & 127]; while (n >>= 7) o.unshift(n & 127 | 128); return o; }, u32 = n => [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255], str = s => [...new TextEncoder().encode(s)];
  const trk = ev => { ev.sort((a, b) => a[0] - b[0] || a[2] - b[2]); let l = 0; const d = []; for (const [t, m] of ev) { d.push(...vl(t - l), ...m); l = t; } d.push(0, 255, 47, 0); return [...str('MTrk'), ...u32(d.length), ...d]; };
  const at = sc == null && P.marks || [], ms = P.tracks.filter(t => t.type === 'midi'), tp = (x, b) => { const us = Math.round(6e7 / b); return [x, [255, 81, 3, us >> 16 & 255, us >> 8 & 255, us & 255], 0]; }, sg = (x, s) => [x, [255, 88, 4, s, 2, 24, 8], 0], k = at.filter(m => m.t > a + EPS && m.t < b - EPS), X = m => Math.round((m.t - a) * T);
  /* 第一軌標明是織音寫的，再匯入時鼓組格子才會放回原位；每軌附上最接近的 GM 音色編號 */
  const out = [trk([[0, [255, 1, 8, ...str('Loomtone')], -1], tp(0, at.length ? bpmAt(P, a) : P.bpm), sg(0, at.length ? barAt(P, a).s : P.sig), ...k.filter(m => m.bpm).map(m => tp(X(m), m.bpm)), ...k.filter(m => m.sig).map(m => sg(X(m), m.sig)), ...at.filter(m => m.n && m.t > a - EPS && m.t < b - EPS).map(m => { const s = str(tx(m.n)); return [Math.max(0, X(m)), [255, 6, ...vl(s.length), ...s], 0]; })])];
  let cnt = 0; ms.forEach((t, i) => { const ch = t.inst.type === 'drum' ? 9 : i % 15 + (i % 15 > 8), nm = str(tx(t.name)), ev = [[0, [255, 3, ...vl(nm.length), ...nm], -1]]; if (ch !== 9) ev.push([0, [192 | ch, scoreInst(t)[2] - 1], -.5]); for (const n of scoreNotes(t, a, b, sc)) { cnt++; ev.push([Math.round(n.s * T), [144 | ch, n.p, n.v], 1], [Math.max(Math.round(n.s * T) + 1, Math.round(n.e * T)), [128 | ch, n.p, 0], 0]); } out.push(trk(ev)); });
  if (!cnt) return null; return new Blob([new Uint8Array([...str('MThd'), 0, 0, 0, 6, 0, 1, 0, out.length, T >> 8, T & 255, ...out.flat()])], { type: 'audio/midi' });
}
