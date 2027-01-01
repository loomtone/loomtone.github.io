/* 手機平板 App 共用：螢幕保持開啟、從背景回來時恢復聲音、舊系統的提醒 */
'use strict';
(() => {
  const old = !window.CSS?.supports?.('color', 'light-dark(red, red)');
  if (old) addEventListener('DOMContentLoaded', () => { const e = document.createElement('div'); e.setAttribute('role', 'alert'); e.setAttribute('data-notx', ''); e.style.cssText = 'position:fixed;inset:0;z-index:99;background:#2a44d9;color:#fff;display:grid;place-content:center;padding:32px;font:18px/1.6 sans-serif;text-align:center'; e.textContent = window.AND ? '請先到 Play 商店更新「Android System WebView」與 Chrome，再重新開啟。 Please update Android System WebView and Chrome in the Play Store.' : '需要 iOS 17.5 以上的版本。 iOS 17.5 or later is required.'; document.body.append(e); });
  /* 更新後第一次開啟時說一聲。只有 App 和加到主畫面的版本會顯示 */
  let had = false; try { had = !!localStorage.getItem('webdaw.project'); } catch { }
  addEventListener('load', () => {
    const v = window.DESK?.rel || window.DESK?.version; if (!v || v.includes('__')) return; let o = null; try { o = localStorage.getItem('webdaw.ver'); localStorage.setItem('webdaw.ver', v); } catch { return; }
    if (o === v || !o && !had) return; const m = { zh: '已更新到 {}', hans: '已更新到 {}', en: 'Updated to {}', ja: '{} に更新しました', ko: '{}(으)로 업데이트되었습니다', es: 'Actualizado a la versión {}' };
    setTimeout(() => { const e = document.getElementById('toast'); if (!e) return; e.setAttribute('data-notx', ''); e.textContent = (m[typeof LANG === 'string' ? LANG : 'zh'] || m.zh).replace('{}', v); e.classList.add('on'); setTimeout(() => { e.classList.remove('on'); e.removeAttribute('data-notx'); }, 4200); }, 1200);
  });
  let lock = null, was = false;
  const awake = async v => { if (window.AND) return AND.awake(v); try { if (v && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; was = false; }); } else if (!v) { await lock?.release(); lock = null; } } catch { } };
  let bz = false; setInterval(() => { const b = !!(window.__daw?.eng?.playing || window.__daw?.eng?.rec); if (window.AND?.notice && b !== bz) AND.notice('busy', (bz = b) ? '1' : ''); const on = !!window.__daw?.eng?.playing && !document.hidden; if (on !== was) { was = on; awake(on); } }, 1000);
  /* 接完電話或切回來時，系統可能把聲音停掉 */
  const wake = () => { const c = window.__daw?.ctx; if (c && c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => { }); };
  document.addEventListener('pointerdown', wake, true); document.addEventListener('visibilitychange', () => { if (!document.hidden && window.__daw?.eng?.playing) wake(); });
})();
