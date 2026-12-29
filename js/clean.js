'use strict';
/* 限幅器與失真的降噪，全部用瀏覽器內建節點，不用 AudioWorklet（理由見 hard.js 開頭）。
   峰值保持：反覆取「自己和延遲後的自己」的最大值，每一層把涵蓋的長度加倍，9 層約 11 毫秒。
   保持的時間比低音的半個週期長，音量控制就不會跟著低音波形抖動，抖動正是低音變髒的原因 */
const clAbs = ctx => { const s = ctx.createWaveShaper(); s.curve = new Float32Array([1, 0, 1]); return s; };
/* 兩個訊號取最大值：(甲 + 乙 + |甲 - 乙|) / 2 */
const clMax = (ctx, a, b) => { const o = G(ctx, .5), v = G(ctx, -1), z = clAbs(ctx); a.connect(o); b.connect(o); a.connect(z); chainN(b, v, z, o); return o; };
const clHold = (ctx, x) => { const sr = ctx.sampleRate, N = Math.round(Math.log2(.0107 * sr)); for (let k = 0; k < N; k++) { const n = 2 ** k, d = ctx.createDelay(n / sr + .001); d.delayTime.value = n / sr; x.connect(d); x = clMax(ctx, x, d); } return x; };
/* 把控制訊號平均 n 個取樣，音量變化才沒有稜角 */
const clBox = (ctx, n) => { const c = ctx.createConvolver(), b = ctx.createBuffer(1, n, ctx.sampleRate); b.getChannelData(0).fill(1 / n); c.normalize = false; c.buffer = b; return c; };
const clMono = ctx => { const g = G(ctx); g.channelCount = 1; g.channelCountMode = 'explicit'; return g; };
/* 左右取較大的一邊 */
const clPeak = (ctx, src) => { const p = ctx.createChannelSplitter(2), A = [clAbs(ctx), clAbs(ctx)]; src.connect(p); A.forEach((a, i) => p.connect(a, i)); return clMax(ctx, ...A); };
const CLC = {};
Object.assign(FX.lim, { wk: 0, make(ctx) {
  const U = 64, sr = ctx.sampleRate, L = Math.round(.002 * sr), i = two(G(ctx)), g = G(ctx), sc = G(ctx, 1 / U), h = clHold(ctx, clPeak(ctx, sc)), lp = G(ctx), e = clMax(ctx, h, lp), c = ctx.createWaveShaper(), d = ctx.createDelay(.01), v = G(ctx), pre = G(ctx), k = ctx.createWaveShaper(), o = G(ctx), an = ctx.createAnalyser(), b = new Float32Array(1024); an.fftSize = 1024; let q, n0;
  /* 輸出「要減多少」而不是「要乘多少」，安靜時是 0，原音照樣通過 */
  c.curve = CLC.l ||= Float32Array.from({ length: 65537 }, (_, i) => { const x = (i / 32768 - 1) * U; return x > 1 ? 1 / x - 1 : 0; }); k.curve = new Float32Array([-1, 0, 1]);
  d.delayTime.value = (L - 1) / sr; i.connect(an); chainN(i, g, d, v, pre, k, o); g.connect(sc); chainN(e, c, clBox(ctx, L)).connect(v.gain);
  return { in: i, out: o, get m() { an.getFloatTimeDomainData(b); let m = 0; for (const x of b) m = Math.max(m, Math.abs(x)); return 20 * Math.log10(m + 1e-7); }, set(p) { const ce = dg2(p.ce); soft(g.gain, dg2(p.gain), ctx); soft(sc.gain, 1 / U / ce, ctx); soft(pre.gain, 1 / ce, ctx); soft(o.gain, ce, ctx); 
    /* 釋放：一階平滑。瀏覽器的 biquad 在這麼低的頻率不夠準，要用 IIRFilter，它不能改係數，所以換新的 */
    const n = Math.round(Math.log2(p.re) * 4); if (n !== n0) { n0 = n; const t = Math.exp(-3 / (2 ** (n / 4) * sr)), f = ctx.createIIRFilter([1 - t], [1, -t]); if (q) { h.disconnect(q); q.disconnect(); } q = f; chainN(h, q, lp); } } };
} });
FX.dist.params.splice(5, 0, pct('nr', '降噪', .6));
FX.dist.hint ||= '把聲音推到破音。降噪會把音符之間的底噪和很小聲的尾音壓低，避免一起被放大成沙沙聲。';
FX.dist.make = (mk => ctx => {
  const f = mk(ctx), i = G(ctx), v = G(ctx), sc = clMono(ctx), a = ctx.createWaveShaper(), t = Math.exp(-1 / (.014 * ctx.sampleRate)), l = ctx.createIIRFilter([1 - t], [1, -t]), c = ctx.createWaveShaper(), w = G(ctx, 0);
  /* 偵測值在門檻的 32 倍封頂再平滑：大聲的音一進來不到 1 毫秒就打開，收尾則慢慢關。
     低於門檻時，每小 1 dB 再多壓 2 dB。門檻由降噪決定：60% 約 -46 dB */
  a.curve = new Float32Array([1, 0, 1]); c.curve = CLC.d ||= Float32Array.from({ length: 8193 }, (_, i) => { const x = Math.max(0, (i / 4096 - 1) * 32 / .64); return x < 1 ? x * x : 1; });
  i.connect(v).connect(f.wet); i.connect(f.dry); chainN(i, sc, a, l, c, w).connect(v.gain);
  return { ...f, in: i, set(p) { const n = p.nr ?? .6, k = Math.min(1, n * 20); f.set(p); soft(sc.gain, 1 / (32 * dg2(-70 + 40 * n)), ctx); soft(w.gain, k, ctx); soft(v.gain, 1 - k, ctx); } };
})(FX.dist.make);

/* ───── 降噪共用：低於門檻時逐漸關小。接在會放大音量的效果前面，底噪就不會跟著變大 ───── */
const clExp = (ctx, src) => {
  const v = G(ctx), sc = clMono(ctx), a = clAbs(ctx), t = Math.exp(-1 / (.014 * ctx.sampleRate)), l = ctx.createIIRFilter([1 - t], [1, -t]), c = ctx.createWaveShaper(), w = G(ctx, 0);
  c.curve = CLC.d ||= Float32Array.from({ length: 8193 }, (_, i) => { const x = Math.max(0, (i / 4096 - 1) * 32 / .64); return x < 1 ? x * x : 1; }); src.connect(v); chainN(src, sc, a, l, c, w).connect(v.gain);
  /* n 是 0 到 1，門檻從 -70 到 -30 dB */
  return { out: v, set(n) { const k = Math.min(1, n * 20); ps(sc.gain, 1 / (32 * dg2(-70 + 40 * n)), ctx); ps(w.gain, k, ctx); ps(v.gain, 1 - k, ctx); } };
};
/* ───── 和弦對準：好幾個音疊在一起會比單音大十幾 dB，直接送進破音電路，音與音之間會互相調變，變成沙沙破破的雜質。
   先慢慢把音量收到接近單音，破音後再依「原本該有的音量」補回來。單音與小聲的聲音不受影響。kOf 傳回驅動倍率，on 傳回要不要作用 ───── */
const CLT = .12, clTrim = (mk, kOf, on = () => true) => ctx => {
  const x = mk(ctx), i = G(ctx), v = G(ctx), o = G(ctx), a = clMono(ctx), q = clCurve(ctx, 'p4', 4096, x => x ** 4), l = biq(ctx, 'lowpass', 2.5, -6), g = clCurve(ctx, 'trim', 32768, x => Math.min(1, CLT / Math.max(1e-9, Math.max(0, x) * 81) ** .25) - 1), c = ctx.createWaveShaper(), gv = G(ctx, 0), cv = G(ctx, 0); a.gain.value = 1 / 3; let k0;
  i.connect(v).connect(x.in); x.out.connect(o); chainN(i, a, q, l, g, gv).connect(v.gain); chainN(l, c, cv).connect(o.gain);
  return { in: i, out: o, tail: o, get m() { return x.m; }, set(p, bpm, P) {
    const k = Math.round(20 * Math.log10(Math.max(1e-3, kOf(p)))), y = on(p) ? 1 : 0; if (k !== k0) { k0 = k; const d = dg2(k), f = L => L / Math.sqrt(1 + (L * d) ** 2), z = f(CLT); c.curve = CLC['tm' + k] ||= Float32Array.from({ length: 65537 }, (_, i) => { const L = (Math.max(0, i / 32768 - 1) * 81) ** .25; return L > CLT ? f(L) / z - 1 : 0; }); }
    ps(gv.gain, y, ctx); ps(cv.gain, y, ctx); x.set(p, bpm, P); }, kill() { i.disconnect(); x.kill?.(); o.disconnect(); } };
};
const CLN = { fet: .5, opto: .5, vox: .5, amp: .6 };
for (const k in CLN) {
  const F = FX[k], mk = k === 'amp' ? clTrim(F.make, p => ({ cl: .35 * 16 ** (p.gain / 10), br: 1.5 * 60 ** (p.gain / 10), hi: 7.8 * 230 ** (p.gain / 10) })[p.md], p => p.nr !== 'off') : F.make; F.params.push(pr('nr', '降噪', 0, 0, 'on', { o: ONOFF }));
  F.make = ctx => { const x = mk(ctx), i = G(ctx), e = clExp(ctx, i); e.out.connect(x.in); return { in: i, out: x.out, tail: x.out, get m() { return x.m; }, set(p, bpm, P) { e.set(p.nr === 'off' ? 0 : CLN[k]); x.set(p, bpm, P); }, kill() { i.disconnect(); x.kill(); } }; };
}
FX.sat.params.push(pct('nr', '降噪', .4));
FX.sat.make = (mk => ctx => { const x = mk(ctx), i = G(ctx), e = clExp(ctx, i); e.out.connect(x.in); return { in: i, out: x.out, set(p) { e.set(p.nr ?? .4); x.set(p); } }; })(clTrim(FX.sat.make, p => dg2(p.dr), p => (p.nr ?? .4) > 0));
FX.dist.make = clTrim(FX.dist.make, p => dg2(p.md === 'fold' ? p.dr * .4 : p.dr), p => (p.nr ?? .6) > 0);
PDL.od = clTrim(PDL.od, p => 2.5 * 40 ** p.od); PDL.fuzz = clTrim(PDL.fuzz, p => 9 * 60 ** p.fd);

/* ───── 把原本用 AudioWorklet 的效果改成內建節點 ───── */
/* 一階平滑，時間常數用秒。係數不能改，所以變動時換新節點 */
const clLag = ctx => { const i = G(ctx), o = G(ctx); let q, n0; return { in: i, out: o, set(tau) { const n = Math.round(Math.log2(tau) * 6); if (n === n0) return; n0 = n; const t = Math.exp(-1 / (2 ** (n / 6) * ctx.sampleRate)), f = ctx.createIIRFilter([1 - t], [1, -t]); if (q) { i.disconnect(q); q.disconnect(); } q = f; chainN(i, q, o); } }; };
const clCurve = (ctx, key, N, f) => { const s = ctx.createWaveShaper(); s.curve = CLC[key] ||= Float32Array.from({ length: 2 * N + 1 }, (_, i) => f(i / N - 1)); return s; };
const clClamp = ctx => clCurve(ctx, 'pos', 1, x => Math.max(0, x));
const clRead = (ctx, n) => { const a = ctx.createAnalyser(), b = new Float32Array(a.fftSize = 32); n.connect(a); return () => { a.getFloatTimeDomainData(b); return b[31]; }; };
/* 第一次套用直接到位；釋放時停掉振盪器並斷開 */
const clMk = f => ctx => { const x = f(ctx); let first = true; return { in: x.in, out: x.out, tail: x.out, get m() { return x.m?.(); }, ...x.x, set(p, bpm) { const z = INIT; if (first) INIT = true; try { x.set(p, bpm); } finally { INIT = z; first = false; } }, kill() { x.kill?.(); for (const s of x.S || []) try { s.stop(); } catch { } x.in.disconnect(); x.out.disconnect(); } }; };
/* 可以改聽其他音軌的偵測端：平常量自己（i），連動後改量 sc 收到的聲音 */
const lkIn = (ctx, i) => { const k = two(G(ctx)), sc = two(G(ctx)); let on = false; i.connect(k); return { k, x: { sc, link(v) { if (!!v === on) return; on = !!v; if (on) { i.disconnect(k); sc.connect(k); } else { sc.disconnect(k); i.connect(k); } } } }; };
const CLEAN = {
  /* 超過臨界值的瞬間變成脈衝，和一段方波做卷積就等於保持一段時間；再用快慢兩條平滑取大的那條，得到起始與釋放 */
  gate(ctx) {
    const i = two(G(ctx)), L = lkIn(ctx, i), v = G(ctx, 0), s = G(ctx), pk = clPeak(ctx, s), st = clCurve(ctx, 'gate', 4096, x => clamp((x * 8 - .8) / .2, 0, 1)), hi = G(ctx), ho = G(ctx, .5), c = clClamp(ctx), A = clLag(ctx), R = clLag(ctx), g = clMax(ctx, A.out, R.out), w = G(ctx), lv = hdPk(ctx, L.k), gv = clRead(ctx, g); let q, h0;
    i.connect(v); L.k.connect(s); chainN(pk, st, hi); chainN(ho, c, A.in); c.connect(R.in); chainN(g, w).connect(v.gain);
    return { in: i, out: v, x: L.x, m: () => [lv(), gv()], set(p) {
      const fl = p.fl <= -80 ? 0 : dg2(p.fl), n = Math.round((p.ho + .012) * ctx.sampleRate); ps(s.gain, 1 / 8 / dg2(p.th), ctx); ps(v.gain, fl, ctx); ps(w.gain, 1 - fl, ctx); A.set(p.at / 3); R.set(p.re / 3);
      if (n !== h0) { h0 = n; const b = ctx.createBuffer(1, n, ctx.sampleRate), y = ctx.createConvolver(); b.getChannelData(0).fill(.5); y.normalize = false; y.buffer = b; if (q) { hi.disconnect(q); q.disconnect(); } q = y; chainN(hi, q, ho); } } };
  },
  /* 比較快慢包絡的比值。先取對數，相減後再還原成倍數 */
  trans(ctx) {
    const i = two(G(ctx)), v = G(ctx, 0), o = G(ctx), k = clPeak(ctx, i), h = clHold(ctx, k), lag = (n, t) => { const l = clLag(ctx); l.set(t); n.connect(l.in); return l.out; }, sum = G(ctx), ex = clCurve(ctx, 'exp', 4096, x => 10 ** (clamp(x * 80, -24, 15) / 20));
    /* 尾音那條要慢慢降，用逐層衰減的最大值。倍率是對照舊版讀數算出來的 */
    let w = h; for (let n = Math.round(.0107 * ctx.sampleRate); n < .4 * ctx.sampleRate; n *= 2) { const d = ctx.createDelay(n / ctx.sampleRate + .001); d.delayTime.value = n / ctx.sampleRate; w = clMax(ctx, w, chainN(w, d, G(ctx, Math.exp(-n / ctx.sampleRate / .3)))); }
    const lg = (n, dB) => { const c = clCurve(ctx, 'log', 32768, x => Math.log10(Math.max(0, x) * 2 + 1e-4) / 4), a = G(ctx, 0); chainN(n, G(ctx, .5 * dg2(dB)), c, a, sum); return a; }, a = lg(clMax(ctx, h, lag(h, .03)), -1.96), a2 = lg(clMax(ctx, lag(k, .025), lag(k, .04)), 1.71), b = lg(w, -1.04), b2 = lg(clMax(ctx, h, lag(h, .01)), -2.65);
    chainN(sum, ex, clBox(ctx, Math.round(.001 * ctx.sampleRate))).connect(v.gain); chainN(i, v, o);
    return { in: i, out: o, set(p) { ps(a.gain, p.at, ctx); ps(a2.gain, -p.at, ctx); ps(b.gain, p.su, ctx); ps(b2.gain, -p.su, ctx); ps(o.gain, hdO(p.out), ctx); } };
  },
  /* 內建節點的迴圈至少要隔 128 個取樣，太長了。改用連乘：1 / (1 - g·z) = (1 + g·z)(1 + g²·z²)(1 + g⁴·z⁴)…，六層等於回授 64 次 */
  flanger(ctx) {
    const x = wet(ctx), i = two(x.i), sp = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2), W = hdCos(ctx), S = [0, 1].map(k => { const l = ctx.createOscillator(); if (!k) l.setPeriodicWave(W); l.start(); return l; }), D = []; i.connect(sp); x.d.gain.value = 0;
    S.forEach((l, c) => { let n = clMono(ctx); sp.connect(n, c); const add = k => { const d = ctx.createDelay(.6), g = G(ctx, 0); l.connect(g).connect(d.delayTime); D.push([d, g, k, c]); return d; }, d0 = add(1); n.connect(d0); n = d0; for (let k = 0; k < 6; k++) { const d = add(2 ** k), g = G(ctx, 0), o = G(ctx); n.connect(o); chainN(n, d, g, o); D.push([null, g, 2 ** k]); n = o; } n.connect(m, 0, c); }); m.connect(x.w);
    return { in: i, out: x.o, S, set(p) { for (const [d, g, k, c] of D) if (d) { ps(d.delayTime, k * (p.d + 3 * p.dep) / 1000, ctx); ps(g.gain, (c ? 1 : -1) * k * 3 * p.dep / 1000, ctx); } else ps(g.gain, Math.sign(p.fb) ** k * Math.abs(p.fb) ** k, ctx); for (const l of S) ps(l.frequency, p.rate, ctx); ps(x.d.gain, 1 - p.mix, ctx); ps(x.w.gain, p.mix, ctx); } };
  },
  shift(ctx) {
    const A = [.6923878, .9360654322959, .988229522686, .9987488452737], B = [.4021921162426, .856171088242, .9722909545651, .9952884791278], i = two(G(ctx)), o = G(ctx), d = G(ctx), w = G(ctx, 0), I = G(ctx, 0), Q = G(ctx, 0), R = G(ctx, 0), vc = G(ctx, 0), vs = G(ctx, 0), W = hdCos(ctx), S = [0, 1].map(k => { const l = ctx.createOscillator(); if (!k) l.setPeriodicWave(W); l.start(); return l; }), ap = (L, z) => chainN(i, ...L.map((v, k) => { const a = v * v; return z && !k ? ctx.createIIRFilter([0, a, 0, -1], [1, 0, -a]) : ctx.createIIRFilter([a, 0, -1], [1, 0, -a]); }));
    ap(A, 1).connect(I); ap(B).connect(Q); i.connect(R); I.connect(vc); R.connect(vc); Q.connect(vs); S[0].connect(vc.gain); S[1].connect(vs.gain); vc.connect(w); vs.connect(w); w.connect(o); chainN(i, d, o);
    return { in: i, out: o, S, set(p) { const r = p.md === 'ring'; ps(I.gain, r ? 0 : 1, ctx); ps(R.gain, r ? 1.41 : 0, ctx); ps(Q.gain, r ? 0 : p.md === 'down' ? -1 : 1, ctx); for (const l of S) ps(l.frequency, p.f, ctx); ps(d.gain, 1 - p.mix, ctx); ps(w.gain, p.mix, ctx); } };
  },
  /* 飄移 → 飽和 → 頻寬變窄。雜訊只在有聲音時出現 */
  vinyl(ctx) {
    const i = two(G(ctx)), d = ctx.createDelay(.05), wb = G(ctx, 0), S = [[.55, .006], [6.3, .00015], [1.7, .0006]].map(([f, k]) => { const l = osc(ctx, 'sine', f); l.connect(G1(ctx, k, wb)); l.start(); return l; }), t = pdShape(ctx, 'tanh', Math.tanh, 4), s = G(ctx), bus = G(ctx), li = G(ctx), h = biq(ctx, 'highpass', 50, pdQ(.5)), o = G(ctx), nz = G(ctx, 0), va = G(ctx, 0), a = clAbs(ctx), u = clMono(ctx), c1 = clClamp(ctx), lg = clLag(ctx), c2 = clClamp(ctx), n = ctx.createBufferSource(); let lp, n0;
    wb.connect(d.delayTime); chainN(i, d, t.in); chainN(t.out, s, bus, li); chainN(h, o); u.gain.value = 1000; chainN(i, u, a, c1, G(ctx, 8), lg.in); lg.set(.4); lg.out.connect(c2).connect(va.gain); n.buffer = clDust(ctx); n.loop = true; n.start(); S.push(n); chainN(n, va, nz, bus);
    return { in: i, out: o, S, set(p) { const g = dg2(p.dr); ps(t.in.gain, g / 4, ctx); ps(s.gain, 1 / Math.sqrt(g), ctx); ps(wb.gain, p.wob, ctx); ps(d.delayTime, .0004 + p.wob * .0068, ctx); const n = Math.round(p.age * 50); if (n !== n0) { n0 = n; const k = Math.exp(-2 * Math.PI * 16000 * 2 ** (-n / 50 * 2.8) / ctx.sampleRate), f = ctx.createIIRFilter([(1 - k) ** 2], [1, -2 * k, k * k]); if (lp) { li.disconnect(lp); lp.disconnect(); } lp = f; chainN(li, lp, h); } ps(h.frequency, 15 * 2 ** (p.age * 4.3), ctx); ps(o.gain, hdO(p.out), ctx); ps(nz.gain, p.no * p.no, ctx); } };
  },
  /* 固定的增益交給八段等化那一套。動態的部分是「原音 + 倍率 × 該頻帶」：濾波器係數不動，只有音量在連續變化，不會有階梯狀的雜音。
     頻帶的形狀照動態量全開時的曲線算，所以全開時和一般等化完全一樣。沒有動態量的頻段不運算 */
  deq(ctx) {
    const i = two(G(ctx)), L = lkIn(ctx, i), st = FX.eq8.make(ctx), o = G(ctx); i.connect(st.in); let n = st.out;
    const F = [0, 1, 2, 3].map(() => { const y = G(ctx), z = { x: n, y }; n.connect(y); n = y; return z; }); n.connect(o);
    const mkB = ({ x, y }) => {
      const b = biq(ctx, 'bandpass', 1000), s = G(ctx), A = clLag(ctx), R = clLag(ctx), e = clMax(ctx, A.out, R.out), l = clCurve(ctx, 'over', 32768, x => x * 64 > 1 ? 20 * Math.log10(x * 64) / 40 : 0), g = G(ctx, 0), k = ctx.createWaveShaper();
      const sd = G(ctx), v = G(ctx, 0), m = biq(ctx, 'bandpass', 1000), h = biq(ctx, 'lowpass', 1000), mg = G(ctx, 0), hg = G(ctx, 0); chainN(sd, m, mg, v); chainN(sd, h, hg, v); v.connect(y); x.connect(sd); L.k.connect(b); chainN(b, s); const pk = clPeak(ctx, s); pk.connect(A.in); pk.connect(R.in); chainN(e, l, g, k).connect(v.gain);
      return { b, s, A, R, g, k, m, h, mg, hg, rd: clRead(ctx, k), re: clRead(ctx, e), c: 1, off() { L.k.disconnect(b); x.disconnect(sd); v.disconnect(); } }; };
    return { in: i, out: o, x: L.x, m: () => F.map(({ d: x }) => x ? [20 * Math.log10(Math.max(1e-3, 1 + x.rd())), 20 * Math.log10(x.re() / x.c + 1e-7)] : [0, -99]), kill() { st.kill(); }, set(p) {
      const cal = clCal(p.at, p.re); st.set({ b: p.b, out: 0 }); p.b.forEach((b, j) => {
        const z = F[j], pe = b.t === 'peaking', lo = b.t === 'lowshelf', q = pe ? b.q : .71, y = pe ? 'bandpass' : lo ? 'lowpass' : 'highpass', on = b.on !== false && b.on !== 0 && Math.abs(b.rg) >= .05, r = on ? b.rg : 1, a = 10 ** (r / 40), top = ctx.sampleRate * .45;
        if (!on) { z.d?.off(); z.d = null; return; } const nw = !z.d, x = z.d ||= mkB(z), I0 = INIT; if (nw) INIT = true;
        if (x.b.type !== y) x.b.type = y; ps(x.b.frequency, b.f, ctx); ps(x.b.Q, pe ? q : pdQ(q), ctx); x.c = cal / 64 / dg2(b.th); ps(x.s.gain, x.c, ctx); x.A.set(p.at); x.R.set(p.re); ps(x.g.gain, 40 * (1 - 1 / p.ra) / Math.abs(r), ctx);
        const w = Math.min(top, pe ? b.f : lo ? b.f / Math.sqrt(a) : b.f * Math.sqrt(a)); ps(x.m.frequency, w, ctx); ps(x.m.Q, pe ? b.q * a : Math.SQRT1_2, ctx); ps(x.mg.gain, pe ? 1 : 1 / (a + 1), ctx); ps(x.hg.gain, pe ? 0 : 1, ctx); if (!pe) { if (x.h.type !== y) x.h.type = y; ps(x.h.frequency, w, ctx); ps(x.h.Q, pdQ(Math.SQRT1_2), ctx); }
        const n = Math.round(r * 10); if (n !== x.r0) { x.r0 = n; x.k.curve = CLC['rg' + n] ||= Float32Array.from({ length: 1025 }, (_, i) => 10 ** (n / 200 * Math.max(0, i / 512 - 1)) - 1); } INIT = I0;
      }); ps(o.gain, hdO(p.out), ctx); } };
  },
};
/* 舊版用「上升快、下降慢」追著波形走，讀數比平均值高。算出兩者對正弦波的比例，臨界值的意思才不會變 */
const clCal = (a, r) => CLC['c' + a + r] ||= (() => { let e = 0, m = 0; const N = 64, dt = 1 / 500 / N, ka = 1 - Math.exp(-dt / a), kr = 1 - Math.exp(-dt / r); for (let i = 0; i < 400 * N; i++) { const v = Math.abs(Math.sin(i / N * 2 * Math.PI)); e += (v - e) * (v > e ? ka : kr); if (i >= 390 * N) m += e; } return m / 10 / N / (2 / Math.PI); })();
/* 黑膠的沙聲與爆豆，預先做成 11 秒的循環 */
const clDust = ctx => { const sr = ctx.sampleRate, M = CLC.dust ||= new Map(); if (M.has(sr)) return M.get(sr); const n = Math.round(11 * sr), b = ctx.createBuffer(2, n, sr), A = [b.getChannelData(0), b.getChannelData(1)], h = [0, 0], kc = 1 - Math.exp(-1 / (.0004 * sr)); let r = 22222, cr = 0, pn = .5; const R = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { if (R() < 9 / sr) { cr = .05 + .4 * R() ** 4; pn = R(); } cr -= cr * kc; for (let c = 0; c < 2; c++) { const x = R() * 2 - 1; h[c] += (x - h[c]) * .3; A[c][i] = h[c] * .03 + cr * x * (c ? pn : 1 - pn); } } M.set(sr, b); return b; };
/* 內建節點的回授迴圈會比設定的多延遲一個運算區塊（Chrome 是 128 個取樣），音高會因此走掉。啟動時量一次實際的差距，迴圈長度再扣掉它 */
let clLoop = 128; { const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; (async () => { const c = new Off(1, 2048, 48000), b = c.createBuffer(1, 1, 48000), n = c.createBufferSource(), u = G(c), d = c.createDelay(.1), q = G(c, .9); b.getChannelData(0)[0] = 1; n.buffer = b; d.delayTime.value = 400 / 48000; n.connect(u); chainN(u, d, q, u); u.connect(c.destination); n.start(); const y = (await c.startRendering()).getChannelData(0); for (let i = 300; i < 2048; i++) if (Math.abs(y[i]) > .3) { clLoop = i - 400; break; } })().catch(() => { }); }
Object.assign(CLEAN, {
  /* 回授的相位器寫成封閉式：一串全通加回授，展開後剛好等於幾個並聯的二階濾波器，不需要回授迴圈，也就不受 128 個取樣的限制 */
  phaser(ctx) {
    const x = wet(ctx), i = two(x.i), sp = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2), l = [0, 1].map(k => { const o = ctx.createOscillator(), a = .4 * Math.PI * k; o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0, Math.sin(a)]), new Float32Array([0, Math.cos(a)]), { disableNormalization: true })); o.start(); return o; }), dp = l.map(o => { const g = G(ctx, 0); o.connect(g); return g; }); i.connect(sp); m.connect(x.w); let key, cur;
    const build = p => { const N = +p.st, fb = Math.max(.08, p.fb), r = fb ** (1 / N), g = G(ctx, 0), io = [0, 1].map(c => { const a = G(ctx), b = G(ctx); sp.connect(a, c); b.connect(g0[c]); a.connect(G1(ctx, -1 / fb, b)); return [a, b]; }), F = [], add = (c, ty, w, Q, gain, db) => { const f = biq(ctx, ty, p.f, Q); if (db != null) f.gain.value = db; dp[c].connect(f.detune); io[c][0].connect(f).connect(G1(ctx, gain, io[c][1])); F.push([f, w]); };
      for (let c = 0; c < 2; c++) for (let k = 0; k < N / 2; k++) if (!k) { const z = 2 / (1 - r * r) / (fb * N), q0 = (1 - r * r) / (2 * (1 + r * r)); add(c, 'peaking', 1, Math.sqrt(q0 / 2), z, 20 * Math.log10(2 * q0)); }
        else { const t = 2 * Math.PI * k / N, X = r * Math.cos(t), P1 = Math.sqrt(1 + 2 * X + r * r), P2 = Math.sqrt(1 - 2 * X + r * r), w = P2 / P1, Q = P1 * P2 / (2 * (1 - r * r)), z = 2 / (fb * N); add(c, 'lowpass', w, pdQ(Q), z * (1 - X) / P2 ** 2); add(c, 'highpass', w, pdQ(Q), z * (1 + X) / P1 ** 2); add(c, 'bandpass', w, Q, z * 2 / (2 * (1 - r * r))); }
      return { F, io, kill() { for (const [a] of io) { sp.disconnect(a); a.disconnect(); } for (const [f] of F) for (const d of dp) try { d.disconnect(f.detune); } catch { } setTimeout(() => { for (const [, b] of io) b.disconnect(); }, 60); } }; };
    const g0 = [0, 1].map(c => { const g = G(ctx); g.connect(m, 0, c); return g; });
    return { in: i, out: x.o, S: l, set(p) { const k = p.st + '|' + Math.round(p.fb * 50); if (k !== key) { key = k; const o = cur; cur = build(p); o?.kill(); } for (const [f, w] of cur.F) ps(f.frequency, Math.min(p.f * w, ctx.sampleRate * .45), ctx); for (const g of dp) ps(g.gain, p.dep * 2640, ctx); for (const o of l) ps(o.frequency, p.rate, ctx); ps(x.d.gain, 1 - p.mix, ctx); ps(x.w.gain, p.mix, ctx); } };
  },
  /* 用延遲線取得剛才的聲音：第 c 次重複就是延遲 c 格，降調則讓延遲邊播邊變長。時間點都事先排好，準到單一取樣 */
  rep(ctx) {
    const i = two(G(ctx)), dry = G(ctx), d = ctx.createDelay(24), w = G(ctx, 0), o = G(ctx); let p0, bpm0 = 120; i.connect(dry).connect(o); chainN(i, d, w, o);
    return { in: i, out: o, set(p, bpm) { p0 = p; bpm0 = bpm || 120; }, x: { tick(t, gb) {
      const p = p0, n = +p.int; if (!(Math.abs(gb % n - +p.pos % n) < EPS && Math.random() < p.ch)) return; const s = 60 / bpm0, g = Math.round(+p.grid * s * ctx.sampleRate) / ctx.sampleRate, L = +p.len * s, fd = Math.min(.002, g / 4), W = w.gain, D = d.delayTime; W.cancelScheduledValues(t); D.cancelScheduledValues(t); W.setValueAtTime(0, t);
      if (p.md === 'ins') { dry.gain.setTargetAtTime(0, t + g, .002); dry.gain.setTargetAtTime(1, t + Math.max(L, g), .002); }
      for (let c = 1; c * g < L - 1e-6; c++) { const a = t + c * g, e = Math.min(a + g, t + L), v = (1 - p.dec) ** c, R = 2 ** (-p.pit * c / 12); D.setValueAtTime(Math.min(24, c * g), a); if (R < 1) D.linearRampToValueAtTime(Math.min(24, c * g + (e - a) * (1 - R)), e - 1e-4); W.setValueAtTime(0, a); W.linearRampToValueAtTime(v, a + fd); W.setValueAtTime(v, Math.max(a + fd, e - fd)); W.linearRampToValueAtTime(0, e); }
    }, reset() { const t = ctx.currentTime; for (const q of [w.gain, d.delayTime, dry.gain]) q.cancelScheduledValues(0); w.gain.setValueAtTime(0, t); dry.gain.setValueAtTime(1, t); } } };
  },
  /* 每個音是一條帶阻尼的延遲迴路。迴圈至少要隔兩百多個取樣，高音的週期比這更短，就先把前幾圈攤開，再讓迴圈一次繞好幾圈，結果相同 */
  reso(ctx) {
    const C = { one: [0], oct: [0, 12, 24], fifth: [0, 7, 12, 19], maj: [0, 4, 7, 12, 16], min: [0, 3, 7, 12, 15], m7: [0, 3, 7, 10, 14] }, sr = ctx.sampleRate, i = two(G(ctx)), dry = G(ctx), o = G(ctx), h = biq(ctx, 'highpass', 30, -6), sum = G(ctx), t = pdShape(ctx, 'tanh', Math.tanh, 4), wt = G(ctx, 0); i.connect(dry).connect(o); i.connect(h); chainN(sum, t.in); chainN(t.out, wt, o); let key, cur;
    const lp1 = (k, n) => { let a = [1]; for (let j = 0; j < n; j++) { const b = [...a, 0]; for (let q = 0; q < a.length; q++) b[q + 1] -= (1 - k) * a[q]; a = b; } return ctx.createIIRFilter([k ** n], a); };
    const lpN = (k, n) => { const L = []; for (; n > 0; n -= 8) L.push(lp1(k, Math.min(8, n))); return L; };   /* 一個節點最多 20 階，分段串接 */
    const build = p => { const N = C[p.md], e = G(ctx), z = G(ctx, 1.1 / Math.sqrt(N.length)), V = N.map(s => { const f = 440 * 2 ** ((p.note + s - 69) / 12), w = 2 * Math.PI * f / sr, k = 1 - Math.exp(-2 * Math.PI * Math.min(f * 2 ** (2 + p.tone * 5), sr * .4) / sr), re = 1 - (1 - k) * Math.cos(w), im = (1 - k) * Math.sin(w), n = sr / f - Math.atan2(im, re) / w, a = Math.hypot(re, im) / k, K = Math.max(0, Math.ceil(Math.log2((130 + clLoop) / n))), g = G(ctx, 0), G2 = []; let x = g; e.connect(g);
        for (let j = 0; j < K; j++) { const m = 2 ** j, d = ctx.createDelay(.1), q = G(ctx, 0), y = G(ctx); d.delayTime.value = m * n / sr; x.connect(y); chainN(x, d, ...lpN(k, m), q, y); G2.push([q, m]); x = y; }
        const m = 2 ** K, u = G(ctx), d = ctx.createDelay(.2), q = G(ctx, 0), od = ctx.createDelay(.1); d.delayTime.value = (m * n - clLoop) / sr; od.delayTime.value = n / sr; x.connect(u); chainN(u, d, ...lpN(k, m), q, u); G2.push([q, m]); chainN(u, od, z); return { f, a, g, G2 }; }); z.connect(sum); return { V, e, z, kill() { h.disconnect(e); const all = V; setTimeout(() => { z.gain.setTargetAtTime(0, ctx.currentTime, .1); setTimeout(() => { z.disconnect(); for (const v of all) for (const [q] of v.G2) q.disconnect(); }, 600); }, 400); } }; };
    return { in: i, out: o, set(p) { const k = [Math.round(p.note), p.md, Math.round(p.tone * 40)].join(); if (k !== key) { key = k; const c = cur; cur = build({ ...p, note: Math.round(p.note) }); h.connect(cur.e); const z = INIT; INIT = true; dec(p); INIT = z; c?.kill(); } else dec(p); ps(t.in.gain, 1 / 4, ctx); ps(dry.gain, 1 - p.mix, ctx); ps(wt.gain, p.mix, ctx); } };
    function dec(p) { for (const v of cur.V) { const fb = Math.min(.9995, 10 ** (-3 / (v.f * p.dec)) * v.a); ps(v.g.gain, (1 - fb * fb) ** .3, ctx); for (const [q, m] of v.G2) ps(q.gain, fb ** m, ctx); } }
  },
  /* 包絡的每一段都用排程畫出來。seg 記著目前的走勢，重新觸發時從當下的高度接上去 */
  env(ctx) {
    const i = two(G(ctx)), kn = lkIn(ctx, i), o = G(ctx), v = G(ctx, 0), fl = biq(ctx, 'lowpass', 1000, 0), vo = G(ctx), fo = G(ctx, 0), cs = ctx.createConstantSource(), sm = clLag(ctx), am = G(ctx, 0), dt = G(ctx, 0), S = [cs]; cs.offset.value = 1; cs.start(); sm.set(.0008); const ga = G(ctx), gb = G(ctx, 0); cs.connect(ga).connect(sm.in); gb.connect(sm.in); sm.out.connect(am).connect(v.gain); sm.out.connect(dt).connect(fl.detune); chainN(i, v, vo, o); chainN(i, fl, fo, o); const rd = clRead(ctx, sm.out);
    let p0 = {}, spb = .5, seg = [[0, 'c', 1]], until = 0, held = 0, gen = 0, au, far = false;
    const E = cs.offset, at = t => { let y = 1; for (let n = 0; n < seg.length; n++) { const [t0, ty, a, b, c] = seg[n]; if (t0 > t) break; y = ty === 'c' ? a : ty === 'l' ? a + Math.min(1, (t - t0) / b) * (1 - a) : b + (a - b) * Math.exp(-(t - t0) / c); } return y; };
    const put1 = (t, s) => { while (seg.length && seg.at(-1)[0] >= t) seg.pop(); if (seg.length > 40) seg.splice(0, 20); seg.push(s); };
    const down = t => { const y = at(t); E.cancelScheduledValues(t); /* 上升途中放開：先補一個折點 */ if (seg.some(s => s[1] === 'l' && s[0] < t && t < s[0] + s[3])) E.linearRampToValueAtTime(y, t); else E.setValueAtTime(y, t); const c = p0.r / 4; put1(t, [t, 'e', y, 0, c]); E.setTargetAtTime(0, t, c); };
    const up = t => { const first = seg.length === 1 && seg[0][1] === 'c', y = first ? 0 : at(t), b = Math.max(1e-4, p0.a * (1 - y)), d = p0.d / 4; if (!first && seg.at(-1)[0] === t && seg.at(-1)[1] === 'l') return; E.cancelScheduledValues(t); if (seg.some(s => s[1] === 'l' && s[0] < t && t < s[0] + s[3])) E.linearRampToValueAtTime(y, t); E.setValueAtTime(y, t); E.linearRampToValueAtTime(1, t + b); E.setTargetAtTime(p0.s, t + b, d); put1(t, [t, 'l', y, b]); seg.push([t + b, 'e', 1, p0.s, d]); };
    const note = (t, off, m = 'note') => { if (p0.trig !== m) return; up(t); if (off == null) { const g = gen; held++; return e => { if (g !== gen) return; held--; until = Math.max(until, e); if (!held) down(until); }; } until = Math.max(until, off); if (!held) down(until); };
    /* 由音量觸發：超過臨界值就打開。起音、衰減、延持用平滑組合，放開後用逐層衰減的最大值慢慢降 */
    const audio = () => { const s = G(ctx), pk = clPeak(ctx, s), st = clCurve(ctx, 'gate', 4096, x => clamp((x * 8 - .8) / .2, 0, 1)), hi = G(ctx, .5), bx = clBox(ctx, Math.round(.03 * ctx.sampleRate)), c = clClamp(ctx), ld = clLag(ctx), la = clLag(ctx), inv = G(ctx, -1), k1 = G(ctx, 0), v1 = G(ctx, 0), one = G(ctx, 0), xx = G(ctx), D = []; kn.k.connect(s); hi.gain.value = .5 * Math.round(.03 * ctx.sampleRate); chainN(pk, st, hi, bx, c); c.connect(ld.in); const df = G(ctx); c.connect(df); ld.out.connect(inv).connect(df); c.connect(one).connect(xx); chainN(df, v1); c.connect(v1.gain); chainN(v1, k1, xx); let h = clHold(ctx, xx); for (let n = 512; n < 6 * ctx.sampleRate; n *= 2) { const d = ctx.createDelay(n / ctx.sampleRate + .001), g = G(ctx, 0); d.delayTime.value = n / ctx.sampleRate; h = clMax(ctx, h, chainN(h, d, g)); D.push([g, n / ctx.sampleRate]); } chainN(h, la.in); return { out: la.out, set(p) { ps(s.gain, 1 / 8 / dg2(p.th), ctx); ps(one.gain, p.s, ctx); ps(k1.gain, 1 - p.s, ctx); ld.set(Math.max(.002, p.d / 4)); la.set(Math.max(.0008, p.a / 2.5)); for (const [g, t] of D) ps(g.gain, Math.exp(-t * 4 / p.r), ctx); } }; };
    return { in: i, out: o, S, m: rd, set(p, bpm) {
      p0 = p; spb = 60 / (bpm || 120); const a = p.trig === 'audio'; if (a && !au) { au = audio(); au.out.connect(gb); } ps(ga.gain, a ? 0 : 1, ctx); ps(gb.gain, a ? 1 : 0, ctx);
      const f = p.tgt !== 'vol'; ps(vo.gain, f ? 0 : 1, ctx); ps(fo.gain, f ? 1 : 0, ctx); ps(v.gain, 1 - p.amt, ctx); ps(am.gain, p.amt, ctx); const ty = p.tgt === 'hp' ? 'highpass' : 'lowpass'; if (fl.type !== ty) fl.type = ty; ps(fl.frequency, Math.min(p.cut, 18000), ctx); ps(fl.Q, -20 * Math.log10(2 - Math.min(p.res / 20, .96) * 1.96), ctx); ps(dt.gain, p.amt * 9600, ctx); au?.set(p); },
      /* 由別軌的音符觸發時，播放後還沒觸發前先關著 */
      x: { ...kn.x, link(v) { far = !!v; kn.x.link(v); }, note, tick(t, gb) { if (far && p0.trig === 'note' && seg.length === 1 && seg[0][1] === 'c' && seg[0][2]) { seg = [[0, 'c', 1], [t, 'c', 0]]; E.setTargetAtTime(0, t, .002); } const r = +p0.rate; if (p0.trig === 'beat' && gb % r < EPS) note(t, t + r * spb * p0.len, 'beat'); }, reset() { gen++; held = until = 0; const t = ctx.currentTime; seg = [[0, 'c', 1]]; E.cancelScheduledValues(0); E.setTargetAtTime(1, t, .05); } } };
  },
});
for (const k in CLEAN) { FX[k].wk = 0; FX[k].nat = 1; FX[k].make = clMk(CLEAN[k]); }
/* 換濾波器類型時，先把這台的輸出短暫收小再換，避免爆音。離線輸出不會中途換類型，直接套用 */
for (const [k, key] of [['filter', p => p.type], ['deq', p => p.b.map(b => b.t).join()], ['env', p => p.tgt]]) {
  const mk = FX[k].make; FX[k].make = ctx => {
    const x = mk(ctx), o = G(ctx), set = x.set, kill = x.kill; let k0, T, a; if (ctx.startRendering) return x; x.out.connect(o); x.out = o; x.tail = o;
    x.set = (...q) => { const n = key(q[0]); a = q; if (k0 == null || n === k0) { k0 = n; if (!T) set(...q); return; } k0 = n; if (T) return; o.gain.setTargetAtTime(0, ctx.currentTime + .03, .004); T = setTimeout(() => { T = 0; set(...a); o.gain.setTargetAtTime(1, ctx.currentTime + .06, .008); }, 90); };
    x.kill = () => { clearTimeout(T); kill?.call(x); o.disconnect(); }; return x;
  };
}

/* ───── 連動：讓效果由另一條音軌（或鼓組裡的某一格）觸發 ─────
   來源存在效果的 p.src：'音軌編號' 或 '音軌編號:格子'。空的就是聽自己。
   聲音從來源的效果之後、推桿之前取出，所以來源關小聲或靜音時仍會觸發 */
/* 內建壓縮器只能聽自己。連動時改走這條：量來源的音量，超過臨界值的部分依比率算出要減多少，再控制自己的音量 */
FX.comp.make = (mk => ctx => {
  const x = mk(ctx), i = G(ctx); let on = false, d, q; i.connect(x.in);
  const build = () => {
    const sc = two(G(ctx)), s = G(ctx), pk = clPeak(ctx, s), A = clLag(ctx), R = clLag(ctx), l = clCurve(ctx, 'over', 32768, x => x * 64 > 1 ? 20 * Math.log10(x * 64) / 40 : 0), g = G(ctx, 0), e = clCurve(ctx, 'down', 4096, x => 10 ** (-2 * Math.max(0, x)) - 1), v = G(ctx), mu = G(ctx), rd = clRead(ctx, e);
    sc.connect(s); pk.connect(A.in); pk.connect(R.in); chainN(clMax(ctx, A.out, R.out), l, g, e).connect(v.gain); chainN(v, mu); return { sc, s, A, R, g, v, mu, rd };
  };
  const o = G(ctx); x.out.connect(o);
  const put = () => { if (!d || !q) return; ps(d.s.gain, 1 / 64 / dg2(q.th), ctx); ps(d.g.gain, 1 - 1 / q.ra, ctx); d.A.set(q.at); d.R.set(q.re); ps(d.mu.gain, dg2(q.mk), ctx); };
  return { in: i, out: o, get sc() { return (d ||= build()).sc; }, get reduction() { return on ? 20 * Math.log10(Math.max(1e-4, 1 + d.rd())) : x.in.reduction; }, set(p) { q = p; x.set(p); put(); },
    link(v) { if (!!v === on) return; on = !!v; if (on) { d ||= build(); const z = INIT; INIT = true; try { put(); } finally { INIT = z; } i.disconnect(x.in); i.connect(d.v); d.mu.connect(o); } else { i.disconnect(d.v); d.mu.disconnect(o); i.connect(x.in); } },
    kill() { i.disconnect(); o.disconnect(); } };
})(FX.comp.make);

const LKFX = { env: '觸發來源', duck: '觸發來源', comp: '偵測來源', gate: '偵測來源', deq: '偵測來源' };
/* 解讀來源。音軌不存在、或指到自己時傳回 null */
const lkOf = (P, t, f) => { const s = LKFX[f.type] && f.p.src; if (!s) return null; const [id, n] = s.split(':'), o = P.tracks.find(x => x.id === id), pad = n != null && o?.inst?.type === 'drum' ? +n : null; if (!o || o === t && pad == null || f.type === 'duck' && !o.inst) return null; return { id, pad }; };
/* 音軌刪掉或換成別的樂器後，把失效的來源清掉 */
const lkTidy = P => { for (const t of [P.master, ...P.returns, ...(P.groups || []), ...P.tracks]) for (const f of t.fx) if (f.p?.src) { const L = lkOf(P, t, f); if (!L) delete f.p.src; else if (L.pad == null) f.p.src = L.id; } };
/* 兩軌互相連動會形成迴圈，瀏覽器會讓迴圈裡的聲音全部消失，所以在迴圈的地方插入極短的延遲 */
function lkSync(eng) {
  const P = eng.P, E = new Map(), M = eng.lk = new Map(), reach = (a, b) => { const S = new Set(), Q = [a]; while (Q.length) { const x = Q.pop(); if (x === b) return true; if (S.has(x)) continue; S.add(x); Q.push(...(E.get(x) || [])); } return false; };
  for (const t of eng.all()) { const s = eng.strips.get(t.id); for (const f of s?.fx || []) {
    if (!f.link) continue; const x = t.fx.find(x => x.id === f.id), L = x && lkOf(P, t, x), S = L && eng.strips.get(L.id); let cyc = false;
    if (L && L.pad == null) { cyc = reach(t.id, L.id); if (!cyc) E.set(L.id, [...(E.get(L.id) || []), t.id]); }
    f.src = L; const k = L ? L.id + '/' + L.pad + '/' + cyc : ''; if (k !== (f.lkk || '') || L && f.lkS !== S) {
      f.lkx?.(); f.lkx = null; f.lkk = k; f.lkS = S; f.link(!!L);
      if (L && f.sc) { const c = eng.ctx, n = L.pad == null ? S.tap : S.padTap(L.pad), g = G(c), d = cyc ? c.createDelay(.05) : null; if (d) { d.delayTime.value = .003; chainN(n, d, g, f.sc); } else chainN(n, g, f.sc); f.lkx = () => { try { n.disconnect(d || g); } catch { } d?.disconnect(); g.disconnect(); }; }
    }
    if (L && f.note) M.set(L.id, [...(M.get(L.id) || []), f]);
  } }
}
