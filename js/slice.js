'use strict';
/* ───── 音檔切片 ─────
   找出每一下敲擊的開頭。先看音量在短時間內跳升多少，再往回找真正開始變大聲的位置 */
const SLMAX = 16;   // 鼓組有 16 格
/* x：單聲道；傳回 [{ t 秒, w 強度 }]，由前到後 */
function onsets(x, sr) {
  const hop = Math.max(32, Math.round(sr * .004)), n = Math.floor(x.length / hop); if (n < 4) return []; const E = new Float32Array(n), H = new Float32Array(n); let mx = 0;
  for (let i = 0; i < n; i++) { let a = 0, b = 0; for (let j = i * hop, e = j + hop; j < e; j++) { const d = x[j] - (x[j - 1] || 0); a += x[j] * x[j]; b += d * d; } E[i] = a / hop; H[i] = b / hop; if (E[i] > mx) mx = E[i]; } if (mx < 1e-8) return [];
  let hx = 0; for (const v of H) if (v > hx) hx = v; const db = (v, m) => 10 * Math.log10(v / m + 1e-6), F = new Float32Array(n);
  /* 全部的音量與高頻各算一次：大鼓靠前者，hi-hat 疊在長音上時靠後者 */
  for (let i = 0; i < n; i++) { let a = -60, b = -60; for (let j = Math.max(0, i - 6); j < i - 1; j++) { a = Math.max(a, db(E[j], mx)); b = Math.max(b, db(H[j], hx)); } const p = Math.max(db(E[i], mx) - a, (db(H[i], hx) - b) * .8), lv = Math.max(db(E[i], mx), db(H[i], hx) - 6); F[i] = lv < -42 ? 0 : p * Math.min(1, (lv + 48) / 36); }
  const gap = Math.round(.045 * sr / hop), O = [];
  for (let i = 0; i < n; i++) { if (F[i] < 2.5) continue; let top = true; for (let j = Math.max(0, i - gap); j <= Math.min(n - 1, i + gap); j++) if (F[j] > F[i] || F[j] === F[i] && j < i) { top = false; break; } if (!top) continue; let k = i; const lim = Math.max(0, i - 5), Z = E[i] > E[Math.max(0, i - 3)] * 2 ? E : H; while (k > lim && Z[k - 1] < Z[k] * .5) k--; O.push({ t: Math.max(0, k * hop / sr - .002), w: F[i] }); }
  return O;
}
/* 依靈敏度（0～1）留下夠強的。超過 max 個時留最強的 */
function pickOns(O, sens, len, max = SLMAX) {
  const top = Math.max(0, ...O.map(o => o.w)), lim = Math.max(2.5, top * (1 - sens) * .8); let L = O.filter(o => o.w >= lim && o.t < len - .01); if (L.length > max) L = [...L].sort((a, b) => b.w - a.w).slice(0, max).sort((a, b) => a.t - b.t); return L.map(o => o.t);
}
/* ───── 片段接續 ─────
   同一條音軌裡上下相連、中間沒有空格的片段算一組，播完指定次數後在這一組裡換下一個 */
const FLA = [['', '一直循環'], ['next', '下一個片段'], ['prev', '上一個片段'], ['first', '第一個片段'], ['last', '最後一個片段'], ['rand', '隨機換一個'], ['stop', '停止']];
function flNext(C, i, a, rnd = Math.random) {
  if (a === 'stop') return -1; let s = i, e = i; while (s > 0 && C[s - 1]) s--; while (C[e + 1]) e++; const n = e - s + 1; if (n < 2) return i;
  if (a === 'rand') { const k = s + Math.floor(rnd() * (n - 1)); return k >= i ? k + 1 : k; } return a === 'next' ? i === e ? s : i + 1 : a === 'prev' ? i === s ? e : i - 1 : a === 'first' ? s : a === 'last' ? e : i;
}
/* 播到這裡是不是剛好滿了該換的次數。只在一輪的交界換，播到一半才設定時不會中途跳走 */
const flDue = (c, start, gb) => { const F = c?.fl; if (!F?.a || c.pend) return false; const k = Math.floor((gb - start) / c.len + 1e-6), b = Math.floor((gb - .125 - start) / c.len + 1e-6); return k > b && k >= (F.n || 1); };
/* ───── 步進鼓機 ─────
   音符屬於哪一步。稍微提早或搖擺延後的音，仍然算在原本那一步 */
const stAt = (s, g) => Math.max(0, Math.floor(s / g + .3)), ST_V = [['輕', 50], ['一般', 85], ['重', 120]];
