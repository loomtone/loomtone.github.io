'use strict';
/* 物理模型樂器：撥弦／槌弦（電吉他、鋼琴、古鋼琴…）與弓弦合奏，以及更多鼓聲元件 */
{
  const drum = INST.drum; delete INST.drum;                                           // 讓鼓組維持在最後
  INST.pluck = { n: '弦振模型', params: [
    pr('md', '激發', 0, 0, 'ks', { o: [['ks', '撥弦'], ['ham', '琴槌']] }), pr('pos', '撥弦位置', .02, .5, .14, { u: '%' }), pr('bri', '明亮', 0, 1, .7, { u: '%' }), pr('dec', '弦長音', .08, 14, 4, { u: 's', log: 1 }),
    pr('det', '雙弦失諧', 0, 30, 0, { u: 'ct' }), pr('vib', '顫音深度', 0, 60, 0, { u: 'ct' }), pr('drv', '破音', 0, 1, 0, { u: '%' }), pr('cab', '音箱', 0, 0, 'on', { o: [['on', '開'], ['off', '關']] }),
    CUT, pr('res', '共振', 0, 20, .5), pr('r', '釋放', .01, 6, .12, { u: 's', log: 1 }), GAIN] };
  INST.bow = { n: '弓弦合奏', params: [
    pr('uni', '人數', 1, 6, 4, { st: 1 }), pr('det', '散開', 0, 40, 12, { u: 'ct' }), pr('vib', '顫音深度', 0, 60, 14, { u: 'ct' }), pr('vr', '顫音速率', 2, 9, 5.4, { u: 'Hz' }), pr('trm', '震弓', 0, 1, 0, { u: '%' }),
    pr('noi', '弓噪', 0, 1, .15, { u: '%' }), pr('bd', '琴身共鳴', 0, 1, .6, { u: '%' }), CUT, pr('res', '共振', 0, 20, .5), ...ADSR, GAIN] };
  INST.drum = drum;
}

/* 算好的弦聲放在快取，總量上限 72 MB，先丟最久沒用的 */
const PLK = new Map(); let plkSize = 0;
function plkKey(p, pitch, sr) { return [p.md, Math.round(p.pos * 50), Math.round(p.bri * 20), Math.round(Math.log(p.dec) * 16), pitch, sr].join(); }
const plkLen = (p, pitch) => { const ham = p.md === 'ham'; return clamp(p.dec * Math.pow(2, (60 - pitch) / (ham ? 20 : 30)) * 1.05, .12, ham ? 5 : 6); };
function plkBuf(p, pitch, sr) {
  const key = plkKey(p, pitch, sr); let b = PLK.get(key); if (b) { PLK.delete(key); PLK.set(key, b); return b; }
  const f0 = 440 * Math.pow(2, (pitch - 69) / 12), ham = p.md === 'ham', T = p.dec * Math.pow(2, (60 - pitch) / (ham ? 20 : 30)), n = Math.round(plkLen(p, pitch) * sr), d = new Float32Array(n), bri = Math.round(p.bri * 20) / 20, pos = Math.round(p.pos * 50) / 50 || .02;
  let s = 7919 + pitch * 31; const rnd = () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1;
  if (ham) {   // 逐一疊加略為非諧和的泛音
    const B = 2.2e-4 * Math.pow(2, (pitch - 57) / 14), top = Math.min(sr * .45, 1400 + bri * 9000);
    for (let k = 1; k <= 30; k++) {
      const f = f0 * k * Math.sqrt(1 + B * k * k); if (f > top) break;
      const w = 2 * Math.PI * f / sr, a = Math.pow(k, -.75 - (1 - bri) * 1.1) * Math.abs(Math.sin(Math.PI * k * pos)) * Math.exp(-f / (900 + bri * 5200)), t = T / (1 + .32 * (k - 1) + f / 5200), g1 = Math.pow(.001, 1 / (t * .32 * sr)), g2 = Math.pow(.001, 1 / (t * sr));
      const c = 2 * Math.cos(w); let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), e1 = a * .72, e2 = a * .28; for (let i = 0; i < n && e2 > 2e-5; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * (e1 + e2); e1 *= g1; e2 *= g2; }
    }
    let l = 0; for (let i = 0, m = .035 * sr; i < m && i < n; i++) { l += (rnd() - l) * .12; d[i] += l * .5 * bri * Math.exp(-i / (m * .22)); }     // 琴槌敲擊聲
  } else {     // Karplus-Strong：噪音脈衝在延遲迴圈裡逐次濾波
    const S = .5 * Math.pow(1 - bri, 1.6) + .012, per = sr / f0, N = Math.floor(per - S - .2), fr = per - S - N, C = (1 - fr) / (1 + fr), g = Math.pow(10, -3 / (f0 * T)), L = new Float32Array(N), ex = new Float32Array(N);
    let l = 0, m = 0; for (let i = 0; i < N; i++) { l += (rnd() - l) * (.18 + .8 * bri); ex[i] = l; m += l / N; } const o = Math.max(1, Math.round(N * pos)); for (let i = 0; i < N; i++) L[i] = (ex[i] - m) - (ex[(i - o + N) % N] - m);
    let j = 0, x1 = 0, ax = 0, ay = 0; for (let i = 0; i < n; i++) { const x = L[j]; d[i] = x; const y = g * ((1 - S) * x + S * x1); x1 = x; const z = C * y + ax - C * ay; ax = y; ay = z; L[j] = z; if (++j === N) j = 0; }
  }
  let e = 0, m = Math.min(n, sr * .12 | 0); for (let i = 0; i < m; i++) e += d[i] * d[i]; const k = .22 / Math.sqrt(e / m || 1), tail = Math.min(n, sr * .25 | 0); for (let i = 0; i < n; i++) d[i] *= k; for (let i = 0; i < tail; i++) d[n - 1 - i] *= i / tail;
  b = new AudioBuffer({ length: n, sampleRate: sr, numberOfChannels: 1 }); b.copyToChannel(d, 0); PLK.set(key, b); plkSize += n * 4;
  for (const [q, v] of PLK) { if (plkSize < 72e6 || q === key) break; PLK.delete(q); plkSize -= v.length * 4; } return b;
}
/* 趁空檔先把常用音高算好，彈奏時才不會卡住 */
let warmQ = [], warmT; function warm(inst, notes, sr) {
  const ps = [...new Set([...notes, ...Array.from({ length: 30 }, (_, i) => 45 + i)])].filter(p => p > 15 && p < 110); warmQ = warmQ.filter(x => x[3] !== inst).concat(ps.map(p => [{ ...inst.p }, p, sr, inst]));
  if (!warmT) { const go = () => { const t = performance.now(); while (warmQ.length && performance.now() - t < 6) { const [p, n, r] = warmQ.shift(); if (!PLK.has(plkKey(p, n, r))) plkBuf(p, n, r); } warmT = warmQ.length ? setTimeout(go, 24) : 0; }; warmT = setTimeout(go, 200); }
}

const VOICE = {
  pluck(c, p, hz, pitch, v, t, f, src) {
    const b = plkBuf(p, pitch, c.sampleRate); f.frequency.value = 440;
    for (const s of p.det > .3 ? [-1, 1] : [0]) {
      const n = c.createBufferSource(), pn = c.createStereoPanner(); n.buffer = b; pn.pan.value = s * .45; n.detune.setValueAtTime(s * p.det / 2 + (p.md === 'ks' ? 14 * v : 0), t); n.detune.setTargetAtTime(s * p.det / 2, t, .03);
      if (p.vib > .5) { const l = osc(c, 'sine', 5.3), g = G(c, 0); g.gain.setValueAtTime(0, t + .18); g.gain.linearRampToValueAtTime(p.vib, t + .6); l.connect(g).connect(n.detune); src.push(l); }
      n.connect(pn).connect(f); src.push(n);
    }
  },
  bow(c, p, hz, pitch, v, t, f, src) {
    const U = p.uni | 0, mix = G(c, 1), pre = [[290, 5], [520, 3], [1250, -4], [2900, 6]].map(([h, g]) => { const b = biq(c, 'peaking', h, 1.3); b.gain.value = g * p.bd; return b; }), hs = biq(c, 'highshelf', 5200); hs.gain.value = -9 * p.bd - 3 * (1 - v);
    chainN(mix, ...pre, hs, f); let lf = [];
    if (p.vib > .5) lf = Array.from({ length: Math.min(U, 3) }, (_, i) => { const l = osc(c, 'sine', p.vr * [1, .91, 1.08][i]), g = G(c, 0); g.gain.setValueAtTime(0, t + p.a * .4); g.gain.linearRampToValueAtTime(p.vib * [1, .8, .9][i], t + p.a * .4 + .35); l.connect(g); src.push(l); return g; });
    for (let i = 0; i < U; i++) { const sp = U > 1 ? i / (U - 1) * 2 - 1 : 0, o = osc(c, 'sawtooth', hz), pn = c.createStereoPanner(), g = G(c, .9 / Math.sqrt(U)); o.detune.value = p.det * (sp + [.11, -.07, .13, -.12, .05, -.1][i]); pn.pan.value = sp * .75 * (i % 2 ? -1 : 1); lf[i % 3]?.connect(o.detune); o.dly = i * .0071; o.connect(g).connect(pn).connect(mix); src.push(o); }
    if (p.noi > .01) { const n = c.createBufferSource(), b = biq(c, 'bandpass', clamp(hz * 5, 1500, 5000), .8), g = G(c, 0); n.buffer = noiseBufs(c).noise; n.loop = true; g.gain.setValueAtTime(p.noi * .5, t); g.gain.setTargetAtTime(p.noi * .12, t + .02, .09); n.connect(b).connect(g).connect(f); src.push(n); }
    if (p.trm > .01) { const l = osc(c, 'triangle', 13.5), g = G(c, p.trm * .55); mix.gain.value = 1 - p.trm * .4; l.connect(g).connect(mix.gain); src.push(l); }
  },
};

/* 吉他音箱放在整條音軌上：和弦一起進破音，才會有真實的互調 */
const ampCurve = (() => { const c = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = i / 2048 - 1, y = x * 1.6 + .06; c[i] = Math.tanh(y * (y > 0 ? 1 : 1.25)) - Math.tanh(.06); } return c; })();
Strip.prototype.setAmp = function (inst) {
  const c = this.c, p = inst?.type === 'pluck' ? inst.p : null, kind = p ? (p.drv > .005 ? 'd' : p.cab === 'on' ? 'c' : 'g') : '';
  if (kind !== (this.ampK || '')) {
    this.ampK = kind; this.pre.disconnect(); this.amp?.all.forEach(n => n.disconnect()); this.amp = null;
    if (!kind) this.pre.connect(this.in);
    else { const out = G(c), a = this.amp = { out, all: [out] }, N = []; if (kind === 'd') { a.g = G(c); a.t = biq(c, 'highpass', 95, .6); a.m = biq(c, 'peaking', 750, .7); a.m.gain.value = 5; a.s = c.createWaveShaper(); a.s.curve = ampCurve; a.s.oversample = '4x'; a.dc = biq(c, 'highpass', 30, .7); N.push(a.t, a.m, a.g, a.s, a.dc); } if (p.cab === 'on') { const x = biq(c, 'peaking', 2600, 1), y = biq(c, 'lowpass', 5200, .4), z = biq(c, 'lowpass', 6800, .1), w = biq(c, 'peaking', 130, 1); x.gain.value = 4; w.gain.value = 3; N.push(w, x, y, z); } a.all.push(...N); chainN(this.pre, ...N, out, this.in); }
    this.cabK = p?.cab;
  } else if (p && this.cabK !== p.cab) { this.ampK = '?'; return this.setAmp(inst); }
  if (p) { soft(this.amp.out.gain, db2g(p.gain) * (kind === 'd' ? .5 - .12 * p.drv : 1), c); if (this.amp.g) soft(this.amp.g.gain, .5 * Math.pow(160, p.drv), c); }
};
Strip.prototype.warm = function (tr) {
  if (tr.inst?.type !== 'pluck' || this.eng.offline) return; const p = tr.inst.p, k = plkKey(p, 0, 0); if (k === this.wk) return; this.wk = k; const ns = []; for (const c of [...tr.clips || [], ...(tr.arr || []).map(a => a.clip)]) for (const n of c?.notes || []) ns.push(n.p); warm(tr.inst, ns, this.c.sampleRate);
};

/* ───── 更多鼓聲 ───── */
const tone = (c, o, t, type, f0, f1, sw, v, dec, att = .001) => { const s = osc(c, type, f1), g = G(c, 0); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + sw); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setTargetAtTime(0, t + att, dec / 3); s.connect(g).connect(o); s.start(t); s.stop(t + dec * 2.4 + .05); return g; };
const drive = (c, o, k) => { const s = c.createWaveShaper(); s.curve = drive[k] ||= Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * k)); s.connect(o); return s; };
Object.assign(DRUM, {
  kicka(c, o, t, p, v) { const f = 58 * p.tu; tone(c, o, t, 'sine', f * 2.6, f, .045, v * .95, .24 * p.de); tone(c, o, t, 'triangle', f * 3.4, f * 2.2, .03, v * .3, .09 * p.de); nz(c, o, 'noise', t, .016, 'bandpass', 3400, v * .8, .8); nz(c, o, 'noise', t, .1 * p.de, 'lowpass', 320, v * .5); },
  sub(c, o, t, p, v) { const f = 43 * p.tu, d = drive(c, o, 2.4); tone(c, d, t, 'sine', f * 4, f, .06, v * .75, 1.5 * p.de); nz(c, o, 'noise', t, .01, 'highpass', 3000, v * .2); },
  dist(c, o, t, p, v) { const f = 50 * p.tu, d = drive(c, o, 9); tone(c, d, t, 'sine', f * 6, f, .07, v * .7, .4 * p.de); },
  snarea(c, o, t, p, v) { for (const [f, a, d] of [[192, .5, .13], [287, .3, .09], [418, .16, .07], [611, .1, .05]]) tone(c, o, t, 'sine', f * p.tu * 1.12, f * p.tu, .02, v * a, d * p.de); nz(c, o, 'noise', t, .21 * p.de, 'bandpass', 5200, v * .75, .45); nz(c, o, 'noise', t, .012, 'highpass', 2500, v * .7); nz(c, o, 'noise', t + .01, .12 * p.de, 'bandpass', 1900 * p.tu, v * .35, .8); },
  gated(c, o, t, p, v) { tone(c, o, t, 'triangle', 260 * p.tu, 175 * p.tu, .03, v * .5, .14); const s = c.createBufferSource(), b = biq(c, 'bandpass', 2400 * p.tu, .35), g = G(c, 0), d = .2 * p.de; s.buffer = noiseBufs(c).noise; s.loop = true; g.gain.setValueAtTime(v * .8, t); g.gain.linearRampToValueAtTime(v * .45, t + d); g.gain.linearRampToValueAtTime(0, t + d + .03); chainN(s, b, g, o); s.start(t, Math.random()); s.stop(t + d + .05); },
  brush(c, o, t, p, v) { nz(c, o, 'noise', t, .22 * p.de, 'bandpass', 3600 * p.tu, v * .5, .5, .03); nz(c, o, 'noise', t + .015, .06, 'highpass', 5000, v * .25, .7, .008); tone(c, o, t + .01, 'sine', 210 * p.tu, 190 * p.tu, .02, v * .12, .07); },
  snap(c, o, t, p, v) { nz(c, o, 'noise', t, .03, 'bandpass', 2300 * p.tu, v * 1.1, 2.2); nz(c, o, 'noise', t + .014, .07 * p.de, 'bandpass', 1750 * p.tu, v * 1.1, 3); },
  hatr(c, o, t, p, v) { nz(c, o, 'noise', t, .035 * p.de, 'highpass', 8500 * p.tu, v * .3); return nz(c, o, 'metal', t, .075 * p.de, 'bandpass', 9800 * p.tu, v * .9, .6); },
  conga(c, o, t, p, v) { const f = 205 * p.tu; tone(c, o, t, 'sine', f * 1.25, f, .03, v * .8, .24 * p.de); tone(c, o, t, 'sine', f * 2.4, f * 2.2, .02, v * .22, .06 * p.de); nz(c, o, 'noise', t, .02, 'bandpass', 1500 * p.tu, v * .55, 1); },
  slap(c, o, t, p, v) { const f = 320 * p.tu; tone(c, o, t, 'triangle', f * 1.3, f, .02, v * .4, .07 * p.de); nz(c, o, 'noise', t, .05 * p.de, 'bandpass', 2100 * p.tu, v * 1.1, 1.3); },
  block(c, o, t, p, v) { tone(c, o, t, 'sine', 1180 * p.tu, 1100 * p.tu, .01, v * .7, .06 * p.de); tone(c, o, t, 'sine', 1900 * p.tu, 1820 * p.tu, .01, v * .3, .035 * p.de); },
  clave(c, o, t, p, v) { tone(c, o, t, 'sine', 2520 * p.tu, 2500 * p.tu, .01, v * .7, .1 * p.de); },
  tamb(c, o, t, p, v) { for (const d of [0, .018, .031]) nz(c, o, 'metal', t + d, .09 * p.de, 'highpass', 8200 * p.tu, v * .32); nz(c, o, 'noise', t, .04, 'bandpass', 6000 * p.tu, v * .3); },
  tri(c, o, t, p, v) { for (const [f, a] of [[1510, .1], [3380, .28], [5230, .2], [7420, .14]]) tone(c, o, t, 'sine', f * p.tu, f * p.tu, .01, v * a, 1.1 * p.de); },
  guiro(c, o, t, p, v) { for (let i = 0; i < 13; i++) nz(c, o, 'noise', t + i * .0125 * p.de, .008, 'bandpass', (2300 + i * 130) * p.tu, v * (.35 + i * .035), 3); },
  taiko(c, o, t, p, v) { const f = 72 * p.tu; tone(c, o, t, 'sine', f * 1.7, f, .07, v * .95, .75 * p.de); tone(c, o, t, 'sine', f * 2.9, f * 2.3, .05, v * .32, .28 * p.de); nz(c, o, 'noise', t, .05, 'lowpass', 900, v * .9); nz(c, o, 'noise', t, .008, 'bandpass', 2600, v * .4); },
  zap(c, o, t, p, v) { tone(c, o, t, 'sawtooth', 2600 * p.tu, 75 * p.tu, .13 * p.de, v * .4, .2 * p.de); },
  chip(c, o, t, p, v) { tone(c, o, t, 'square', 700 * p.tu, 55 * p.tu, .09 * p.de, v * .42, .16 * p.de); },
  chipn(c, o, t, p, v) { const s = c.createBufferSource(), g = G(c, 0); s.buffer = noiseBufs(c).noise; s.loop = true; s.playbackRate.value = .16 * p.tu; g.gain.setValueAtTime(v * .4, t); g.gain.setTargetAtTime(0, t, .05 * p.de); s.connect(g).connect(o); s.start(t, Math.random()); s.stop(t + .5 * p.de); },
  metal(c, o, t, p, v) { const d = drive(c, o, 4), b = biq(c, 'bandpass', 1400 * p.tu, .8); b.connect(d); for (const f of [317, 463, 781, 1129]) tone(c, b, t, 'square', f * p.tu, f * p.tu * .98, .05, v * .28, .22 * p.de); nz(c, d, 'noise', t, .03, 'highpass', 1800, v * .5); },
  china(c, o, t, p, v) { nz(c, o, 'metal', t, 1.1 * p.de, 'bandpass', 4300 * p.tu, v * .8, .5); nz(c, o, 'noise', t, .5 * p.de, 'bandpass', 2900 * p.tu, v * .3, .6); },
});
const DNAME = [['kick', '大鼓'], ['kicka', '原音大鼓'], ['sub', '長尾大鼓'], ['dist', '破音大鼓'], ['snare', '小鼓'], ['snarea', '原音小鼓'], ['gated', '閘門小鼓'], ['brush', '鼓刷'], ['clap', '拍手'], ['snap', '彈指'], ['rim', '鼓邊'], ['hat', '閉鈸'], ['hatr', '原音閉鈸'], ['open', '開鈸'], ['ride', '疊音鈸'], ['crash', '碎音鈸'], ['china', '中國鈸'], ['tom', '筒鼓'], ['taiko', '太鼓'], ['conga', '康加鼓'], ['slap', '手鼓拍擊'], ['shaker', '沙鈴'], ['tamb', '鈴鼓'], ['cow', '牛鈴'], ['block', '木魚'], ['clave', '響棒'], ['guiro', '刮瓜'], ['tri', '三角鐵'], ['metal', '金屬敲擊'], ['zap', '電子墜音'], ['chip', '八位元鼓'], ['chipn', '八位元雜訊']];
