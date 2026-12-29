'use strict';
/* 複古類比合成器：雙振盪器、24 dB 低通、兩組包絡的複音合成器。面板在 rackui.js，
   訊號順序照這類合成器的通則：振盪 A、B、次低音、雜訊 → 混音 → 驅動 → 濾波 → 音量 → 合唱。數值是自己調的 */
INST.vco = { n: '複古類比合成器', rack: 1, hint: '雙振盪器的複音類比合成器。左到右依序是振盪器、混音、濾波器、包絡、LFO 與輸出。', params: [
  sl('wa', 'A 波形', 'saw', ['tri', '三角'], ['saw', '鋸齒'], ['pul', '脈波'], ['sin', '正弦']), sl('oa', 'A 八度', '0', ['-24', '32′'], ['-12', '16′'], ['0', '8′'], ['12', '4′']),
  sl('wb', 'B 波形', 'saw', ['tri', '三角'], ['saw', '鋸齒'], ['pul', '脈波'], ['sin', '正弦']), num('ib', 'B 音程', -24, 24, 0, { st: 1, u: 'st' }), num('det', '失諧', 0, 50, 7, { u: 'ct' }), pct('pw', '脈寬', .5, .05, .95), pct('pwm', '脈寬調變', 0), pr('gld', '滑音', 0, 1, 0, { u: 's' }),
  pct('lva', 'A 音量', .8), pct('lvb', 'B 音量', .8), pct('sub', '次低音', 0), pct('noi', '雜訊', 0),
  pr('cut', '截止', 40, 18000, 2400, { u: 'Hz', log: 1 }), pr('res', '共振', 0, 24, 3), pr('fe', '包絡量', -6, 6, 2, { u: '八度' }), pct('kt', '鍵盤追蹤', .4), pct('drv', '驅動', .15), pct('dft', '飄移', .2),
  sec('fa', '濾波起音', .001, 4, .004), sec('fd', '濾波衰減', .01, 6, .5), pct('fs', '濾波延持', .3), sec('fr', '濾波釋放', .01, 6, .4),
  FULLQ, sec('a', '起音', .001, 4, .004), sec('d', '衰減', .01, 5, .6), pct('s', '延持', .7), sec('r', '釋放', .01, 6, .3),
  pr('lr', 'LFO 速率', .05, 16, 4.5, { u: 'Hz', log: 1 }), sl('lw', 'LFO 波形', 'sine', ['triangle', '三角'], ['sine', '正弦'], ['sawtooth', '鋸齒'], ['square', '方波']), num('lp', 'LFO→音高', 0, 100, 0, { u: 'ct' }), pr('la', 'LFO→濾波', 0, 3, 0, { u: '八度' }),
  sl('ch', '合唱', 'off', ['off', '合唱關'], ['1', '合唱 I'], ['2', '合唱 II']), sl('uni', '疊音', '1', ['1', '疊音 1'], ['2', '疊音 2'], ['3', '疊音 3']), FINE, VSENS, volP('gain', '音量', -8)] };
{ const d = INST.drum; delete INST.drum; INST.drum = d; }

/* 脈波寬度用「鋸齒減去延遲後的鋸齒」做出來，LFO 推動延遲時間就是脈寬調變 */
const VSAT = {}, vsat = k => VSAT[k] ||= Float32Array.from({ length: 2049 }, (_, i) => { const x = (i / 1024 - 1) * 3, g = 1 + k * 3; return (Math.tanh(x * g + .12 * k) - Math.tanh(.12 * k)) / Math.pow(g, .62); });
VOICE.vco = (c, p, hz, pitch, v, t, f, src, S) => {
  /* 四階低通：兩個二階串接，共振放在後面那個 */
  const mix = G(c, 1 / Math.sqrt(1 + (p.uni > 1 ? p.uni * .5 : 0))), f1 = biq(c, 'lowpass', 440, -4), key = (pitch - 60) * 100 * p.kt, rnd = () => (S.vr = ((S.vr || 97) * 16807) % 2147483647) / 1073741823.5 - 1; f.Q.value = p.res; S.cut.connect(f1.detune); f._c = f1;
  let n = mix; if (p.drv > .005) { const w = c.createWaveShaper(), i = G(c, 1 / 3); w.curve = vsat(Math.round(p.drv * 20) / 20); w.oversample = '2x'; mix.connect(i).connect(w); n = w; } n.connect(f1).connect(f);
  const e = c.createConstantSource(), E = e.offset, K = p.fe * 1200 * (.45 + .55 * v); E.setValueAtTime(key, t); E.linearRampToValueAtTime(key + K, t + p.fa); E.setTargetAtTime(key + K * p.fs, t + p.fa, p.fd / 3); e.connect(f1.detune); e.connect(f.detune); src.push(e);
  f._r = (x, now) => { if (x < t + p.fa) { E.cancelScheduledValues(x); E.setValueAtTime(key + K * Math.max(0, x - t) / p.fa, x); } E.setTargetAtTime(key, x, p.fr / 4); };
  let lp, lw; if (p.lp > .5 || p.pwm > .005) { const l = osc(c, p.lw, p.lr); src.push(l); if (p.lp > .5) l.connect(lp = G(c, p.lp)); if (p.pwm > .005) l.connect(lw = G(c, p.pwm * .45 / hz)); }
  /* 滑音：從上一個音的音高滑過來 */
  const from = p.gld > .003 && S.vh && S.vh !== hz ? S.vh / hz : 0; S.vh = hz; const mk = (type, k, det, out) => { const o = osc(c, type, hz * k); o.detune.value = det; if (from) { o.frequency.setValueAtTime(hz * k * from, t); o.frequency.exponentialRampToValueAtTime(hz * k, t + p.gld); } lp?.connect(o.detune); if (out) o.connect(out); src.push(o); return o; };
  const U = +p.uni; for (let u = 0; u < U; u++) {
    const sp = U > 1 ? u / (U - 1) * 2 - 1 : 0; let dst = mix; if (U > 1) { dst = c.createStereoPanner(); dst.pan.value = sp * .6; dst.connect(mix); }
    for (const [w, k, lv, d] of [[p.wa, 2 ** (+p.oa / 12), p.lva, -.5], [p.wb, 2 ** (p.ib / 12), p.lvb, .5]]) {
      if (lv < .01) continue; const det = p.det * (d + sp * 1.6) + rnd() * p.dft * 14, g = G(c, lv * { tri: .8, saw: .55, pul: .5, sin: .8 }[w]); g.connect(dst);
      if (w === 'pul') { const o = mk('sawtooth', k, det, g), D = c.createDelay(.2), i = G(c, -1), P = 1 / (hz * k); D.delayTime.value = p.pw * P; if (lw) { const q = G(c, 1 / k); lw.connect(q).connect(D.delayTime); } o.connect(D).connect(i).connect(g); } else mk({ tri: 'triangle', saw: 'sawtooth', sin: 'sine' }[w], k, det, g);
    }
  }
  if (p.sub > .01) mk('square', 2 ** (+p.oa / 12) / 2, 0, null).connect(G(c, p.sub * .5)).connect(mix);
  if (p.noi > .01) { const o = c.createBufferSource(); o.buffer = noiseBufs(c).noise; o.loop = true; o.connect(G(c, p.noi * .5)).connect(mix); src.push(o); }
};
/* 合唱放在整條音軌上：左右兩條延遲，LFO 方向相反。II 比 I 快、也比較深 */
{ const old = Strip.prototype.setAmp; Strip.prototype.setAmp = function (inst) {
  const p = inst?.type === 'vco' ? inst.p : null, on = !!p, c = this.c; if (on !== !!this.vch) {
    if (on) { if (this.ampK) old.call(this, null); this.pre.disconnect(); const L = this.vch = { d: G(c), w: G(c, 0), lf: osc(c, 'triangle', .5), all: [] }, m = c.createChannelMerger(2), lp = biq(c, 'lowpass', 9000, -3); this.pre.connect(L.d).connect(this.in); this.pre.connect(lp); L.g = [0, 1].map(i => { const d = c.createDelay(.05), g = G(c, 0); d.delayTime.value = .0035; L.lf.connect(g).connect(d.delayTime); lp.connect(d).connect(m, 0, i); L.all.push(d, g); return g; }); m.connect(L.w).connect(this.in); L.lf.start(); L.all.push(L.d, L.w, m, lp); }
    else { this.pre.disconnect(); this.vch.lf.stop(); this.vch.all.forEach(n => n.disconnect()); this.vch = null; this.pre.connect(this.in); }
  }
  if (!on) return old.call(this, inst); const L = this.vch, k = p.ch, a = k === 'off' ? 0 : k === '1' ? .0016 : .0021; put(L.lf.frequency, k === '2' ? .85 : .5, c); soft(L.g[0].gain, a, c); soft(L.g[1].gain, -a, c); soft(L.d.gain, a ? .8 : 1, c); soft(L.w.gain, a ? .75 : 0, c);
}; const kill = Strip.prototype.kill; Strip.prototype.kill = function () { if (this.vch) { this.vch.lf.stop(); this.vch.all.forEach(n => n.disconnect()); } kill.call(this); }; }

{ const V = o => ({ type: 'vco', p: { ...instDef('vco'), ...o } }), L = [
  ['溫暖復古鋪底', { det: 12, cut: 900, res: 2, fe: 1.4, fa: 1.2, fd: 2, fs: .6, fr: 1.5, a: .5, d: 1, s: .85, r: 1.4, ch: '1' }],
  ['黃昏銅管', { det: 9, cut: 500, res: 2, fe: 3.2, fa: .06, fd: .8, fs: .55, fr: .3, a: .02, s: .9, r: .25, kt: .5, drv: .2 }],
  ['類比複音琴鍵', { wa: 'pul', wb: 'saw', pw: .3, det: 6, cut: 700, res: 4, fe: 2.8, fa: .001, fd: .7, fs: .1, a: .002, d: 1.2, s: .3, r: .35 }],
  ['絲絨弦樂', { wa: 'pul', wb: 'saw', pwm: .6, lr: .6, det: 10, cut: 2600, res: 1, fe: .5, fa: .6, a: .35, s: .9, r: .9, ch: '2', lvb: .5 }],
  ['厚實類比貝斯', { oa: '-12', ib: -12, det: 5, sub: .5, cut: 260, res: 6, fe: 2.6, fa: .001, fd: .28, fs: .15, a: .002, d: .5, s: .7, r: .08, drv: .5, gain: -7 }],
  ['橡皮貝斯', { wa: 'pul', oa: '-12', lvb: 0, sub: .3, cut: 180, res: 13, fe: 3.4, fa: .001, fd: .2, fs: 0, fr: .1, a: .002, d: .35, s: .4, r: .07, drv: .35, gain: -7 }],
  ['滑音主奏', { ib: 12, det: 6, cut: 1800, res: 6, fe: 1.6, fa: .01, fd: .4, fs: .5, a: .005, s: .9, r: .2, gld: .09, lp: 7, lr: 5.4, drv: .4, gain: -10 }],
  ['疊音巨主奏', { uni: '3', det: 16, cut: 5200, res: 2, fe: .8, a: .006, s: .85, r: .3, ch: '1', gain: -6 }],
  ['合成撥弦', { det: 8, cut: 600, res: 5, fe: 3.6, fa: .001, fd: .22, fs: 0, fr: .2, a: .001, d: .45, s: 0, r: .3, ch: '1', gain: -3 }],
  ['玻璃鐘聲', { wa: 'tri', wb: 'sin', ib: 19, lvb: .45, det: 3, cut: 3500, res: 1, fe: 1.5, fd: .8, fs: 0, a: .001, d: 1.8, s: 0, r: 1.2, ch: '1' }],
  ['迴旋濾波', { wa: 'saw', wb: 'pul', ib: -12, det: 11, cut: 900, res: 11, fe: 0, la: 1.6, lr: .3, lw: 'triangle', a: .2, s: 1, r: .8, ch: '2' }],
  ['海風雜訊', { lva: .15, lvb: 0, noi: .8, cut: 700, res: 14, fe: .5, la: .9, lr: .13, kt: 1, a: .9, s: 1, r: 2, gain: 0 }]].map(([n, o]) => ({ kind: 'inst', cat: '合成器', sub: '複古類比', n, make: () => V(o) }));
PRESETS.splice(PRESETS.findIndex(p => p.cat === '合成器'), 0, ...L); }
