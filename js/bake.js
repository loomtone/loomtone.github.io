'use strict';
/* 音符快取：播放中最耗運算的是即時合成（一個疊音和弦就要幾十個振盪器）。樂句會一直重複，所以同樣的音先在背景算成波形，
   播放時只要放出成品。聲音和即時合成相同；現場彈奏、濾波擺動、樂器自動化、滑音會隨時間變化，仍然即時合成 */
const NOTES = new Map(), nbQ = new Map(), NBMAX = Math.min(8, navigator.deviceMemory || 4) >= 8 ? 220e6 : 130e6; let nbSize = 0, nbBusy = 0, nbT = 0;
const nbSig = o => { let s = ''; for (const k in o) s += o[k] + '|'; return s; };
const NBI = { synth: 1, fm: 1, vco: 1, bow: 1, pluck: 1 };
/* 這個音能不能用快取：能就傳回 { key, 要算什麼, 播放時再乘的音量 } */
function nbOf(s, tr, pitch, vel, t, off) {
  const inst = tr.inst, sr = s.c.sampleRate; if (!inst) return null;
  if (inst.type === 'drum') {
    const pad = inst.pads[pitch - 36]; if (!pad || pad.s === 'smp' || !DRUM[pad.s]) return null; const q = Math.max(4, Math.round(vel / 6) * 6), al = s.nbN = (s.nbN || 0) + 1;
    return { key: ['d', pad.s, pad.tu, pad.de, pad.a, pad.cut, q, al % 3, sr].join(), pad, q, g: (vel / q) ** 1.5 * db2g(pad.vol), sr };
  }
  const p = inst.p; if (!NBI[inst.type] || off == null || p.la > 0 && inst.type !== 'synth' || p.gld > .003 || inst.type === 'pluck' && p.det <= .3 && p.vib <= .5) return null;
  let pre = p.la > 0; if (s.eff && tr.auto) for (const k in tr.auto) if (tr.auto[k].length) { if (k.startsWith('in:')) return null; if (k === 'cut') pre = true; }
  /* 濾波會一直擺動的音色：只把最耗運算的振盪器先算好，濾波與包絡仍然即時，聽起來才會跟著動 */
  if (pre) { if (inst.type !== 'synth') return null; const o = {}; for (const k of ['w1', 'w2', 'mix', 'semi', 'det', 'uni', 'sub', 'noi', 'fine']) if (p[k] != null) o[k] = p[k]; const d = Math.ceil((off - t + (p.r || .1) * 1.5 + .05) * 2) / 2; if (d > 12) return null; return { key: ['pre', nbSig(o), pitch, d, sr].join('~'), pre: true, inst: { type: 'synth', p: { ...o, ft: 'lowpass', res: 0, fe: 0, la: 0, a: 0, d: 1, s: 1, r: .01, gain: 0 } }, pitch, q: 127, d, R: .01, al: 0, g: 1, sr }; }
  const d = Math.round((off - t) * 500) / 500, R = p.r || .1; if (d + R * 1.5 > 12) return null;
  /* 類比合成器與濾波、調變會跟著力度變，分級算；一般合成器力度只影響音量，算一份就夠 */
  const flat = inst.type === 'synth' || inst.type === 'pluck' && p.md !== 'ks', q = flat ? 127 : clamp(Math.round(vel / 6) * 6, 6, 127), al = inst.type === 'vco' && p.dft > .01 ? (s.nbN = (s.nbN || 0) + 1) % 2 : 0;
  let sg = NBSIG.get(p); const ps = nbSig(p); if (!sg || sg !== ps) NBSIG.set(p, sg = ps);
  return { key: [inst.type, sg, pitch, q, d, al, sr].join('~'), inst: { type: inst.type, p }, pitch, q, d, R, al, g: (vel / q) ** (1.5 * (p.vs ?? 1)), sr };
}
const NBSIG = new WeakMap();
const nbHit = k => { const b = NOTES.get(k); if (b) { NOTES.delete(k); NOTES.set(k, b); } return b; };
/* 離線算出一個音。和即時合成走同一段程式，所以聲音一樣 */
async function nbRender(j) {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, sec = j.pad ? 4.2 * Math.max(1, j.pad.de || 1) + (j.pad.a || 0) : j.d + j.R * 1.5 + .05, p = j.inst?.p, mono = j.pad || j.inst.type === 'synth' && (p.uni | 0) < 2 || j.inst.type === 'vco' && +p.uni < 2, t0 = j.inst?.type === 'fm' ? .1 : 0, c = new Off(mono ? 1 : 2, Math.ceil((Math.min(sec, 14) + t0) * j.sr), j.sr);
  if (j.pad) { const a = j.pad, o = G(c); let n = o; if (a.a > .0011) { o.gain.setValueAtTime(0, 0); o.gain.linearRampToValueAtTime(1, a.a); } if (a.cut < 17500) n = o.connect(biq(c, 'lowpass', a.cut, .7)); n.connect(c.destination); DRUM[a.s](c, o, 0, { tu: 2 ** (a.tu / 12), de: a.de }, (j.q / 127) ** 1.5 * .9); }
  else { const s = Object.create(Strip.prototype), k = c.createConstantSource(); s.c = c; s.eng = { offline: true }; s.voices = new Set(); s.cut = G(c); s.vr = 97 + j.al * 1009; s.spc = null; s.seq = false; s.vb = c.destination; k.offset.value = j.pre ? 12000 : cents(p.cut ?? 18000); k.connect(s.cut); k.start(); s.voice0({ inst: j.inst }, j.pitch, j.q, t0, t0 + j.d); }   /* FM 從 0 秒開始算會剛好偏小聲，往後移一點再剪掉 */
  let b = await c.startRendering(), n = 0; const z = Math.round(t0 * j.sr); for (let i = 0; i < b.numberOfChannels; i++) { const d = b.getChannelData(i); let k = d.length; while (k > n && Math.abs(d[k - 1]) < 2e-5) k--; n = Math.max(n, k); }
  if (z || n < b.length * .9) { const x = new AudioBuffer({ length: Math.max(64, n - z), sampleRate: j.sr, numberOfChannels: b.numberOfChannels }); for (let i = 0; i < b.numberOfChannels; i++) x.copyToChannel(b.getChannelData(i).subarray(z, z + x.length), i); b = x; }
  return b;
}
const nbBytes = b => b.length * b.numberOfChannels * 4;
function nbAsk(j, first) { if (NOTES.has(j.key) || nbQ.has(j.key)) return; if (first) { const o = [...nbQ]; nbQ.clear(); nbQ.set(j.key, j); for (const [k, v] of o) nbQ.set(k, v); } else nbQ.set(j.key, j); nbGo(); }
/* 一次只算一個，中間留空檔給畫面與播放 */
function nbGo() {
  if (nbBusy || nbT || !nbQ.size) return; nbT = setTimeout(async () => {
    nbT = 0; const [k, j] = nbQ.entries().next().value || []; if (!k) return; nbQ.delete(k); nbBusy = 1;
    try { const b = await nbRender(j); NOTES.set(k, b); nbSize += nbBytes(b); for (const [q, v] of NOTES) { if (nbSize < NBMAX || q === k) break; NOTES.delete(q); nbSize -= nbBytes(v); } } catch { } nbBusy = 0; nbGo();
  }, 4);
}
{
  const S = Strip.prototype; S.voice0 = S.voice;
  /* 完整播放：把收音的時間往後延到聲音自然結束；現場彈奏放開琴鍵也一樣 */
  S.voice = function (tr, pitch, vel, t, off) {
    const w = fullLen(this.c, tr.inst, pitch); if (!w) return this.voice1(tr, pitch, vel, t, off); if (off != null) return this.voice1(tr, pitch, vel, t, Math.max(off, t + w));
    const h = this.voice1(tr, pitch, vel, t, off); return h && { ...h, release: x => h.release(Math.max(x, t + w)) };
  };
  S.voice1 = function (tr, pitch, vel, t, off) {
    if (this.eng.offline || !this.seq) return this.voice0(tr, pitch, vel, t, off); const j = nbOf(this, tr, pitch, vel, t, off); if (!j) return this.voice0(tr, pitch, vel, t, off);
    const b = nbHit(j.key); if (!b) { nbAsk({ ...j, inst: j.inst && { type: j.inst.type, p: { ...j.inst.p } }, pad: j.pad && { ...j.pad } }, true); return this.voice0(tr, pitch, vel, t, off); }
    if (j.pre) { this.nbPre = b; try { return this.voice0(tr, pitch, vel, t, off); } finally { this.nbPre = null; } }
    const c = this.c, n = c.createBufferSource(), g = G(c, j.g), out = this.out(t); n.buffer = b; n.connect(g);
    if (j.pad) {
      const pad = tr.inst.pads[pitch - 36], ks = this.spc?.pad?.(pitch - 36, out); let e = g;
      if (ks || pad.pan) { e = c.createStereoPanner(); e.pan.value = ks ? 0 : pad.pan; g.connect(e); } else g.gain.value = j.g * Math.SQRT1_2; e.connect(ks || out); e.connect(this.padAn(pitch - 36));
      const h = isHat(pad); if (h === 'c' && this.oh) { this.oh.gain.cancelScheduledValues(t); this.oh.gain.setTargetAtTime(0, t, .008); this.oh = null; } if (h === 'o' && pad.full !== 'on') this.oh = g; if (pad.full === 'off') g.gain.setTargetAtTime(0, off, PADREL);
      n.start(t); n.onended = () => { g.disconnect(); if (e !== g) e.disconnect(); }; return { release() { } };
    }
    g.connect(out); n.start(t); const V = this.voices, me = { p: pitch, seq: true, bk: true, end: off + j.R * 1.5 + .03,
      choke(x) { g.gain.setTargetAtTime(0, x, .005); me.kill(x + .04); }, kill(x) { me.end = x; try { n.stop(x); } catch { } }, release(x) { if (x >= off) return; g.gain.setTargetAtTime(0, x, j.R / 4); me.kill(x + j.R * 1.5 + .03); } };
    V.add(me); n.onended = () => { V.delete(me); g.disconnect(); }; return me;
  };
}
/* 專案有變動時，趁空檔把片段裡的音先算好，第一輪播放就能用。正在播放或選取的片段優先 */
let nbW = 0; function nbWarm(eng) {
  if (eng.offline) return; clearTimeout(nbW); nbW = setTimeout(() => {
    nbQ.clear(); const P = eng.P, spb = 60 / eng.bpm, L = []; let n = 0;
    for (const tr of P.tracks) { const s = eng.strips.get(tr.id); if (tr.type !== 'midi' || !s || tr.mute) continue; const cur = s.rt.cur && tr.clips[s.rt.cur.slot]; for (const c of new Set([cur, ...tr.clips, ...tr.arr.map(a => a.clip)])) if (c?.notes) L.push([c === cur ? 0 : 1, tr, s, c]); }
    L.sort((a, b) => a[0] - b[0]); const sv = new Map(L.map(x => [x[2], x[2].nbN])); let bytes = 0;
    for (const [, tr, s, c] of L) { if (tr.mfx?.some(f => f.on)) continue; for (const e of c.notes) { if (e.m || e.s >= c.len) continue; for (let r = 0; r < (tr.inst.type === 'drum' ? 3 : tr.inst.type === 'vco' ? 2 : 1); r++) { const j = nbOf(s, tr, e.p, e.v, 0, Math.max(.02, e.d * spb - .003, fullLen(s.c, tr.inst, e.p))); if (!j || NOTES.has(j.key) || nbQ.has(j.key)) continue; bytes += (j.pad ? .4 : j.d + j.R) * j.sr * 8; if (bytes > NBMAX * .8 || n++ > 900) break; nbQ.set(j.key, { ...j, inst: j.inst && { type: j.inst.type, p: { ...j.inst.p } }, pad: j.pad && { ...j.pad } }); } } }
    for (const [s, v] of sv) s.nbN = v; nbGo();
  }, 500);
}
{ const y = Engine.prototype.sync; Engine.prototype.sync = function () { y.call(this); nbWarm(this); }; const l = Engine.prototype.launch; Engine.prototype.launch = function (...a) { const r = l.apply(this, a); nbWarm(this); return r; }; }
