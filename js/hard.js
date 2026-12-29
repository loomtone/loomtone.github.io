'use strict';
/* 經典硬體的聲音：全部用瀏覽器內建的節點組成，不用 AudioWorklet。
   專案裡只要有一個 worklet，整首歌就會改到另一條執行緒上運算，較容易斷音。只有自動校音需要逐取樣追音高，仍在 fxproc.js */
const hdB = .28, hdC = Math.tanh(hdB), hdL = v => 20 * Math.log10(v + 1e-9), hdO = d => d <= -60 ? 0 : dg2(d);
/* 內建壓縮器會依設定自動補音量。照規格的公式算出它補了多少，才能扣掉再用自己的輸出增益 */
const hdMk = new Map(), dcMake = (T, W, R) => {
  const key = [T, W, R].join(); let r = hdMk.get(key); if (r != null) return r; const l = dg2(T), end = dg2(T + W), knee = (x, k) => x < l ? x : l + (1 - Math.exp(-k * (x - l))) / k, dB = x => 20 * Math.log10(x); let lo = .1, hi = 1e4, k = 5;
  if (W > 0) for (let i = 0; i < 15; i++) { const s = (dB(knee(end * 1.001, k)) - dB(knee(end, k))) / (dB(end * 1.001) - dB(end)); if (s < 1 / R) hi = k; else lo = k; k = Math.sqrt(lo * hi); }
  const y = W > 0 ? 1 < end ? dB(knee(1, k)) : dB(knee(end, k)) + (0 - T - W) / R : T - T / R; r = -.6 * y; if (hdMk.size > 400) hdMk.clear(); hdMk.set(key, r); return r;
};
/* 壓縮：out 已扣掉自動補的音量。內建壓縮器固定慢 6 毫秒，要和原音混合時用 lat 對齊 */
/* 壓縮器的設定每 128 個取樣才更新一次，改得太快會有階梯聲，所以滑得比其他旋鈕慢 */
const pz = (q, v, ctx) => { if (q.pv === v) return; q.pv = v; if (INIT) q.value = v; else q.setTargetAtTime(v, SOFT ? SOFT.t : ctx.currentTime, .07); };
const hdComp = ctx => {
  const c = ctx.createDynamicsCompressor(), o = G(ctx); c.connect(o);
  return { in: c, out: o, set(T, W, R, a, r) { T = clamp(T, -100, 0); W = clamp(W, 0, 40); R = clamp(R, 1, 20); pz(c.threshold, T, ctx); pz(c.knee, W, ctx); pz(c.ratio, R, ctx); ps(c.attack, clamp(a, 0, 1), ctx); ps(c.release, clamp(r, .01, 1), ctx); pz(o.gain, dg2(-dcMake(T, W, R)), ctx); }, gr: () => -c.reduction };
};
const hdLat = ctx => { const d = ctx.createDelay(.02); d.delayTime.value = Math.floor(.006 * ctx.sampleRate) / ctx.sampleRate; return d; };
/* 儀表：讀最近一小段的峰值 */
const hdPk = (ctx, n) => { const a = ctx.createAnalyser(), b = new Float32Array(a.fftSize = 1024); n.connect(a); let v = 0; return () => { a.getFloatTimeDomainData(b); let m = 0; for (const x of b) { const q = Math.abs(x); if (q > m) m = q; } return hdL(v = Math.max(m, v * .55)); }; };
const hdVal = (ctx, n) => { const a = ctx.createAnalyser(), b = new Float32Array(a.fftSize = 32); n.connect(a); return () => { a.getFloatTimeDomainData(b); return b[31]; }; };
const hdMono = (ctx, v) => { const g = G(ctx, v); g.channelCount = 1; g.channelCountMode = 'explicit'; return g; }, hdSt = ctx => { const g = G(ctx); g.channelCount = 2; g.channelCountMode = 'explicit'; return g; };
const hdF = (f, ctx, hz, q, g) => { ps(f.frequency, Math.min(hz, ctx.sampleRate / 2), ctx); if (q != null) ps(f.Q, q, ctx); if (g != null) ps(f.gain, g, ctx); };
const hdCos = ctx => ctx.createPeriodicWave(new Float32Array([0, 1]), new Float32Array([0, 0]), { disableNormalization: true });
/* 音量偵測：絕對值再平滑，讀數約是峰值的 0.64 倍 */
const hdEnv = (ctx, hz) => { const i = hdMono(ctx), a = pdAbs(ctx), l = biq(ctx, 'lowpass', hz, pdQ(.5)); chainN(i, a.in); a.out.connect(l); return { in: i, out: l }; };
/* 彈簧：兩條來回反射，再用一串全通讓高低頻先後到達 */
const hdSpring = ctx => {
  const i = hdSt(ctx), l = biq(ctx, 'lowpass', 4200, pdQ(.6)), h = biq(ctx, 'highpass', 120, pdQ(.6)), sp = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2), o = G(ctx, .7), A = Array.from({ length: 8 }, () => biq(ctx, 'allpass', 3400, .5)); chainN(i, l, h, sp);
  [[.0337, .0411], [.0371, .0443]].forEach((L, c) => L.forEach(t => { const n = hdMono(ctx), d = ctx.createDelay(.1), f = biq(ctx, 'lowpass', 4800, pdQ(.5)), g = G(ctx, -.74); d.delayTime.value = t; sp.connect(n, c); chainN(n, d, f, g, n); d.connect(m, 0, c); })); chainN(m, o, ...A); return { in: i, out: A[7] };
};

const HARD = {
  fet(ctx) {
    const i = G(ctx), c = hdComp(ctx), s = G(ctx), t = pdShape(ctx, 'fet', x => Math.tanh(x + .06) - Math.tanh(.06), 4), h = biq(ctx, 'highpass', 8, -3), w = G(ctx), o = G(ctx), d = hdLat(ctx), y = G(ctx); chainN(i, c.in); chainN(c.out, s, t.in); chainN(t.out, h, w, o); const inp = G(ctx); inp.connect(i); chainN(inp, d, y, o);
    return { in: inp, out: o, m: c.gr, set(p) { const all = p.ra === 'all', r = all ? 14 : +p.ra, k = all ? 2.1 : 1.2; ps(i.gain, dg2(p.in), ctx); c.set(all ? -29 : -27 + { 4: 0, 8: 1.5, 12: 3, 20: 4 }[p.ra], all ? 4 : 6, r, .0008 * 40 ** (-(p.at - 1) / 6), 1.1 * 22 ** (-(p.re - 1) / 6) * (all ? .6 : 1)); ps(s.gain, k, ctx); ps(w.gain, 1.6 / k * dg2(p.out) * p.mix, ctx); ps(y.gain, 1 - p.mix, ctx); } };
  },
  /* 高頻感應：先把高頻加強再壓縮，出來用相反的曲線還原，等於只讓偵測端聽到加強後的聲音 */
  opto(ctx) {
    const i = G(ctx), a = biq(ctx, 'highshelf', 1500), c = hdComp(ctx), b = biq(ctx, 'highshelf', 1500), s = G(ctx), t = pdShape(ctx, 'opto', x => (Math.tanh(x + .14) - Math.tanh(.14)) * 1.28, 6), h = biq(ctx, 'highpass', 8, -3), w = G(ctx), o = G(ctx), d = hdLat(ctx), y = G(ctx); chainN(i, a, c.in); chainN(c.out, b, s, t.in); chainN(t.out, h, w, o); chainN(i, d, y, o);
    return { in: i, out: o, m: c.gr, set(p) { const lim = p.md === 'lim', th = 2 - p.pk * .42 - 4; hdF(a, ctx, 1500, null, p.hf * 12); hdF(b, ctx, 1500, null, -p.hf * 12); c.set(Math.min(0, th), 14, p.pk > 0 ? lim ? 12 : 3.2 : 1, .012, .45); ps(s.gain, dg2(p.gain) * .8, ctx); ps(w.gain, p.mix, ctx); ps(y.gain, 1 - p.mix, ctx); } };
  },
  /* 低頻不觸發：偵測前先壓低低頻，出來再補回 */
  mu(ctx) {
    const i = G(ctx), g = G(ctx), a = biq(ctx, 'lowshelf', 20), c = hdComp(ctx), b = biq(ctx, 'lowshelf', 20), t = pdShape(ctx, 'mu', x => (Math.tanh(x + hdB) - hdC) * 1.54, 4), h = biq(ctx, 'highpass', 8, -3), w = G(ctx), o = G(ctx), d = hdLat(ctx), y = G(ctx), s = G(ctx, .7); chainN(i, g, a, c.in); chainN(c.out, b, s, t.in); chainN(t.out, h, w, o); chainN(i, d, y, o);
    const TC = { 1: [.0008, .2], 2: [.0008, .4], 3: [.0016, .7], 4: [.0016, 1], 5: [.004, .85], 6: [.0008, .3] };
    return { in: i, out: o, m: c.gr, set(p) { const e = p.sc > 25 ? 14 : 0, [at, re] = TC[p.tc]; ps(g.gain, dg2(p.in), ctx); hdF(a, ctx, p.sc, null, -e); hdF(b, ctx, p.sc, null, e); c.set(p.th, Math.min(26, -p.th), 5, at, re); ps(w.gain, dg2(p.out) * p.mix, ctx); ps(y.gain, 1 - p.mix, ctx); } };
  },
  tubeq(ctx) {
    const F = ['lowshelf', 'lowshelf', 'peaking', 'highshelf'].map(t => biq(ctx, t, 1000)), d = G(ctx), t = pdShape(ctx, 'tube', x => Math.tanh(x + hdB) - hdC, 6, '2x'), h = biq(ctx, 'highpass', 8, -3), o = G(ctx); chainN(...F, d, t.in); chainN(t.out, h, o);
    return { in: F[0], out: o, set(p) { const lf = +p.lf, k = .15 + p.dr * p.dr * 3.5, [a, b, c, e] = F; hdF(a, ctx, lf * 1.6, null, p.lb * 1.35); hdF(b, ctx, lf * 3.4, null, -p.la * 1.75 * (1 - p.lb * .058)); hdF(c, ctx, p.hf * 1000, 2.6 - p.bw * .22, p.hb * (1.8 - p.bw * .06)); hdF(e, ctx, p.af * 900, null, -p.ha * 1.6); ps(d.gain, k, ctx); ps(o.gain, hdO(p.out) / k / (1 - hdC * hdC), ctx); } };
  },
  strip(ctx) {
    const i = G(ctx), v = G(ctx), e = hdEnv(ctx, 16), k = G(ctx, 0), q = pdShape(ctx, 'sgate', x => { const u = clamp((x - .6) / .5, 0, 1); return u * u * (3 - 2 * u); }, 2), a = G(ctx, 0), F = ['highpass', 'lowpass', 'highshelf', 'peaking', 'peaking', 'lowshelf'].map(t => biq(ctx, t, 1000)), c = hdComp(ctx), s = G(ctx), t = pdShape(ctx, 'tanh', Math.tanh, 4), o = G(ctx); i.connect(v); i.connect(e.in); chainN(e.out, k, q.in); q.out.connect(a).connect(v.gain); chainN(v, ...F, c.in); chainN(c.out, s, t.in); t.out.connect(o); const gv = hdVal(ctx, q.out); let gate = false;
    return { in: i, out: o, m: () => [c.gr(), gate && gv() < .5 ? 1 : 0], set(p) {
      gate = p.gt > -80; ps(k.gain, gate ? 1 / (dg2(p.gt) * .64) : 0, ctx); ps(a.gain, gate ? .99 : 0, ctx); ps(v.gain, gate ? .01 : 1, ctx); hdF(F[0], ctx, p.hp <= 16 ? 5 : p.hp, pdQ(.75)); hdF(F[1], ctx, p.lp >= 22000 ? 1e5 : p.lp, pdQ(.7)); hdF(F[2], ctx, p.hf, null, p.hg); hdF(F[3], ctx, p.mf, p.mq, p.mg); hdF(F[4], ctx, p.nf, p.nq, p.ng); hdF(F[5], ctx, p.lf, null, p.lg);
      const on = p.th < 10; c.set(on ? Math.min(0, p.th - 3) : 0, on ? 6 : 0, on ? p.ra : 1, .01, p.re); ps(s.gain, .35, ctx); ps(o.gain, dg2(on ? (10 - p.th) * (1 - 1 / p.ra) * .22 : 0) * hdO(p.out) / .35, ctx); } };
  },
  /* 消齒音：量齒音那一段的音量，直接控制高頻棚架的增益 */
  vox(ctx) {
    const g = G(ctx), h = biq(ctx, 'highpass', 80, -3), t = pdShape(ctx, 'tube', x => Math.tanh(x + hdB) - hdC, 6, '2x'), h2 = biq(ctx, 'highpass', 8, -3), u = G(ctx), c = hdComp(ctx), M = G(ctx), F = ['lowshelf', 'peaking', 'peaking', 'highshelf'].map(t => biq(ctx, t, 1000)), D = biq(ctx, 'highshelf', 6000), sh = biq(ctx, 'highpass', 6000, -2), e = hdEnv(ctx, 14), k = G(ctx, 0), q = pdShape(ctx, 'ess', x => clamp(20 * Math.log10(Math.max(x, 1)) / 24, 0, 1), 16), q2 = pdShape(ctx, 'pos', x => clamp(x, 0, 1), 1), a = G(ctx, 0), z = G(ctx), o = G(ctx), lv = G(ctx);
    chainN(h, g, t.in); chainN(t.out, h2, u, c.in); chainN(c.out, M, D, ...F, o); chainN(M, sh, e.in); chainN(e.out, k, q.in); chainN(q.out, z, q2.in); q2.out.connect(a).connect(D.gain); const dv = hdVal(ctx, a);
    const VT = { s: .16, ms: .08, m: .04, mf: .016, f: .004 };
    return { in: h, out: o, m: () => [c.gr(), Math.max(0, -dv())], set(p) {
      const d = .2 + p.dr * p.dr * 3; hdF(h, ctx, +p.lc || 5, -3); ps(g.gain, dg2(p.gain) * d, ctx); ps(u.gain, 1 / d / .926, ctx); c.set(Math.min(0, p.th - 3), 8, 3.1, VT[p.at], p.re); ps(M.gain, dg2(-p.th * .22), ctx);
      hdF(D, ctx, p.df * .9); hdF(sh, ctx, p.df * .8); ps(k.gain, 1 / (.64 * dg2(-14 - p.ds * 26)), ctx); ps(z.gain, p.ds > 0 ? 1 / p.ds : 0, ctx); ps(a.gain, -24 * p.ds * .8, ctx);
      hdF(F[0], ctx, 180, null, p.lo); hdF(F[1], ctx, 900, .9, p.mid); hdF(F[2], ctx, 4200, .8, p.pre); hdF(F[3], ctx, 11000, null, p.air); ps(o.gain, hdO(p.out), ctx); } };
  },
  amp(ctx) {
    const A = { cl: { g1: .5, r1: 16, g2: .7, tight: 60, mf: 500, cab: [85, 120, 2.5, 550, -3, 3400, 6, 5600], lv: 1.35 }, br: { g1: 1, r1: 60, g2: 1.5, tight: 110, mf: 750, cab: [80, 120, 3.5, 700, 1, 2700, 6, 4900], lv: .34 }, hi: { g1: 3, r1: 230, g2: 2.6, tight: 170, mf: 650, cab: [72, 105, 5, 480, -4, 2600, 5.5, 4600], lv: .24 } };
    const h = biq(ctx, 'highpass', 80, pdQ(.6)), g = hdSt(ctx), mix = G(ctx), T = ['lowshelf', 'peaking', 'highshelf', 'highshelf'].map(t => biq(ctx, t, 1000)), dc = biq(ctx, 'highpass', 20, -3), s = pdShape(ctx, 'tanh', Math.tanh, 4), C = ['highpass', 'peaking', 'peaking', 'peaking', 'lowpass', 'lowpass'].map(t => biq(ctx, t, 1000)), o = G(ctx), rv = G(ctx, 0); h.connect(g); chainN(dc, ...T, mix, s.in); chainN(s.out, ...C, o); rv.connect(mix); let sp, V = {}, md; const lv = hdPk(ctx, o);
    /* 每個機型一條兩級真空管曲線，切換機型時短暫淡接 */
    const tube = k => V[k] ||= (() => { const a = A[k], w = pdShape(ctx, 'amp' + k, x => Math.tanh((Math.tanh(x + hdB) - hdC) * a.g2 - .1) + Math.tanh(.1), 7, '4x'), i = G(ctx, 0); i.connect(w.in); w.out.connect(dc); return { i, on: false }; })();
    return { in: h, out: o, m: lv, set(p) {
      const a = A[p.md], c = a.cab, t = v => (v - 5) / 5, k = 2 ** ((.5 - p.mic) * 1.5); if (md !== p.md) { md = p.md; const x = tube(md); if (!x.on) { x.on = true; clearTimeout(x.t); g.connect(x.i); } for (const j in V) { ps(V[j].i.gain, j === md ? 1 : 0, ctx); if (j !== md && V[j].on && !(ctx instanceof OfflineAudioContext)) { const w = V[j]; clearTimeout(w.t); w.t = setTimeout(() => { if (md !== j && w.on) { w.on = false; g.disconnect(w.i); } }, 1500); } } }
      hdF(h, ctx, a.tight); ps(g.gain, a.g1 * a.r1 ** (p.gain / 10), ctx); hdF(T[0], ctx, 140, null, t(p.ba) * 11); hdF(T[1], ctx, a.mf, .7, t(p.mi) * 9); hdF(T[2], ctx, 2200, null, t(p.tr) * 11); hdF(T[3], ctx, 3800, null, p.pr * .8 - 3); if (p.rv > 0 && !sp) { sp = hdSpring(ctx); T[3].connect(sp.in); sp.out.connect(rv); } ps(rv.gain, (p.rv / 10) ** 1.5 * 1.1, ctx); ps(s.in.gain, .9 / 4, ctx);
      hdF(C[0], ctx, c[0], pdQ(.9)); hdF(C[1], ctx, c[1], 1, c[2] + p.mic * 2); hdF(C[2], ctx, c[3], .8, c[4]); hdF(C[3], ctx, c[5], 1.1, c[6] * (1.4 - p.mic * 1.5)); hdF(C[4], ctx, c[7] * k, pdQ(.8)); hdF(C[5], ctx, c[7] * k * 1.15, -3); ps(o.gain, a.lv / (1 + p.gain * .035) * dg2(p.out), ctx); } };
  },
  echo(ctx) {
    const H = { 1: [1, 0, 0, 0], 2: [0, 1, 0, 0], 3: [0, 0, 1, 0], 4: [0, 1, 1, 0], 5: [1, 0, 0, 1], 6: [0, 1, 0, 1], 7: [0, 0, 1, 1], 8: [1, 1, 0, 1], 9: [0, 1, 1, 1], 10: [1, 0, 1, 1], 11: [1, 1, 1, 1], 12: [0, 0, 0, 1] };
    const i = G(ctx), o = G(ctx), s = pdShape(ctx, 'tape', x => Math.tanh(x * 1.15) / 1.05, 4), sum = G(ctx), hp = biq(ctx, 'highpass', 90, pdQ(.6)), lp = biq(ctx, 'lowpass', 4200, pdQ(.6)), fb = G(ctx, 0), a = biq(ctx, 'lowshelf', 250), b = biq(ctx, 'highshelf', 2500), ev = G(ctx, 0), wow = G(ctx, 0), S = [[.9, .0022], [7.1, .0004], [.23, .002]].map(([f, d]) => { const l = osc(ctx, 'sine', f); l.connect(G1(ctx, d, wow)); l.start(); return l; }), mix = G(ctx), rv = G(ctx, 0), sf = G(ctx, 0); let sp, on = false, dd = 0;
    i.connect(o); i.connect(mix); mix.connect(s.in); const D = [1, 2, 3].map(k => { const d = ctx.createDelay(3.2), g = G(ctx, 0), w = G(ctx, 0); s.out.connect(d).connect(g).connect(sum); wow.connect(w).connect(d.delayTime); return { d, g, w, k }; }); chainN(sum, hp, lp, fb, mix); chainN(lp, a, b, ev, o); rv.connect(o); const lv = hdPk(ctx, mix);
    return { in: i, out: o, S, m: () => [lv(), dd], set(p, bpm) {
      const h = H[p.md], spb = 60 / (bpm || 120); let d = p.rate / 1000; if (p.sy === 'on') { const u = [1 / 8, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 1].map(x => x * spb); d = u.reduce((a, x) => Math.abs(Math.log(x / d)) < Math.abs(Math.log(a / d)) ? x : a); } dd = d = clamp(d, .02, 1); const t = SOFT ? SOFT.t : ctx.currentTime, N = 1 / Math.sqrt(h[0] + h[1] + h[2] || 1);
      for (const x of D) { if (x.v !== d) { x.v = d; if (on) x.d.delayTime.setTargetAtTime(d * x.k, t, .12); else x.d.delayTime.value = d * x.k; } ps(x.w.gain, d * x.k, ctx); ps(x.g.gain, h[x.k - 1] * N, ctx); } on = true; ps(wow.gain, p.wow, ctx); ps(fb.gain, p.fb, ctx); ps(ev.gain, p.ev * 1.4, ctx); hdF(a, ctx, 250, null, p.ba); hdF(b, ctx, 2500, null, p.tr);
      const r = h[3] ? p.rv * p.rv * 1.6 : 0; if (r && !sp) { sp = hdSpring(ctx); i.connect(sp.in); lp.connect(sf).connect(sp.in); sp.out.connect(rv); } ps(sf.gain, .3 * p.ev * 1.4, ctx); ps(rv.gain, r, ctx); } };
  },
  /* 轉動用同步的正弦與餘弦振盪器：左右麥克風各取不同角度，控制音量、亮度與到達時間 */
  rotary(ctx) {
    const i = G(ctx), o = G(ctx), dry = G(ctx), wet = G(ctx), mo = hdMono(ctx), t = pdShape(ctx, 'tanh', Math.tanh, 4), n = G(ctx), mg = ctx.createChannelMerger(2), W = hdCos(ctx), sm = .00055, S = []; i.connect(dry).connect(o); chainN(i, mo, t.in); t.out.connect(n); mg.connect(wet).connect(o);
    const rot = () => [0, 1].map(k => { const l = ctx.createOscillator(); if (k) l.setPeriodicWave(W); l.frequency.value = 0; l.start(); S.push(l); return l; }), hR = rot(), bR = rot(), H = chainN(n, biq(ctx, 'highpass', 800, -3), biq(ctx, 'highpass', 800, -3), biq(ctx, 'peaking', 2600, .9), biq(ctx, 'lowpass', 7000, -3)), B = chainN(n, biq(ctx, 'lowpass', 800, -3), biq(ctx, 'lowpass', 800, -3), biq(ctx, 'highpass', 60, -3));
    const C = [-1, 1].map((s, c) => {
      const ang = L => { const a = G(ctx), b = G(ctx); const u = G(ctx); L[1].connect(a).connect(u); L[0].connect(b).connect(u); return { u, a, b }; }, h = ang(hR), b = ang(bR), dl = (src, base, d, u) => { const x = ctx.createDelay(.03); x.delayTime.value = base; src.connect(x); u.connect(G1(ctx, d, x.delayTime)); return x; };
      const x1 = dl(H, .00007 + sm, -sm, h.u), l = biq(ctx, 'lowpass', 8500, pdQ(.6)), am = G(ctx), ad = G(ctx), x2 = dl(H, .00007 + sm * 5.3, sm, h.u), rf = G(ctx), hg = G(ctx), x3 = dl(B, .00007 + sm * .5, -sm * .5, b.u), bm = G(ctx), bd = G(ctx), bg = G(ctx); h.u.connect(G1(ctx, 1300, l.detune)); chainN(x1, l, am, hg); chainN(x2, rf, hg); h.u.connect(ad).connect(am.gain); chainN(x3, bm, bg); b.u.connect(bd).connect(bm.gain); hg.connect(mg, 0, c); bg.connect(mg, 0, c); return { s, h, b, am, ad, rf, hg, bm, bd, bg };
    });
    const R = [{ v: 0 }, { v: 0 }], now = r => r.t0 == null ? r.v : r.v + (r.f - r.v) * Math.exp(-Math.max(0, ctx.currentTime - r.t0) / r.tau); let first = true;
    return { in: i, out: o, S, m: () => [0, 0, now(R[0]), now(R[1])], set(p) {
      const T = { off: [0, 0], slow: [.8, .67], fast: [6.7, 5.7] }[p.sp], q = 4 ** (.5 - p.ac), d = .3 + p.dr * p.dr * 9, c0 = p.mic, at = SOFT ? SOFT.t : ctx.currentTime; [[hR, .9], [bR, 5]].forEach(([L, k], j) => { const r = R[j], f = T[j], tau = k * q / 2.3; if (first) { for (const l of L) l.frequency.value = f; r.v = f; r.last = f; } else if (r.last !== f || r.tau !== tau && r.t0 != null) { const cur = now(r); r.f = cur; r.t0 = ctx.currentTime; r.v = f; r.tau = tau; r.last = f; for (const l of L) l.frequency.setTargetAtTime(f, at, tau); } }); first = false;
      ps(t.in.gain, d / 4, ctx); ps(n.gain, 1.1 / (.25 + d * .75), ctx); ps(dry.gain, 1 - p.mix, ctx); ps(wet.gain, p.mix, ctx); const a = p.wid * Math.PI / 4, A = .55 * (1 - c0 * .6) / 2, E = .4 * (1 - c0 * .5) / 2;
      for (const c of C) { ps(c.h.a.gain, Math.cos(a), ctx); ps(c.h.b.gain, -c.s * Math.sin(a), ctx); ps(c.b.a.gain, Math.cos(a), ctx); ps(c.b.b.gain, c.s * Math.sin(a), ctx); ps(c.am.gain, 1 - A, ctx); ps(c.ad.gain, A, ctx); ps(c.rf.gain, .12 + c0 * .22, ctx); ps(c.hg.gain, 1.5 * Math.min(1, 2 * p.bal), ctx); ps(c.bm.gain, 1 - E, ctx); ps(c.bd.gain, E, ctx); ps(c.bg.gain, 1.25 * Math.min(1, 2 - 2 * p.bal), ctx); } } };
  },
  chamber(ctx) {
    const RM = { wood: { t: .75, sz: .62, lp: 5600, er: [3.1, 5.7, 8.3, 11.9, 16.1, 19.7, 24.4, 31.3], mod: .2, g: 1 }, tile: { t: 2.3, sz: .85, lp: 10500, er: [4.3, 7.1, 9.7, 13.3, 17.9, 22.3, 27.1, 35.9], mod: .5, g: .82 }, hall: { t: 4.6, sz: 1.75, lp: 6700, er: [11, 19, 27, 38, 47, 59, 71, 83], mod: .8, g: .72 } }, FD = [.0297, .0371, .0411, .0437, .0533, .0613, .0677, .0731];
    const i = hdSt(ctx), dry = G(ctx), o = G(ctx), lc = biq(ctx, 'highpass', 120, pdQ(.6)), hc = biq(ctx, 'lowpass', 9000, pdQ(.6)), pd = ctx.createDelay(.35), sp = ctx.createChannelSplitter(2), er = ctx.createChannelMerger(2), eg = G(ctx), late = ctx.createChannelMerger(2), lg = G(ctx), dir = G(ctx), bus = hdSt(ctx), bs = ctx.createChannelSplitter(2), bm = ctx.createChannelMerger(2), wet = G(ctx); chainN(i, dry, o); chainN(i, lc, hc, pd, sp); pd.connect(dir).connect(bus); er.connect(eg).connect(bus); late.connect(lg).connect(bus); bus.connect(bs); const X = [[0, 0], [1, 1], [0, 1], [1, 0]].map(([a, b]) => { const g = G(ctx); bs.connect(g, a); g.connect(bm, 0, b); return g; }); bm.connect(wet).connect(o);
    /* 早期反射：每聲道 8 個，單數來自同側、雙數來自對側 */
    const E = [0, 1].flatMap(c => [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const d = ctx.createDelay(.12), g = G(ctx, (k & 2 ? -1 : 1) * (.8 - k * .07) * .45); sp.connect(d, k & 1 ? c : 1 - c); d.connect(g).connect(er, 0, c); return { d, k, c }; }));
    /* 擴散後進八條回授延遲（混合方式見 rack.js 的 pdMix） */
    let n = ctx.createDelay(.12); const n0 = n; pd.connect(n); const n1 = ctx.createChannelSplitter(2), n2 = ctx.createChannelMerger(2); n.connect(n1); const nl = G(ctx), nr = G(ctx); n1.connect(nl, 0); n1.connect(nr, 1); pdDif(ctx, nl, nr, [.0047, .0036, .0127, .0093]).forEach((g, c) => g.connect(n2, 0, c)); n = n2;
    const is = ctx.createChannelSplitter(2), st = hdSt(ctx), S = [.31, .43].map(f => { const l = osc(ctx, 'sine', f); l.start(); return l; }); n.connect(st).connect(is);
    const L = FD.map((s, k) => { const u = hdMono(ctx), a = hdMono(ctx, .5), d = ctx.createDelay(.2), l = biq(ctx, 'lowpass', 6000, pdQ(.5)), g = G(ctx, 0), md = G(ctx, 0); is.connect(a, k & 1); a.connect(u); chainN(u, d, l, g, u); S[k >> 1 & 1].connect(md).connect(d.delayTime); return { s, d, l, g, md, k }; }); pdMix(ctx, L.map(l => l.g), late);
    let on = false; const dt = (q, v, tau) => { if (q.pv === v) return; q.pv = v; if (on) q.setTargetAtTime(v, SOFT ? SOFT.t : ctx.currentTime, tau); else q.value = v; };
    return { in: i, out: o, S, set(p) {
      const R = RM[p.rm], T = R.t * p.dec; hdF(lc, ctx, p.lc); hdF(hc, ctx, p.hc); dt(pd.delayTime, p.pd / 1000 + .0002, .15); dt(n0.delayTime, R.er[0] / 1000, .03); for (const e of E) dt(e.d.delayTime, R.er[e.k] / 1000 * (e.c ? 1.07 : 1), .03);
      for (const l of L) { const m = R.mod * 6 / ctx.sampleRate; dt(l.d.delayTime, l.s * R.sz + m, .03); ps(l.md.gain, (l.k & 1 ? 1 : -1) * m, ctx); hdF(l.l, ctx, R.lp); ps(l.g.gain, 10 ** (-3 * l.s * R.sz / T), ctx); } on = true;
      ps(eg.gain, R.g * (1.25 - p.mic * .85), ctx); ps(lg.gain, R.g * (.35 + p.mic * .95) * .66, ctx); ps(dir.gain, (1 - p.mic) ** 2 * .7, ctx); X.forEach((g, k) => ps(g.gain, k < 2 ? (1 + p.wid) / 2 : (1 - p.wid) / 2, ctx)); ps(dry.gain, Math.cos(p.mix * Math.PI / 2), ctx); ps(wet.gain, Math.sin(p.mix * Math.PI / 2), ctx); } };
  },
  reel(ctx) {
    const IP = { 7: { hf: 12500, b: 45, bg: 3.6, w: 1.7, em: 7, n: 1.6 }, 15: { hf: 23000, b: 62, bg: 3, w: 1, em: 5, n: 1 }, 30: { hf: 42000, b: 110, bg: 1.8, w: .55, em: 3, n: .7 } };
    const i = G(ctx), a = biq(ctx, 'highshelf', 4500), d = ctx.createDelay(.05), w = G(ctx, 0), t = pdShape(ctx, 'tanh2', Math.tanh, 5, '2x'), as = ctx.createConstantSource(), c = hdSt(ctx), b = biq(ctx, 'highshelf', 4500), F = ['peaking', 'highpass', 'lowpass'].map(k => biq(ctx, k, 100)), dc = biq(ctx, 'highpass', 12, -3), o = G(ctx), ng = G(ctx, 0), S = [[.62, .0028], [8.3, .00009], [.27, .0011]].map(([f, k]) => { const l = osc(ctx, 'sine', f); l.connect(G1(ctx, k, w)); l.start(); return l; });
    as.offset.value = .175; as.start(); S.push(as); as.connect(t.in); w.connect(d.delayTime); chainN(i, a, d, t.in); chainN(t.out, dc, c, b, ...F, o); ng.connect(b); let nz, inDb = 0; const lv = hdPk(ctx, c);
    return { in: i, out: o, S, m: () => lv() + inDb, set(p) {
      const s = IP[p.sp], e = s.em * (1.3 - p.bias * .6), W = p.wow * s.w; inDb = p.in * .82; hdF(a, ctx, 4500, null, e); hdF(b, ctx, 4500, null, -e); hdF(F[0], ctx, s.b, 1, s.bg * p.bump * 2); hdF(F[1], ctx, s.b * .3, -3); hdF(F[2], ctx, s.hf * (1.25 - p.bias * .5), pdQ(.65)); ps(i.gain, dg2(p.in), ctx); ps(t.in.gain, .75 / 5, ctx); ps(as.offset, (.1 + (1 - p.bias) * .15) / .75, ctx); ps(c.gain, dg2(-p.in * .82) * 1.02 / .75, ctx); ps(w.gain, W, ctx); ps(d.delayTime, .0006 + W * .0045, ctx); ps(o.gain, hdO(p.out), ctx);
      const n = p.no * p.no * s.n * .02; if (n > 0 && !nz) { nz = [0, .9].map((at, k) => { const x = ctx.createBufferSource(); x.buffer = noiseBufs(ctx).noise; x.loop = true; x.start(0, at); return x; }); const m = ctx.createChannelMerger(2); nz.forEach((x, k) => x.connect(m, 0, k)); const va = G(ctx, 0), u = clMono(ctx), lg = clLag(ctx), c2 = clClamp(ctx); m.connect(va).connect(ng);
        /* 底噪只在有聲音時出現，停止後約一秒淡出 */
        u.gain.value = 1000; chainN(i, u, clAbs(ctx), clClamp(ctx), G(ctx, 8), lg.in); lg.set(.4); lg.out.connect(c2).connect(va.gain); S.push(...nz); } ps(ng.gain, n, ctx); } }
  },
};
/* 第一次套用時直接到位，不從預設值滑過去 */
const hdMake = f => ctx => {
  const x = f(ctx); let first = true, dead = false; return { in: x.in, out: x.out, tail: x.out, get m() { return x.m?.(); }, set(p, bpm) { if (dead) return; const z = INIT; if (first) INIT = true; try { x.set(p, bpm); } finally { INIT = z; first = false; } }, kill() { dead = true; for (const s of x.S || []) try { s.stop(); } catch { } x.in.disconnect(); x.out.disconnect(); } };
};
for (const k in HARD) { FX[k].make = hdMake(HARD[k]); FX[k].wk = 0; }
