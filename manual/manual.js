'use strict';
(() => {
  const $ = q => document.querySelector(q), box = $('#s'), res = $('#r'), tc = $('#tc'), nar = matchMedia('(max-width:860px)'), esc = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), norm = s => s.normalize('NFKC').toLowerCase();
  const fit = () => { tc.open = !nar.matches; }; fit(); nar.addEventListener('change', fit); $('#lg').onchange = e => { location.href = e.target.value + location.hash; }; $('#pr').onclick = () => print();
  /* 每一節的標題與全文；效果清單再細分到每一個效果 */
  const S = [...document.querySelectorAll('h3')].map(h => { let t = ''; for (let e = h.nextElementSibling; e && e.tagName !== 'H3'; e = e.nextElementSibling) t += ' ' + (e.innerText || e.textContent); return { id: h.id, h: h.lastChild.textContent, c: h.closest('.ch').querySelector('h2').textContent, t: t.replace(/\s+/g, ' ').trim() }; });
  document.querySelectorAll('.fx').forEach((e, i) => { const h = e.querySelector('h4'); h.id = 'fx-' + i; let s = e.closest('.fxs'); while (s.tagName !== 'H3') s = s.previousElementSibling; S.push({ id: h.id, h: h.textContent, c: s.lastChild.textContent, t: e.children[1].textContent, fx: 1 }); });
  const hit = (s, w) => { const i = norm(s).indexOf(w); return i < 0 || norm(s).length !== s.length ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + w.length)) + '</mark>' + esc(s.slice(i + w.length)); };
  const run = () => {
    const W = norm(box.value.trim()).split(/\s+/).filter(Boolean); res.hidden = !W.length; if (!W.length) return;
    const R = S.map(s => { const h = norm(s.h), t = norm(s.t); return W.every(w => h.includes(w) || t.includes(w)) ? { s, k: W.reduce((a, w) => a + (h === w ? 9 : h.includes(w) ? 5 : 1), 0) } : null; }).filter(Boolean).sort((a, b) => b.k - a.k);
    res.innerHTML = `<p>${R.length ? MT.c.replace('#', R.length) : MT.n}</p>` + R.slice(0, 12).map(({ s }) => { const i = Math.max(0, norm(s.t).indexOf(W[0]) - 14); return `<a href="#${s.id}"><b>${hit(s.h, W[0])}</b><small>${esc(s.c)}　${i ? '…' : ''}${hit(s.t.slice(i, i + 60), W[0])}${s.t.length > i + 60 ? '…' : ''}</small></a>`; }).join('');
  };
  box.oninput = run; box.onkeydown = e => { if (e.key === 'Enter') res.querySelector('a')?.click(); if (e.key === 'Escape') { box.value = ''; run(); } }; tc.addEventListener('click', e => { if (nar.matches && e.target.closest('a')) tc.open = false; }); $('.top').onclick = () => { tc.open = true; };
  /* 目錄標出正在讀的一節 */
  const A = new Map([...tc.querySelectorAll('a')].map(a => [a.hash.slice(1), a])), H = [...document.querySelectorAll('h3')]; let cur = null, q = 0;
  const mark = () => { q = 0; let n = null; for (const h of H) { if (h.getBoundingClientRect().top > 130) break; n = h; } const a = n && A.get(n.id); if (a === cur) return; cur?.removeAttribute('aria-current'); cur = a; if (a) { a.setAttribute('aria-current', 'true'); if (!nar.matches) { const b = a.getBoundingClientRect(), p = document.querySelector('aside'), r = p.getBoundingClientRect(); if (b.top < r.top + 20 || b.bottom > r.bottom - 20) p.scrollTop += b.top - r.top - r.height / 2; } } };
  addEventListener('scroll', () => { q ||= requestAnimationFrame(mark); }, { passive: true }); mark();
})();
