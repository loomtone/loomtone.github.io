'use strict';
/* 自動辨識和弦。全部在這台裝置上計算，音檔不會上傳。只處理資料，畫面在 app.js。
   做法：量調音偏差 → 每一拍算出有哪些音（扣掉泛音）→ 和弦樣板比對，低音另外判斷根音與轉位 → 用 Viterbi 選出前後最連貫的一串和弦。
   共用 pitch.js 的 FFT（4096 點）與 chord.js 的和弦種類 */
const CRL = 28, CRH = 98, CRB = 3, CRN = (CRH - CRL) * CRB, CRF = PW * 2;   // 音高範圍（MIDI），每個半音切成 3 格

/* 逐格算出對數頻率的頻譜。chs 是各聲道，i0、n 是取用範圍；tick(進度) 回傳 false 就中止，傳回 null */
async function chordSpec(chs, i0, n, sr, tick) {
  const q = Math.max(1, Math.round(sr / 11025)), m = Math.floor(n / q), s2 = sr / q, y = new Float32Array(m), nc = chs.length; let t0 = performance.now(), pk = 0;
  const rest = async p => { if (tick && performance.now() - t0 > 20) { if (await tick(p) === false) return false; t0 = performance.now(); } return true; };
  /* 降低取樣率：先用 4 倍長的視窗平滑，避免高音折回來變成假的低音 */
  const L = q * 4, h = Float32Array.from({ length: L }, (_, i) => { const x = (i - (L - 1) / 2) / q; return (Math.abs(x) < 1e-6 ? 1 : Math.sin(Math.PI * x * .9) / (Math.PI * x * .9)) * (.5 + .5 * Math.cos(2 * Math.PI * (i - (L - 1) / 2) / L)); }), hs = h.reduce((a, b) => a + b, 0) * nc;
  for (let i = 0; i < m; i++) { let s = 0; const b = i0 + i * q - (L >> 1); for (let j = 0; j < L; j++) { const k = b + j; if (k < i0 || k >= i0 + n) continue; let v = 0; for (let c = 0; c < nc; c++) v += chs[c][k]; s += v * h[j]; } y[i] = s / hs; const a = Math.abs(y[i]); if (a > pk) pk = a; if (!(i & 4095) && !await rest(i / m * .3)) return null; }
  const hop = 1024, N = Math.max(1, Math.ceil(m / hop)), S = [], flux = new Float32Array(N), en = new Float32Array(N), re = new Float64Array(CRF), im = new Float64Array(CRF), hz = s2 / CRF; if (pk < 2e-4) return { silent: true, S: [], dt: hop / s2, flux, en, tune: 0 };
  /* 低音的半音只差 2 到 5 Hz：再降 4 倍取樣率、看長一點的時間，才分得出是哪個音 */
  const LW = 1600, ml = m >> 2, yl = new Float32Array(ml), CX = (52 - CRL) * CRB + CRB, wl = Float32Array.from({ length: 20 }, (_, j) => .5 + .5 * Math.cos(Math.PI * (j - 9.5) / 10.5)), gl = wl.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ml; i++) { let s = 0; const b = i * 4 - 8; for (let j = 0; j < 20; j++) { const k = b + j; if (k >= 0 && k < m) s += y[k] * wl[j]; } yl[i] = s / gl; if (!(i & 8191) && !await rest(.3)) return null; }
  const w4 = Float64Array.from({ length: CRF }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / CRF)), mag = new Float64Array(CRF / 2), mlo = new Float64Array(400); let old = null, tx = 0, ty = 0;
  const pos = Float64Array.from({ length: CRN + 2 * CRB }, (_, i) => 440 * 2 ** ((CRL + (i - CRB) / CRB - 69) / 12) / hz);
  for (let f = 0; f < N; f++) {
    const c = f * hop + hop / 2 - CRF / 2; let e = 0; im.fill(0); for (let i = 0; i < CRF; i++) { const v = (y[c + i] || 0) / pk; re[i] = v * w4[i]; if (Math.abs(i - CRF / 2) < hop) e += v * v; } en[f] = Math.sqrt(e / (2 * hop));
    PFFT(re, im); for (let k = 0; k < CRF / 2; k++) mag[k] = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
    let fl = 0, mx = 0; if (old) for (let k = 8; k < CRF / 2; k++) { const d = Math.sqrt(mag[k]) - old[k]; if (d > 0) fl += d; } flux[f] = fl; old = Float32Array.from(mag, Math.sqrt);
    for (let k = 30; k < 800; k++) if (mag[k] > mx) mx = mag[k];
    /* 每個峰離標準音高差多少，用圓周平均合起來 */
    for (let k = 40; k < 700; k++) if (mag[k] > mx * .08 && mag[k] > mag[k - 1] && mag[k] >= mag[k + 1]) { const a = Math.log(mag[k - 1] + 1e-9), b = Math.log(mag[k]), z = Math.log(mag[k + 1] + 1e-9), p = k + (a - z) / (2 * (a - 2 * b + z) || 1), u = 69 + 12 * Math.log2(p * hz / 440), g = 2 * Math.PI * u, w = Math.sqrt(mag[k]) * en[f]; tx += w * Math.cos(g); ty += w * Math.sin(g); }
    re.fill(0); im.fill(0); const cl = ((f * hop + hop / 2) >> 2) - LW / 2; for (let i = 0; i < LW; i++) re[i] = (yl[cl + i] || 0) / pk * (.5 - .5 * Math.cos(2 * Math.PI * i / LW)); PFFT(re, im); for (let k = 0; k < 400; k++) mlo[k] = Math.sqrt(re[k] * re[k] + im[k] * im[k]) * CRF / LW;
    const r = new Float32Array(CRN + 2 * CRB); for (let i = 0; i < r.length; i++) { if (i < CX) { const p = pos[i] * 4, j = Math.floor(p); r[i] = mlo[j] + (mlo[j + 1] - mlo[j]) * (p - j); continue; } const p = pos[i], a = Math.max(1, Math.floor(p * (1 - 1 / 72))), b = Math.max(a + 1, Math.ceil(p * (1 + 1 / 72))); let v = 0; if (b - a < 4) { const j = Math.floor(p); v = mag[j] + (mag[j + 1] - mag[j]) * (p - j); } else for (let j = a; j <= b; j++) if (mag[j] > v) v = mag[j]; r[i] = v; } S.push(r);
    if (!await rest(.3 + f / N * .6)) return null;
  }
  return { S, dt: hop / s2, flux, en, tune: Math.atan2(ty, tx) / (2 * Math.PI), pk };
}

/* 一個音在頻譜上的樣子：基音加上漸弱的泛音。用來把泛音扣掉，只留下真的有彈的音 */
const CRD = (() => { const D = []; for (let p = CRL; p < CRH - 2; p++) { const L = []; let e = 0; for (let h = 1; h <= 10; h++) { const c = (p - CRL + 12 * Math.log2(h)) * CRB, a = h ** -.7; for (let j = Math.ceil(c - 3); j <= c + 3; j++) if (j >= 0 && j < CRN) { const v = a * Math.max(0, 1 - Math.abs(j - c) / 3); L.push([j, v]); e += v * v; } } e = Math.sqrt(e) || 1; D.push({ j: Int32Array.from(L, x => x[0]), v: Float64Array.from(L, x => x[1] / e) }); } return D; })();
function chordNotesAt(v) {
  const n = CRD.length, a = new Float64Array(n), up = new Float64Array(n), R = new Float64Array(CRN); let mx = 0;
  for (let i = 0; i < n; i++) { const d = CRD[i]; let s = 0; for (let k = 0; k < d.j.length; k++) s += v[d.j[k]] * d.v[k]; up[i] = a[i] = s; if (s > mx) mx = s; } if (!mx) return a;
  for (let it = 0; it < 40; it++) { R.fill(0); for (let i = 0; i < n; i++) if (a[i] > mx * 1e-4) { const d = CRD[i]; for (let k = 0; k < d.j.length; k++) R[d.j[k]] += a[i] * d.v[k]; } for (let i = 0; i < n; i++) if (a[i] > mx * 1e-4) { const d = CRD[i]; let s = 0; for (let k = 0; k < d.j.length; k++) s += R[d.j[k]] * d.v[k]; a[i] *= up[i] / (s + 1e-9); } else a[i] = 0; }
  return a;
}
/* 每一拍（或更細的一段）的音級分布。b2s 把片段裡的拍換成音檔的秒數，cuts 是各段的起訖拍 */
async function chordChroma(A, cuts, b2s, tick) {
  const out = [], sh = A.tune * CRB, med = [], spec = []; let t0 = performance.now(); const eMax = A.en.reduce((a, b) => Math.max(a, b), 0);
  const cut = i => {
    const s0 = b2s(cuts[i]), s1 = b2s(cuts[i + 1]), z = Math.min(.06, (s1 - s0) * .15), f0 = Math.max(0, Math.round((s0 + z) / A.dt - .5)), f1 = Math.min(A.S.length, Math.max(f0 + 1, Math.round((s1 - (s1 - s0) * .35) / A.dt - .5) + 1)), n = f1 - f0; let e = 0; for (let f = f0; f < f1; f++) e += A.en[f]; e = n > 0 ? e / n : 0;
    if (n <= 0 || e < Math.max(.004, eMax * .012)) return { e: 0 };
    const v = new Float64Array(CRN); for (let k = 0; k < CRN; k++) { med.length = 0; const p = k + CRB + sh, j = Math.floor(p), u = p - j; for (let f = f0; f < f1; f++) med.push(A.S[f][j] * (1 - u) + (A.S[f][j + 1] ?? 0) * u); med.sort((a, b) => a - b); const h = (med.length - 1) * (k < 66 ? .75 : .5), h0 = Math.floor(h); v[k] = med[h0] + ((med[h0 + 1] ?? med[h0]) - med[h0]) * (h - h0); }   /* 取中位數：鼓的敲擊很短，會被忽略。低音常常彈得短，取高一點 */
    return { e, v };
  };
  for (let i = 0; i + 1 < cuts.length; i++) { spec.push(cut(i)); if (tick && performance.now() - t0 > 20) { if (await tick(.9 + i / cuts.length * .05) === false) return null; t0 = performance.now(); } }
  /* 每一拍都有的固定低頻多半是大鼓，不是貝斯：扣掉整段都在的部分 */
  const has = spec.filter(x => x.v), base = new Float64Array(CRN); if (has.length >= 8) for (let k = 0; k < 72; k++) base[k] = has.map(x => x.v[k]).sort((a, b) => a - b)[Math.floor(has.length / 4)];
  for (let i = 0; i < spec.length; i++) {
    const { e, v } = spec[i]; if (!v) { out.push({ e: 0, t: new Float64Array(12), b: new Float64Array(12), tone: 0 }); continue; } for (let k = 0; k < 72; k++) v[k] = Math.max(0, v[k] - base[k]);
    /* 扣掉附近的平均（雜訊與鼓的底），再壓縮大小差距 */
    const w = new Float64Array(CRN); let vm = 0, ev = 0, ew = 0; for (let k = 0; k < CRN; k++) { let s = 0, c = 0; for (let j = Math.max(0, k - 18); j <= Math.min(CRN - 1, k + 18); j++) { s += v[j]; c++; } w[k] = Math.max(0, v[k] - s / c); ev += v[k]; ew += w[k]; if (w[k] > vm) vm = w[k]; } for (let k = 0; k < CRN; k++) w[k] = Math.pow(w[k] / (vm || 1), .35);
    const a = chordNotesAt(w), T = new Float64Array(12), B = new Float64Array(12); let am = 0; for (const x of a) if (x > am) am = x; for (let p = 0; p < a.length; p++) { const m = p + CRL, c = m % 12; if (a[p] < am * .03) continue; T[c] += Math.pow(a[p] / am, .8) * (m < 46 ? .35 : m > 84 ? .45 : 1); if (m < 57) B[c] += a[p] * (m < 48 ? 1 : 1 - (m - 47) / 11); }
    const nz = X => { const s = Math.sqrt(X.reduce((q, x) => q + x * x, 0)) || 1; return X.map(x => x / s); }; out.push({ e, t: nz(T), b: nz(B), tone: ew / (ev || 1), lo: B.reduce((q, x) => q + x, 0) / (T.reduce((q, x) => q + x, 0) || 1) });
    if (tick && performance.now() - t0 > 20) { if (await tick(.95 + i / cuts.length * .05) === false) return null; t0 = performance.now(); }
  }
  return out;
}

const CRQ = { maj: 0, m: 0, dim: -.04, sus4: -.045, sus2: -.06, aug: -.06, 7: -.02, maj7: -.022, m7: -.02, m7b5: -.045 }, CR7 = { 7: 'maj', maj7: 'maj', m7: 'm', m7b5: 'dim' };
const CRT = []; for (const q in CRQ) for (let r = 0; r < 12; r++) { const t = new Float64Array(12); CHQ[q].t.forEach(([s], i) => { t[(r + s) % 12] = [1, .95, .85, .75][i]; }); const s = Math.sqrt(t.reduce((a, x) => a + x * x, 0)); CRT.push({ r, q, t: t.map(x => x / s), pc: CHQ[q].t.map(([s]) => (r + s) % 12) }); }
const CRNO = CRT.length;   // 最後一個狀態：沒有和弦
/* C 是每一段的音級分布；o：{ seven, step(i) 這一段的開頭是不是可以換和弦, bar(i) 是不是小節開頭 }。傳回 [{ i, n, r, q, v, c }]，r 是 null 代表沒有和弦，c 是把握 0–1 */
function chordPath(C, o) {
  const G = []; C.forEach((x, i) => { if (!i || o.step(i)) G.push({ i, n: 0, L: [], bar: o.bar(i) }); const g = G[G.length - 1]; g.n++; g.L.push(x); });
  const use = CRT.map(x => o.seven || !CR7[x.q]), sc = G.map(g => {
    const t = new Float64Array(12), b = new Float64Array(12); let e = 0, tone = 0, lo = 0; for (const x of g.L) { if (!x.e) continue; const w = Math.sqrt(x.e); e += w; tone += x.tone * w; lo += x.lo * w; for (let k = 0; k < 12; k++) { t[k] += x.t[k] * w; b[k] += x.b[k] * w; } }
    const S = new Float64Array(CRNO + 1), quiet = g.L.filter(x => !x.e).length > g.n / 2; if (!e || quiet) { S.fill(.5); S[CRNO] = .64; g.none = true; g.w = 1; return S; } tone /= e; lo /= e; g.en = e / g.L.filter(x => x.e).length;
    const nt = Math.sqrt(t.reduce((s, x) => s + x * x, 0)) || 1, nb = Math.sqrt(b.reduce((s, x) => s + x * x, 0)) || 1, hasB = Math.min(1, lo * 6); g.t = t.map(x => x / nt); g.b = b.map(x => x / nb); g.hb = hasB; let mx = 0;
    CRT.forEach((x, k) => { if (!use[k]) { S[k] = -9; return; } let s = 0; for (let p = 0; p < 12; p++) s += g.t[p] * x.t[p]; const inv = Math.max(...x.pc.slice(1, 3).map(p => g.b[p])); S[k] = s + CRQ[x.q] + hasB * (.18 * g.b[x.r] + .045 * inv); if (S[k] > mx) mx = S[k]; });
    const three = [...g.t].sort((a, b) => b - a), top = three[0] + three[1] + three[2], all = three.reduce((a, b) => a + b, 0); g.con = top / all; S[CRNO] = .78 + Math.max(0, .17 - tone) * 1.2 + (three[1] < .2 ? .12 : 0) + Math.max(0, .5 - g.con) * .9; return S;
  });
  /* Viterbi：換和弦要付出代價，小節開頭便宜一些 */
  /* 聲音快要衰減完的地方比較不可信，參考的比重放低 */
  G.forEach((g, i) => { if (g.none) return; let m = 0; for (let j = Math.max(0, i - 4); j <= Math.min(G.length - 1, i + 4); j++) m = Math.max(m, G[j].en || 0); g.w = Math.max(.25, Math.min(1, (g.en / m) ** 1.5)); });
  const M = CRNO + 1, K = 9; let V = sc[0]?.map(x => x * K * G[0].w); const back = []; if (!V) return [];
  for (let i = 1; i < G.length; i++) { let bi = 0; for (let k = 1; k < M; k++) if (V[k] > V[bi]) bi = k; const pen = G[i].bar ? .75 : 1.35, W = new Float64Array(M), P = new Int16Array(M); for (let k = 0; k < M; k++) { const stay = V[k] >= V[bi] - pen; P[k] = stay ? k : bi; W[k] = (stay ? V[k] : V[bi] - pen) + sc[i][k] * K * G[i].w; } back.push(P); V = W; }
  let k = 0; for (let j = 1; j < M; j++) if (V[j] > V[k]) k = j; const seq = [k]; for (let i = back.length - 1; i >= 0; i--) seq.unshift(k = back[i][k]);
  const out = []; seq.forEach((k, i) => { const l = out[out.length - 1]; if (l && l.k === k) { l.n += G[i].n; l.g.push(i); } else out.push({ k, i: G[i].i, n: G[i].n, g: [i] }); });
  const res = out.map(x => {
    if (x.k === CRNO) return { i: x.i, n: x.n, r: null, q: null, v: 0, c: 1 }; const gw = x.g.reduce((s, i) => s + G[i].w, 0), avg = j => x.g.reduce((s, i) => s + sc[i][j] * G[i].w, 0) / gw; let T = CRT[x.k]; const s = avg(x.k);
    if (CR7[T.q]) { const tri = CRT.findIndex(y => y.r === T.r && y.q === CR7[T.q]); if (s - avg(tri) < .012) T = CRT[tri]; }   /* 七度不明顯就退回三和弦 */
    let alt = -9; CRT.forEach((y, j) => { if (y.r === T.r && (y.q === T.q || CR7[y.q] === T.q || CR7[T.q] === y.q || CR7[y.q] && CR7[y.q] === CR7[T.q])) return; const a = avg(j); if (a > alt) alt = a; }); const no = avg(CRNO), con = x.g.reduce((s, i) => s + (G[i].con || 0), 0) / x.g.length;
    const c = Math.max(0, Math.min(1, (s - Math.max(alt, no - .05)) / .09)) * Math.min(1, Math.max(.2, (s - .62) / .25));
    /* 低音不是根音，而且明顯：轉位 */
    const b = new Float64Array(12); let hb = 0; for (const i of x.g) if (G[i].b) { hb += G[i].hb / x.g.length; for (let p = 0; p < 12; p++) b[p] += G[i].b[p] / x.g.length; } let v = 0; if (hb > .35) { const pcs = CHQ[T.q].t.map(([s]) => (T.r + s) % 12); let m = 0; for (let j = 1; j < pcs.length; j++) if (b[pcs[j]] > b[pcs[m]]) m = j; if (m && b[pcs[m]] > .5 && b[pcs[m]] > b[pcs[0]] * 1.5) v = m; }
    return { i: x.i, n: x.n, r: T.r, q: T.q, v, c };
  });
  const j = []; for (const x of res) { const l = j[j.length - 1]; if (l && l.r === x.r && l.q === x.q && l.v === x.v) { l.c = (l.c * l.n + x.c * x.n) / (l.n + x.n); l.n += x.n; } else j.push(x); } return j;
}

/* 音檔自己的速度（拍／分）。從音量突然變大的地方找規律；聽不出規律時傳回 null。near 是專案的速度，用來決定要不要加倍或減半 */
function chordTempo(A, near) {
  const N = A.flux.length; if (N * A.dt < 6) return null; const m = Float64Array.from(A.flux), x = new Float64Array(N); for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - 8); j <= Math.min(N - 1, i + 8); j++) { s += m[j]; c++; } x[i] = Math.max(0, m[i] - s / c); } const e0 = x.reduce((s, v) => s + v * v, 0); if (!e0) return null;
  const R = Math.min(N - 1, Math.ceil(16 / A.dt)), ac = new Float64Array(R + 2); for (let l = 1; l <= R; l++) { let s = 0; for (let i = l; i < N; i++) s += x[i] * x[i - l]; ac[l] = s / e0 * N / (N - l); } const at = p => { const j = Math.floor(p), u = p - j; return j < R ? ac[j] * (1 - u) + ac[j + 1] * u : 0; };
  const comb = bpm => { const p = 60 / bpm / A.dt; let s = 0, c = 0; for (let k = 1; k <= 16 && k * p < R; k++) { s += at(k * p); c++; } return c ? s / c : 0; }; let best = 0, bs = 0, mean = 0, c = 0; for (let b = near / 1.42; b <= near * 1.42; b *= 1.002) { const s = comb(b); mean += s; c++; if (s > bs) { bs = s; best = b; } } mean /= c; let own = 0; for (let b = near * .994; b <= near * 1.006; b *= 1.002) own = Math.max(own, comb(b));
  return bs < mean * 1.8 || bs < .06 ? null : { bpm: best, ok: own >= bs * .8 || Math.abs(best / near - 1) < .012 };
}
