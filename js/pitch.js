'use strict';
/* 單音錄音 → 音符。一次只有一個音的聲音才準（哼唱、管樂、弦樂、單音吉他等）。
   做法是 McLeod 音高法：波形和自己錯開多少最相像，那段距離就是週期 */
const PW = 2048, PHOP = 240;   // 約 24 kHz 下是 85 毫秒的視窗、每 10 毫秒看一次

/* 基底 2 的 FFT，原地計算 */
const PFFT = (() => {
  const N = PW * 2, cs = new Float64Array(N / 2), sn = new Float64Array(N / 2), rv = new Uint32Array(N), bits = Math.log2(N);
  for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << bits - 1 - b; rv[i] = r; }
  return (re, im) => {
    for (let i = 0; i < N; i++) { const j = rv[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= N; L *= 2) { const h = L / 2, st = N / L; for (let i = 0; i < N; i += L) for (let k = 0, w = 0; k < h; k++, w += st) { const a = i + k, b = a + h, x = re[b] * cs[w] + im[b] * sn[w], y = im[b] * cs[w] - re[b] * sn[w]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  };
})();

/* 回傳 [頻率, 清晰度 0–1]；聽不出音高時頻率是 0 */
const PRE = new Float64Array(PW * 2), PIM = new Float64Array(PW * 2), PNS = new Float64Array(PW);
function pitchAt(x, i0, sr) {
  PRE.fill(0); PIM.fill(0); let e = 0; for (let i = 0; i < PW; i++) { const v = x[i0 + i] || 0; PRE[i] = v; e += v * v; } if (!e) return [0, 0];
  PFFT(PRE, PIM); for (let i = 0; i < PW * 2; i++) { PRE[i] = PRE[i] * PRE[i] + PIM[i] * PIM[i]; PIM[i] = 0; } PFFT(PRE, PIM);
  let m = 2 * e; for (let k = 0; k < PW; k++) { PNS[k] = m > 1e-12 ? 2 * PRE[k] / (PW * 2) / m : 0; m -= (x[i0 + k] || 0) ** 2 + (x[i0 + PW - 1 - k] || 0) ** 2; }
  const lim = Math.min(PW - 2, Math.ceil(sr / 45)), pk = []; let k = 1; while (k < lim && PNS[k] > 0) k++;
  while (k < lim) { while (k < lim && PNS[k] <= 0) k++; let b = k; while (k < lim && PNS[k] > 0) { if (PNS[k] > PNS[b]) b = k; k++; } if (b > 1 && b < lim) pk.push(b); }
  if (!pk.length) return [0, 0]; const top = Math.max(...pk.map(i => PNS[i])), b = pk.find(i => PNS[i] >= top * .93), a = PNS[b - 1], c = PNS[b + 1], d = (a - c) / (2 * (a - 2 * PNS[b] + c) || 1);
  const hz = sr / (b + d); return hz > 1800 ? [0, 0] : [hz, Math.min(1, PNS[b])];
}

/* 逐格分析。x 是單聲道取樣；tick(進度) 讓畫面有機會更新，回傳 false 就中止 */
async function pitchFrames(x, sr, tick) {
  const q = Math.max(1, Math.round(sr / 24000)), n = Math.floor(x.length / q), y = new Float32Array(n), s2 = sr / q; let mx = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < q; j++) s += x[i * q + j]; y[i] = s / q; mx = Math.max(mx, Math.abs(y[i])); }
  if (mx < 1e-4) return []; const F = []; let t0 = performance.now();
  for (let c = 0; c < n; c += PHOP) {
    let e = 0; for (let i = Math.max(0, c - PHOP); i < Math.min(n, c + PHOP); i++) e += y[i] * y[i]; e = Math.sqrt(e / (2 * PHOP)) / mx;   // 短視窗的音量，用來找起音
    const [hz, cl] = e > .004 ? pitchAt(y, c - PW / 2, s2) : [0, 0]; F.push({ t: c / s2, e, m: hz ? 69 + 12 * Math.log2(hz / 440) : null, c: cl });
    if (tick && performance.now() - t0 > 24) { if (await tick(c / n) === false) return null; t0 = performance.now(); }
  }
  return F;
}

/* 把逐格音高切成音符。lv：0 保留最多、1 一般、2 過濾最多。回傳 [{ t, d, m, v }]，時間單位是秒 */
function pitchNotes(F, lv = 1) {
  const [th, minD, cl] = [[.012, .045, .75], [.02, .06, .78], [.05, .12, .88]][lv], ok = F.map(f => f.m != null && f.c >= cl && f.e >= th ? f.m : null);
  const sm = ok.map((v, i) => { const w = []; for (let k = -2; k <= 2; k++) if (ok[i + k] != null) w.push(ok[i + k]); return w.length >= 3 ? w.sort((a, b) => a - b)[w.length >> 1] : null; });
  /* 起音：音量在 50 毫秒內明顯跳升 */
  const on = F.map((f, i) => { if (i < 2 || f.e < th * 1.5) return false; let lo = f.e; for (let k = 1; k <= 5 && i - k >= 0; k++) lo = Math.min(lo, F[i - k].e); return f.e > lo * 2.2 && f.e - lo > .03; });
  const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; }, R = []; let c = null, gap = 0, off = 0, last = -9;
  const end = () => { if (c && c.a.length > 2) { c.m = med(c.a); R.push(c); } c = null; off = 0; };
  for (let i = 0; i < F.length; i++) {
    const v = sm[i], hit = on[i] && !on[i - 1];
    if (hit && c && i - c.i > 6 && i - last > 6) { end(); last = i; }
    if (v == null) { if (c && ++gap > 4) end(); continue; }
    gap = 0;
    if (c) { const ref = med(c.a.slice(-25)); if (Math.abs(v - ref) > .6) { if (++off >= 4) { const k = i - 3; c.z = k; end(); c = { i: k, z: i, a: [sm[k], sm[k + 1], sm[k + 2], v].filter(x => x != null), e: 0 }; } } else off = 0; }
    if (!c) c = { i, a: [], e: 0 }; if (!off) c.a.push(v); c.z = i; c.e = Math.max(c.e, F[i].e);
  }
  end();
  /* 視窗中心比起音晚一點才聽得出音高，往回找真正的起音 */
  for (let j = 0; j < R.length; j++) { const n = R[j], lo = j ? Math.max(R[j - 1].i + 4, R[j - 1].z - 7) : 0; for (let k = n.i; k >= Math.max(lo, n.i - 25); k--) if (on[k] && !on[k - 1]) { n.i = k; break; } if (j && R[j - 1].z > n.i) R[j - 1].z = n.i; }
  /* 滑進下一個音的途中，或起音瞬間被聽成差八度的泛音，都不是真的音，併進下一個音 */
  for (let j = 0; j < R.length - 1; j++) { const n = R[j], x = R[j + 1], p = R[j - 1], m = Math.round(n.m), b = Math.round(x.m), a = p && Math.round(p.m); if (n.z - n.i > 12 || x.i - n.z > 3) continue; if ([12, 19, 24, 28].includes(Math.abs(m - b)) || p && n.i - p.z <= 3 && (m - a) * (b - m) > 0 && n.a.filter(v => Math.abs(v - n.m) < .25).length < 5) { x.i = n.i; R.splice(j--, 1); if (j >= 0) j--; } }
  /* 中間只斷一下、音高又相同、也沒有新的起音，就接回去 */
  const Q = []; for (const n of R) { const p = Q.at(-1); if (p && Math.round(p.m) === Math.round(n.m) && n.i - p.z < 9 && (p.z - p.i < 9 && n.i - p.z < 3 || !on.slice(Math.max(0, n.i - 1), n.i + 3).some(Boolean))) { p.z = n.z; p.e = Math.max(p.e, n.e); } else Q.push(n); }
  return Q.map(n => ({ t: F[n.i].t, d: F[n.z].t - F[n.i].t + .01, m: Math.round(n.m), v: Math.max(30, Math.min(127, Math.round(127 * Math.sqrt(n.e)))) })).filter(n => n.d >= minD);
}
/* 秒 → 拍，並依選項整理。o = { bps 每秒幾拍, tr 半音, len 片段拍數, grid 0 為不對齊, fit(音高) 移進音階 }
   保證一次一個音：後一個音開始時前一個就結束 */
function pitchClip(N, o) {
  const out = []; for (const n of N) {
    let s = n.t * o.bps, d = n.d * o.bps; if (o.grid) { const e = Math.max(1, Math.round((s + d) / o.grid - Math.round(s / o.grid))); s = Math.round(s / o.grid) * o.grid; d = e * o.grid; }
    if (s >= o.len - .01) continue; let p = n.m + o.tr; if (o.fit) p = o.fit(p); while (p > 127) p -= 12; while (p < 0) p += 12;
    const q = out.at(-1), x = { p, s, d, v: n.v }; if (q && s - q.s < .02) { if (d > q.d) out[out.length - 1] = x; continue; } if (q) q.d = Math.min(q.d, s - q.s); out.push(x);
  }
  for (const n of out) n.d = Math.max(.03, Math.min(n.d, o.len - n.s)); return out;
}
