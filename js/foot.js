'use strict';
/* 首頁與下載頁共用的頁尾、語言選單和目前版本 */
const ACCENTS = [['', '藍'], ['sky', '天藍'], ['teal', '青'], ['green', '綠'], ['olive', '橄欖'], ['gold', '金'], ['orange', '橙'], ['red', '紅'], ['pink', '桃紅'], ['plum', '梅紫'], ['violet', '紫'], ['brown', '棕'], ['graphite', '石墨']];   // 設定視窗也用
/* 讀設定。瀏覽器封鎖儲存空間時當作沒設定，畫面照常出現 */
const lsv = k => { try { return localStorage.getItem('webdaw.' + k) || ''; } catch { return ''; } };
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>';
/* 各語言用自己的名稱，看不懂目前介面的人也找得到 */
const langSel = () => `<label class="lgs">${GLOBE}<select data-c="lang" aria-label="語言／Language">${LANGL.map(([v, n, c]) => `<option value="${v}" lang="${c}" ${LANG === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
/* 目前版本只從網站的 app.json 取得（pages.py 由發行資料產生）。讀不到時不顯示版本，連結改到 GitHub 的最新版本頁 */
const Ver = {
  d: null, p: null,
  load() {
    if (INAPP || this.p) return; this.p = fetch((window.MANUAL ? '' : SITE) + 'app.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject()).then(j => {
      const f = x => x && /^\d+(\.\d+)+$/.test(x.v) && /^v[\d.]+$/.test(x.tag) ? { v: x.v, tag: x.tag, mb: x.size > 0 ? Math.round(x.size / 1e6) : 0 } : null; this.d = { win: f(j.windows), and: f(j.android) }; this.put();
    }).catch(() => { this.p = null; });
  },
  put(root = document) {
    for (const e of root.querySelectorAll('[data-ver]')) {
      const x = this.d?.[e.dataset.ver]; if (!x) continue;
      if (e.dataset.as === 'btn') e.innerHTML = `<span>版本</span> <span data-notx>${x.v}</span>${x.mb ? ` <span data-notx>(${x.mb} MB)</span>` : ''}`;
      else { e.href = `${REL}tag/${x.tag}`; if (e.dataset.as === 'num') e.textContent = x.v; } e.hidden = false;
    }
    const w = this.d?.win, b = root.querySelector('#get-win'); if (w && b) b.href = `${REL}download/${w.tag}/Loomtone-Setup-${w.v}.exe`;
  },
};
addEventListener('online', () => { if (!Ver.d) Ver.load(); });
const Foot = {
  html(k) {
    const ex = 'target="_blank" rel="noopener"', own = location.origin + '/' === new URL('/', SITE).href, li = L => `<ul>${L.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`, ac = lsv('accent'), bt = (a, t) => `<button data-a="${a}">${t}</button>`;
    return `<footer class="ftr"><div class="fg"><div class="fa"><p class="fn">${LOGO}<b data-fn></b></p><div class="fo">${langSel()}<label class="fm"><span>外觀</span><select data-c="mode"><option value="">跟隨系統</option><option value="light">淺色</option><option value="dark">深色</option></select></label></div>
  <div class="fc" role="radiogroup" aria-label="強調色">${ACCENTS.map(([v, n]) => `<label title="${n}"><input type="radio" name="fac-${k}" data-c="accent" value="${v}" aria-label="${n}" ${ac === v ? 'checked' : ''}><i data-accent="${v || 'blue'}"></i></label>`).join('')}</div><button data-a="settings" aria-haspopup="dialog">所有設定</button></div>
  <nav aria-label="開始使用"><h2>開始使用</h2>${li([bt('enter', '開始編曲'), k === 'get' ? bt('dlx', '回到首頁') : INAPP ? '' : bt('dlp', '下載軟體與 App'), bt('tour', '新手操作教學')])}</nav>
  <nav aria-label="協助"><h2>協助</h2>${li([manLink('使用手冊'), bt('help', '快捷鍵'), `<a href="${own ? '' : SITE}privacy.html" ${ex}>隱私權政策</a>`, bt('credits', '音源與授權')])}</nav>
  <div><h2>目前版本</h2>${INAPP ? `<dl><dt>這個軟體</dt><dd data-notx>${window.DESK?.version || ''}</dd></dl>` : `<dl><dt data-notx>Windows</dt><dd><a data-ver="win" data-as="num" href="${REL}latest" ${ex}>查看最新版本</a></dd><dt data-notx>Android</dt><dd><a data-ver="and" data-as="num" href="${REL}latest" ${ex}>查看最新版本</a></dd><dt data-notx>iPhone / iPad</dt><dd>自動保持最新</dd><dt>網頁版</dt><dd>自動保持最新</dd></dl><a data-ver="win" data-as="tag" href="${REL}latest" ${ex}>這一版更新了什麼</a>`}</div></div>
  <p class="cr" data-notx>© 2026 Loomtone</p></footer>`;
  },
  home() { const e = document.querySelector('#home .ftw'); if (!e.firstChild) { e.innerHTML = this.html('home'); Ver.put(e); } this.sync(); Ver.load(); },
  sync() {
    const g = lsv; for (const e of document.querySelectorAll('.ftr,#get header')) {
      for (const s of e.querySelectorAll('[data-c=lang]')) s.value = LANG; for (const s of e.querySelectorAll('[data-c=mode]')) s.value = g('mode'); for (const r of e.querySelectorAll('[data-c=accent]')) r.checked = r.value === g('accent');
      for (const a of e.querySelectorAll('a.mn')) a.href = manUrl(); for (const b of e.querySelectorAll('[data-fn]')) b.textContent = /^(zh|hans)$/.test(LANG) ? '織音 Loomtone' : 'Loomtone';
    }
  },
};
document.addEventListener('change', e => { if (e.target.matches?.('[data-c=mode],[data-c=accent],[data-c=accentc]')) setTimeout(() => Foot.sync()); });
