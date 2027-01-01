'use strict';
/* 吉祥物 Ori：一隻織布鳥。圖形與動作照預覽定案的版本，不要重畫。
   狀態：idle 待機、play 播放（跟著歌曲速度）、rec 錄音、work 處理中、done 完成、lost 找不到、sleep 睡著。
   不會發出聲音；設定可以選完整、安靜、不顯示 */
const oriBird = s => `<svg class="bird" data-s="${s}" viewBox="0 0 240 240" aria-hidden="true">
<g class="x loom"><g fill="#f3b63f"><rect x="196" y="150" width="9" height="62" rx="4.5"/><rect x="212" y="142" width="9" height="70" rx="4.5"/><rect x="228" y="150" width="9" height="62" rx="4.5"/></g><path class="th" pathLength="100" d="M190 200H243C250 200 250 188 243 188H192C185 188 185 176 192 176H243C250 176 250 164 243 164H208" fill="none" stroke="#ff9468" stroke-width="6" stroke-linecap="round"/></g>
<g stroke="#e0743f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M104 194V211M94 213H117M104 211L112 213"/><path d="M136 194V211M126 213H149M136 211L144 213"/></g>
<g class="all">
<g class="tail"><rect x="4" y="150" width="62" height="15" rx="7.5" fill="#f3b63f" transform="rotate(-24 66 157)"/><rect x="6" y="164" width="60" height="15" rx="7.5" fill="#ffd166" transform="rotate(-10 66 171)"/></g>
<g fill="#f3b63f"><rect class="cr" x="92" y="38" width="10" height="34" rx="5"/><rect class="cr" x="108" y="26" width="10" height="44" rx="5"/><rect class="cr" x="124" y="36" width="10" height="34" rx="5"/></g>
<path d="M120 56C166 56 194 88 194 130C194 174 164 202 120 202C76 202 46 174 46 134C46 88 76 56 120 56Z" fill="#ffd166"/>
<path d="M46 134C46 174 76 202 120 202C164 202 194 174 194 130C188 164 158 184 122 184C84 184 56 166 46 134Z" fill="#f3b63f"/>
<path d="M194 124C194 142 180 150 164 147C142 144 130 130 134 112C138 94 160 88 176 96C188 102 194 112 194 124Z" fill="#1c2766"/>
<g class="low"><path d="M186 126L212 129C206 139 194 143 185 139Z" fill="#e0743f"/></g><path d="M184 107C200 106 214 114 224 126C210 130 196 130 185 128C180 121 180 113 184 107Z" fill="#ff9468"/>
<circle cx="159" cy="115" r="15" fill="#fff"/><g class="pu"><circle cx="162" cy="115" r="8.5" fill="#1c2766"/><circle cx="165" cy="111" r="3" fill="#fff"/></g>
<circle class="lid" cx="159" cy="115" r="16" fill="#1c2766"/><path class="x shut" d="M148 115C153 123 165 123 170 115" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
<g class="wing"><path d="M66 118C80 106 112 108 122 124C130 142 116 172 88 176C66 178 52 158 54 140C55 130 60 122 66 118Z" fill="#1c2766"/><g fill="#fff"><rect class="wb" x="66" y="128" width="11" height="32" rx="5.5"/><rect class="wb" x="83" y="120" width="11" height="46" rx="5.5"/><rect class="wb" x="100" y="126" width="11" height="32" rx="5.5"/></g></g>
<g class="x hp"><path d="M118 112C110 88 110 68 122 53" fill="none" stroke="#1c2766" stroke-width="10" stroke-linecap="round"/><rect x="104" y="92" width="30" height="42" rx="14" fill="#fff"/><rect x="110" y="99" width="18" height="28" rx="9" fill="#ff9468"/></g>
</g>
<g class="x note" fill="#fff"><ellipse cx="208" cy="82" rx="8" ry="6"/><path d="M212 82V54L226 60V68L216 64V82Z"/></g><g class="x note" fill="#fff"><ellipse cx="190" cy="62" rx="8" ry="6"/><path d="M194 62V34H198V62Z"/></g>
<g class="x pop" fill="none" stroke-width="7" stroke-linecap="round"><path d="M40 70L24 50" stroke="#fff"/><path d="M70 40L62 16" stroke="#fff"/><path d="M168 40L178 16" stroke="#fff"/><path d="M200 72L220 54" stroke="#fff"/></g>
<path class="x q" d="M190 50C190 30 220 30 220 50C220 62 205 62 205 76M205 90V91" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
<g class="x z" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M188 60H206L188 80H206"/></g><g class="x z" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M176 66H189L176 81H189"/></g>
</svg>`;
const PHO = matchMedia('(max-width:640px),(max-height:500px) and (max-width:1000px)');   // 和 app.js 的 PHQ 相同
const Ori = {
  job: 0, mode: 'full', slow: false, last: performance.now(), n: 0, bad: 0,
  init() { let m = ''; try { m = localStorage.getItem('webdaw.ori'); } catch { } this.set(/^(calm|off)$/.test(m) ? m : 'full'); },
  set(m) { this.mode = m; const r = document.documentElement; r.classList.toggle('oricalm', m !== 'full' || this.slow); r.classList.toggle('orioff', m === 'off'); },
  html: (s, c = '') => `<span class="ori ${c}" aria-hidden="true">${oriBird(s)}</span>`,
  to(e, s) { const b = e?.querySelector?.('.bird'); if (b && b.dataset.s !== s) b.dataset.s = s; },
  /* 60 秒沒有操作就睡著 */
  rest(ms = 60000) { return performance.now() - this.last > ms; },
  wake() { this.last = performance.now(); for (const b of document.querySelectorAll('.ori.nap .bird[data-s=sleep]')) b.dataset.s = 'idle'; },
  /* 編曲頁的控制列。元素只有一個，控制列重畫後放回去；動作的起點對齊目前的拍子 */
  bar: null, key: '', dock() {
    if (PHO.matches) { this.bar?.remove(); return; }   // 手機的控制列空間小，不放
    if (this.mode === 'off') { this.bar?.remove(); return; } const h = document.querySelector('#bar .orib'); if (!h) return; if (!this.bar) { const d = document.createElement('div'); d.innerHTML = this.html('idle', 'nap'); this.bar = d.firstChild; } if (this.bar.parentNode !== h) { h.append(this.bar); this.key = ''; this.w = 0; }
    /* 控制列放不下時先讓位給按鈕 */
    const b = document.getElementById('bar'), w = b.clientWidth + '|' + b.childElementCount + document.documentElement.lang + document.documentElement.className; if (w !== this.w) { h.classList.remove('tight'); if (!document.documentElement.classList.contains('cb') && b.scrollWidth > b.clientWidth + 1) h.classList.add('tight'); this.w = b.clientWidth + '|' + b.childElementCount + document.documentElement.lang + document.documentElement.className; }
  },
  sync(st, bpm, beat) { if (this.mode === 'off' || !this.bar?.isConnected) return; const b = this.bar.firstChild, s = st === 'idle' && this.rest() ? 'sleep' : st, k = s + (s === 'play' ? Math.round(bpm * 10) : ''); if (k === this.key) return; this.key = k; if (s === 'play') { const q = 60 / bpm; b.style.setProperty('--b', q.toFixed(4) + 's'); b.style.setProperty('--d', (-(beat % 1) * q).toFixed(3) + 's'); } b.dataset.s = s; },
  /* 畫面更新跟不上時改成幾乎不動，這次開啟期間都維持 */
  lag(dt) { if (this.slow || this.mode !== 'full' || document.hidden || dt > 1000) return; this.n++; if (dt > 45) this.bad++; if (this.n >= 150) { if (this.bad > 60) this.calm(); this.n = this.bad = 0; } },
  calm() { if (this.slow) return; this.slow = true; this.set(this.mode); },
  /* 動作用計時器帶動，不跟著螢幕每一格重畫：待機每秒 12 格、睡著 8 格、播放與其他動作 30 格。看不見時不動 */
  T: 0, at: 0, P: new Map(), tick(now) { if (now - this.at > 30) this.pace(140); },   /* 播放時和量表在同一格更新，不另外多畫一格 */
  pace(min = 0) {
    let ms = 250; const now = this.at = performance.now(), seen = new Set(); if (!document.hidden && this.mode === 'full' && !this.slow) for (const b of document.querySelectorAll('.ori .bird')) {
      const r = b.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue; const s = b.dataset.s, q = s === 'idle' || s === 'rec' ? 80 : s === 'sleep' ? 125 : 33; ms = Math.min(ms, q);
      for (const a of b.getAnimations({ subtree: true })) { if (!(a instanceof CSSAnimation)) continue; seen.add(a); const o = this.P.get(a); if (!o) { this.P.set(a, [now, +a.currentTime || 0]); a.pause(); } else a.currentTime = o[1] + now - o[0]; }
    }
    for (const a of this.P.keys()) if (!seen.has(a)) this.P.delete(a);
    clearTimeout(this.T); this.T = setTimeout(() => this.pace(), Math.max(ms, min));
  },
};
Ori.init(); if (window.CSSAnimation && !matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('DOMContentLoaded', () => Ori.pace());
{
  /* 眼睛跟著游標；點一下會跳起來 */
  let raf = 0, ev = null; const look = () => { raf = 0; if (Ori.mode !== 'full' || Ori.slow) return; for (const b of document.querySelectorAll('.ori .bird[data-s=idle],.ori .bird[data-s=play]')) { const r = b.getBoundingClientRect(); if (!r.width) continue; const x = ev.clientX - r.left - r.width * .67, y = ev.clientY - r.top - r.height * .48, d = Math.hypot(x, y) || 1, m = Math.min(5, d / 30); b.querySelector('.pu').style.transform = `translate(${(x / d * m - 2).toFixed(1)}px,${(y / d * m).toFixed(1)}px)`; } };
  addEventListener('pointermove', e => { if (performance.now() - Ori.last > 1000) Ori.wake(); if (e.pointerType !== 'mouse') return; ev = e; raf ||= requestAnimationFrame(look); }, { passive: true });
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => Ori.wake(), { passive: true, capture: true });
  document.addEventListener('click', e => { const b = e.target.closest?.('.ori.tap')?.querySelector('.bird'), k = b?.dataset.s; if (!b || k === 'done') return; b.dataset.s = 'done'; setTimeout(() => { if (b.dataset.s === 'done') b.dataset.s = 'idle'; }, 2200); });
  setInterval(() => { if (Ori.mode === 'full' && !document.hidden && Ori.rest()) for (const b of document.querySelectorAll('#home .ori.nap .bird[data-s=idle]')) b.dataset.s = 'sleep'; }, 5000);
}
addEventListener('resize', () => { Ori.w = 0; Ori.dock(); });
