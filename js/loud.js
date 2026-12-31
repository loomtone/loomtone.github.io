'use strict';
/* 響度檢查：ITU-R BS.1770-4 的整體響度（LUFS，含兩段門檻）與真實峰值（dBTP，超取樣後的最大值）。只量測，不改聲音 */
async function loudness(ch, sr, step) {
  const n = ch[0].length, tan = f => Math.tan(Math.PI * f / sr), bq = (f0, Q, f) => { const K = tan(f0), a0 = 1 + K / Q + K * K; return [...f(K, Q, a0), 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]; };
  /* K 加權：先提高頻的層架濾波，再低切 */
  const A = bq(1681.974450955533, .7071752369554196, (K, Q, a0) => { const V = Math.pow(10, 3.999843853973347 / 20), W = Math.pow(V, .4996667741545416); return [(V + W * K / Q + K * K) / a0, 2 * (K * K - V) / a0, (V - W * K / Q + K * K) / a0]; }), B = bq(38.13547087602444, .5003270373238773, () => [1, -2, 1]);
  const h = Math.round(sr / 10), nb = Math.floor(n / h), E = new Float64Array(Math.max(1, nb)), os = sr < 96000 ? 4 : sr < 192000 ? 2 : 1, TP = 49, F = [];
  /* 超取樣用的低通：加窗的 sinc，拆成 os 組 */
  for (let p = 0; p < os; p++) { const c = []; for (let j = p; j < TP; j += os) { const m = j - (TP - 1) / 2, x = m * Math.PI / os; c.push((m ? Math.sin(x) / x : 1) * .5 * (1 - Math.cos(2 * Math.PI * j / (TP - 1)))); } F.push(Float64Array.from(c)); }
  let pk = 0, sp = 0; const Z = ch.map(() => new Float64Array(4)), CH = h * 20;
  for (let a = 0; a < n; a += CH) {
    if (step && await step(a / n) === false) return null; const z = Math.min(n, a + CH);
    for (let c = 0; c < ch.length; c++) {
      const d = ch[c]; let [x1, x2, y1, y2] = Z[c]; const [b0, b1, b2, a1, a2] = A, [, , , c1, c2] = B;
      for (let i = a, k = Math.floor(a / h), e = (k + 1) * h, s = 0; i < z; i++) {
        /* 直接形式 II：兩級串接 */
        const w = d[i] - a1 * x1 - a2 * x2, y = b0 * w + b1 * x1 + b2 * x2; x2 = x1; x1 = w; const g = y - c1 * y1 - c2 * y2, o = g - 2 * y1 + y2; y2 = y1; y1 = g; s += o * o;
        if (i + 1 === e || i + 1 === z) { if (k < nb) E[k] += s; s = 0; k++; e += h; }
      } Z[c].set([x1, x2, y1, y2]);
      /* 附近的取樣都很小就不可能超過目前的峰值，跳過才算得快 */
      for (let i = a; i < z; i += 64) { const e = Math.min(z, i + 64); let m = 0; for (let j = Math.max(0, i - 12); j < e; j++) { const v = Math.abs(d[j]); if (v > m) m = v; } if (m > sp) sp = m; if (m > pk) pk = m; if (os > 1 && m * 2 > pk) for (let j = i; j < e; j++) for (let p = 1; p < os; p++) { const f = F[p]; let s = 0; for (let q = 0, r = j; q < f.length && r >= 0; q++, r--) s += f[q] * d[r]; s = Math.abs(s); if (s > pk) pk = s; } }
    }
  }
  /* 400 毫秒一段、每 100 毫秒一段；先去掉 −70 以下，再去掉比平均低 10 以上的 */
  const L = [], db = x => -.691 + 10 * Math.log10(x); for (let i = 0; i + 4 <= nb; i++) L.push((E[i] + E[i + 1] + E[i + 2] + E[i + 3]) / (4 * h)); const av = x => x.reduce((s, y) => s + y, 0) / x.length;
  const g1 = L.filter(x => db(x) > -70), g2 = g1.length ? g1.filter(x => db(x) > db(av(g1)) - 10) : [];
  return { lufs: g2.length ? db(av(g2)) : -Infinity, tp: 20 * Math.log10(pk || 1e-10), peak: 20 * Math.log10(sp || 1e-10) };
}
/* 白話說明。Spotify 的標準是 −14 LUFS、真實峰值低於 −1（大於 −14 時低於 −2）；其他平台的標準不一，只說大概 */
function loudSay({ lufs, tp }) {
  const L = [], d = Math.round((lufs + 14) * 10) / 10, n = v => Math.abs(v).toFixed(1);
  if (lufs === -Infinity) return ['這個範圍沒有聲音，或太小聲、太短，無法計算響度。'];
  L.push(d > 1 ? `比 Spotify 的標準大 ${n(d)} dB。上架後平台會自動把它調小，不會比別的歌大聲，所以不必再推大。` : d < -1 ? `比 Spotify 的標準小 ${n(d)} dB。平台不一定會幫您調大，聽起來可能比別的歌小聲。` : '和 Spotify 的標準差不多，上架後音量幾乎不會被改變。');
  L.push(tp > 0 ? '真實峰值超過 0，播放時很可能會破音。請把主控音量調小，或在主控加上限幅器。' : tp > -1 ? '真實峰值高於 −1，轉成 MP3 或串流格式後可能會有輕微破音。把主控音量調小一點會更安全。' : d > 0 && tp > -2 ? '真實峰值沒有超過 −1。因為整體比較大聲，Spotify 建議再低一點，到 −2 以下。' : '真實峰值在安全範圍內，轉檔後不容易破音。');
  if (lufs > -8) L.push('整體已經非常大聲，強弱變化可能被壓得很小。可以和壓縮前的版本比較看看。'); return L;
}
