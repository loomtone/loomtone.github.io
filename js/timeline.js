'use strict';
/* 時間軸：段落標記，以及從標記開始生效的速度與拍號。
   P.marks = [{ id, t, n, bpm, sig }]，依 t（拍）排序；bpm、sig 沒填就沿用前面的 */
const bpmAt = (P, x) => { let b = P.bpm; for (const m of P.marks || []) if (m.bpm && m.t <= x + EPS) b = m.bpm; return b; };
const varT = P => !!P.marks?.some(m => m.bpm), varS = P => !!P.marks?.some(m => m.sig);
/* 拍號分段：t 起點、s 每小節拍數、b 起點是第幾小節（從 0 起算）。拍號在小節中間改變時，前一小節就提早結束 */
const sigSeg = P => { const L = [{ t: 0, s: P.sig, b: 0 }]; for (const m of P.marks || []) if (m.sig) { const l = L[L.length - 1]; if (m.t <= l.t + EPS) l.s = m.sig; else L.push({ t: m.t, s: m.sig, b: l.b + Math.ceil((m.t - l.t) / l.s - EPS) }); } return L; };
const segAt = (L, x) => { let i = 0; while (i + 1 < L.length && L[i + 1].t <= x + EPS) i++; return i; };
/* x 在第幾小節（n 從 0 起算）、那一小節從哪裡開始（t）到哪裡結束（e）、第幾拍（beat 從 0 起算） */
const barAt = (P, x, L = sigSeg(P)) => { const i = segAt(L, x), g = L[i], k = Math.floor((x - g.t) / g.s + EPS), t = g.t + k * g.s; return { n: g.b + k, s: g.s, t, e: Math.min(t + g.s, L[i + 1]?.t ?? Infinity), beat: Math.max(0, x - t) }; };
const barT = (P, n) => { const L = sigSeg(P); let i = 0; while (i + 1 < L.length && L[i + 1].b <= n + EPS) i++; return L[i].t + (n - L[i].b) * L[i].s; };
/* 帶小數的小節位置 */
const barF = (P, x) => { const b = barAt(P, x); return b.n + b.beat / (b.e - b.t); };
const nextBar = (P, x) => { const b = barAt(P, x); return x <= b.t + EPS ? b.t : b.e; };
/* 拍與秒的換算 */
const secAt = (P, x) => { let s = 0, t = 0, b = P.bpm; for (const m of P.marks || []) if (m.bpm) { if (m.t >= x) break; s += (m.t - t) * 60 / b; t = m.t; b = m.bpm; } return s + (x - t) * 60 / b; };
const beatAt = (P, s) => { let q = 0, t = 0, b = P.bpm; for (const m of P.marks || []) if (m.bpm) { const d = (m.t - t) * 60 / b; if (q + d >= s) break; q += d; t = m.t; b = m.bpm; } return t + (s - q) * b / 60; };
/* 這個位置的速度或拍號是由哪個標記決定的；沒有就是專案本身 */
const markFor = (P, x, k) => { let o = P; for (const m of P.marks || []) if (m[k] && m.t <= x + EPS) o = m; return o; };
function normMarks(P) {
  P.marks = (Array.isArray(P.marks) ? P.marks : []).filter(m => m && Number.isFinite(m.t) && m.t >= 0).sort((a, b) => a.t - b.t);
  for (const m of P.marks) { m.id ||= uid(); m.n = String(m.n ?? ''); if (m.bpm != null && !(m.bpm >= 40 && m.bpm <= 240)) delete m.bpm; if (m.sig != null && !(m.sig >= 1 && m.sig <= 12)) delete m.sig; }
  ctNorm(P);
  P.groups = (Array.isArray(P.groups) ? P.groups : []).filter(g => g?.id); const G = new Set(P.groups.map(g => g.id)); for (const t of P.tracks) if (t.grp && !G.has(t.grp)) delete t.grp;
  P.groups = P.groups.filter(g => P.tracks.some(t => t.grp === g.id)); for (const g of P.groups) { g.type = 'bus'; g.isGrp = true; g.fx ||= []; g.auto ||= {}; g.sends ||= P.returns.map(() => 0); g.color ||= '#c9beb0'; g.name = String(g.name || '群組'); }
}
/* 群組：成員在音軌清單裡一定相鄰。ids 依清單順序移到第一個成員的位置 */
const grpOf = (P, t) => t?.grp ? P.groups.find(g => g.id === t.grp) : null;
function setGrp(P, g, ids) {
  const S = new Set(ids), M = P.tracks.filter(t => S.has(t.id)); for (const t of P.tracks) if (t.grp === g.id && !S.has(t.id)) delete t.grp; if (!M.length) return;
  let i = P.tracks.indexOf(M[0]); const O = grpOf(P, M[0]); if (O && O !== g) i = P.tracks.findIndex(t => t.grp === O.id); const at = P.tracks[i]; const R = P.tracks.filter(t => !S.has(t.id)); let k = R.indexOf(at); if (k < 0) k = P.tracks.slice(0, i).filter(t => !S.has(t.id)).length; R.splice(k, 0, ...M); M.forEach(t => t.grp = g.id); P.tracks.splice(0, P.tracks.length, ...R); tidyGrp(P);
}
/* 移動音軌後：放進群組中間就加入，離開自己的群組就退出 */
function dropGrp(P, t) {
  const i = P.tracks.indexOf(t), a = P.tracks[i - 1]?.grp, b = P.tracks[i + 1]?.grp; if (a && a === b) t.grp = a; else if (t.grp && a !== t.grp && b !== t.grp && P.tracks.some(x => x !== t && x.grp === t.grp)) delete t.grp;
}
function tidyGrp(P) { const seen = new Set(); let last = null; for (const t of P.tracks) { const g = t.grp || null; if (g !== last && g) { if (seen.has(g)) { delete t.grp; last = null; continue; } seen.add(g); } last = g; } }
/* 把一段錄音版本的 s–e 放進主要的編曲 */
function useTake(t, k, s, e) { s = Math.max(s, k.start); e = Math.min(e, k.start + k.len); if (e - s < 1 / 32) return null; const a = { id: uid(), start: s, len: e - s, off: (k.off + s - k.start) % k.clip.len, clip: { ...structuredClone(k.clip), id: uid() }, tk: k.id }; placeClip(t, a); return a; }
