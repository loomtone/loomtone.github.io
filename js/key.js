'use strict';
/* 整首曲子的調性：偵測、移調、大小調轉換。只處理資料，畫面在 app.js */
const KEY7 = ['major', 'minor', 'harm', 'dorian', 'mixo'];   // 七個音的音階才能一級對一級轉換
const LOOP_KEY = { root: 2, type: 'minor' };                 // 內建樂句寫在 D 小調
const keyName = k => `${NOTE[k.root]} ${SCALES[k.type][0]}`;
const sameNotes = (a, b) => { const f = k => SCALES[k.type][1].map(x => (x + k.root) % 12).sort((x, y) => x - y).join(); return f(a) === f(b); };   // 關係大小調
const isDrum = t => t.inst?.type === 'drum';
const clipsOf = t => new Set([...t.clips.filter(Boolean), ...t.arr.map(a => a.clip), ...(t.takes || []).map(k => k.clip)]);

/* 各音高出現多久，和大小調的典型分布比對（Krumhansl–Kessler），回傳最像的調；沒有音符就是 null。
   關係大小調（如 D 小調與 F 大調）用同一組音，改看片段開頭的最低音多半落在哪個主音 */
function detectKey(tracks) {
  const h = Array(12).fill(0); for (const t of tracks) if (t.type === 'midi' && !isDrum(t)) for (const c of clipsOf(t)) for (const n of c.notes || []) if (!n.off) h[(n.p % 12 + 12) % 12] += Math.min(n.d, 4);
  if (!h.some(Boolean)) return null;
  const W = { major: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], minor: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17] };
  const dev = a => { const m = a.reduce((x, y) => x + y) / 12; return a.map(x => x - m); }, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0); let best = null;
  for (const type in W) { const w = dev(W[type]); for (let root = 0; root < 12; root++) { const x = dev(h.map((_, i) => h[(i + root) % 12])), r = dot(x, w) / (Math.sqrt(dot(x, x) * dot(w, w)) || 1); if (!best || r > best.r) best = { root, type, r }; } }
  const rel = best.type === 'major' ? { root: (best.root + 9) % 12, type: 'minor' } : { root: (best.root + 3) % 12, type: 'major' }, vote = k => { let v = 0; for (const t of tracks) if (t.type === 'midi' && !isDrum(t)) for (const c of clipsOf(t)) { const f = (c.notes || []).filter(n => !n.off && n.s < .5).map(n => n.p); if (f.length && (Math.min(...f) - k.root + 120) % 12 === 0) v++; } return v; };
  return vote(rel) > vote(best) ? rel : { root: best.root, type: best.type };
}

/* 移動幾個半音：near 走最近的方向，up／down 指定方向 */
const keySteps = (from, to, dir = 'near') => { const s = ((to.root - from.root) % 12 + 12) % 12; return dir === 'down' ? s && s - 12 : dir === 'near' && s > 6 ? s - 12 : s; };
/* 一個音高從 from 換到 to：調式不同時，第幾級就換到新音階的第幾級；音階外的音跟著它下方那一級走 */
function keyPitch(p, from, to, st) {
  let q = p + st;
  if (from.type !== to.type && KEY7.includes(from.type) && KEY7.includes(to.type)) {
    const A = SCALES[from.type][1], B = SCALES[to.type][1], r = ((p - from.root) % 12 + 12) % 12; let i = 6; while (A[i] > r) i--;
    q += B[i] + Math.min(r - A[i], (B[i + 1] ?? 12) - B[i] - 1) - r;
  }
  while (q > 127) q -= 12; while (q < 0) q += 12; return q;
}
/* 直接改寫 P 裡指定的音軌。音訊片段只移調，一律換成「保持音高」模式，長度才不會跟著變 */
function shiftKey(P, from, to, dir, ids, beatsOf) {
  const st = keySteps(from, to, dir);
  for (const t of P.tracks) {
    if (!ids.has(t.id) || isDrum(t)) continue;
    for (const c of clipsOf(t)) {
      if (c.chs) { if (from.type !== to.type) delete c.chs; else for (const h of c.chs) h.k = h.k.map(p => ((p + st) % 12 + 12) % 12), h.n = h.n.replace(/(^|\/)([A-G][♯♭]?)/g, (_, b, r) => b + (keyPos(to) >= 6 ? ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'])[((notePc(r) + st) % 12 + 12) % 12]); }
      if (c.notes) for (const n of c.notes) n.p = keyPitch(n.p, from, to, st);
      else if (c.sample && st) { if (c.warp !== 'beats') { c.sb = beatsOf(c) || c.sb; c.warp = 'beats'; } let v = (c.tr || 0) + st; if (v > 24) v -= 12; if (v < -24) v += 12; c.tr = v; }
    }
    for (const m of t.mfx || []) if (m.type === 'scale' && m.p.type !== 'proj') m.p.root = String(((+m.p.root + st) % 12 + 12) % 12);
  }
  ctShift(P, from, to, st); P.scale = { root: to.root, type: to.type }; P.songKey = { root: to.root, type: to.type }; return st;
}
/* 曲子改過調性後，新加入的樂句也換到同一個調 */
function loopInKey(c, K) { if (K && c?.notes) { const st = keySteps(LOOP_KEY, K); for (const n of c.notes) n.p = keyPitch(n.p, LOOP_KEY, K, st); } return c; }
