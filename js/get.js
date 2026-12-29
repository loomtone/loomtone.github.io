'use strict';
/* 下載頁（網址 #download）：軟體介紹、各裝置的下載按鈕與安裝步驟。已經是軟體版時不顯示 */
const SITE = 'https://loomtone.github.io/', REL = 'https://github.com/Kaden-MUSE/loomtone/releases/';
const WINV = '1.1.0', DL_WIN = `${REL}download/v${WINV}/Loomtone-Setup-${WINV}.exe`, DL_APK = `${REL}latest/download/Loomtone-Android.apk`;
const STANDA = !!navigator.standalone || ['standalone', 'fullscreen', 'window-controls-overlay'].some(m => matchMedia(`(display-mode:${m})`).matches);
const INAPP = !!window.LOCAL || !!window.DESK || STANDA || /LoomtoneApp/.test(navigator.userAgent);
const DEV = (u => /Android/.test(u) ? 'and' : /iPhone|iPad|iPod/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'ios' : /Windows NT/.test(u) ? 'win' : /Macintosh/.test(u) ? 'mac' : '')(navigator.userAgent);
const Get = {
  on: false, packing: '', made: false,
  show(v) { v = v && !INAPP; const e = document.getElementById('get'); this.on = v; e.hidden = !v; if (v && !this.made) { this.made = true; this.draw(e); } if (v) e.scrollTop = 0; },
  steps: (k, t, L, up) => `<details id="st-${k}" ${DEV === k || !DEV && k === 'win' || DEV === 'mac' && k === 'ios' ? 'open' : ''}><summary>${t}</summary><ol>${L.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol><p>${up}</p></details>`,
  draw(e) {
    const here = '<small class="me">適合這台裝置</small>', own = location.origin + '/' === new URL('/', SITE).href, bt = (k, href, n, s, same) => `<a class="gb${DEV === k ? ' me' : ''}" id="get-${k}" href="${href}" ${same ? '' : 'target="_blank" rel="noopener"'}><b>${n}</b><span>${s}</span>${DEV === k ? here : ''}</a>`;
    e.innerHTML = `<header><button class="gl" data-a="dlx" aria-label="回到首頁">${LOGO}<b>Loomtone</b></button><button data-a="dlx">回到首頁</button></header>
  <div class="g1"><div class="gt"><h1 tabindex="-1">下載織音 Loomtone</h1><p>在電腦、手機和平板上編曲。所有樂器都包含在內，沒有網路也能使用。</p>
    <h2>電腦</h2>${bt('win', DL_WIN, '下載 Windows 版', '64 位元的 Windows 10 與 11，約 240 MB')}
    <h2>手機與平板</h2><div class="g2">${bt('and', DL_APK, '下載 Android 版', 'Android 10 以上，約 135 MB')}${bt('ios', own ? '#st-ios' : SITE + '#download', '安裝到 iPhone／iPad', 'iOS 17.5 以上，從 Safari 加入', own)}</div></div>
    <div class="gp" aria-hidden="true"><i class="gpc"><img src="img/shot-pc.webp" alt="" width="1440" height="900"></i><i class="gta"><img src="img/shot-tab.webp" alt="" width="1080" height="810"></i><i class="gph"><img src="img/shot-ph.webp" alt="" width="390" height="844"></i></div></div>
  <div class="g3"><h2>可以用它做什麼</h2><dl>${[['彈奏與挑選樂器', '取樣鋼琴、弦樂、吉他、貝斯、合成器和多組鼓組，每種音色都能再調整。'], ['先試段落，再排成歌', '在 Session 格子裡試不同的段落，再到編曲頁排成完整的歌。'], ['錄下聲音與演奏', '用麥克風、MIDI 鍵盤或螢幕上的琴鍵錄音，也能把哼唱轉成音符。'], ['混音與自動化', '等化、壓縮、空間與失真等效果可以自由排列，旋鈕的變化也能錄下來。'], ['需要靈感時', '拖進循環素材與樂句，或讓和弦助手幫忙配和聲。'], ['帶走作品', '匯出 WAV、MP3、MIDI，或可用 MuseScore 開啟的樂譜。']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  <div class="g4"><h2>安裝步驟</h2><div>
    ${this.steps('win', 'Windows 電腦', [['下載', '按「下載 Windows 版」，把檔案存到電腦。'], ['安裝', '點兩下下載好的檔案，照畫面按下一步。軟體還沒有數位簽章，出現安全警告時，選「其他資訊」再選「仍要執行」。'], ['開啟', '從桌面或開始功能表的「織音 Loomtone」進入。']], '有新版時，軟體會自動下載，按「重新啟動並更新」就會安裝，專案會保留。')}
    ${this.steps('and', 'Android 手機與平板', [['下載', '用手機或平板開啟這一頁，按「下載 Android 版」。'], ['安裝', '點開下載好的檔案。系統詢問時，允許瀏覽器安裝應用程式。出現安全警告時，選擇仍要安裝。'], ['開啟', '從應用程式清單的「織音 Loomtone」進入。']], '有新版時，App 會顯示通知，下載後再安裝一次即可，專案會保留。')}
    ${this.steps('ios', 'iPhone 與 iPad', [['用 Safari 開啟', `在 iPhone 或 iPad 的 Safari 輸入 <b data-notx>${SITE.replace(/^https:..|\/$/g, '')}</b>`], ['加入主畫面', '按分享按鈕，選「加入主畫面」，再按「加入」。'], ['下載音源', '從主畫面開啟，在首頁按「下載全部音源」。完成後沒有網路也能使用。']], '有新版時，連上網路開啟就會更新，專案會保留。')}
  </div></div>
  <div class="g5"><div><h2>把作品搬到另一台裝置</h2><p>每台裝置的專案分開保存。在原本的裝置匯出「專案檔」，再到新裝置的首頁按「開啟舊檔」。</p></div>
    <div><h2>Mac，或不想安裝軟體</h2><p>下載離線網頁版，約 130 MB。解壓縮後，在「織音 Loomtone.html」上按右鍵，選擇用 Chrome 開啟。</p><button data-a="getlocal">下載離線網頁版</button></div></div>`;
    e.querySelector('a[href="#st-ios"]')?.addEventListener('click', v => { v.preventDefault(); const d = document.getElementById('st-ios'); d.open = true; d.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  },
};
