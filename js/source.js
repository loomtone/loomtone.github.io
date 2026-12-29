'use strict';
/* 音源調整：播放範圍、反向、循環、包絡。全部是播放時才套用的設定，存在各音軌自己的參數裡；
   錄音緩衝區只讀不寫（反向與循環會另外做一份），所以素材庫和其他音軌的聲音都不受影響 */
const RANGE = [pr('st', '起點', 0, .95, 0, { u: '%', i: '起點|從錄音的哪裡開始播放。也可以直接拖曳波形上左邊的線。' }), pr('en', '終點', .05, 1, 1, { u: '%', i: '終點|播放到錄音的哪裡為止。也可以直接拖曳波形上右邊的線。' })];
const REVQ = pr('rev', '方向', 0, 0, 'off', { o: [['off', '正向'], ['on', '反向']] });
const FINE = pr('fine', '微調', -100, 100, 0, { st: 1, u: 'ct' }), VSENS = pr('vs', '力度感應', 0, 1, 1, { u: '%', i: '力度感應|彈得輕或重，對音量的影響有多大。0% 時每個音一樣大聲。' });
INST.multi.params.splice(1, 0, ...RANGE, pr('loop', '播放方式', 0, 0, 'auto', { o: [['auto', '原始'], ['off', '單次'], ['on', '循環']] }), REVQ);
INST.sampler.params = INST.sampler.params.flatMap(q => q.k === 'st' ? RANGE : q.k === 'loop' ? [pr('loop', '播放方式', 0, 0, 'off', { o: [['off', '單次'], ['on', '循環']] }), REVQ] : [q]);
INST.pluck.params.splice(-2, 0, pr('a', '起音', .001, 4, .0015, { u: 's', log: 1 }));
for (const k in INST) if (k !== 'drum') { const L = INST[k].params, i = L.findIndex(q => /^(tune|root)$/.test(q.k)); L.splice(-1, 0, VSENS); L.splice(i < 0 ? -2 : i + 1, 0, FINE); }
/* 收音方式：完整播放時不管音符多短，每個音都響到自然結束 */
const FULLQ = pr('full', '收音方式', 0, 0, 'off', { o: [['off', '跟著音符'], ['on', '完整播放']], i: '收音方式|「跟著音符」在音符結束時收掉聲音。「完整播放」讓每個音都響到自然結束，連續輸入同一個音也不會切斷前一個；按下停止才會全部停下。' });
for (const k in INST) if (k !== 'drum') { const L = INST[k].params; L.splice(L.findIndex(q => q.k === 'a'), 0, FULLQ); }
/* 完整播放時，這個音自然結束要幾秒。取樣與撥弦是整段錄音，合成類是走完起音與衰減；沒開啟時傳回 0 */
function fullLen(c, inst, pitch) {
  if (inst?.type === 'drum') { const q = inst.pads[pitch - 36]; if (q?.full !== 'on') return 0; const b = q.s === 'smp' && SAMPLES.get(q.smp)?.buf; return b ? region(c, b, { ...q, loop: 'off' }).len / Math.pow(2, q.tu / 12) : 3.6 * (q.de || 1); }
  const p = inst?.p; if (p?.full !== 'on') return 0; const f = (p.fine || 0) / 100;
  if (inst.type === 'multi') { const bs = LIBBUF.get(inst.lib); if (!bs) return 0; const q = pitch + p.tune, k = zoneAt(inst.lib, q); return region(c, bs[k], { ...p, loop: 'off' }).len / Math.pow(2, (q - LIB[inst.lib].z[k][0] + f) / 12); }
  if (inst.type === 'sampler') { const b = SAMPLES.get(inst.sample)?.buf; return b ? region(c, b, { ...p, loop: 'off' }).len / Math.pow(2, (pitch - p.root + f) / 12) : 0; }
  return inst.type === 'pluck' ? plkLen(p, pitch) : (p.a || 0) + (p.d || 0);
}
/* 匯出時最後的餘音要留多久 */
const fullTail = (c, L) => Math.min(14, Math.max(0, ...L.flatMap(t => t.inst?.p?.full === 'on' || t.inst?.pads?.some(q => q?.full === 'on') ? [...t.clips || [], ...(t.arr || []).map(a => a.clip)].flatMap(k => k?.notes || []).map(n => fullLen(c, t.inst, n.p) + (t.inst.p?.r || 0) * 1.5) : [])));
/* 打擊墊與音訊軌的參數 */
const PADQ = [pr('tu', '音高', -24, 24, 0, { u: 'st', st: 1 }), pr('de', '衰減', .2, 5, 1, { u: '×', log: 1 }), pr('a', '起音', .001, 1, .001, { u: 's', log: 1 }), pr('cut', '截止', 40, 18000, 18000, { u: 'Hz', log: 1 }), pr('full', '收音方式', 0, 0, 'auto', { o: [['auto', '原始'], ['on', '完整播放'], ['off', '跟著音符']], i: '收音方式|「原始」會把鼓聲播完，只有踩閉 hi-hat 會收掉開鈸。「完整播放」連開鈸也不會被收掉，實錄的鼓件會忽略小於 1 的衰減。「跟著音符」在音符結束或放開時收掉聲音。只影響選取的格子。' })], PADS2 = [...RANGE, REVQ];
const SRCQ = [...RANGE, REVQ, pr('tune', '移調', -24, 24, 0, { st: 1, u: 'st' }), pr('a', '起音', .003, 4, .003, { u: 's', log: 1 }), pr('r', '收尾', .003, 4, .003, { u: 's', log: 1, i: '收尾|片段結束前，用多長的時間淡出。' })];
const qDef = L => Object.fromEntries(L.map(q => [q.k, q.def]));

/* 反向的複本，每段錄音只做一次 */
const REVB = new WeakMap(), LOOPB = new WeakMap();
function reversed(c, b) { let r = REVB.get(b); if (!r) { r = c.createBuffer(b.numberOfChannels, b.length, b.sampleRate); for (let i = 0; i < b.numberOfChannels; i++) r.copyToChannel(b.getChannelData(i).slice().reverse(), i); REVB.set(b, r); } return r; }
/* 把一段範圍做成接點平順的循環：結尾與開頭交疊 */
function looped(c, b, a, e) {
  let m = LOOPB.get(b); if (!m) LOOPB.set(b, m = new Map()); const sr = b.sampleRate, i0 = Math.round(a * sr), n = Math.max(64, Math.min(b.length, Math.round(e * sr)) - i0), k = i0 + ',' + n; let r = m.get(k); if (r) return r;
  const f = Math.min(Math.round(.02 * sr), n >> 2), o = c.createBuffer(b.numberOfChannels, n, sr);
  for (let h = 0; h < b.numberOfChannels; h++) { const d = new Float32Array(n); d.set(b.getChannelData(h).subarray(i0, i0 + n)); for (let i = 0; i < f; i++) { const w = (i + 1) / f; d[n - f + i] = d[n - f + i] * (1 - w) + d[i] * w; } o.copyToChannel(d, h); }
  m.set(k, r = { b: o, off: 0, len: Infinity, ls: f / sr, le: n / sr }); if (m.size > 8) m.delete(m.keys().next().value); return r;
}
/* 依設定決定要播哪個緩衝區的哪一段（秒）。nat 是錄音原有的循環點，範圍包住它時才沿用 */
function region(c, b, q, nat) {
  const D = b.duration, st = clamp(q.st ?? 0, 0, .99), en = clamp(q.en ?? 1, st + .005, 1), rev = q.rev === 'on', a = (rev ? 1 - en : st) * D, e = (rev ? 1 - st : en) * D, x = rev ? reversed(c, b) : b;
  if (q.loop === 'on') return looped(c, x, a, e);
  if (q.loop !== 'off' && nat?.[1] && !rev && e >= Math.min(nat[1], D) - .002 && a < nat[1] - .02) return { b: x, off: a, len: Infinity, ls: nat[0], le: nat[1] };
  return { b: x, off: a, len: e - a, cut: a > 0 || e < D - 1e-4 };
}
/* 建立播放節點；剪開的地方加極短的淡入淡出，避免爆音 */
function playRegion(c, R, rate, t, out) {
  const s = c.createBufferSource(); s.buffer = R.b; s.playbackRate.value = rate; if (R.le) { s.loop = true; s.loopStart = R.ls; s.loopEnd = R.le; }
  let n = s; if (R.cut || R.off) { const g = G(c, 0), d = R.len / rate, f = Math.min(.004, d / 4 || .004); g.gain.setValueAtTime(R.off ? 0 : 1, t); g.gain.linearRampToValueAtTime(1, t + (R.off ? f / 2 : 1e-4)); if (R.cut) { g.gain.setValueAtTime(1, t + d - f); g.gain.linearRampToValueAtTime(0, t + d); } n = s.connect(g); }
  n.connect(out); s.go = x => R.len < Infinity ? s.start(x, R.off, R.len) : s.start(x, R.off); return s;
}
/* 實錄音色在某個音高用的是哪一段錄音 */
const zoneAt = (id, q) => { const Z = LIB[id].z; let k = 0; Z.forEach((z, i) => { if (Math.abs(z[0] - q) < Math.abs(Z[k][0] - q)) k = i; }); return k; };

/* 補齊新參數，並記下原始設定，供「還原」使用。old 表示是以前存的專案，要回頭找原本的音色 */
/* 少了的或壞掉的數值補回預設，否則瀏覽器會拒收，整軌甚至後面的音軌都會沒聲音 */
const fillQ = (p, d) => { for (const k in d) { const v = p[k], w = d[k]; if (typeof w === 'number' ? !Number.isFinite(typeof v === 'string' && v.trim() ? p[k] = +v : v) : Array.isArray(w) ? !Array.isArray(v) || v.length < w.length : v == null) p[k] = structuredClone(w); else if (Array.isArray(w)) w.forEach((x, i) => { if (x && typeof x === 'object') fillQ(v[i] && typeof v[i] === 'object' ? v[i] : v[i] = {}, x); }); } };
function fixNums(P) {
  normMarks(P); for (const t of [...P.tracks, ...P.groups, ...P.returns, P.master]) {
    fillQ(t, { vol: 0, pan: 0, ...(t.sends ? { sends: [] } : {}) }); t.sends?.forEach((v, i) => { if (!Number.isFinite(v)) t.sends[i] = 0; });
    for (const f of t.fx) if (FX[f.type]) fillQ(f.p ||= {}, fxDef(f.type)); for (const f of t.mfx || []) if (MFX[f.type]) fillQ(f.p ||= {}, mfxDef(f.type));
    if (t.inst?.p) fillQ(t.inst.p, instDef(t.inst.type)); for (const p of t.inst?.pads || []) if (p) fillQ(p, { vol: 0, pan: 0, ...qDef(PADQ), ...qDef(PADS2) });
  }
}
/* 音量旋鈕的範圍在第 2 版放大。自動化存的是旋鈕位置，舊專案要換算，聽起來才會一樣 */
const VOLD = { in: { gain: [-36, 6] }, sat: { out: [-24, 6] }, dist: { out: [-30, 6] }, comp: { mk: [-12, 24] }, eq8: { out: [-24, 12] }, deq: { out: [-24, 12] }, trans: { out: [-18, 12] }, vinyl: { out: [-18, 6] }, cab: { out: [-18, 12] }, util: { gain: [-36, 24] } };
function normVol(P) {
  if (P.vr >= 2) return; P.vr = 2;
  for (const t of [...P.tracks, ...P.groups, ...P.returns, P.master]) for (const k in t.auto || {}) {
    if (k === 'vol') { for (const a of t.auto[k]) a.v = a.v <= 0 ? 0 : clamp(db2pos(6 - 66 * Math.pow(1 - a.v, 1.6)), 0, 1); continue; }
    const m = k.split(':'), ty = m[0] === 'in' ? 'in' : m[0] === 'fx' ? t.fx.find(f => f.id === m[1])?.type : '', key = m[m.length - 1], o = VOLD[ty]?.[key]; if (!o) continue;
    const q = ty === 'in' ? volP('', '', 0) : FX[ty].params.find(q => q.k === key); for (const a of t.auto[k]) a.v = kn(q, o[0] + a.v * (o[1] - o[0]));
  }
}
function normSrc(P, old) {
  fixNums(P); lkTidy(P); if (old) normVol(P); P.vr ||= 2; P.room = { ...ROOM0, ...P.room };
  for (const t of P.tracks) {
    const i = t.inst; if (!i) { t.src = { ...qDef(SRCQ), ...t.src }; continue; }
    if (i.type === 'drum') {
      const K = old && i.pads.some(p => p && !p.o) && i.kit ? PRESETS.find(p => p.n === i.kit)?.make().pads : null;
      i.pads.forEach((p, k) => { if (!p) return; if (!p.o) { const x = !old ? p : K?.[k]?.s === p.s && K[k].smp === p.smp ? K[k] : {}; p.o = { tu: x.tu ?? 0, de: x.de ?? 1 }; } for (const q of [...PADQ, ...PADS2]) p[q.k] ??= q.def; }); continue;
    }
    i.p = { ...instDef(i.type), ...i.p };
    if (!i.o) { const m = old && (i.type === 'multi' ? PRESETS.find(p => p.n === LIB[i.lib]?.n) : PRESETS.find(p => p.n === t.name && p.make().type === i.type)); i.o = { ...instDef(i.type), ...(m ? m.make().p : i.p) }; }
  }
}
const srcChanged = (o, d) => Object.keys(d).some(k => typeof d[k] === 'number' ? Math.abs((o[k] ?? d[k]) - d[k]) > 1e-6 : (o[k] ?? d[k]) !== d[k]);

/* 圖：上半是波形與播放範圍，下半是包絡。沒有錄音的音源只畫包絡 */
const srcGeo = (W, H, wav, env) => { const h = wav ? env ? Math.round(H * .54) : H : 0; return { h, y0: H - 9, y1: h + 11, w: (W - 24) / 3.6 }; };
function srcEnv(p, W, H, g) {
  const L = [['a', .001, 4], ['d', .01, 5], ['r', .01, 6]], n = (k, lo, hi) => clamp(Math.log((p[k] ?? lo) / lo) / Math.log(hi / lo), 0, 1), y = v => g.y0 - v * (g.y0 - g.y1), S = p.s ?? 1;
  const x1 = 10 + n(...L[0]) * g.w, x2 = x1 + 8 + (p.d == null ? .1 : n(...L[1])) * g.w, x3 = x2 + g.w * .5, x4 = x3 + 6 + n(...L[2]) * g.w; return { x1, x2, x3, x4, y, sy: y(S), L };
}
function srcDraw({ g, W, H }, b, p, env, css, pk) {
  const m = srcGeo(W, H, !!b, env); g.fillStyle = css('field'); g.fillRect(0, 0, W, H);
  if (b) {
    const h = m.h - 6, k = pk(b), st = p.st ?? 0, en = p.en ?? 1, x0 = 6, w = W - 12; let top = .02; for (const v of k) if (v > top) top = v;
    for (let x = 0; x < w; x++) { const f = x / w, v = Math.max(.012, k[f * k.length | 0] / top) * h * .46, on = f >= st && f <= en; g.fillStyle = css(on ? 'acc' : 'grid'); g.fillRect(x0 + x, 3 + h / 2 - v, 1, v * 2); }
    for (const [f, d] of [[st, 1], [en, -1]]) { const x = x0 + f * w; g.fillStyle = css('ink'); g.fillRect(x - 1, 2, 2, h + 2); g.beginPath(); g.moveTo(x, 2); g.lineTo(x + 9 * d, 2); g.lineTo(x, 13); g.fill(); }
    if (p.rev === 'on') { const x = x0 + (st + en) / 2 * w, y = 3 + h - 7; g.fillStyle = css('ink'); g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 5, y - 5); g.lineTo(x + 5, y + 5); g.fill(); }
    if (env) { g.fillStyle = css('grid'); g.fillRect(0, m.h - 1, W, 1); }
  }
  if (!env) return; const e = srcEnv(p, W, H, m), path = () => { g.beginPath(); g.moveTo(10, e.y(0)); g.lineTo(e.x1, e.y(1)); if (p.d != null) g.bezierCurveTo(e.x1 + (e.x2 - e.x1) * .25, e.sy, e.x1 + (e.x2 - e.x1) * .5, e.sy, e.x2, e.sy); g.lineTo(e.x3, e.sy); g.bezierCurveTo(e.x3 + (e.x4 - e.x3) * .25, e.y(0), e.x3 + (e.x4 - e.x3) * .5, e.y(0), e.x4, e.y(0)); };
  path(); g.fillStyle = css('acc'); g.globalAlpha = .16; g.fill(); g.globalAlpha = 1; path(); g.strokeStyle = css('acc'); g.lineWidth = 2.5; g.stroke();
  for (const [x, y] of srcPts(p, e)) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = css('ink'); g.fill(); g.strokeStyle = css('field'); g.lineWidth = 1.5; g.stroke(); }
}
const srcPts = (p, e) => [[e.x1, e.y(1), 'a'], ...(p.d != null ? [[e.x2, e.sy, 'd']] : []), [e.x4, e.y(0), 'r']];
