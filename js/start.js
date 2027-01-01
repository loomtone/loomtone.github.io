'use strict';
/* 軟體版（Windows、Android，以及加到主畫面或「安裝網頁」開啟的版本）的首頁。瀏覽器分頁的首頁在 app.js 的 rHome，兩者分開。
   app.js 提供資料與動作（SH），這裡只畫畫面、記住目前在哪一頁 */
/* 加到主畫面開啟：iPhone／iPad 看 navigator.standalone，其他看 display-mode。
   不看 fullscreen，因為一般分頁按 F11 也會符合；放在別的網頁裡（iframe）時也不算 */
const WAPP = (() => { try { return window.top === window && (!!navigator.standalone || ['standalone', 'window-controls-overlay'].some(m => matchMedia(`(display-mode:${m})`).matches)); } catch { return false; } })();
const DAPP = !!window.DESK && /LoomtoneApp/.test(navigator.userAgent) || WAPP;
/* 網頁版的 DESK 由 mobile/pwa.js 提供，也可能沒有，所以每次用到才看 */
const dver = () => window.DESK?.version || '', dupd = () => window.DESK?.check ? [dver(), window.UPD?.say()].filter(Boolean).join('　') : dver(), midOK = () => typeof Midi === 'undefined' || Midi.supported;
const SI = { proj: 'M3 7h6l2 2h10v10H3z', demo: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', learn: 'M4 5h7l1 2 1-2h7v14h-7l-1 1-1-1H4zM12 7v13', cloud: 'M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6z', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6', new: 'M12 5v14M5 12h14', beat: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3', keys: 'M3 5h18v14H3zM9 5v8M15 5v8M9 13v6M15 13v6', midi: 'M3 5h18v14H3zM9 5v8M15 5v8', spk: 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6' };
const hx = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const si = (k, n = 20) => `<svg class="si" style="width:${n}px;height:${n}px" viewBox="0 0 24 24" aria-hidden="true"><path d="${SI[k]}"/></svg>`;
/* 新增專案的範本：[代號, 名稱, 說明, 圖示, 音軌（類型, 名稱, 音色）] */
const TPL = [['blank', '空白專案', '一條 MIDI 音軌', 'new', [['midi', '', '電鋼琴']]], ['beat', '節拍', '鼓組、貝斯、LOOP', 'beat', [['midi', '鼓組', '經典電子鼓'], ['midi', '貝斯', '橡皮貝斯'], ['audio', 'LOOP']]], ['song', '錄歌', '人聲、吉他、伴奏', 'mic', [['audio', '人聲'], ['audio', '吉他'], ['midi', '伴奏', '實錄平台鋼琴']]], ['piano', '鋼琴編曲', '鋼琴、弦樂、貝斯', 'keys', [['midi', '鋼琴', '實錄平台鋼琴'], ['midi', '弦樂', '弦樂合奏'], ['midi', '貝斯', '實錄低音提琴撥奏']]]];
function tplProject(k) {
  const p = mkProject(), T = TPL.find(x => x[0] === k)[4]; p.tracks = T.map(([ty, n, i], j) => { const t = mkTrack(ty, n || i, COLORS[j * 5 % 12], ty === 'midi' ? PRESETS.find(x => x.n === i).make() : null); if (n && n !== i) t.named = true; t.clips = p.scenes.map(() => null); return t; });
  const m = p.tracks.find(t => t.type === 'midi' && t.inst.type !== 'drum'); if (m) m.arm = true; return p;
}
const Start = {
  view: 'proj', q: '', sort: 'at', menu: '', edit: '', undo: null, art: null, H: null, dev: ['', '', ''],
  ph: matchMedia('(max-width:760px)'),
  /* 最近編輯的時間：今天、昨天，其他寫日期。舊專案沒有記錄就不寫 */
  when(t) { if (!t) return ''; const d = new Date(t), n = new Date(), L = document.documentElement.lang || 'zh-Hant', day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), k = Math.round((day(n) - day(d)) / 864e5), h = d.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit', hour12: false }); return k === 0 ? `${tx('今天')} ${h}` : k === 1 ? `${tx('昨天')} ${h}` : d.toLocaleDateString(L, { ...(d.getFullYear() === n.getFullYear() ? {} : { year: 'numeric' }), month: 'long', day: 'numeric' }); },
  info: p => `${+p.bpm} BPM${tx('，')}${p.scale && p.scale.type !== 'chromatic' && SCALES[p.scale.type] ? tx(keyName(p.scale)) : tx(`${p.tracks.length} 軌`)}`,
  rows() { const H = this.H, q = this.q.trim().toLowerCase(), L = H.list().map(([n, p]) => ({ n, p, at: H.at(n) })).filter(r => tx(r.n).toLowerCase().includes(q)), c = new Intl.Collator(document.documentElement.lang); return L.sort((a, b) => this.sort === 'name' ? c.compare(a.n, b.n) : this.sort === 'bpm' ? a.p.bpm - b.p.bpm : b.at - a.at || c.compare(a.n, b.n)); },
  /* 上次的作品：目前自動保存的內容；還停在沒動過的示範曲時，改用最近存過的專案 */
  last() { const H = this.H, P = H.P(); if (!P.demo) return { n: P.name, p: P, at: H.lastAt(), a: 'enter' }; const r = H.list().map(([n, p]) => ({ n, p, at: H.at(n), a: 'popen' })).sort((a, b) => b.at - a.at)[0]; return r || null; },
  hero(ph) {
    const l = this.last(), ori = Ori.html('idle', 'nap tap');
    if (!l) return `<section class="hero new"><div class="ht0"><div>${ph ? '' : '<p>歡迎使用織音</p>'}<h1>開始第一個作品</h1><p>把節奏、旋律和錄音，一軌一軌織成一首歌。</p></div><div class="hb"><button class="hgo" data-a="stnew" data-v="blank">新增空白專案</button><button class="hgo sub" data-a="stv" data-v="${ph ? 'learn' : 'demo'}">先聽示範曲</button></div></div><div class="hart">${ori}</div></section>`;
    const w = this.when(l.at); return `<section class="hero"><div class="ht0"><div><p>繼續上次的作品</p><h1 data-notx>${hx(tx(l.n))}</h1><p data-notx>${this.info(l.p)}${ph ? w && tx('，') + w : w && `<br>${w}`}</p></div><button class="hgo" data-a="${l.a}" data-n="${hx(l.n)}">繼續編曲 <svg style="width:18px;height:18px" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3l15 9-15 9z"/></svg></button></div><div class="hart">${homeMini(l.p)}${ori}</div></section>`;
  },
  tpl: () => TPL.map(([k, n, d, i]) => `<button data-a="stnew" data-v="${k}">${si(i, 28)}<span><b>${n}</b><small>${d}</small></span></button>`).join(''),
  dots: '<svg style="width:20px;height:20px" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  acts: n => ['stren', 'stcopy', 'stdel'].map((a, i) => `<button role="menuitem" data-a="${a}" data-n="${hx(n)}">${['重新命名', '複製', '刪除'][i]}</button>`).join(''),
  cards(ph) {
    const R = this.rows(); if (!this.H.list().length) return `<p class="none">還沒有存過的專案。在編曲頁上方的「專案」按儲存，就會出現在這裡。</p>`; if (!R.length) return `<div class="lost">${Ori.html('lost', 'pan')}<p>找不到符合的專案。</p></div>`;
    return `<div class="cards">${R.map(({ n, p, at }) => {
      const e = this.edit === n ? `<input id="stE" type="text" maxlength="80" aria-label="新的專案名稱" autocomplete="off" value="${hx(tx(n))}">` : '', w = this.when(at), more = `<button class="mo1" data-a="stmore" data-n="${hx(n)}" aria-haspopup="menu" aria-expanded="${this.menu === n}" aria-label="更多動作：${hx(tx(n))}">${this.dots}</button>`;
      return ph ? `<div class="card">${e || `<button class="op" data-a="popen" data-n="${hx(n)}"><span class="th">${homeMini(p)}</span><span class="tt"><b data-notx>${hx(tx(n))}</b><small data-notx>${w || this.info(p)}</small></span></button>`}${more}</div>`
        : `<div class="card"><button class="op" data-a="popen" data-n="${hx(n)}" aria-label="${hx(tx(n))}">${homeMini(p)}</button><div class="cf"><div class="tt">${e || `<b data-notx>${hx(tx(n))}</b><small data-notx>${w ? w + '　' : ''}${this.info(p)}</small>`}</div>${more}</div>${this.menu === n ? `<div class="pmu" role="menu">${this.acts(n)}</div>` : ''}</div>`;
    }).join('')}</div>`;
  },
  demos() { this.art ||= this.H.demos.map(([k, n, m]) => [k, n, m, homeMini(this.H.demo(k))]); return this.art.map(([k, n, m, a]) => `<button data-a="demo" data-v="${k}"><span class="da">${a}</span><span class="dt"><b>${n}</b><small>${m}</small></span></button>`).join(''); },
  learn(ph) { return `<button class="big" data-a="tour"><b>新手操作教學</b><span>${`跟著 ${TOUR.length} 個步驟，在編曲頁實際操作一次`}</span></button><a class="big sub mn" href="${manUrl()}" ${STANDA && window.MANUAL ? '' : 'target="_blank" rel="noopener"'}><b>使用手冊</b><span>搜尋想找的功能</span></a>${ph ? '' : '<button class="big sub" data-a="help"><b>快捷鍵</b></button>'}${ph ? `<h2>示範曲</h2><div class="demos">${this.demos()}</div>` : ''}`; },
  sets(ph) {
    const o = (L, v) => L.map(([k, n, c]) => `<option value="${k}" ${c ? `lang="${c}"` : ''} ${k === v ? 'selected' : ''}>${n}</option>`).join(''), [s, m, d] = this.dev, b = (a, t, v = '', x = '') => `<button class="rw" data-a="${a}" ${x}><span>${t}</span><small data-notx>${hx(v)}</small></button>`;
    return `<label class="rw"><span>語言／Language</span><select data-c="lang" id="stL">${o(LANGL, LANG)}</select></label><label class="rw"><span>外觀</span><select data-c="mode" id="stM">${o([['', '跟隨系統'], ['light', '淺色'], ['dark', '深色']], lsv('mode'))}</select></label><label class="rw"><span>Ori 的動作</span><select data-c="ori" id="stO">${o([['full', '完整'], ['calm', '安靜：幾乎不動'], ['off', '不顯示']], Ori.mode)}</select></label>
  ${ph ? b('settings', '喇叭與麥克風', s) + (midOK() ? b('settings', 'MIDI 裝置', d) : '') + (window.CLOUD?.home() ? b('stv', 'Google 雲端硬碟', '', 'data-v="cloud"') : '') + (window.DESK?.check ? b('stupd', '檢查更新', dupd()) : '') + (window.DESK?.row?.(b) || '') : b('settings', midOK() ? '聲音與 MIDI 裝置' : '喇叭與麥克風', [...new Set([s, m])].join('　'))}${b('settings', '所有設定')}${b('credits', '音源與授權')}<a class="rw" href="${SITE}privacy.html" target="_blank" rel="noopener"><span>隱私權政策</span></a>${window.DESK?.home?.() || ''}`;
  },
  cloud() { const c = window.CLOUD?.home(); return c ? `<div class="cl">${c}</div>` : '<p class="none">這個版本沒有雲端功能。</p>'; },
  nav(ph) { const L = ph ? [['proj', '專案'], ['new', '新增'], ['learn', '學習'], ['set', '設定']] : [['proj', '專案'], ['demo', '示範曲'], ['learn', '學習'], ['cloud', '雲端作品'], ['set', '設定']]; return L.filter(([k]) => k !== 'cloud' || window.CLOUD).map(([k, n]) => `<button data-a="stv" data-v="${k}" ${this.view === k ? 'aria-current="page"' : ''}><i>${si(k, ph ? 22 : 20)}</i>${n}</button>`).join(''); },
  html() {
    const ph = this.ph.matches, V = this.view, zh = /^(zh|hans)$/.test(LANG), nm = `<b data-notx>${zh ? tx('織音') : 'Loomtone'}</b>`, file = t => `<button class="fl" data-a="openf">${si('proj')}${t}</button>`, find = `<input id="stQ" type="search" value="${hx(this.q)}" placeholder="${ph ? '搜尋' : '專案名稱'}" aria-label="搜尋專案" autocomplete="off">`, h = t => `<h1>${t}</h1>`;
    if (ph) return `<main id="stm">${V === 'proj' ? `<div class="top"><div class="lg1">${LOGO}${nm}</div>${this.hero(true)}</div><section class="pad"><div class="shd"><h2>我的專案</h2>${find}</div><div id="stR">${this.cards(true)}</div><div class="stv">${this.H.vers()}</div></section>`
      : `<section class="pad pg">${V === 'new' ? `${h('新增專案')}<div class="tpl">${this.tpl()}</div><h2>開啟現有的檔案</h2>${file('織音專案或 MIDI 檔')}${window.CLOUD?.home() ? `<button class="fl" data-a="stv" data-v="cloud">${si('cloud')}Google 雲端硬碟的作品</button>` : ''}` : V === 'learn' ? h('學習') + this.learn(true) + this.H.adv() : V === 'set' ? h('設定') + this.sets(true) : h('雲端作品') + this.cloud()}</section>`}</main><nav class="bn" aria-label="首頁">${this.nav(true)}</nav>${this.menu ? `<div class="sheet"><button data-a="stmore" data-n="${hx(this.menu)}" aria-label="關閉選單"></button><div role="menu"><h2 data-notx>${hx(tx(this.menu))}</h2>${this.acts(this.menu)}</div></div>` : ''}${this.tst()}`;
    return `<div class="cols1"><aside><div class="lg1">${LOGO}${nm}</div><nav aria-label="首頁">${this.nav(false)}</nav><svg class="wv" viewBox="0 0 208 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#fff"><rect x="14" y="8" width="16" height="76" rx="8"/><rect x="55" y="20" width="16" height="60" rx="8"/><rect x="96" y="4" width="16" height="84" rx="8"/><rect x="137" y="16" width="16" height="62" rx="8"/><rect x="178" y="8" width="16" height="76" rx="8"/></g><g fill="none" stroke-width="9"><path d="M0 34C35 26 62 42 104 34S170 28 208 36" stroke="#ff9468"/><path d="M0 60C35 68 62 52 104 60S170 66 208 58" stroke="#7fd0ff"/></g><g fill="#fff"><rect x="55" y="26" width="16" height="20"/><rect x="137" y="22" width="16" height="20"/><rect x="14" y="52" width="16" height="22"/><rect x="96" y="50" width="16" height="20"/><rect x="178" y="52" width="16" height="20"/></g></svg></aside>
  <main id="stm">${V === 'demo' ? `${h('示範曲')}<div class="demos">${this.demos()}</div>` : V === 'learn' ? `${h('學習')}<div class="col1">${this.learn(false)}</div>${this.H.adv()}` : V === 'cloud' ? h('雲端作品') + this.cloud() : V === 'set' ? `${h('設定')}<div class="col1">${this.sets(false)}</div>`
    : `${this.hero(false)}<section><div class="shd"><h2>新增專案</h2>${file('開啟專案或 MIDI 檔，也可以拖進視窗')}</div><div class="tpl">${this.tpl()}</div></section><section><div class="shd"><h2>我的專案</h2><label for="stQ">搜尋</label>${find}<label for="stS">排序</label><select id="stS">${[['at', '最近編輯'], ['name', '名稱'], ['bpm', '速度']].map(([k, n]) => `<option value="${k}" ${k === this.sort ? 'selected' : ''}>${n}</option>`).join('')}</select></div><div id="stR">${this.cards(false)}</div><div class="stv">${this.H.vers()}</div></section>`}</main></div>
  <footer class="sf">${[['spk', '喇叭', 0], ['mic', '麥克風', 1], ['midi', 'MIDI', 2]].filter(x => x[2] < 2 || midOK()).map(([i, n, k]) => `<button data-a="settings">${si(i, 18)}<span><span>${n}</span>${/^(zh|hans|ja)$/.test(LANG) ? '：' : ': '}<span data-notx id="stD${k}">${hx(this.dev[k])}</span></span></button>`).join('')}${dver() ? `<button class="up" data-a="stupd"><span>版本</span> <span data-notx id="stU">${hx(dupd())}</span></button>` : ''}</footer>${this.tst()}`;
  },
  tst() { return this.undo ? `<div class="stt" role="status"><span data-notx>${hx(this.undo.t)}</span><button data-a="stundo">復原</button></div>` : ''; },
  draw(H) {
    if (H) this.H = H; const e = document.querySelector('#home .hl'), h = document.getElementById('home'), y = document.getElementById('stm')?.scrollTop || 0, f = document.activeElement, id = e.contains(f) && f.id, sel = id && f.selectionStart; h.classList.add('soft'); if (this.view === 'demo' && this.ph.matches) this.view = 'learn'; if (this.view === 'new' && !this.ph.matches) this.view = 'proj';
    const ed = id === 'stE' ? f.value : null, k = this.view + this.ph.matches; e.innerHTML = this.html(); const m = document.getElementById('stm'); if (m) m.scrollTop = this.k === k ? y : 0; this.k = k; if (id) { const n = document.getElementById(id); if (n) { if (ed != null) n.value = ed; n.focus({ preventScroll: true }); try { if (sel != null) n.setSelectionRange(sel, sel); } catch { } } }
    this.devs();
  },
  /* 頁尾與設定裡的裝置：接上或拔掉時會更新。拿不到名稱（還沒允許麥克風）時只說有沒有另外選 */
  async devs() {
    const { MO, midi } = this.H, L = await navigator.mediaDevices?.enumerateDevices?.().catch(() => []) || [], nm = (v, k) => !v ? tx('系統預設') : L.find(d => d.deviceId === v && d.kind === k)?.label || tx('已選的裝置'), M = midi()?.ins || [], v = [nm(MO.out, 'audiooutput'), nm(MO.dev, 'audioinput'), M.length ? M.map(d => d.name).join(tx('、')).slice(0, 60) : tx('未連接')];
    if (v.join('|') === this.dev.join('|')) return; this.dev = v; v.forEach((x, i) => { const e = document.getElementById('stD' + i); if (e) e.textContent = x; }); if (this.view === 'set' && this.H.home()) this.draw();
  },
  list() { const e = document.getElementById('stR'); if (e) e.innerHTML = this.cards(this.ph.matches); },
  say(t, f) { clearTimeout(this.tm); this.undo = { t, f }; this.draw(); this.tm = setTimeout(() => { this.undo = null; document.querySelector('.stt')?.remove(); }, 6000); },
  back() { if (this.menu) { this.menu = ''; this.draw(); return true; } if (this.edit) { this.edit = ''; this.draw(); return true; } if (this.view !== 'proj') { this.view = this.view === 'cloud' && this.ph.matches ? 'set' : 'proj'; this.draw(); return true; } return false; },
};
if (DAPP) {
  document.documentElement.classList.add('softapp');
  document.addEventListener('input', e => { if (e.target.id === 'stQ') { Start.q = e.target.value; Start.menu = ''; Start.list(); } });
  document.addEventListener('change', e => { if (e.target.id === 'stS') { Start.sort = e.target.value; Start.list(); } });
  const done = ok => { const e = document.getElementById('stE'); if (!e || !Start.edit) return; const o = Start.edit, n = e.value.trim(); Start.edit = ''; if (ok && n && n !== tx(o)) Start.H.ren(o, n).then(() => Start.draw()); else Start.draw(); };
  document.addEventListener('keydown', e => { if (e.target.id === 'stE' && !e.isComposing) { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); } else if (e.key === 'Escape' && Start.menu && Start.H?.home()) { const n = Start.menu; Start.menu = ''; Start.draw(); [...document.querySelectorAll('[data-a=stmore]')].find(b => b.dataset.n === n)?.focus(); } });
  document.addEventListener('focusout', e => { if (e.target.id === 'stE' && e.target.isConnected) setTimeout(() => { if (document.getElementById('stE') === e.target && document.activeElement !== e.target) done(true); }); });
  document.addEventListener('click', e => { if (Start.menu && Start.H?.home() && !e.target.closest('.pmu,.sheet,[data-a=stmore]')) { Start.menu = ''; Start.draw(); } });
  Start.ph.addEventListener('change', () => { if (Start.H?.home()) Start.draw(); });
  addEventListener('deskupd', () => { const s = document.getElementById('stU'); if (s) s.textContent = dupd(); else if (Start.view === 'set' && Start.H?.home() && Start.ph.matches) Start.draw(); });
}
