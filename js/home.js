'use strict';
/* 首頁的圖樣與專案縮圖 */
const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#2a44d9"/><g fill="#fff"><rect x="11" y="18" width="10" height="32" rx="5"/><rect x="43" y="14" width="10" height="36" rx="5"/></g><g fill="none"><path d="M1 38C10 38 12 30 22 30S40 36 48 34 58 27 63 27" stroke="#2a44d9" stroke-width="13"/><path d="M1 38C10 38 12 30 22 30S40 36 48 34 58 27 63 27" stroke="#ff9468" stroke-width="7"/></g><path d="M24 6h16v52H24z" fill="#2a44d9"/><rect x="27" y="8" width="10" height="48" rx="5" fill="#fff"/></svg>';

/* 專案縮圖：編曲片段的位置與顏色；編曲是空的就畫 Session 格子 */
function homeMini(p) {
  const T = p.tracks.slice(0, 12), col = t => /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : '#888', R = []; let W = 0; const n = v => +(+v || 0).toFixed(2);
  if (T.some(t => t.arr?.length)) T.forEach((t, y) => t.arr.forEach(a => { W = Math.max(W, a.start + a.len); R.push([a.start, y, a.len, col(t)]); })); else T.forEach((t, y) => t.clips?.forEach((c, x) => { W = Math.max(W, x + 1); if (c) R.push([x, y, .9, col(t)]); }));
  return `<svg class="mini" viewBox="0 0 ${n(Math.max(W, 1))} ${Math.max(T.length, 1)}" preserveAspectRatio="none" aria-hidden="true">${R.map(([x, y, w, c]) => `<rect x="${n(x)}" y="${y + .1}" width="${n(w)}" height=".8" fill="${c}"/>`).join('')}</svg>`;
}

/* 織布圖：直的是音量柱，橫的是音軌的線，一上一下交錯。滑鼠會撥動線、讓柱子升起，點一下有波紋 */
const Weave = {
  col: ['#ff9468', '#ffd166', '#6fdc9b', '#f58fd6', '#7fd0ff', '#ff9468', '#ffd166'], el: null, raf: 0, on: false, see: true, N: 45,
  H: [582, 818, 360, 830, 590, 810, 350, 582], y: j => 150 + j * 118, X: i => 50 + i * 100,
  mount(box) {
    const X = this.X, G = [];
    let s = `<g fill="#fff">${this.H.map((h, i) => `<rect class="wb" x="${X(i) - 23}" y="${500 - h / 2}" width="46" height="${h}" rx="23"/>`).join('')}</g>`;
    this.col.forEach((c, j) => { s += `<path class="wh"/><path stroke="${c}" stroke-width="30"/>`; this.H.forEach((h, i) => { if ((i + j) % 2 || Math.abs(this.y(j) - 500) > h / 2 - 73) return; const y = this.y(j) - 50; G.push([j, (X(i) + 40) / 20]); s += `<g class="wx"><rect class="wg" x="${X(i) - 33}" y="${y}" width="66" height="100"/><rect x="${X(i) - 23}" y="${y - 1}" width="46" height="102" fill="#fff"/></g>`; }); });
    box.innerHTML = `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`; const q = c => [...box.querySelectorAll(c)]; this.svg = box.firstChild; this.el = q('path'); this.bars = q('.wb'); this.gx = q('.wx').map((e, n) => [e, ...G[n]]);
    this.d = this.col.map(() => new Float32Array(this.N)); this.v = this.col.map(() => new Float32Array(this.N)); this.b = new Float32Array(8); this.bv = new Float32Array(8); this.rings = []; this.px = null; this.draw(0);
    this.still = matchMedia('(prefers-reduced-motion: reduce)'); this.still.addEventListener('change', () => { this.rest(); this.go(); }); new IntersectionObserver(L => { this.see = L.at(-1).isIntersecting; this.go(); }).observe(box);
    const at = e => { const m = this.svg.getScreenCTM(); return m && [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
    box.addEventListener('pointermove', e => { if (!this.raf) return; const p = at(e); if (!p) return; const o = this.px; this.px = p; if (o) this.pluck(o, p); }, { passive: true });
    for (const n of ['pointerleave', 'pointercancel']) box.addEventListener(n, () => { this.px = null; });
    box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') this.px = null; }); box.addEventListener('click', e => { const p = at(e); if (p) this.ring(...p); });
  },
  /* 經過線的附近就把它往移動的方向撥 */
  pluck([ox, oy], [x, y]) { const m = Math.max(-60, Math.min(60, y - oy)); if (Math.abs(m) < .3) return; this.col.forEach((_, j) => { const h = this.y(j), n = Math.min(Math.abs(y - h), Math.abs(oy - h), (y - h) * (oy - h) < 0 ? 0 : 1e9), w = Math.exp(-n * n / 1800) * m * 15; if (Math.abs(w) < 4) return; for (let k = 1; k < this.N - 1; k++) { const g = (k * 20 - 40 - x) / 70; if (Math.abs(g) < 2.6) this.v[j][k] += w * Math.exp(-g * g); } }); },
  ring(x, y) { if (this.raf && this.rings.length < 5) this.rings.push({ x, y, t: 0 }); },
  step(h) {
    this.rings = this.rings.filter(r => (r.t += h) < 1.7);
    for (const r of this.rings) { const R = r.t * 640, a = (1 - r.t / 1.7) * h; this.col.forEach((_, j) => { const dy = this.y(j) - r.y, D = this.v[j]; for (let k = 1; k < this.N - 1; k++) { const q = (Math.hypot(k * 20 - 40 - r.x, dy) - R) / 48; if (q * q < 6) D[k] += Math.exp(-q * q) * a * 5200 * (dy < 0 ? -1 : 1); } }); for (let i = 0; i < 8; i++) { const q = (Math.abs(this.X(i) - r.x) - R) / 60; if (q * q < 6) this.bv[i] += Math.exp(-q * q) * a * 6500; } }
    for (let j = 0; j < 7; j++) { const d = this.d[j], v = this.v[j]; for (let k = 1; k < this.N - 1; k++) v[k] += (1100 * (d[k - 1] - 2 * d[k] + d[k + 1]) - 130 * d[k] - 3.4 * v[k]) * h; for (let k = 1; k < this.N - 1; k++) { d[k] += v[k] * h; if (Math.abs(d[k]) > 46) { d[k] = Math.sign(d[k]) * 46; v[k] *= -.3; } } }
    for (let i = 0; i < 8; i++) { const g = this.px ? (this.X(i) - this.px[0]) / 105 : 9, to = 74 * Math.exp(-g * g); this.bv[i] += (170 * (to - this.b[i]) - 11 * this.bv[i]) * h; this.b[i] = Math.max(-12, Math.min(80, this.b[i] + this.bv[i] * h)); }
  },
  draw(t) {
    for (let j = 0; j < 7; j++) { let s = ''; for (let k = 0; k < this.N; k++) { const x = k * 20 - 40; s += (k ? 'L' : 'M') + x + ' ' + (this.y(j) + Math.sin(x / 118 + j * 1.7 + t) * 15 + Math.sin(x / 61 - j + t * .6) * 5 + this.d[j][k]).toFixed(1); } this.el[j * 2].setAttribute('d', s); this.el[j * 2 + 1].setAttribute('d', s); }
    for (const [e, j, k] of this.gx) { const i = k | 0, f = k - i, y = this.d[j][i] * (1 - f) + this.d[j][i + 1] * f; if (e.y0 !== (e.y0 = Math.round(y * 10) / 10)) e.setAttribute('transform', `translate(0 ${e.y0})`); }
    this.bars.forEach((e, i) => { const h = Math.round((this.H[i] + this.b[i] * 2) * 10) / 10; if (e.h0 === h) return; e.h0 = h; e.setAttribute('y', 500 - h / 2); e.setAttribute('height', h); });
  },
  rest() { for (const a of [...this.d, ...this.v, this.b, this.bv]) a.fill(0); this.rings = []; this.px = null; this.draw(0); },
  calm() { return !this.px && !this.rings.length && ![...this.d, this.b].some(a => a.some(x => Math.abs(x) > .2)) && ![...this.v, this.bv].some(a => a.some(x => Math.abs(x) > 2)); },
  /* 只有看得到首頁時才動；分頁在背景時瀏覽器不會呼叫 */
  go() { cancelAnimationFrame(this.raf); this.raf = 0; if (!this.on || !this.el || !this.see || this.still.matches) return; let z = 0; const f = n => {
    this.raf = requestAnimationFrame(f); const quiet = this.calm(); if (quiet && n - z < 31) return;   /* 沒有人撥動時，只剩緩慢的飄動，每秒 30 格就夠 */
    const e = Math.min(.05, (n - (z || n)) / 1000), c = Math.ceil(e * 120); z = n; if (!quiet) for (let i = 0; i < c; i++) this.step(e / c); this.draw(n / 1700);
  }; this.raf = requestAnimationFrame(f); },
  run(on) { this.on = on; if (!on) this.px = null; this.go(); },
};
document.addEventListener('pointerover', e => { const b = e.pointerType === 'mouse' && e.target.closest?.('#home .go'); if (b && !b.contains(e.relatedTarget)) Weave.ring(-60, 500); });
