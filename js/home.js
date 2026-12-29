'use strict';
/* 首頁的圖樣與專案縮圖 */
const LOGO = '<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#2a44d9"/><g fill="#fff"><rect x="11" y="18" width="10" height="32" rx="5"/><rect x="43" y="14" width="10" height="36" rx="5"/></g><g fill="none"><path d="M1 38C10 38 12 30 22 30S40 36 48 34 58 27 63 27" stroke="#2a44d9" stroke-width="13"/><path d="M1 38C10 38 12 30 22 30S40 36 48 34 58 27 63 27" stroke="#ff9468" stroke-width="7"/></g><path d="M24 6h16v52H24z" fill="#2a44d9"/><rect x="27" y="8" width="10" height="48" rx="5" fill="#fff"/></svg>';

/* 專案縮圖：編曲片段的位置與顏色；編曲是空的就畫 Session 格子 */
function homeMini(p) {
  const T = p.tracks.slice(0, 12), col = t => /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : '#888', R = []; let W = 0; const n = v => +(+v || 0).toFixed(2);
  if (T.some(t => t.arr?.length)) T.forEach((t, y) => t.arr.forEach(a => { W = Math.max(W, a.start + a.len); R.push([a.start, y, a.len, col(t)]); })); else T.forEach((t, y) => t.clips?.forEach((c, x) => { W = Math.max(W, x + 1); if (c) R.push([x, y, .9, col(t)]); }));
  return `<svg class="mini" viewBox="0 0 ${n(Math.max(W, 1))} ${Math.max(T.length, 1)}" preserveAspectRatio="none" aria-hidden="true">${R.map(([x, y, w, c]) => `<rect x="${n(x)}" y="${y + .1}" width="${n(w)}" height=".8" fill="${c}"/>`).join('')}</svg>`;
}

/* 織布圖：直的是音量柱，橫的是音軌的線，一上一下交錯 */
const Weave = {
  col: ['#ff9468', '#ffd166', '#6fdc9b', '#f58fd6', '#7fd0ff', '#ff9468', '#ffd166'], el: null, raf: 0,
  H: [582, 818, 360, 830, 590, 810, 350, 582], y: j => 150 + j * 118,
  path(j, t) { let d = ''; for (let x = -40; x <= 840; x += 40) d += (d ? 'L' : 'M') + x + ' ' + (this.y(j) + Math.sin(x / 118 + j * 1.7 + t) * 15 + Math.sin(x / 61 - j + t * .6) * 5).toFixed(1); return d; },
  mount(box) {
    const X = i => 50 + i * 100, bar = (i, a) => `<rect x="${X(i) - 23}" y="${500 - this.H[i] / 2}" width="46" height="${this.H[i]}" rx="23" ${a || ''}/>`;
    let s = `<g fill="#fff">${this.H.map((_, i) => bar(i)).join('')}</g>`;
    this.col.forEach((c, j) => { s += `<path data-j="${j}" class="wh"/><path data-j="${j}" stroke="${c}" stroke-width="30"/>`; this.H.forEach((h, i) => { if ((i + j) % 2 || Math.abs(this.y(j) - 500) > h / 2 - 73) return; const y = this.y(j) - 50; s += `<rect class="wg" x="${X(i) - 33}" y="${y}" width="66" height="100"/><rect x="${X(i) - 23}" y="${y - 1}" width="46" height="102" fill="#fff"/>`; }); });
    box.innerHTML = `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`; this.el = [...box.querySelectorAll('path')]; this.draw(0);
  },
  draw(t) { for (const p of this.el) p.setAttribute('d', this.path(+p.dataset.j, t)); },
  run(on) { cancelAnimationFrame(this.raf); if (!on || !this.el || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const f = n => { this.draw(n / 1700); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); },
};
