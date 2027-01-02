/* 電腦版專用：自動更新的提示，以及設定裡的版本資訊 */
'use strict';
if (window.DESK) {
  /* 語音控制：只比對指令清單，在這台電腦上辨識 */
  if (DESK.vox) { let cb = () => { }; window.VOX = { kind: 'win', start(l, hands, f) { cb = f; DESK.vox.start({ ...vGram(l), ...(Voice.X ? vGram2(l, Voice.X()) : {}) }, hands); }, stop() { DESK.vox.stop(); } }; DESK.vox.on((k, v) => { const q = k === 'textq' || k === 'midq'; if (q) k = k.slice(0, -1); if (k === 'mid') k = window.__daw?.eng.playing && vParse(v[0], LANG, false)?.id !== 'stop' ? 'hold' : 'text'; if (q && k === 'text' && /^(rec|fxdel)$/.test(vHear(v, LANG, Voice.X(), { voice: 1 })?.id)) k = 'ask'; if (k === 'maybe') window.__daw?.eng.playing ? cb('hold', v) : cb('text', v); else cb(k, v); }); }
  const T = {
    zh: ['新版 {} 已經準備好', '重新啟動並更新', '稍後', '軟體版本', '檢查更新', '正在檢查…', '已經是最新版', '正在下載 {}', '無法檢查更新，請確認網路後再試', '錄音中，請先停止錄音再更新', '稍後關閉軟體時會自動安裝'],
    hans: ['新版 {} 已经准备好', '重新启动并更新', '稍后', '软件版本', '检查更新', '正在检查…', '已经是最新版', '正在下载 {}', '无法检查更新，请确认网络后再试', '录音中，请先停止录音再更新', '稍后关闭软件时会自动安装'],
    en: ['Version {} is ready', 'Restart and update', 'Later', 'App version', 'Check for updates', 'Checking…', 'You have the latest version', 'Downloading {}', 'Could not check for updates. Check your connection and try again', 'Stop recording before you update', 'It will install when you close the app'],
    ja: ['バージョン {} の準備ができました', '再起動して更新', '後で', 'アプリのバージョン', '更新を確認', '確認中…', '最新バージョンです', 'ダウンロード中 {}', '更新を確認できません。接続を確認してもう一度お試しください', '録音を停止してから更新してください', 'アプリを閉じるときに自動でインストールします'],
    ko: ['버전 {} 준비 완료', '다시 시작하고 업데이트', '나중에', '앱 버전', '업데이트 확인', '확인 중…', '최신 버전입니다', '다운로드 중 {}', '업데이트를 확인할 수 없습니다. 네트워크를 확인한 뒤 다시 시도하세요', '녹음을 멈춘 뒤 업데이트하세요', '앱을 닫을 때 자동으로 설치됩니다'],
    es: ['La versión {} está lista', 'Reiniciar y actualizar', 'Más tarde', 'Versión de la aplicación', 'Buscar actualizaciones', 'Buscando…', 'Tienes la última versión', 'Descargando {}', 'No se pudo buscar. Revisa la conexión e inténtalo de nuevo', 'Detén la grabación antes de actualizar', 'Se instalará al cerrar la aplicación'],
  }, t = (i, v = '') => (DESK.words?.(LANG)?.[i] || (T[LANG] || T.zh)[i]).replace('{}', v), css = document.createElement('style');
  css.textContent = '#upd{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;flex-wrap:wrap;gap:8px;align-items:center;max-width:min(460px,calc(100vw - 32px));padding:12px 14px;border-radius:8px;background:var(--panel);color:var(--ink);box-shadow:0 10px 36px #0006;font-size:14px}#upd span{flex:1 1 auto;margin-right:6px}#upd button{min-height:34px;padding:0 12px}#dvS{font-size:13px;color:var(--dim)}';
  document.head.append(css); let st = { s: 'idle' }, shut = '';
  let tt = 0; const tell = m => { const e = document.getElementById('toast'); e.setAttribute('data-notx', ''); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => { e.classList.remove('on'); e.removeAttribute('data-notx'); }, 3200); };
  const say = () => st.s === 'busy' ? t(5) : st.s === 'none' ? t(6) : st.s === 'load' ? t(7, st.p == null ? '' : st.p + '%') : st.s === 'error' ? t(8) : st.s === 'ready' ? t(0, st.v) : '';
  const bar = () => {
    if (DESK.bar) return DESK.bar();   // Android 版有自己的更新面板
    let e = document.getElementById('upd'); if (st.s !== 'ready' || shut === st.v) { e?.remove(); return; }
    if (!e) { e = document.createElement('div'); e.id = 'upd'; e.setAttribute('role', 'status'); e.setAttribute('data-notx', ''); document.body.append(e); }
    if (e.dataset.k === LANG + st.v) return; e.dataset.k = LANG + st.v; e.replaceChildren(); const s = document.createElement('span'); s.textContent = t(0, st.v); e.append(s);
    for (const [k, i] of [['later', 2], ['go', 1]]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.up = k; b.textContent = t(i); if (k === 'go') b.className = 'on'; e.append(b); }
  };
  const box = () => {
    const w = document.querySelector('#dlg .setw .sets'); if (!w) return; let s = document.getElementById('dvS');
    if (!s) { const l = document.createElement('span'), r = document.createElement('span'); l.id = 'dvL'; r.id = 'dvR'; r.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center'; for (const x of [l, r]) x.setAttribute('data-notx', ''); r.innerHTML = '<b></b><button type="button" data-up="check"></button><span id="dvS" role="status"></span>'; w.append(l, r); s = document.getElementById('dvS'); }
    const r = document.getElementById('dvR'), b = r.querySelector('button'); const set = (e, v) => { if (e.textContent !== v) e.textContent = v; }; set(document.getElementById('dvL'), t(3)); set(r.querySelector('b'), DESK.version); set(b, st.s === 'ready' ? t(1) : t(4)); b.dataset.up = st.s === 'ready' ? 'go' : 'check'; b.disabled = st.s === 'busy' || st.s === 'load'; set(s, say()); DESK.more?.(w);
  };
  const draw = () => { bar(); box(); };
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-up]'); if (!b) return; e.stopPropagation(); const k = b.dataset.up;
    if (k === 'check') DESK.check(); else if (k === 'later') { shut = st.v; draw(); tell(t(10)); } else if (document.querySelector('.recing')) tell(t(9)); else { b.disabled = true; DESK.install(); }
  }, true);
  window.UPD = { say, st: () => st }; DESK.onUpdate(x => { st = x; draw(); dispatchEvent(new Event('deskupd')); }); addEventListener('deskupd', () => DESK.more && box()); new MutationObserver(draw).observe(document.getElementById('dlg'), { childList: true }); new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}
