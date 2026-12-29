'use strict';
/* 下載頁（網址 #download）：軟體介紹、各裝置的下載按鈕與安裝步驟。已經是軟體版時不顯示 */
const SITE = 'https://loomtone.github.io/', REL = 'https://github.com/Kaden-MUSE/loomtone/releases/';
/* Windows 的檔名帶有版本，讀到目前版本後才換成直接下載（foot.js 的 Ver） */
const DL_WIN = `${REL}latest`, DL_APK = `${REL}latest/download/Loomtone-Android.apk`;
const STANDA = !!navigator.standalone || ['standalone', 'fullscreen', 'window-controls-overlay'].some(m => matchMedia(`(display-mode:${m})`).matches);
const INAPP = !!window.LOCAL || !!window.DESK || STANDA || /LoomtoneApp/.test(navigator.userAgent);
const DEV = (u => /Android/.test(u) ? 'and' : /iPhone|iPad|iPod/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'ios' : /Windows NT/.test(u) ? 'win' : /Macintosh/.test(u) ? 'mac' : '')(navigator.userAgent);
/* 使用手冊是網站上的獨立頁面（web-daw-local/manual 產生）。window.MANUAL 由網站版設定，其他版本連到網站 */
const manUrl = () => (window.MANUAL ? '' : SITE) + 'manual/' + ({ hans: 'zh-hans/', en: 'en/', ja: 'ja/', ko: 'ko/', es: 'es/' }[LANG] || ''), manLink = t => `<a class="mn" href="${manUrl()}" ${STANDA && window.MANUAL ? '' : 'target="_blank" rel="noopener"'}>${t}</a>`;
const Get = {
  on: false, packing: '', made: false,
  show(v) { v = v && !INAPP; const e = document.getElementById('get'); this.on = v; e.hidden = !v; if (v && !this.made) { this.made = true; this.draw(e); } if (v) e.scrollTop = 0; else if (this.made) this.filmOff(); },
  steps: (k, t, L, up) => `<details id="st-${k}" ${DEV === k || !DEV && k === 'win' || DEV === 'mac' && k === 'ios' ? 'open' : ''}><summary>${t}</summary><ol>${L.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol><p>${up}</p></details>`,
  /* 畫面有中文與英文兩組。中文介面用中文，其他語言用英文，切換語言時跟著換 */
  file: k => `img/shot-${/^(zh|hans)$/.test(LANG) ? '' : 'en-'}${k}.webp`, src(k) { return `src="${this.file(k)}" data-s="${k}"`; },
  /* 介紹影片：看得到時先靜音播放，按下按鈕才從頭播放聲音。小螢幕用 720p */
  clip(x) { return `media/intro${/^(zh|hans)$/.test(LANG) ? '' : '-en'}${x}`; },
  film() { return `<section class="g7" id="film"><h2>45 秒認識織音</h2><div class="fv"><video playsinline muted loop preload="none" width="1920" height="1080" poster="${this.clip('.webp')}" aria-label="織音的介紹影片，沒有旁白，配樂以織音製作"></video><button class="fvb" data-v="snd"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><span>播放影片與聲音</span></button></div><p class="fvx" hidden>影片無法在這裡播放。<a href="${SITE}#download" target="_blank" rel="noopener">到織音網站觀看</a></p><p class="fvn">影片裡的畫面與音樂都來自織音。</p></section>`; },
  filmOn(e) {
    const v = e.querySelector('.fv video'), b = e.querySelector('.fvb'), sm = matchMedia('(max-width:760px)').matches, still = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData; let snd = false, src = '', go = false;
    const load = () => { const n = this.clip(sm ? '-720.mp4' : '.mp4'); if (n !== src) { src = n; v.src = n; } }, quiet = () => { snd = go = false; v.muted = v.loop = true; v.controls = false; b.hidden = false; };
    const loud = () => { load(); snd = true; v.muted = v.loop = false; v.controls = true; b.hidden = true; v.currentTime = 0; v.focus({ preventScroll: true }); v.play().catch(x => { if (x.name === 'NotAllowedError') quiet(); }); };
    b.onclick = loud; v.onended = () => { quiet(); v.load(); }; v.onerror = () => { if (!src) return; e.querySelector('.fvx').hidden = false; b.hidden = true; v.controls = false; };
    e.querySelector('[data-v=film]').onclick = () => { e.querySelector('#film').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); go = true; loud(); };
    new IntersectionObserver(L => { if (L[L.length - 1].isIntersecting) { go = false; if (!snd && !still) { load(); v.play().catch(() => { }); } } else if (!v.paused && !go) v.pause(); }, { threshold: .35 }).observe(v);
    this.filmLang = () => { const p = this.clip('.webp'); if (v.getAttribute('poster') === p) return; v.pause(); quiet(); v.poster = p; if (src) { load(); if (!still) v.play().catch(() => { }); } }; this.filmOff = () => { v.pause(); if (snd) quiet(); };
  },
  relang() { Foot.sync(); if (this.made) this.filmLang(); if (this.made) document.querySelectorAll('#get img[data-s]').forEach(e => { e.src = this.file(e.dataset.s); }); },
  im(k, w, h, alt) { return `<img class="fi f-${k}" ${this.src('f-' + k)} alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async">`; },
  feats() {
    const t = (h, p, L) => `<div class="ft"><h3>${h}</h3><p>${p}</p>${L ? `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`, im = this.im.bind(this);
    return `<div class="g6"><h2>特色功能</h2>
    <section class="fr">${im('space', 1500, 955, '立體空間的畫面，各種樂器以圓球排在聽者周圍')}${t('立體空間：讓聲音環繞在身邊', '每一軌都是房間裡的一顆圓球，拖到哪裡，聲音就從哪裡來。', ['前後、左右、高低都能擺放', '鼓組可以逐一擺放每個鼓件', '房間大小、反射聲與距離感都能調整', '戴耳機聽最立體，也有適合喇叭的模式'])}</section>
    <section class="fr rv">${t('和弦助手：不熟樂理也能配和弦', '選好調性，轉盤會標出適合的和弦，並說明每個和弦帶來的感覺。', ['按一下就能試聽，琴鍵上會標出組成音', '七和弦、九和弦與轉位隨時替換', '把和弦排成一串，直接變成 MIDI 片段'])}${im('chord', 1300, 926, '和弦助手的畫面，有五度圈轉盤、琴鍵與和弦進行')}</section>
    <section class="fgear">${t('擬真的經典器材', '踏板、音箱頭、磁帶回聲與錄音室壓縮器，都能像真的機器一樣轉旋鈕、看指針，也附有現成的設定組合。')}${im('board', 1800, 374, '八顆吉他效果踏板排成一列')}<div>${im('amp', 1200, 336, '吉他音箱頭與可以移動的麥克風')}${im('echo', 1200, 354, '三磁頭磁帶回聲機，附有音量指針')}</div></section>
    <section class="fr">${im('auto', 1500, 763, '編曲頁的時間軸，音軌下方有自動化曲線')}${t('自動化：讓音樂動起來', '音量、聲像與效果的旋鈕都能隨時間變化。', ['在編曲頁直接畫出曲線', '錄製時轉動旋鈕，動作會自動記錄下來', '單一片段也能有自己的變化'])}</section>
    <section class="f2"><div>${im('eq', 1200, 456, '八段等化的曲線與控制點')}${t('看得見的等化器', '直接拖曳曲線上的點來塑造音色，背景會顯示聲音當下的頻譜。')}</div><div>${im('roll', 1300, 453, '鋼琴捲軸裡的音符，下方是每個音的力度')}${t('細到每一個音符', '在鋼琴捲軸調整音高、長度與力度，還能一次編輯好幾個片段。')}</div></section></div>`;
  },
  draw(e) {
    const here = '<small class="me">適合這台裝置</small>', own = location.origin + '/' === new URL('/', SITE).href, vr = k => `<span class="gv" data-ver="${k}" data-as="btn" hidden></span>`, nw = k => `<a class="gn" data-ver="${k}" data-as="tag" href="${REL}latest" target="_blank" rel="noopener">這一版更新了什麼</a>`, bt = (k, href, n, s, same) => `<a class="gb${DEV === k ? ' me' : ''}" id="get-${k}" href="${href}" ${same ? '' : 'target="_blank" rel="noopener"'}><b>${n}</b><span>${s}</span>${k === 'ios' ? '<span class="gv">自動保持最新</span>' : vr(k)}${DEV === k ? here : ''}</a>`;
    e.innerHTML = `<header><button class="gl" data-a="dlx" aria-label="回到首頁">${LOGO}<b>Loomtone</b></button><div class="gh">${langSel()}<button data-a="dlx">回到首頁</button></div></header>
  <div class="g1"><div class="gt"><h1 tabindex="-1">下載織音 Loomtone</h1><p>在電腦、手機和平板上編曲。所有樂器都包含在內，沒有網路也能使用。</p><button class="fvl" data-v="film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><span>觀看介紹影片</span></button>
    <h2>電腦</h2>${bt('win', DL_WIN, '下載 Windows 版', '64 位元的 Windows 10 與 11')}${nw('win')}
    <h2>手機與平板</h2><div class="g2">${bt('and', DL_APK, '下載 Android 版', 'Android 10 以上')}${bt('ios', own ? '#st-ios' : SITE + '#download', '安裝到 iPhone／iPad', 'iOS 17.5 以上，從 Safari 加入', own)}</div>${nw('and')}
    <h2>瀏覽器</h2><p class="gw"><button data-a="enter">直接使用網頁版</button><span>免安裝，自動保持最新。</span></p></div>
    <div class="gp" aria-hidden="true"><i class="gpc"><img ${this.src('pc')} alt="" width="1440" height="900"></i><i class="gta"><img ${this.src('tab')} alt="" width="1080" height="810"></i><i class="gph"><img ${this.src('ph')} alt="" width="390" height="844"></i></div></div>
  ${this.film()}
  ${this.feats()}
  <div class="g3"><h2>從第一個音到完成作品</h2><dl>${[['彈奏與挑選樂器', '取樣鋼琴、弦樂、吉他、貝斯、合成器和多組鼓組，每種音色都能再調整。'], ['先試段落，再排成歌', '在 Session 格子裡試不同的段落，再到編曲頁排成完整的歌。'], ['錄下聲音與演奏', '用麥克風、MIDI 鍵盤或螢幕上的琴鍵錄音，也能把哼唱轉成音符。'], ['邊學邊做', '首頁有新手與進階教學，也能打開示範曲，看看每一軌怎麼編。'], ['需要靈感時', '拖進循環素材與樂句，再改成自己的版本。'], ['帶走作品', '匯出 WAV、MP3、MIDI，或可用 MuseScore 開啟的樂譜。']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  <div class="g4"><h2>安裝步驟</h2><div>
    ${this.steps('win', 'Windows 電腦', [['下載', '按「下載 Windows 版」，把檔案存到電腦。'], ['安裝', '點兩下下載好的檔案，照畫面按下一步。軟體還沒有數位簽章，出現安全警告時，選「其他資訊」再選「仍要執行」。'], ['開啟', '從桌面或開始功能表的「織音 Loomtone」進入。']], '有新版時，軟體會自動下載，按「重新啟動並更新」就會安裝，專案會保留。')}
    ${this.steps('and', 'Android 手機與平板', [['下載', '用手機或平板開啟這一頁，按「下載 Android 版」。'], ['安裝', '點開下載好的檔案。系統詢問時，允許瀏覽器安裝應用程式。出現安全警告時，選擇仍要安裝。'], ['開啟', '從應用程式清單的「織音 Loomtone」進入。']], '有新版時，App 會顯示通知，下載後再安裝一次即可，專案會保留。')}
    ${this.steps('ios', 'iPhone 與 iPad', [['用 Safari 開啟', `在 iPhone 或 iPad 的 Safari 輸入 <b data-notx>${SITE.replace(/^https:..|\/$/g, '')}</b>`], ['加入主畫面', '按分享按鈕，選「加入主畫面」，再按「加入」。'], ['下載音源', '從主畫面開啟，在首頁按「下載全部音源」。完成後沒有網路也能使用。']], '有新版時，連上網路開啟就會更新，專案會保留。')}
  </div></div>
  <div class="g5"><div><h2>把作品搬到另一台裝置</h2><p>每台裝置的專案分開保存。在原本的裝置匯出「專案檔」，再到新裝置的首頁按「開啟舊檔」。</p></div>
    <div><h2>Mac，或不想安裝軟體</h2><p>下載離線網頁版，約 183 MB。解壓縮後，在「織音 Loomtone.html」上按右鍵，選擇用 Chrome 開啟。</p><button data-a="getlocal">下載離線網頁版</button></div></div>
  ${Foot.html('get')}`; Ver.put(e); Foot.sync();
    this.filmOn(e); e.querySelector('a[href="#st-ios"]')?.addEventListener('click', v => { v.preventDefault(); const d = document.getElementById('st-ios'); d.open = true; d.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  },
};
