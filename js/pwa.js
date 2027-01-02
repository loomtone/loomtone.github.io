/* 網站版專用：離線使用、加到主畫面後的儲存與更新 */
'use strict';
(() => {
  const app = navigator.standalone || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode:${m})`).matches);
  const W = {
    zh: ['新版已經準備好', '重新載入', '下載全部音源', '約 126 MB。下載後沒有網路也能使用所有樂器。', '正在下載 ', '音源已全部下載', '沒有網路也能使用所有樂器。', '下載中斷，請確認網路後再按一次', '儲存檔案', '下次開啟時會自動更新'],
    hans: ['新版已经准备好', '重新加载', '下载全部音源', '约 126 MB。下载后没有网络也能使用所有乐器。', '正在下载 ', '音源已全部下载', '没有网络也能使用所有乐器。', '下载中断，请确认网络后再按一次', '保存文件', '下次打开时会自动更新'],
    en: ['A new version is ready', 'Reload', 'Download all sounds', 'About 126 MB. After that, every instrument works offline.', 'Downloading ', 'All sounds are downloaded', 'Every instrument works offline.', 'The download stopped. Check your connection and press again', 'Save file', 'It will update the next time you open it'],
    ja: ['新しいバージョンの準備ができました', '再読み込み', 'すべての音源をダウンロード', '約126 MB。終わるとすべての楽器をオフラインで使えます。', 'ダウンロード中 ', '音源はすべてダウンロード済みです', 'すべての楽器をオフラインで使えます。', 'ダウンロードが止まりました。接続を確認してもう一度押してください', 'ファイルを保存', '次に開いたときに更新されます'],
    ko: ['새 버전이 준비되었습니다', '다시 불러오기', '모든 음원 다운로드', '약 126 MB. 완료되면 모든 악기를 인터넷 없이 쓸 수 있습니다.', '다운로드 중 ', '모든 음원을 다운로드했습니다', '모든 악기를 인터넷 없이 쓸 수 있습니다.', '다운로드가 중단되었습니다. 네트워크를 확인하고 다시 누르세요', '파일 저장', '다음에 열 때 업데이트됩니다'],
    es: ['Hay una versión nueva lista', 'Recargar', 'Descargar todos los sonidos', 'Unos 126 MB. Después todos los instrumentos funcionan sin conexión.', 'Descargando ', 'Todos los sonidos están descargados', 'Todos los instrumentos funcionan sin conexión.', 'La descarga se detuvo. Revisa la conexión y pulsa otra vez', 'Guardar archivo', 'Se actualizará la próxima vez que la abras'],
  }, w = i => (W[LANG] || W.zh)[i];
  let reg = null, tell = () => { }, pct = '', err = false; const ready = () => { if (reg?.waiting) tell({ s: 'ready', v: 'new' }); };
  const files = () => [...new Set([...Object.keys(LIB).map(id => LIB[id].f || id), ...Object.keys(HITS)])];
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === '127.0.0.1') {
    const had = !!navigator.serviceWorker.controller; let re = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !re) { re = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
      reg = r; if (r.waiting && navigator.serviceWorker.controller) return r.waiting.postMessage('go');   /* 上次就下載好的新版，一開啟就換上 */
      const see = () => { const n = r.installing; n?.addEventListener('statechange', () => { if (n.state === 'installed' && navigator.serviceWorker.controller) ready(); }); };
      see(); r.addEventListener('updatefound', see); r.update().catch(() => { });
    }).catch(() => { });
  }
  if (!app) return;
  /* 開啟音源與錄音：播放時不受靜音鍵影響，錄音時切換成可收音 */
  try { const s = navigator.audioSession; if (s) { s.type = 'playback'; const m = navigator.mediaDevices, g = m?.getUserMedia?.bind(m); if (g) m.getUserMedia = async o => { s.type = 'play-and-record'; try { const st = await g(o); st.getTracks().forEach(t => { const f = t.stop.bind(t); t.stop = () => { f(); s.type = 'playback'; }; }); return st; } catch (e) { s.type = 'playback'; throw e; } }; } } catch { }
  const MIME = { wav: 'audio/wav', mp3: 'audio/mpeg', mid: 'audio/midi', json: 'application/json', musicxml: 'application/xml', zip: 'application/zip' };
  window.DESK = {
    version: '2027.01.02', rel: '1.7.0', lang() { },
    words: l => { const x = W[l] || W.zh; return { 0: x[0], 1: x[1], 10: x[9] }; },
    async save(name, data) {
      const f = new File([data], name, { type: MIME[name.split('.').pop()] || 'application/octet-stream' });
      if (navigator.canShare?.({ files: [f] })) {
        try { await navigator.share({ files: [f] }); return { name }; } catch (e) { if (e.name === 'AbortError') return { canceled: true }; }
        /* 匯出太久時系統要求再點一次才能存檔 */
        return new Promise(res => { const d = document.createElement('dialog'); d.setAttribute('data-notx', ''); d.id = 'svd'; const b = document.createElement('button'), t = document.createElement('p'); t.textContent = name; b.className = 'on'; b.textContent = w(8); b.style.cssText = 'min-height:48px;width:100%;font-size:16px'; d.style.cssText = 'width:min(340px,88vw);border:0;border-radius:10px;padding:18px;background:var(--panel);color:var(--ink);overflow-wrap:anywhere'; d.append(t, b); let r = { canceled: true }; b.onclick = async () => { try { await navigator.share({ files: [f] }); r = { name }; } catch (e) { if (e.name !== 'AbortError') r = { error: e.message }; } d.close(); }; d.onclose = () => { d.remove(); res(r); }; document.body.append(d); d.showModal(); });
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); return { name };
    },
    onUpdate(f) { tell = f; ready(); }, check() { tell({ s: 'busy' }); Promise.resolve(reg?.update()).then(() => { if (reg?.waiting) ready(); else if (reg?.installing) tell({ s: 'load' }); else tell({ s: reg ? 'none' : 'error' }); }, () => tell({ s: 'error' })); },
    install() { reg?.waiting?.postMessage('go'); },
    home() { let all = false; try { all = localStorage.getItem('loomtone.all') === '1'; } catch { } return `<div class="dl" id="snd" data-notx><h2>${w(all ? 5 : 2)}</h2><p>${w(all ? 6 : err ? 7 : 3)}</p>${all ? '' : `<button type="button" id="sndB" ${pct ? 'disabled' : ''}>${pct || w(2)}</button>`}</div>`; },
  };
  const redraw = () => { const e = document.getElementById('snd'); if (e) e.outerHTML = DESK.home(); };
  document.addEventListener('click', async e => {
    if (!e.target.closest?.('#sndB')) return; err = false; const L = files(); let k = 0, n = 0; pct = w(4) + '0%'; redraw();
    try { navigator.storage?.persist?.(); if (!navigator.serviceWorker?.controller) throw Error('sw'); await Promise.all(Array.from({ length: 6 }, async () => { while (k < L.length) { const r = await fetch(`lib/${L[k++]}.mp3`); if (!r.ok) throw Error(r.status); await r.arrayBuffer(); n++; const p = w(4) + Math.floor(n / L.length * 100) + '%'; if (p !== pct) { pct = p; const b = document.getElementById('sndB'); if (b) b.textContent = p; } } })); localStorage.setItem('loomtone.all', '1'); } catch { err = true; k = 1e9; }
    pct = ''; redraw();
  });
})();
