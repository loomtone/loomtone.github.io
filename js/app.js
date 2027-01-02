'use strict';
/* 介面：控制列、瀏覽器、Session、編曲、鋼琴捲軸、裝置鏈 */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const I = { chd: '<path fill-rule="evenodd" d="M6 .5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 0 1 0-11M5.4 1.8a4.3 4.3 0 0 0-3 1.8l1.8 1.1a2.2 2.2 0 0 1 1.2-.8zm1.2 0v2.1a2.2 2.2 0 0 1 1.2.8l1.8-1.1a4.3 4.3 0 0 0-3-1.8M1.8 4.7a4.3 4.3 0 0 0 .3 3.3l1.8-1a2.2 2.2 0 0 1-.2-1.2zm8.4 0L8.3 5.8A2.2 2.2 0 0 1 8.1 7l1.8 1a4.3 4.3 0 0 0 .3-3.3M4.6 7.8L2.8 8.9a4.3 4.3 0 0 0 6.4 0L7.4 7.8a2.2 2.2 0 0 1-2.8 0"/>', spc: '<path d="M6 .4l5 2.6v6L6 11.6 1 9V3zM2.2 4.2v4.1l3.2 1.7V5.9zm7.6 0L6.6 5.9V10l3.2-1.7zM6 1.7L2.8 3.3 6 4.9l3.2-1.6z" fill-rule="evenodd"/>', play: '<path d="M2 1l9 5-9 5z"/>', stop: '<path d="M2 2h8v8H2z"/>', rec: '<circle cx="6" cy="6" r="4.5"/>', loop: '<path d="M3 3h5V1l3 3-3 3V5H4v2H2V4zM9 9H4v2L1 8l3-3v2h4V5h2v3z"/>', back: '<path d="M1 6l4-4v3h6v2H5v3zM1 1h1v10H1z"/>', undo: '<path d="M1 5l4-4v3c4 0 6 2 6 6-1-2-3-3-6-3v2z"/>', redo: '<path d="M11 5L7 1v3C3 4 1 6 1 10c1-2 3-3 6-3v2z"/>', met: '<path d="M4 1h4l2 10H2zm1.6 2L5 8h2.4l-1-2 2.5-4-.6-.4L6.4 5z"/>', key: '<path d="M1 2h10v8H1zm2.3 0v5h1.4V2zm4 0v5h1.4V2z"/>', dub: '<path d="M5 2h2v3h3v2H7v3H5V7H2V5h3z"/>', br: '<path d="M1 1h3v10H1zM5 2h6v1.5H5zm0 3h6v1.5H5zm0 3h6v1.5H5z"/>', ses: '<path d="M1 1h2.6v10H1zm3.7 0h2.6v10H4.7zm3.7 0H11v10H8.4z"/>', ar: '<path d="M1 1h7v2.6H1zm3 3.7h7v2.6H4zM1 8.4h5V11H1z"/>', pen: '<path d="M1 11l1-3 6-6 2 2-6 6z"/>' };
I.more = '<circle cx="2" cy="6" r="1.4"/><circle cx="6" cy="6" r="1.4"/><circle cx="10" cy="6" r="1.4"/>'; I.nt = '<path d="M1 1.5h5v2.4H1zM5 5h6v2.4H5zM2 8.5h5v2.4H2z"/>'; I.kn = '<path d="M2.6 10A4.8 4.8 0 1 1 9.4 10M6 6 8.6 3.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'; I.lib = '<path d="M1 1.5h2.2v9H1zM4.3 1.5h2.2v9H4.3zM7.4 2l2.1-.6 2 8.7-2.1.5z"/>';
I.cap = '<path d="M1 1.2h3M1 1.2v9.6h3M11 1.2H8M11 1.2v9.6H8M6 2.6v4.6M3.8 5.2 6 7.4l2.200-2.200M4 9.400h4" fill="none" stroke="currentColor" stroke-width="1.300"/>'; I.vox = '<path d="M1 1.500h10v7H6.500L4 11V8.500H1zM3.500 4v2M6 3.200v3.600M8.500 4v2" fill="none" stroke="currentColor" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>';
I.fl = '<path d="M2 1.5v5.300h6.500M6 4.200l2.800 2.600L6 9.400" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>'; I.flst = '<path d="M2 1.5v5.300h3" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M6 4.300h5v5H6z"/>';
I.env = '<path d="M1 10.5 4.5 4 7.5 7.5 11 1.5" fill="none" stroke="currentColor" stroke-width="1.7"/>';
const ic = n => `<svg viewBox="0 0 12 12" aria-hidden="true">${I[n]}</svg>`;
const ls = { get(k) { try { return localStorage.getItem('webdaw.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('webdaw.' + k, v); return true; } catch { return false; } } };

let P, eng, ctx, DL = null;
const U = { view: 'session', tr: null, slot: 0, ac: new Set(), ref: null, det: 'clip', min: false, cat: 'inst', q: '', br: innerWidth > 820, kb: false, oct: 3, vel: 100, pad: 0, ax: 0, az: 9, ins: 0, asnap: 1, ao: {}, rx: 0, ry: 0, rz: 40, grid: .25, draw: false, rp: 0, fold: false, ns: new Set(), mix: true };
U.shut = new Set((ls.get('shut') || '').split('|').filter(Boolean)); U.kb = ls.get('kb') ? ls.get('kb') === '1' : !matchMedia('(pointer:coarse)').matches; U.eqb = {}; U.info = ls.get('info') !== '0'; if (!ls.get('parts2')) { ls.set('parts2', '1'); for (const c of [...U.shut]) if (c.startsWith('鼓件：')) U.shut.delete(c); PARTS.forEach(p => U.shut.add(p.cat).add(`${p.cat}/${p.sub}`)); ls.set('shut', [...U.shut].join('|')); } U.kp = new Map();
U.qz = Object.assign({ g: 'grid', n: 3, d: 16, amt: 100, end: false, sw: 50, su: 16 }, (() => { try { return JSON.parse(ls.get('qz')) || {}; } catch { return {}; } })());
const T = id => eng.all().find(t => t.id === id), trk = id => P.tracks.find(t => t.id === id), RT = id => eng.strips.get(id)?.rt;

/* ───── 復原與儲存 ───── */
let undo = [], redo = [], saveT, edAt = 0;
const snap = () => { if (eng?.rec) return;   /* 錄音開始時已經記過一次，整段錄音算一步復原 */ P.demo = false; edAt = Date.now(); undo.push(JSON.stringify(P)); if (undo.length > 80) undo.shift(); redo = []; };
/* 自動保存寫兩份：localStorage（馬上寫好）和資料庫（作品太大時 localStorage 會放不下）。
   內容沒變就不寫，免得閒置的分頁在關閉時蓋掉別的分頁剛錄好的內容 */
let lastS, mirT = 0, mirV = null, lsOk = true, autoBad = false;
const flush = now => { clearTimeout(saveT); saveT = 0; const s = JSON.stringify(P); if (s !== lastS) { const at = Date.now(); lsOk = ls.set('project', s) && ls.set('pat', at); lastS = s; mirV = { at, p: s, key: ls.get('pkey') || '', clean: ls.get('clean') || '' }; } if (edAt) { ls.set('lastat', edAt); edAt = 0; } if (!mirV) return Promise.resolve(!autoBad); if (now === true || !lsOk) return mirror(); mirT ||= setTimeout(mirror, 3000); return Promise.resolve(true); };
const mirror = async () => { clearTimeout(mirT); mirT = 0; const v = mirV; if (!v) return !autoBad; mirV = null; const ok = await Keep.setAuto(v), bad = !ok && !lsOk; if (bad) mirV ||= v; if (bad !== autoBad) { autoBad = bad; svBar(); } return !bad; };
const save = () => { mcSave(); clearTimeout(saveT); saveT = setTimeout(flush, 400); };
const setP = p => { P = p; normSrc(P, true); projLibs(); eng.P = p; U.ns.clear(); if (!T(U.tr)) U.tr = p.tracks[0]?.id || p.master.id; if (!clipOf()) U.ref = null; eng.sync(); micSync(); save(); renderAll(); };
const travel = (a, b) => { if (!a.length) return toast('沒有可處理的步驟'); if (eng.rec || P.tracks.some(t => RT(t.id).rec)) return toast('錄音中無法復原'); b.push(JSON.stringify(P)); setP(JSON.parse(a.pop())); };
const edit = (f, r = renderAll) => { snap(); const x = f(); tidyGrp(P); normSrc(P); if (!T(U.tr)) U.tr = P.tracks[0].id; eng.sync(); projLibs(); micSync(); save(); r(); return x; };
let toastT; const toast = (m, ms = 2600) => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); };

/* IndexedDB：匯入的音檔與已存專案 */
const db = Keep.db;
/* 存音檔。存不進去的先留在記憶體，用橫幅提醒匯出或再試一次 */
const FAIL = new Map(), putS = async (id, r) => { if (await db('samples', 'readwrite', s => s.put({ name: r.name, bytes: r.bytes }, id), true) != null) { if (FAIL.delete(id)) svBar(); return true; } FAIL.set(id, r); svBar(); return false; };
/* 資料庫裡真的找不到（或打不開）的音檔，片段上會標出來 */
const LOST = new Set(), lostN = () => [...usedSamples(P)].filter(id => LOST.has(id)).length;
/* 舊專案沒有記錄是否改過名：不在內建名稱表裡的，視為使用者取的 */
const markNamed = t => { t.named ??= !EN.has(t.name); };
const usedSamples = p => new Set(p.tracks.flatMap(t => [...(t.takes || []).map(k => k.clip.sample), t.inst?.sample, ...(t.inst?.pads || []).map(p => p.s === 'smp' && p.smp), ...t.clips.map(c => c?.sample), ...t.arr.map(a => a.clip.sample)]).filter(Boolean));
/* 專案用到的實錄音源；慢的時候提示，失敗時說明 */
async function needLib(fs, gen) {
  if (gen && GEN[gen]) return ensureGen(gen); fs = [...new Set(fs)].filter(f => f && !libReady(f)); if (!fs.length) return true;
  const w = setTimeout(() => toast('正在載入音源…', 8000), 350); Ori.job++; let ok = false; try { ok = (await Promise.all(fs.map(f => loadLib(ctx, f)))).every(Boolean); } finally { Ori.job--; clearTimeout(w); }
  if (!ok) toast('音源載入失敗，請確認網路後再選一次'); else if ($('#toast').textContent === '正在載入音源…') $('#toast').classList.remove('on'); return ok;
}
const instLibs = i => i?.type === 'multi' ? [i.lib] : (i?.pads || []).map(p => HIT[p.smp]?.f).filter(Boolean);
/* 專案的音源載入失敗時，那幾軌會沒有聲音：說清楚是哪幾軌，並持續重試到補上為止 */
const libMiss = () => P.tracks.filter(t => instLibs(t.inst).some(f => !libReady(f)));
let healing = null, healN = 0; const heal = () => healing ||= (async () => { try { await Promise.all([...new Set(libMiss().flatMap(t => instLibs(t.inst)))].map(f => loadLib(ctx, f))); const L = libMiss(); if (!L.length) { eng.sync(); drawAll(); if (healN) toast('音源已補上，音軌恢復出聲'); healN = 0; } else if (healN++ % 4 === 0) toast(`${L.slice(0, 3).map(t => `「${t.name}」`).join('、')}${L.length > 3 ? '等音軌' : ''}的音源還沒載入，暫時沒有聲音，正在重試`, 6000); } finally { healing = null; } })();
setInterval(() => { if (document.hidden || typeof eng === 'undefined') return; if (eng.sick()) { eng.revive(); micSync(); } if (libMiss().length) heal(); }, 1500);
const projLibs = async () => { const w = setTimeout(() => toast('正在載入音源…', 8000), 350); Ori.job++; try { await heal(); } finally { Ori.job--; clearTimeout(w); } if ($('#toast').textContent === '正在載入音源…') $('#toast').classList.remove('on'); return !libMiss().length; };
async function loadSamples() {
  const libs = projLibs();
  for (const id of usedSamples(P)) if (!SAMPLES.get(id)?.buf) {
    if (isBuilt(id)) await needLib([HIT[id]?.f], id); else { const r = await db('samples', 'readonly', s => s.get(id)); try { SAMPLES.set(id, { ...r, buf: await ctx.decodeAudioData(r.bytes.slice(0)) }); LOST.delete(id); } catch { LOST.add(id); } }
  } drawAll(); await libs; drawAll();
}
async function importAudio(file) {
  const bytes = await file.arrayBuffer(); let buf; try { buf = await ctx.decodeAudioData(bytes.slice(0)); } catch { toast(`無法解碼「${file.name}」，請改用 WAV、MP3 或 OGG`); return null; }
  const id = uid(), name = file.name.replace(/\.[^.]+$/, ''), r = { name, bytes }; SAMPLES.set(id, { ...r, buf }); await putS(id, r);
  let b = buf.duration * P.bpm / 60, w = 'raw'; if (buf.duration < 40) { const c = [1, 2, 4, 8, 16, 32, 64].sort((x, y) => Math.abs(Math.log2(x / b)) - Math.abs(Math.log2(y / b)))[0]; if (Math.abs(Math.log2(c / b)) < .33) { b = c; w = 'beats'; } }
  const c = audioClip(id, name, b); c.len = Math.max(1, Math.ceil(b - .01)); c.warp = w; return c;
}

/* ───── 旋鈕 ───── */
const KN = { mix: [], dev: [], arr: [], clip: [], sp: [], rkw: [] };
const kf = (q, v) => q.f ? q.f(v) : q.mu && v <= q.min ? '-∞dB' : q.note ? nn(v) : q.u === '%' ? Math.round(v * 100) + '%' : q.u === 'Hz' ? (v >= 1000 ? (v / 1000).toFixed(v >= 1e4 ? 1 : 2) + 'k' : v < 20 ? v.toFixed(2) : Math.round(v)) + 'Hz' : q.u === 's' ? (v < 1 ? Math.round(v * 1000) + 'ms' : v.toFixed(2) + 's') : (q.st ? v : v.toFixed(1)) + (q.u || '');
const fv = db => db <= -60 ? '-∞' : db.toFixed(1);
const akOn = q => { const t = q.ak && T(q.at || U.tr); return t && (t.auto?.[q.ak]?.length || t.clips && [...clipsOf(t)].some(c => c.auto?.[q.ak]?.length)); };
/* 由參數物件反查自動化鍵值 */
const akOf = (o, k) => { const t = T(U.tr); if (!t) return; if (t.inst?.p === o) return k === 'cut' ? 'cut' : 'in:' + k; let f = t.fx.find(f => f.p === o); if (f) return `fx:${f.id}:${k}`; f = t.mfx?.find(f => f.p === o); if (f) return `mf:${f.id}:${k}`; };
function knob(scope, q, cls = '') { const k = KN[scope].push(q) - 1, v = q.get(); return `<div class="${cls === 'fader' ? 'fader' : 'knob ' + cls}${akOn(q) ? ' au' : ''}" role="slider" tabindex="0" data-k="${scope}:${k}"${q.pn ? ` data-pn="${q.pn}"` : ''} aria-label="${esc(q.n)}" aria-valuemin="${q.min}" aria-valuemax="${q.max}" aria-valuenow="${v}" aria-valuetext="${kf(q, v)}" data-i="${esc(q.i || q.n + '|上下拖曳調整，按住 Shift 微調，雙擊回到預設值。' + (q.ak ? '右鍵可在編曲中自動化。' : ''))}"><i style="--v:${kn(q, v)}"></i><b>${kf(q, v)}</b><span>${esc(q.s || q.n)}</span></div>`; }
const kq = el => { const [s, i] = el.dataset.k.split(':'); return KN[s][i]; };
function kset(el, q, v) { q.set(v); el.firstChild.style.setProperty('--v', kn(q, v)); el.children[1].textContent = kf(q, v); el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', kf(q, v)); eng.sync(); save(); q.after?.(); }
const pknob = (scope, q, o, cls) => q.o ? `<label class="selp${akOn({ ak: akOf(o, q.k) }) ? ' au' : ''}">${q.n}<select data-c="param" data-k="${scope}:${KN[scope].push({ ...q, ak: akOf(o, q.k), set: v => o[q.k] = v }) - 1}">${q.o.map(([v, n]) => `<option value="${v}" ${o[q.k] === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : knob(scope, { ...q, ak: akOf(o, q.k), get: () => o[q.k], set: v => o[q.k] = v }, cls);
const volQ = t => ({ ak: 'vol', at: t.id, n: t.name + ' 音量', min: 0, max: 1, def: db2pos(0), get: () => db2pos(t.vol), set: v => t.vol = pos2db(v), f: v => fv(pos2db(v)) + 'dB', after: () => { for (const e of $$(`[data-db="${t.id}"]`)) e.textContent = fv(t.vol); if (U.view === 'arr') knSame(t, 'vol'); }, i: '音量|上下拖曳推桿。雙擊回到 0 dB。' });
/* 立體空間開著時，聲像旋鈕就是圓球的左右位置，兩邊一起動；關閉後回到原本的聲像 */
const panQ = t => ({ ak: 'pan', at: t.id, pn: t.id, n: '聲像', min: -1, max: 1, def: 0, get: () => t.sp?.on ? t.sp.x : t.pan, set: v => { v = Math.abs(v) < .03 ? 0 : v; if (t.sp?.on) t.sp.x = +v.toFixed(3); else t.pan = v; }, after: () => { rSpK(); if (U.view === 'arr') knSame(t, 'pan'); }, i: '聲像|左右位置。上下拖曳調整，雙擊回到中間。立體空間開啟時，會和空間裡的圓球一起移動。', f: v => t.sp?.on ? spFmt('x', v) : Math.abs(v) < .01 ? '中' : (v < 0 ? '左' : '右') + Math.round(Math.abs(v) * 50) });
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('[role=slider][data-k]'); if (!el || e.button) return; const q = kq(el), h = el.classList.contains('fader') ? el.clientHeight - el.firstChild.offsetHeight : 150; let y = e.clientY, x = e.clientX, n = kn(q, el._a ?? q.get()), done = false, ax = e.pointerType === 'touch' && !el.classList.contains('fader') ? 0 : 3; el.setPointerCapture(e.pointerId); el.focus({ preventScroll: true });
  el.onpointermove = m => { if (ax < 2) { const X = Math.abs(m.clientX - e.clientX), Y = Math.abs(m.clientY - e.clientY); if (ax || Math.max(X, Y) < 7) return; ax = X > Y ? 1 : 2; y = m.clientY; x = m.clientX; return; }   /* 手指橫滑＝捲動，直滑才調數值 */ const d = (y - m.clientY + (h === 150 && ax === 3 ? (m.clientX - x) : 0)) / h * (m.shiftKey ? .15 : 1); if (!d) return; y = m.clientY; x = m.clientX; if (!done) { snap(); done = true; if (el._a != null) autoTip(); el._a = null; } n = clamp(n + d, 0, 1); kset(el, q, kv(q, n)); };
  el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; if (q.rr && done) q.rr(); };
});
document.addEventListener('pointerdown', e => { if (aud && !e.target.closest?.('#browser,#keys,#bar,.dev,#split,.menu')) endAud(); });
document.addEventListener('dblclick', e => { const el = e.target.closest?.('[role=slider][data-k]'); if (el) { const q = kq(el); snap(); kset(el, q, q.def); q.rr?.(); } });

/* ───── 控制列 ───── */
/* iPhone、iPad：Safari 分頁和加到主畫面的版本各有各的儲存空間 */
const IOSW = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, iosH = () => IOSW ? `<p>${WAPP ? '在 Safari 分頁做的作品不會出現在這裡。請在 Safari 匯出專案檔，再到這裡開啟。' : 'Safari 分頁和加到主畫面的織音，作品是分開存放的。很久沒有開啟這個網站時，Safari 可能會清掉作品，重要的作品請匯出專案檔。'}</p>` : '';
/* 存不進去時的橫幅：說清楚什麼沒存到，可以匯出或再試一次。問題解決後自動消失 */
function svBar() {
  let e = $('#svB'); const n = FAIL.size; if (!n && !autoBad) return e?.remove(); if (!e) { e = document.createElement('div'); e.id = 'svB'; e.setAttribute('role', 'alert'); document.body.append(e); }
  const h = `<p>${n ? `有 ${n} 段錄音或音檔沒有存進這台裝置` : '這次的編輯沒有存進這台裝置'}，關閉後會不見。請先匯出專案檔，或清出空間後再試一次。</p><div><button data-a="svoff">關閉</button><button data-a="svtry">再試一次</button><button class="on" data-a="svexp">匯出專案檔</button></div>`; if (e.dataset.k !== h) { e.dataset.k = h; e.innerHTML = h; }
  e.style.top = (U.home ? 10 : Math.max(10, $('#bar').getBoundingClientRect().bottom + 8)) + 'px';
}
addEventListener('beforeunload', e => { if ((FAIL.size || autoBad) && !/Electron|LoomtoneApp/.test(navigator.userAgent)) e.preventDefault(); });
const keyLbl = () => P.scale.type === 'chromatic' ? '調性' : `<span>${NOTE[P.scale.root]} <span>${SCALES[P.scale.type][0]}</span></span>`;
/* 專案面板：開在「專案」按鈕下方 */
let projEl = null; const closeProj = () => { if (!projEl) return; projEl.remove(); projEl = null; $('#bProj')?.setAttribute('aria-expanded', 'false'); };
function rProj() {
  if (!projEl) return; const f = document.activeElement, keep = projEl.contains(f) && f.id === 'ppn', st = projEl.querySelector('.ppl')?.scrollTop || 0;
  projEl.innerHTML = `<label for="ppn">專案名稱</label><div class="ppr"><input id="ppn" class="pn" type="text" maxlength="80" value="${esc(tx(P.name))}" autocomplete="off" spellcheck="false"><button class="on" data-a="psave">儲存</button></div>
  <div class="ppa"><button data-a="newp">新增空白專案</button><button data-a="openf">開啟專案檔…</button><button data-a="demo" aria-haspopup="dialog">開啟示範曲…</button></div>
  <h3>已存的專案</h3>${projs.length ? `<ul class="ppl">${projs.map(n => `<li><button data-a="popen" data-n="${esc(n)}" ${n === ls.get('pkey') ? 'aria-current="true"' : ''}>${esc(n)}</button><button data-a="pren" data-n="${esc(n)}" aria-label="重新命名 ${esc(n)}">改名</button><button data-a="delp" data-n="${esc(n)}" aria-label="刪除 ${esc(n)}">刪除</button></li>`).join('')}</ul>` : '<p>還沒有存過專案。按「儲存」就會出現在這裡。</p>'}
  ${verH('h3')}<p>編輯內容與錄音會自動保存在這個瀏覽器。換裝置前請用「匯出」存成專案檔。</p>${iosH()}`;
  const r = $('#bProj').getBoundingClientRect(), w = projEl.offsetWidth; projEl.style.left = clamp(r.left, 8, Math.max(8, innerWidth - w - 8)) + 'px'; projEl.style.top = (r.height ? r.bottom + 6 : 58) + 'px'; const l = projEl.querySelector('.ppl'); if (l) l.scrollTop = st; if (keep) $('#ppn').focus();
}
document.addEventListener('pointerdown', e => { if (projEl && !e.target.closest?.('#projP,#bProj,#dlg,#toast')) closeProj(); }, true);
document.addEventListener('keydown', e => { if (projEl && e.key === 'Escape' && !$('#dlg').open) { e.stopPropagation(); closeProj(); $('#bProj')?.focus(); } }, true);
addEventListener('resize', closeProj);

/* 整首調性 */
async function keyDlg() {
  const mt = P.tracks.filter(t => t.type === 'midi' && !isDrum(t) && [...clipsOf(t)].some(c => c.notes?.length)), at = P.tracks.filter(t => t.type === 'audio' && [...clipsOf(t)].some(c => c.sample)); if (!mt.length && !at.length && !ctL().length) return toast('專案裡還沒有可以移調的片段');
  const det = detectKey(mt), from = KEY7.includes(P.scale.type) ? { ...P.scale } : det || { root: 0, type: 'major' }, roots = v => opt(NOTE.map((n, i) => [i, n]), v), types = v => opt(KEY7.map(k => [k, SCALES[k][0]]), v);
  /* 自己匯入或錄的音訊預設一起移，內建的節奏與音效預設不動 */
  const own = t => [...clipsOf(t)].some(c => c.sample && !isBuilt(c.sample)), row = (t, on) => `<label class="o"><input type="checkbox" name="t" value="${t.id}" ${on ? 'checked' : ''}><span>${esc(t.name)}</span>${t.type === 'audio' ? '<small>音訊</small>' : ''}</label>`;
  const pr = dlg(`<h3>整首調性</h3><div class="xb kd"><div class="kr2"><span>目前</span><select name="fr" aria-label="目前的主音">${roots(from.root)}</select><select name="ft" aria-label="目前的音階">${types(from.type)}</select></div>
  ${det && !(P.scale.type !== 'chromatic' && sameNotes(det, from)) ? `<p>依音符推測是 ${keyName(det)}。如果不對，可以自己改。</p>` : ''}<div class="kr2"><span>改成</span><select name="tr" aria-label="新的主音">${roots(from.root)}</select><select name="tt" aria-label="新的音階">${types(from.type)}</select></div>
  <div class="kr2"><span>方向</span><select name="dir" class="w2">${opt([['near', '自動（移動最少）'], ['up', '往上移'], ['down', '往下移']], 'near')}</select></div>
  <fieldset><legend>要一起調整的音軌</legend>${mt.map(t => row(t, true)).join('')}${at.map(t => row(t, own(t))).join('')}</fieldset>
  <p>鼓組不會變動。Session 和編曲裡的片段都會調整。</p>${ctL().length ? '<p>和弦軌會一起移調。</p>' : ''}${at.length ? '<p>音訊只能整段移調，不能轉換大小調；移動越多，音質變化越明顯。</p>' : ''}</div><div class="row"><output id="xL"></output><button type="button" data-a="dclose">取消</button><button class="on" value="ok">套用</button></div>`);
  const fm = $('#dlg form'), get = () => { const d = new FormData(fm), k = (a, b) => ({ root: +d.get(a), type: d.get(b) }); return { a: k('fr', 'ft'), b: k('tr', 'tt'), dir: d.get('dir'), ids: new Set(d.getAll('t')) }; };
  const show = () => { const { a, b, dir, ids } = get(), s = keySteps(a, b, dir), same = !s && a.type === b.type; $('#xL').textContent = same ? '選擇新的調性' : [s ? s > 0 ? `升高 ${s} 個半音` : `降低 ${-s} 個半音` : '', a.type !== b.type ? '轉換音階' : ''].map(x => tx(x)).filter(Boolean).join(' + '); fm.querySelector('.row .on').disabled = same || !ids.size && !ctL().length; };
  fm.addEventListener('input', show); show(); if (!await pr) return; const { a, b, dir, ids } = get();
  edit(() => shiftKey(P, a, b, dir, ids, smpBeats)); fitRoll(); rDetail(); drawAll(); toast(`整首已改成 ${keyName(b)}`);
}
const opt = (a, v) => a.map(([k, n]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${n}</option>`).join('');
/* 播放、錄音與回到編曲鍵的亮燈；控制列重畫後也要補上 */
const barOn = () => { $('#bPlay').classList.toggle('on', eng.playing); $('#bRec').classList.toggle('on', eng.rec); $('#bBack').classList.toggle('on', P.tracks.some(t => !!RT(t.id)?.over)); };
function rBar() {
  $('#bar').innerHTML = `<div class="g"><button class="lg" data-a="home" aria-label="回到首頁" data-i="首頁|停止播放並回到首頁，可以開啟、新增專案。編輯內容會自動保存。">${LOGO}</button><button data-a="settings" aria-label="設定" aria-haspopup="dialog" data-i="設定|語言、深淺外觀、錄音與播放設備、外接 MIDI 樂器。"><svg viewBox="0 0 20 20" class="gear" aria-hidden="true"><path d="M8.67 4.25L8.84 1.78L11.16 1.78L11.33 4.25L13.13 5.00L15.00 3.37L16.63 5.00L15.00 6.87L15.75 8.67L18.22 8.84L18.22 11.16L15.75 11.33L15.00 13.13L16.63 15.00L15.00 16.63L13.13 15.00L11.33 15.75L11.16 18.22L8.84 18.22L8.67 15.75L6.87 15.00L5.00 16.63L3.37 15.00L5.00 13.13L4.25 11.33L1.78 11.16L1.78 8.84L4.25 8.67L5.00 6.87L3.37 5.00L5.00 3.37L6.87 5.00z"/><circle cx="10" cy="10" r="2.6"/></svg></button><button data-a="br" class="${U.br ? 'on' : ''}" aria-label="瀏覽器" data-i="瀏覽器|顯示或隱藏左側的音色、效果與素材清單。">${ic('br')}</button></div>
  <div class="g"><button data-a="tap" data-i="敲拍|跟著音樂連續按，速度會依你的節奏設定。">敲拍</button><span class="mo">速度</span><input id="bpm" type="number" min="40" max="240" step="1" value="${P.bpm}" aria-label="速度 BPM" data-i="速度|每分鐘拍數，40 到 240。"><span class="mo">拍號</span><select id="sig" data-c="sig" aria-label="拍號" data-i="拍號|每小節的拍數。">${opt([[3, '3/4'], [4, '4/4'], [5, '5/4'], [6, '6/4'], [7, '7/4']], P.sig)}</select><button id="bKey" data-a="key" aria-label="整首調性" aria-haspopup="dialog" data-i="整首調性|偵測目前的調性，把整首曲子移到別的調，或在大調與小調之間轉換。">${keyLbl()}</button><button data-a="metro" class="${eng.metro ? 'on' : ''}" aria-label="節拍器" data-i="節拍器|播放時加上拍點聲，不會被匯出。">${ic('met')}</button><label class="g" data-i="預備拍|從停止狀態開始錄音時，先數這麼多拍再開始。">預備拍<select id="countin" data-c="countin">${opt([['0', '關'], ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, n + ' 拍']), ['b1', '1 小節'], ['b2', '2 小節']], countIn)}</select></label></div>
  <div class="g"><button id="bBack" data-a="back" aria-label="回到編曲" data-i="回到編曲|Session 片段會接管所在音軌，讓編曲靜止。亮起時按下，所有音軌就會重新播放編曲內容。（F10）">${ic('back')}</button><output id="pos" aria-label="播放位置" data-i="播放位置|小節．拍．十六分音符。">1.1.1</output><button id="bPlay" data-a="play" aria-label="播放" data-i="播放|從插入點開始播放。（空白鍵）">${ic('play')}</button><button data-a="stop" aria-label="停止" data-i="停止|停止播放。已停止時再按一次，回到 1.1.1。">${ic('stop')}</button><button id="bRec" data-a="rec" aria-label="編曲錄音" data-i="編曲錄音|播放時把你啟動的 Session 片段、預備錄音音軌上彈奏的音符，以及轉動旋鈕的動作，寫進編曲時間軸。">${ic('rec')}</button><button data-a="dub" class="${eng.over ? 'on' : ''}" aria-label="MIDI 疊錄" data-i="MIDI 疊錄|開啟後，在預備錄音的音軌彈奏，音符會疊加到正在播放的 Session 片段。">${ic('dub')}</button><button data-a="loop" class="${P.loop.on ? 'on' : ''}" aria-label="循環" data-i="循環|重複播放編曲中的循環範圍。">${ic('loop')}</button><button id="bCap" data-a="cap" class="${RC.L.length ? 'rdy' : ''}" aria-label="找回剛才的彈奏" data-i="找回剛才的彈奏|沒有按錄音也沒關係。按一下，就把剛才彈的變成片段。亮點表示有可以找回的彈奏。（Shift + C）">${ic('cap')}</button><span class="mo">聆聽範圍</span><select id="listen" data-c="listen" class="${eng.listen && eng.listen !== 'mix' ? 'on' : ''}" aria-label="聆聽範圍" data-i="聆聽範圍|混合：啟動 Session 片段的音軌播 Session，其餘播編曲。也可以只聽其中一邊，播放中隨時可切換。">${opt([['mix', '混合播放'], ['ses', '只聽 Session'], ['arr', '只聽編曲']], eng.listen || 'mix')}</select><button id="bSolo" class="on" data-a="unsolo" hidden data-i="獨奏中|有音軌開著獨奏（S），其他音軌都不會出聲。點一下全部取消。">獨奏中 ✕</button><button id="bDrop" data-a="dropfix" hidden data-i="修正斷音|加大音訊緩衝並重新載入，專案會先存好">修正斷音</button><button id="bQuiet" class="on" data-a="quiet" aria-haspopup="dialog" hidden data-i="沒有聲音的音軌|有音軌在播放時不會出聲。點一下看原因，並直接修正。"></button></div>
  <div class="g"><span class="mo">啟動量化</span><select id="quant" data-c="quant" aria-label="啟動量化" data-i="啟動量化|按下片段後，等到下一個這樣的時間點才開始，讓所有片段保持對拍。">${opt([['0', '不量化'], ['0.25', '1/16'], ['0.5', '1/8'], ['1', '1/4'], ['2', '1/2'], ['4', '1 小節'], ['8', '2 小節'], ['16', '4 小節']], P.quant)}</select><label class="g" data-i="搖擺|讓偶數的十六分音符稍微延後。">搖擺<input id="swing" type="number" min="0" max="100" step="5" value="${Math.round(P.swing * 100)}" style="width:52px"></label></div>
  <div class="sp"></div><div class="g gx"><button id="bMic" data-a="micoff" ${mic?.on ? '' : 'hidden'} data-i="麥克風開啟中|按下關閉麥克風，並取消音訊軌的預備錄音。">收音中</button><button data-a="kb" class="${U.kb ? 'on' : ''}" aria-label="電腦鍵盤彈奏" data-i="電腦鍵盤彈奏|A 到 K 是白鍵 C 到高八度的 C，黑鍵是 W、E、T、Y、U。Z 升八度、X 降八度，C／V 調力度。（M）">${ic('key')}</button><button data-a="undo" aria-label="復原" data-i="復原|回到上一步。（Ctrl／⌘ + Z）">${ic('undo')}</button><button data-a="redo" aria-label="重做" data-i="重做|（Ctrl／⌘ + Shift + Z）">${ic('redo')}</button><button id="bChord" class="tw ${FPS.chP ? 'on' : ''}" data-a="chords" aria-label="和弦助手" aria-expanded="${!!FPS.chP}" data-i="和弦助手|用圓盤挑和弦，點一下就能聽，並看到由哪些音組成。">${ic('chd')}<span>和弦</span></button><button id="bSpace" class="tw ${FPS.spP ? 'on' : ''}" data-a="space" aria-label="立體空間" aria-expanded="${!!FPS.spP}" data-i="立體空間|把每一軌的聲音放在你周圍的任何位置：左右、前後、高低。戴耳機效果最明顯。">${ic('spc')}<span>空間</span></button><button id="bVox" class="tw ${FPS.voP ? 'on' : ''}" data-a="vox" aria-label="語音控制" aria-expanded="${!!FPS.voP}" data-i="語音控制|用說的操作織音：播放、錄音、改速度、選音軌。也可以打字下指令。">${ic('vox')}<span>語音</span></button><button id="bProj" data-a="proj" aria-haspopup="dialog" aria-expanded="${!!projEl}" data-i="專案|命名、儲存、開啟和管理專案。編輯內容平常也會自動保存在這個瀏覽器。">專案</button><button data-a="export" data-i="匯出|輸出混音、MIDI 或專案檔。">匯出</button><button data-a="help" aria-label="快捷鍵" data-i="快捷鍵|所有鍵盤操作。">?</button></div>
  <div class="g"><button data-a="view" data-v="session" class="${U.view === 'session' ? 'on' : ''}" aria-label="Session 視圖" data-i="Session 視圖|以格子排列片段，即興啟動、組合想法。（Tab 切換）">${ic('ses')}</button><button data-a="view" data-v="arr" class="${U.view === 'arr' ? 'on' : ''}" aria-label="編曲視圖" data-i="編曲視圖|沿著時間軸安排整首歌。（Tab 切換）">${ic('ar')}</button><button id="bMore" data-a="more" aria-label="更多功能" aria-expanded="${root.classList.contains('bo')}">${ic('more')}</button><span class="orib"></span><i class="brk"></i></div>`; Ori.dock(); oriS(); tcSync();
  quietChk();
  barOn();
}

/* ───── 手機與平板 ─────
   cb：精簡控制列（觸控裝置與窄畫面）；ph：手機，一次只顯示一個畫面，用 #mnav 切換。
   手機上 U.br、U.min、U.view、U.det 照舊決定要看哪裡：音源欄 → 下方面板 → 主畫面 */
const root = document.documentElement, PHQ = matchMedia('(max-width:640px),(max-height:500px) and (max-width:1000px)'), CBQ = matchMedia('(max-width:820px),(pointer:coarse) and (max-width:1400px)'), isPh = () => PHQ.matches;
const NAV = [['br', '音源', 'lib'], ['session', 'Session', 'ses'], ['arr', '編曲', 'ar'], ['clip', '片段', 'nt'], ['dev', '裝置', 'kn'], ['kb', '彈奏', 'key']];
const mnav = document.createElement('nav'); mnav.id = 'mnav'; mnav.setAttribute('aria-label', '切換畫面'); document.body.append(mnav);
function tcSync() {
  root.classList.toggle('mob', isPh()); root.classList.toggle('cb', CBQ.matches); const pane = U.br ? 'br' : U.min ? 'main' : 'det', cur = U.br ? 'br' : U.min ? U.view : U.det, k = cur + U.kb + LANG;
  const was = root.dataset.pane; if (was === 'det' && was !== pane) U._cap?.(); root.dataset.pane = pane; if (pane === 'det' && was !== pane) U._back?.(); if (mnav._k === k) return; mnav._k = k; mnav.innerHTML = NAV.map(([v, n, i]) => `<button data-a="nav" data-v="${v}" ${v === cur ? 'aria-current="page"' : ''} ${v === 'kb' ? `aria-pressed="${U.kb}"` : ''}>${ic(i)}<span>${n}</span></button>`).join('');
}
const phMain = () => { if (!isPh()) return; const b = U.br; U.br = false; U.min = true; if (b) rBrowser(); rDetail(); }, moreShut = () => { if (root.classList.contains('bo')) { root.classList.remove('bo'); $('#bMore')?.setAttribute('aria-expanded', 'false'); } };
PHQ.addEventListener('change', () => { if (!eng) return; U.br = !isPh() && innerWidth > 820; U.min = isPh(); moreShut(); renderAll(); }); CBQ.addEventListener('change', () => { if (eng) { moreShut(); renderAll(); } });
if (/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) document.querySelector('meta[name=viewport]').content += ',maximum-scale=1';   // iOS 點輸入框時不要自動放大整頁

/* 長按＝右鍵。瀏覽器自己的長按事件不一定會送出（iPhone、iPad 沒有，畫布上也常漏掉），所以自己計時。
   可拖曳的東西長按後不放開就能拖走，原地放開才開選單 */
let lpT = 0, lpH = null, lpEnd = -1e4, lpU, lpHold = false, tap2 = { t: 0 };
const buzz = () => navigator.vibrate?.(10), ctxAt = (el, x, y) => { lpEnd = performance.now(); if (!el.isConnected) el = document.elementFromPoint(x, y) || document.body; /* 取消拖曳時可能重畫過，原本的元素已經不在 */ el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 })); }, ptrOff = (el, id) => el.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: id, pointerType: 'touch' }));
/* 音源出處：快捷鍵視窗與頁尾的「音源與授權」共用 */
const SNDCR = `<h3>音源</h3><p>原聲樂器與「無版權音效」取自 <a href="https://github.com/sgossner/VCSL" target="_blank" rel="noopener">Versilian Community Sample Library</a>、<a href="https://github.com/sgossner/VSCO-2-CE" target="_blank" rel="noopener">VSCO 2 Community Edition</a>、<a href="https://github.com/sfzinstruments/virtuosity_drums" target="_blank" rel="noopener">Virtuosity Drums</a>。</p><p>吉他與貝斯取自 <a href="https://github.com/sfzinstruments/karoryfer.shinyguitar" target="_blank" rel="noopener">Shinyguitar</a>、<a href="https://github.com/sfzinstruments/karoryfer.emilyguitar" target="_blank" rel="noopener">Emilyguitar</a>、<a href="https://github.com/sfzinstruments/karoryfer.black-and-green-guitars" target="_blank" rel="noopener">Black And Green Guitars</a>、<a href="https://github.com/sfzinstruments/karoryfer.growlybass" target="_blank" rel="noopener">Growlybass</a>、<a href="https://github.com/sfzinstruments/karoryfer.swagbass" target="_blank" rel="noopener">Swagbass</a>、<a href="https://github.com/sfzinstruments/karoryfer.fashionbass" target="_blank" rel="noopener">Fashionbass</a>、<a href="https://github.com/sfzinstruments/karoryfer.pastabass" target="_blank" rel="noopener">Pastabass</a>、<a href="https://github.com/sfzinstruments/karoryfer.black-and-blue-basses" target="_blank" rel="noopener">Black And Blue Basses</a>、<a href="https://github.com/sfzinstruments/karoryfer.ergo" target="_blank" rel="noopener">Ergo EUB</a>、<a href="https://github.com/freepats/spanish-classical-guitar" target="_blank" rel="noopener">FreePats Spanish Classical Guitar</a>、<a href="https://github.com/sfzinstruments/Discord-SFZ-GM-Bank" target="_blank" rel="noopener">Discord SFZ GM Bank</a>。</p><p>合成器音色取自 <a href="https://github.com/User1362/cc0-obxf-multisamples" target="_blank" rel="noopener">cc0-obxf-multisamples</a>、<a href="https://github.com/freepats/new-age" target="_blank" rel="noopener">FreePats New Age</a>。</p><p>LOOP 取自 <a href="https://tallbeard.itch.io/" target="_blank" rel="noopener">Abstraction（Ben Burnes）</a>、<a href="https://github.com/stargatedaw/stargate-sample-pack" target="_blank" rel="noopener">Stargate Sample Pack</a>、<a href="https://github.com/sonic-pi-net/sonic-pi" target="_blank" rel="noopener">Sonic Pi</a>、<a href="https://github.com/sparklecatta-lang/XSXB-Band-Samples" target="_blank" rel="noopener">XSXB-Band Samples</a>、<a href="https://github.com/danieljfarrell/dry-guitar-samples" target="_blank" rel="noopener">dry-guitar-samples</a>、<a href="https://github.com/vladmihaiP/strudel-samples" target="_blank" rel="noopener">strudel-samples</a>，都是 CC0 或公眾領域。</p><p>更多樂器取自 <a href="https://github.com/freepats" target="_blank" rel="noopener">FreePats</a>、<a href="https://github.com/sfzinstruments/aliexpress-erhu" target="_blank" rel="noopener">Aliexpress Erhu</a>、<a href="https://github.com/sfzinstruments/karoryfer-bigcat.cello" target="_blank" rel="noopener">Bigcat Cello</a>、<a href="https://github.com/sfzinstruments/karoryfer.meatbass" target="_blank" rel="noopener">Meatbass</a>、<a href="https://github.com/sfzinstruments/karoryfer.weresax" target="_blank" rel="noopener">Weresax</a>、<a href="https://github.com/sfzinstruments/karoryfer.squidpipes" target="_blank" rel="noopener">Squidpipes</a>、<a href="https://github.com/sfzinstruments/karoryfer.scarypiano" target="_blank" rel="noopener">Scarypiano</a>、<a href="https://github.com/sfzinstruments/Osiris_Piano" target="_blank" rel="noopener">Osiris Piano</a>、<a href="https://github.com/sfzinstruments/ganjo" target="_blank" rel="noopener">Ganjo</a>、<a href="https://github.com/sfzinstruments/cithara-barbarica" target="_blank" rel="noopener">Cithara Barbarica</a>、<a href="https://github.com/sfzinstruments/hungarian_zither" target="_blank" rel="noopener">Hungarian Zither</a>、<a href="https://github.com/sfzinstruments/jlearman.SteelDrum" target="_blank" rel="noopener">jSteelDrum</a>、<a href="https://github.com/chickenpickin/PBF" target="_blank" rel="noopener">PBF</a>、<a href="https://github.com/SamsterBirdies/panflute" target="_blank" rel="noopener">Panflute</a>、<a href="https://github.com/evanyerburgh/euterpea-harmonium" target="_blank" rel="noopener">Euterpea Harmonium</a>、<a href="https://github.com/sparklecatta-lang/XSXB-Band-Samples" target="_blank" rel="noopener">XSXB-Band Samples</a>、<a href="https://github.com/User1362/cc0-synth-multisamples" target="_blank" rel="noopener">cc0-synth-multisamples</a>、<a href="https://github.com/User1362/cc0-js80p-multisamples" target="_blank" rel="noopener">cc0-js80p-multisamples</a>。</p><p>更多鼓聲取自 <a href="https://github.com/sfzinstruments/karoryfer.big-rusty-drums" target="_blank" rel="noopener">Big Rusty Drums</a>、<a href="https://github.com/sfzinstruments/karoryfer.unruly-drums" target="_blank" rel="noopener">Unruly Drums</a>、<a href="https://github.com/sfzinstruments/karoryfer.frankensnare" target="_blank" rel="noopener">Frankensnare</a>、<a href="https://github.com/sfzinstruments/karoryfer.gogodze-phu-vol-i" target="_blank" rel="noopener">Gogodze Phu I</a>、<a href="https://github.com/sfzinstruments/karoryfer.gogodze-phu-vol-ii" target="_blank" rel="noopener">Gogodze Phu II</a>、<a href="https://github.com/sfzinstruments/body_percussion" target="_blank" rel="noopener">Body Percussion</a>、<a href="https://github.com/MckAudio/MckSamplePacks" target="_blank" rel="noopener">MckSamplePacks</a>、<a href="https://github.com/sykesgabri/PSS-470-Drums" target="_blank" rel="noopener">PSS-470 Drums</a>、<a href="https://github.com/NeoSoundFonts" target="_blank" rel="noopener">Simone Piervergili</a>、<a href="https://github.com/LoveBodhi/pattingthestar-instruments" target="_blank" rel="noopener">pattingthestar Instruments</a>、<a href="https://github.com/manolo/sound-fonts" target="_blank" rel="noopener">Pulso y Púa</a>、<a href="https://github.com/facebookincubator/Meta-open-sound" target="_blank" rel="noopener">Meta Open Sound</a>、<a href="https://github.com/sfzinstruments/legato_vocal_tutorial" target="_blank" rel="noopener">Legato Vocal</a>、<a href="https://github.com/sfzinstruments/karoryfer.bear-sax" target="_blank" rel="noopener">Bear Sax</a>、<a href="https://github.com/sfzinstruments/karoryfer.war-tuba" target="_blank" rel="noopener">War Tuba</a>、<a href="https://github.com/sfzinstruments/karoryfer.string-cyborgs" target="_blank" rel="noopener">String Cyborgs</a>、<a href="https://github.com/sfzinstruments/Karoryfer.HorsePulse" target="_blank" rel="noopener">Horse Pulse</a>、<a href="https://github.com/sfzinstruments/karoryfer.sneakybass" target="_blank" rel="noopener">Sneakybass</a>、<a href="https://github.com/sfzinstruments/karoryfer.big-little-bass" target="_blank" rel="noopener">Big Little Bass</a>、<a href="https://github.com/sfzinstruments/karoryfer.cowsynth" target="_blank" rel="noopener">Cowsynth</a>、<a href="https://github.com/sfzinstruments/karoryfer.caveman-cosmonaut" target="_blank" rel="noopener">Caveman Cosmonaut</a>、<a href="https://github.com/Botskiz/decentsampler-bottles" target="_blank" rel="noopener">Bottles</a>、<a href="https://github.com/quedayone/Bontempi-X201" target="_blank" rel="noopener">Bontempi X201</a>、<a href="https://github.com/Goodboycat/instrument-tones" target="_blank" rel="noopener">Instrument Tones</a>。</p><p>以上皆以 CC0 1.0 或公眾領域釋出，商業作品也可自由使用，不需標示來源。</p>`;
const LPNO = 'input,select,textarea,#keys,[data-pad],#mnav,#home,#split,.vs,.menu,#bar,#tcard', LPDRAG = '.it,.slot.has,.dev[data-l] header,.chead,.hd .nm', CANV = '#roll,#lanes,#ruler';
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch' || !e.isTrusted) return; clearTimeout(lpT); lpEnd = -1e4; const el = e.target, cv = el.closest?.(CANV);
  if (!e.isPrimary) {   // 第二指放下：在畫布上改成雙指縮放，取消第一指剛開始的動作
    if (cv && lpH?.el === el) { e.stopImmediatePropagation(); if (!lpH.far) { ptrOff(el, lpH.id); if (undo.length && undo[undo.length - 1] !== lpU) { U.ns.clear(); U.ap = null; const r = []; travel(undo, r); } } } return;
  }
  lpU = undo[undo.length - 1]; const h = lpH = { el, id: e.pointerId, x: e.clientX, y: e.clientY, far: false }; lpHold = false;
  if (!el.closest || el.closest(LPNO) || el.closest('dialog') && !el.closest('[data-k]')) return;
  lpT = setTimeout(() => { h.on = true; buzz(); lpHold = true;
    if (el.closest(LPDRAG) && !el.closest('.dev header button,.dev header select')) { h.drag = true; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: h.x, clientY: h.y, pointerId: h.id, pointerType: 'mouse', button: 0, buttons: 1 })); return; }
    ptrOff(el, h.id); ctxAt(el, h.x, h.y); }, 460);
}, true);
document.addEventListener('pointermove', e => { const h = lpH; if (!h || e.pointerId !== h.id || h.far) return; if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 9) { h.far = true; clearTimeout(lpT); } }, true);
for (const v of ['pointerup', 'pointercancel']) document.addEventListener(v, e => { const h = lpH; if (!e.isTrusted || !h || e.pointerId !== h.id) return; clearTimeout(lpT); lpHold = false; lpH = null; if (h.on) { lpEnd = performance.now(); if (h.drag && !h.far && v === 'pointerup') setTimeout(() => ctxAt(h.el, h.x, h.y)); } }, true);
document.addEventListener('contextmenu', e => { if (e.isTrusted && (e.pointerType === 'touch' || lpH || performance.now() - lpEnd < 700) && !e.target.closest?.('input,textarea')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
document.addEventListener('click', e => {
  if (e.detail && performance.now() - lpEnd < 500) { e.preventDefault(); e.stopImmediatePropagation(); return; }   // 長按放開後的點擊不算
  const n = performance.now(); tap2 = { t: n, x: e.clientX, y: e.clientY, two: pvTouch && !tap2.two && n - tap2.t < 420 && Math.hypot(e.clientX - tap2.x, e.clientY - tap2.y) < 24 };
  if (tap2.two) { const k = e.target.closest?.('[role=slider][data-k]'); if (k) k.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); }
}, true);
const twice = ev => pvTouch ? !!tap2.two : ev?.detail === 2;
/* 更多功能：選完就收起來，數值與開關類的留著 */
let barHit = null; document.addEventListener('pointerdown', e => { const b = e.target.closest?.('#bar'); barHit = !b ? 'out' : e.target.closest('button')?.dataset.a || 'in'; if (barHit === 'out' && root.classList.contains('bo') && !e.target.closest('dialog,.menu')) moreShut(); }, true);
/* 單指在畫布空白處拖曳＝捲動；按住再拖＝框選；按住放開＝選單；點一下照舊 */
function panOr(e, pan, orig) {
  const el = e.target, x0 = e.clientX, y0 = e.clientY; let st = 0; clearTimeout(lpT); const h = lpH; const tm = setTimeout(() => { st = 2; lpHold = true; if (h) h.on = true; buzz(); }, 420);
  const end = () => { clearTimeout(tm); document.removeEventListener('pointermove', mv, true); for (const v of ['pointerup', 'pointercancel']) document.removeEventListener(v, up, true); };
  const mv = ev => { if (ev.pointerId !== e.pointerId) return; const d = Math.hypot(ev.clientX - x0, ev.clientY - y0); if (!st && d > 8) { clearTimeout(tm); st = 1; } if (st === 1) pan(ev.clientX - x0, ev.clientY - y0); else if (st === 2 && d > 10) { end(); orig(); } };
  const up = ev => { if (ev.pointerId !== e.pointerId) return; end(); if (ev.type === 'pointercancel' || st === 1) return; if (st === 2) return ctxAt(el, x0, y0); orig(); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: e.pointerId, pointerType: 'touch' })); };
  document.addEventListener('pointermove', mv, true); for (const v of ['pointerup', 'pointercancel']) document.addEventListener(v, up, true);
}
const panA = () => { const a = U.ax, z = U.az; return dx => { U.ax = Math.max(0, a - dx / z); drawArr(); }; }, panR = () => { const x = U.rx, y = U.ry, z = U.rz, rh = caOn() ? 0 : geo().rh; return (dx, dy) => { U.rx = Math.max(0, x - dx / z); if (rh) U.ry = y - dy / rh; drawRoll(); }; };
/* 裝置裡的圖形：手指沒有碰到圓點時，拖曳就是捲動裝置頁，放開後順勢滑一段 */
let dragM = 0; addEventListener('pointerdown', () => { dragM = dragN; }, true);
addEventListener('pointerdown', e => {
  const el = e.target; if (e.pointerType !== 'touch' || !e.isTrusted || !e.isPrimary || dragN !== dragM || el.tagName !== 'CANVAS' || !el.closest('#chain') || getComputedStyle(el).touchAction !== 'none') return;
  const up1 = (k, a, b) => { let s = el.parentElement; while (s && !(s[a] > s[b] + 1 && /auto|scroll/.test(getComputedStyle(s)[k]))) s = s.id === 'dbody' ? null : s.parentElement; return s; };
  const X = up1('overflowX', 'scrollWidth', 'clientWidth'), Y = up1('overflowY', 'scrollHeight', 'clientHeight'); let ax = 0, px = e.clientX, py = e.clientY, pt = e.timeStamp, v = 0;
  const mv = m => { if (m.pointerId !== e.pointerId) return; const dx = px - m.clientX, dy = py - m.clientY; if (!ax) { if (Math.hypot(dx, dy) < 8) return; ax = Math.abs(dx) > Math.abs(dy) ? 1 : 2; } const d = ax === 1 ? dx : dy; if (ax === 1) X && (X.scrollLeft += d); else Y && (Y.scrollTop += d); v = v * .4 + d / Math.max(1, m.timeStamp - pt) * .6; px = m.clientX; py = m.clientY; pt = m.timeStamp; };
  const end = m => { if (m.pointerId !== e.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); const s = ax === 1 ? X : Y; if (!ax || !s || m.type === 'pointercancel' || m.timeStamp - pt > 60 || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const n = dragN; let t0 = performance.now(), stop = false; addEventListener('pointerdown', () => { stop = true; }, { once: true, capture: true }); const go = t => { if (stop || n !== dragN || Math.abs(v) < .03) return; const dt = Math.min(40, Math.max(0, t - t0)); t0 = t; s[ax === 1 ? 'scrollLeft' : 'scrollTop'] += v * dt; v *= Math.exp(-dt / 220); requestAnimationFrame(go); }; requestAnimationFrame(go); };
  addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
/* 雙指：開合縮放，平移捲動 */
let pz = null; const pzAt = (t, el) => { const r = el.getBoundingClientRect(), [a, b] = t; return { x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2, d: Math.max(24, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) }; };
document.addEventListener('touchstart', e => { const el = e.target.closest?.(CANV); if (e.touches.length !== 2 || !el || e.touches[0].target !== el || e.touches[1].target !== el) { pz = null; return; } const c = clipOf(), ro = el.id === 'roll'; if (ro && (!c || c.sample)) return; e.preventDefault(); const p = pzAt(e.touches, el), k = ro ? caOn() ? CAW : geo().kw : 0, z = ro ? U.rz : U.az; pz = { el, ro, k, z, d: p.d, y: p.y, b: (ro ? U.rx : U.ax) + (p.x - k) / z, ry: U.ry, st: $('#arrBody').scrollTop, rh: ro && !caOn() ? geo().rh : 0 }; }, { passive: false });
document.addEventListener('touchmove', e => {
  if (lpHold && e.cancelable) e.preventDefault(); if (!pz || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); const q = pz, p = pzAt(e.touches, q.el), z = q.z * p.d / q.d;
  if (q.ro) { U.rz = clamp(z, zMin(clipOf()), 500); U.rx = Math.max(0, q.b - (p.x - q.k) / U.rz); if (q.rh) U.ry = q.ry - (p.y - q.y) / q.rh; drawRoll(); } else { U.az = clamp(z, .8, AZ1); U.ax = Math.max(0, q.b - p.x / U.az); if (q.el.id === 'lanes') $('#arrBody').scrollTop = q.st - (p.y - q.y); drawArr(); }
}, { passive: false });
for (const v of ['touchend', 'touchcancel']) document.addEventListener(v, () => { if (pz) { pz = null; if (U.view === 'arr') drawArr(); } });

/* ───── 瀏覽器 ───── */
let items = [], projs = [];
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.6l2.3 4.7 5.2.75-3.75 3.65.9 5.15L10 14.4l-4.65 2.45.9-5.15L2.5 8.05l5.2-.75z"/></svg>';
/* 我的最愛只記在這台裝置，所有專案共用 */
const favKey = i => i.kind + '|' + (i.cat0 || i.cat) + '|' + i.n; const FAV = new Set((() => { try { const a = JSON.parse(ls.get('fav')); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; } catch { return []; } })());
function rBrowser(focus) {
  const b = $('#browser'); b.hidden = !U.br; tcSync(); if (!U.br) return;
  const cats = [['inst', '樂器'], ['fx', '效果'], ['loop', '樂句'], ['audio', '音訊'], ['lp', 'LOOP']];
  if (!b.firstChild) b.innerHTML = `<input id="q" type="search" placeholder="搜尋" aria-label="搜尋素材"><div id="cats"></div><div id="list"></div>`;
  $('#cats').innerHTML = cats.map(([k, n]) => `<button data-a="cat" data-v="${k}" class="${U.cat === k && !U.q ? 'on' : ''}">${n}</button>`).join('');
  const mine = [...SAMPLES].filter(([id, s]) => !isBuilt(id) && s.buf).map(([id, s]) => ({ kind: 'audio', cat: '我的音檔', n: s.name, id, beats: s.buf.duration * P.bpm / 60 }));
  const fx = Object.keys(MFX).map(k => ({ kind: 'mfx', cat: 'MIDI 效果', n: MFX[k].n, type: k })).concat(MPRE.map(([n, type, o]) => ({ kind: 'mfx', cat: 'MIDI 效果組合', n, type, o })), Object.keys(FX).map(k => ({ kind: 'fx', cat: '音訊效果', sub: FX[k].sub, n: FX[k].n, type: k }))), all = { inst: [...PRESETS.filter(p => p.cat === '鼓組'), ...PARTS, ...PRESETS.filter(p => p.cat !== '鼓組')], fx, loop: LOOPS, audio: [...mine, ...AUDIO.map(a => a.dur ? { ...a, beats: a.dur * P.bpm / 60 } : a)], lp: LPITEMS };
  /* 我的最愛放在最上面，是同一個音色的另一個入口；分類裡原本的位置不變 */
  const isFav = i => FAV.has(favKey(i)); if (U.cat === 'inst' && !U.q) { const L = all.inst.filter(isFav).map(i => ({ ...i, cat0: i.cat, cat: '我的最愛', sub: '' })); all.inst = [...L, ...all.inst]; }
  items = U.q ? Object.values(all).flat().filter(i => (i.n + i.cat + tx(i.n) + tx(i.cat) + (i.sub ? i.sub + tx(i.sub) : '')).toLowerCase().includes(U.q.toLowerCase())) : all[U.cat]; let c = '';
  const top = U.q ? '' : U.cat === 'audio' ? '<button class="big" data-a="import">匯入音檔…</button>' : '';
  const shut = c => !U.q && U.shut.has(c), cs = [...new Set(items.map(i => i.cat))], many = !U.q && cs.length > 1 ? `<button class="allf" data-a="foldall">${cs.every(shut) ? '全部展開' : '全部收合'}</button>` : '';
  let sb = ''; const hd = (h, key, n, k) => `<${h}><button data-a="fold1" data-v="${esc(key)}" aria-expanded="${!shut(key)}">${ic('play')}${cic(n)}<span>${esc(n)}</span><small>${k}</small></button></${h}>`;
  $('#list').innerHTML = top + many + items.map((it, i) => {
    let h = ''; const sk = it.sub && `${it.cat}/${it.sub}`; if (it.cat !== c) { c = it.cat; sb = ''; h += hd('h4', c, c, items.filter(x => x.cat === c).length); }
    if (shut(c)) return h; if (sk && sk !== sb) { sb = sk; h += hd('h5', sk, it.sub, items.filter(x => x.cat === c && x.sub === it.sub).length); } if (sk && shut(sk)) return h;
    return h + `<div class="it${sk ? ' in' : ''}" data-n="${i}" data-a="item"${hintOf(it)} tabindex="0"><span>${esc(it.n)}</span>${it.lp ? `<small>${it.key ? it.key + ' · ' : ''}${it.bpm}</small>` : ''}${it.kind === 'inst' || it.kind === 'pad' ? `<button class="fv" data-a="fav" aria-pressed="${isFav(it)}" aria-label="${isFav(it) ? '移出我的最愛' : '加入我的最愛'}">${STAR}</button>` : ''}<button data-a="load" aria-label="加入 ${esc(it.n)}">${ic('dub')}</button></div>`;
  }).join('') + (U.q && !items.length ? '<p>找不到符合的項目。</p>' : '');
}
/* 控制列上的 Ori：錄音時幾乎不動，播放時跟著目前位置的速度 */
const oriS = () => { if (U.home) return; const pl = eng.playing, b = pl ? Math.max(0, eng.pos().sp) : 0, rec = eng.rec || P.tracks.some(t => RT(t.id)?.rec); Ori.sync(rec ? 'rec' : pl ? 'play' : Ori.job > 0 || p2m || edBusy ? 'work' : 'idle', pl ? bpmAt(P, b) : P.bpm, b); };
const hintOf = it => { if (it.lp) return ' data-i="LOOP|點名稱會用專案的速度重複試聽。拖到音訊軌或空白處就能使用，速度自動對上專案。右邊是原本的調與速度，調性由電腦判斷，僅供參考。"'; const h = (it.kind === 'fx' ? FX : it.kind === 'mfx' ? MFX : {})[it.type]?.hint; return h ? ` data-i="${it.n}|${h}"` : ''; };
const firstFree = t => { let i = U.slot; if (t.clips[i]) i = t.clips.findIndex(c => !c); if (i < 0) { i = P.scenes.length; addScene(); } return i; };
const addScene = () => { P.scenes.push({ name: '' }); for (const t of P.tracks) t.clips.push(null); };
const addTrack = (type, name, inst) => { const t = mkTrack(type, name || (type === 'midi' ? '電鋼琴' : '音訊'), COLORS[P.tracks.length * 5 % 12], inst); t.clips = P.scenes.map(() => null); P.tracks.push(t); U.tr = t.id; return t; };
/* 換掉一格的聲音，格子名稱跟著換；音量與聲像保留 */
const setPad = (t, i, o) => { const p = t.inst.pads[i]; t.inst.pads[i] = { tu: 0, de: 1, vol: p.vol, pan: p.pan, full: p.full, ...o }; };
/* 鼓組只有 36～51 這 16 個音有聲音。o 記住原本的音高，換回旋律音色時還原；之後改動過的音符就不動 */
const toPads = t => { let k = 0; for (const c of clipsOf(t)) for (const n of c.notes || []) if (n.p < 36 || n.p > 51) { const p = 36 + ((n.p - 36) % 12 + 12) % 12; n.o = { p, o: n.p }; n.p = p; k++; } return k; };
const unPads = t => { for (const c of clipsOf(t)) for (const n of c.notes || []) if (n.o) { if (n.o.p === n.p) n.p = n.o.o; delete n.o; } };
/* 這一軌為什麼沒有聲音：傳回 [原因, 按鈕, 修正方法]；w 為 1 表示是使用者自己關掉的，不主動提醒 */
function quiet(t) {
  const s = eng.strips.get(t.id), r = s.rt, S = t.clips.filter(Boolean), arr = t.arr.length, C = [...clipsOf(t)], solo = anySolo(), gp = grpOf(P, t), run = P.tracks.some(x => RT(x.id).cur), m = eng.listen || 'mix';
  if (t.mute) return { w: 1, m: '這一軌已靜音', b: '取消靜音', f: () => edit(() => t.mute = false) };
  if (gp?.mute) return { w: 1, m: `所屬的群組「${gp.name}」已靜音`, b: '取消靜音', f: () => edit(() => gp.mute = false) };
  if (solo && !t.solo && !gp?.solo) return { w: 1, m: '別的音軌開著獨奏（S），所以這一軌不出聲', b: '取消獨奏', f: () => edit(noSolo) };
  if (t.vol <= -60) return { w: 1, m: '音量推桿在最底', b: '調回 0 dB', f: () => edit(() => t.vol = 0) };
  if (!C.length) return { w: 1, m: '這一軌還沒有任何片段' };
  if (!S.length && t.arr.every(a => a.mu)) return { w: 1, m: '這一軌的片段都停用了', b: '啟用片段', f: () => edit(() => t.arr.forEach(a => delete a.mu)) };
  if (instLibs(t.inst).some(f => !libReady(f))) return { m: '音源還沒載入', b: '重新載入', f: () => heal() };
  const lost = [t.inst?.type === 'sampler' && t.inst.sample, ...(t.inst?.pads || []).map(p => p?.s === 'smp' && p.smp), ...C.map(c => c.sample)].filter(x => x && !SAMPLES.get(x)?.buf);
  if (t.inst?.type === 'sampler' && !t.inst.sample) return { m: '取樣器還沒有放進音檔' };
  if (lost.length && (t.type === 'audio' ? C.every(c => !c.sample || lost.includes(c.sample)) : t.inst.type === 'sampler' || t.inst.pads?.every(p => !p || p.s === 'smp' && lost.includes(p.smp)))) return { m: '找不到這一軌的音檔或錄音，瀏覽器裡沒有保存到', b: '再找一次', f: () => loadSamples() };
  if (t.type === 'midi') {
    const N = C.flatMap(c => (c.notes || []).filter(n => n.s < c.len)); if (!N.length) return { w: 1, m: '片段裡沒有音符' }; if (N.every(n => n.m)) return { m: '片段裡的音符全都停用了', b: '啟用音符', f: () => edit(() => N.forEach(n => delete n.m)) };
    if (isDrum(t) && N.every(n => !t.inst.pads[n.p - 36])) return { m: '音符超出鼓組格子的範圍', b: '對應到鼓組', f: () => edit(() => toPads(t)) };
  }
  if (s.bad) return { m: `播放這一軌時出錯：${s.bad.slice(0, 90)}` };
  if (m === 'arr' && !arr || m === 'ses' && !S.length) return { m: m === 'arr' ? '聆聽範圍是「只聽編曲」，但這一軌只有 Session 片段' : '聆聽範圍是「只聽 Session」，但這一軌只有編曲片段', b: '改成混合播放', f: () => setListen('mix') };
  if (m !== 'arr' && !r.cur && arr && (r.over || m === 'ses') && (U.view === 'arr' || !run)) return { m: m === 'ses' ? '聆聽範圍是「只聽 Session」，編曲片段不出聲' : '被 Session 接管後停住了，編曲片段不出聲', b: '回到編曲', f: () => { if (m === 'ses') setListen('mix'); eng.backToArr(t.id); drawArr(); } };
  if (!arr && !r.cur && !r.q) return { m: '片段在 Session，編曲裡沒有內容。要按片段上的三角形才會播放', b: '播放片段', f: async () => { await ctx.resume(); if (eng.listen === 'arr') setListen('mix'); const i = t.clips.findIndex(Boolean); if (eng.playing) eng.launch(t.id, i); else { RT(t.id).q = { slot: i, at: eng.sp }; play(); } } };
  return null;
}
/* 播放中有音軌因為不明顯的原因無聲時，在播放鍵旁提醒 */
let quietN = 0; const quietChk = () => { const z = $('#bSolo'); if (z) z.hidden = !anySolo(); const b = $('#bQuiet'); if (!b) return; quietN = eng.playing && !U.home ? P.tracks.filter(t => { const q = quiet(t); return q && !q.w; }).length : 0; b.hidden = !quietN; if (quietN) b.textContent = `${quietN} 軌沒聲音`; };
setInterval(() => { if (!document.hidden && typeof eng !== 'undefined') quietChk(); }, 700);
/* 斷音偵測：瀏覽器有提供統計就直接讀，沒有就看音訊時鐘有沒有比真實時間慢下來（每秒取落後量的最小值，避免把正常抖動算進去） */
const BUFS = { low: 'interactive', mid: .02, safe: .08, max: .16 }, BUFA = [.045, .08, .12, .16], bufL = () => clamp(+ls.get('bufL') || 0, 0, 3), bufHint = () => MO.buf === 'auto' ? BUFA[bufL()] : BUFS[MO.buf] ?? .03;
let dropN = 0, dropA = [], dropB = null, dropU = null, dropH = [], dropT = false; const dropAdd = () => {
  dropN++; const n = performance.now(); dropH = dropH.filter(x => n - x < 20000).concat(n); if (dropH.length < 3) return; eng.eco = true; if (dropT) return; dropT = true;
  if (MO.buf === 'max' || MO.buf === 'auto' && bufL() === 3) { toast('緩衝已經是最大，聲音還是斷續。可以關掉幾個效果器，或關閉其他佔用電腦的程式', 7000); return; }
  $('#bDrop').hidden = false; if (MO.buf === 'auto') ls.set('bufL', bufL() + 1); toast('偵測到聲音斷續。按上方的「修正斷音」加大緩衝，下次開啟也會自動套用', 7000);
}; setInterval(() => {
  if (typeof eng === 'undefined' || document.hidden || ctx.state !== 'running') { dropA = []; dropB = dropU = null; return; } dropA.push(performance.now() / 1000 - ctx.currentTime); if (dropA.length < 10) return; const m = Math.min(...dropA), u = ctx.playbackStats?.underrunEvents; dropA = [];
  if (u != null) { if (dropU != null && u > dropU && eng.playing) dropAdd(); dropU = u; } else { if (dropB != null && m - dropB > .012 && m - dropB < 2 && eng.playing) dropAdd(); dropB = m; }
}, 100);
/* 逐軌測試：每軌彈一個音，分別量音源與音軌輸出，找出聲音斷在哪一段。報告不含專案與音軌名稱 */
const errLog = []; addEventListener('error', e => { if (errLog.length < 6) errLog.push(`${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}`); }); addEventListener('unhandledrejection', e => { if (errLog.length < 6) errLog.push('P ' + (e.reason?.message || e.reason)); });
async function probeT(say) {
  const wait = m => new Promise(r => setTimeout(r, m)), f = x => x ? x.toExponential(1) : '0', out = []; await Promise.race([ctx.resume(), wait(1500)]); const was = P.tracks.map(t => { const r = RT(t.id); return `${eng.src(r) || '停'}${r.cur ? r.cur.slot : ''}${r.over ? '接管' : ''}`; }), play = eng.playing, c0 = ctx.currentTime; if (play) eng.stop(); await wait(300);
  out.push(`環境 ${ctx.state} ${ctx.sampleRate} 時鐘${ctx.currentTime > c0 ? '走' : '停'} 效果模組${fxMods.get(ctx)?.ok ? '好' : fxMods.get(ctx)?.bad ? '壞' : '未載'} 聆聽${eng.listen} 輸出${MO.out ? '指定' : '預設'} 播放${play} ${navigator.userAgent.replace(/^.*?\) /, '')}`);
  for (const [i, t] of P.tracks.entries()) {
    say(i); const s = eng.strips.get(t.id), C = [...clipsOf(t)], N = C.flatMap(c => c.notes || []), a = ctx.createAnalyser(), b = new Float32Array(2048); a.fftSize = 2048; let src = 0, dst = 0, h, n, err = ''; s.pre.connect(a);
    try { if (t.type === 'midi') { const p = N.find(n => !n.m)?.p ?? (isDrum(t) ? 36 : 60); h = eng.liveNote(t, s, p, 110); } else { const x = C.map(c => SAMPLES.get(c.sample)?.buf).find(Boolean); if (x) { n = ctx.createBufferSource(); n.buffer = x; n.connect(s.vb); n.start(); } } } catch (e) { err = String(e.message || e).slice(0, 120); }
    for (let k = 0; k < 28; k++) { await wait(20); a.getFloatTimeDomainData(b); for (const v of b) src = Math.max(src, Math.abs(v)); dst = Math.max(dst, s.peak(0), s.peak(1)); } h?.release(ctx.currentTime); try { n?.stop(); } catch { } s.pre.disconnect(a);
    const ps = N.map(n => n.p), miss = C.filter(c => c.sample && !SAMPLES.get(c.sample)?.buf).length + (t.inst?.pads || []).filter(p => p?.s === 'smp' && !SAMPLES.get(p.smp)?.buf).length;
    out.push(`${i + 1} ${t.inst ? t.inst.type + (t.inst.lib ? ':' + t.inst.lib + (instLibs(t.inst).every(libReady) ? '' : '(未載)') : '') : '音訊'} 源${f(src)} 出${f(dst)} ${was[i]} 片${t.clips.filter(Boolean).length}/${t.arr.length} 音${ps.length}${ps.length ? `[${Math.min(...ps)}-${Math.max(...ps)}]` : ''} 量${Math.round(t.vol)}${t.mute ? ' 靜音' : ''}${t.solo ? ' 獨奏' : ''}${t.arm ? ' 預錄' : ''}${miss ? ` 缺檔${miss}` : ''} 效${[...(t.mfx || []), ...t.fx].map(x => x.type + (x.on ? '' : '-')).join('+') || '無'}${Object.keys(t.auto).filter(k => t.auto[k]?.length).map(k => ' 自' + k).join('')}${err || s.bad ? ' 錯:' + (err || s.bad) : ''}`);
  }
  out.push(`主軌 量${Math.round(P.master.vol)} 效${P.master.fx.map(x => x.type + (x.on ? '' : '-')).join('+') || '無'}`); if (errLog.length) out.push('錯誤 ' + errLog.join(' ; ')); return out.join('\n');
}
function quietDlg() {
  let L = []; const row = (t, i) => { const q = L[i] = quiet(t), pk = q ? 0 : Math.max(eng.strips.get(t.id).peak(0), eng.strips.get(t.id).peak(1)); return `<li style="--c:${t.color}"><b>${esc(t.name)}</b><span>${q ? esc(q.m) : eng.playing ? pk > 1e-4 ? '正在出聲' : '設定正常，目前這個位置沒有聲音' : '設定正常'}</span>${q?.b ? `<button type="button" data-qi="${i}">${esc(q.b)}</button>` : ''}</li>`; };
  const pr = dlg('<h3>檢查沒有聲音的音軌</h3><div class="xb"><ul class="qz"></ul><div id="qpR" hidden><p>測試完成。請複製下面的內容回報給網站作者，裡面沒有專案和音軌的名稱。</p><textarea id="qpT" readonly rows="8" translate="no" aria-label="測試結果"></textarea></div></div><div class="row"><button type="button" id="qpB">逐軌測試</button><button class="on" value="ok">完成</button></div>'), ul = $('.qz'), draw = () => { const h = P.tracks.map(row).join(''); if (ul.dataset.h !== h) { ul.dataset.h = h; ul.innerHTML = h; } }; draw();
  $('#qpB').onclick = async e => { const b = e.target, T = $('#qpT'); if (T.value) { T.select(); let ok = false; try { await navigator.clipboard.writeText(T.value); ok = true; } catch { ok = document.execCommand('copy'); } b.textContent = ok ? '已複製' : '請手動複製'; return; } b.disabled = true; try { T.value = await probeT(i => b.textContent = `測試中 ${i + 1}/${P.tracks.length}`); } catch (x) { T.value = '測試中斷 ' + (x.stack || x) + '\n' + errLog.join('\n'); } b.disabled = false; b.textContent = '複製結果'; const R = $('#qpR'); if (R) { R.hidden = false; R.scrollIntoView({ block: 'end' }); } };
  ul.onclick = async e => { const b = e.target.closest('[data-qi]'); if (!b) return; await L[b.dataset.qi]?.f(); draw(); quietChk(); }; const k = setInterval(() => ul.isConnected && $('#dlg').open ? ul.contains(document.activeElement) || draw() : clearInterval(k), 600); return pr;
}
/* 雜音檢查：列出目前專案裡是哪裡造成破音、雜訊或斷音，可以當場關掉或調小 */
let nzSt = null; const nzMark = () => { const r = { sp: eng.pos().sp, listen: eng.listen, cur: {}, over: {} }; for (const t of P.tracks) { const x = RT(t.id); if (x.cur) r.cur[t.id] = x.cur.slot; r.over[t.id] = !!x.over; } nzSt = r; };
function noiseDlg() {
  nzMark(); let o = nzSt; if (!o || !Object.keys(o.cur).length && !P.tracks.some(t => t.arr.some(a => a.start < o.sp + 8 && a.start + a.len > o.sp))) { const i = P.tracks.some(t => t.clips[U.slot]) ? U.slot : P.scenes.findIndex((_, i) => P.tracks.some(t => t.clips[i])); o = { sp: 0, listen: 'mix', cur: {}, over: {} }; if (i >= 0 && !P.tracks.some(t => t.arr.length)) for (const t of P.tracks) { if (t.clips[i]) o.cur[t.id] = i; } }
  const pr = dlg('<h3>雜音檢查</h3><div class="xb"><p id="nzP" role="status">正在檢查剛才播放的那一段，請稍候…</p><ul class="qz nz"></ul><div id="nzR" hidden><p>還是有雜音的話，請複製下面的內容回報給網站作者。裡面沒有專案和音軌的名稱。</p><textarea id="nzT" readonly rows="8" translate="no" aria-label="檢查結果"></textarea></div></div><div class="row"><button type="button" id="nzC" disabled>複製結果</button><button class="on" value="ok">完成</button></div>'), ul = $('.nz'), F = [], all = () => [...P.tracks, ...(P.groups || []), ...P.returns, P.master], add = (t, n, m, b, f, k) => { const i = F.push(f) - 1; ul.insertAdjacentHTML('beforeend', `<li style="--c:${t?.color || 'var(--acc)'}"><b>${n}</b><span>${m}</span>${b ? `<button type="button" data-ni="${i}" data-nk="${k || ''}">${b}</button>` : ''}</li>`); };
  ul.onclick = e => { const b = e.target.closest('[data-ni]'); if (!b) return; F[b.dataset.ni](); for (const x of b.dataset.nk ? ul.querySelectorAll(`[data-nk="${b.dataset.nk}"]`) : [b]) { x.disabled = true; x.textContent = '已調整'; } };
  $('#nzC').onclick = async e => { const T = $('#nzT'); T.select(); let ok = false; try { await navigator.clipboard.writeText(T.value); ok = true; } catch { ok = document.execCommand('copy'); } e.target.textContent = ok ? '已複製' : '請手動複製'; };
  (async () => {
    if (eng.playing) eng.stop(); await loadSamples(); const say = v => { const p = $('#nzP'); if (p) p.textContent = `檢查中 ${Math.round(v * 100)}%`; }, R = await scanNoise(P, { ...o, sr: ctx.sampleRate, sec: 6 }, say); if (!ul.isConnected) return;
    const off = (t, id) => () => edit(() => { const f = all().find(x => x.id === t)?.fx.find(x => x.id === id); if (f) f.on = false; }), nm = t => `${esc(t.name)}`, wk = [];
    if (dropN) add(null, '電腦來不及算', `開啟後聲音斷了 ${dropN} 次，聽起來也會像沙沙聲。`, MO.buf === 'max' ? '' : '加大緩衝', () => { MO.buf = 'max'; saveMO(); toast('重新整理頁面後生效', 6000); });
    if (R.pk > 1) { const d = Math.ceil(R.pk + 1); add(P.master, '主軌太大聲', `疊加後超過上限 ${R.pk.toFixed(1)} dB，會被壓到破音。`, `主軌調低 ${d} dB`, () => edit(() => P.master.vol = Math.max(-60, P.master.vol - d))); }
    for (const x of R.L) { const t = all().find(t => t.id === x.t), n = `${nm(t)}・${FX[x.type].n}`, g = x.pk - x.pk0, bp = x.type === 'board' && t.fx.find(f => f.id === x.id)?.p, dr = bp ? [['o1', '過載'], ['f1', '法茲']].filter(([k]) => bp[k] === 'on') : []; if (dr.length) add(t, n, `「${dr.map(d => d[1]).join('、')}」踏板開著，這是破音效果，和弦與鼓經過時會沙沙破破。`, '關掉破音踏板', () => edit(() => { const f = all().find(q => q.id === x.t)?.fx.find(q => q.id === x.id); if (f) f.p.o1 = f.p.f1 = 'off'; })); else if (/^(eq|eq8|deq)$/.test(x.type) && g > 2 && (R.pk > 0 || x.pk > 3)) { const d = Math.ceil(g), sh = x.type === 'eq'; add(t, n, `等化器把音量推高了 ${g.toFixed(0)} dB，疊起來容易讓主軌破音。`, sh ? `這一軌調低 ${d} dB` : `輸出調低 ${d} dB`, () => edit(() => { const q = all().find(q => q.id === x.t), f = q?.fx.find(f => f.id === x.id); if (!f) return; if (sh) q.vol = Math.max(-60, q.vol - d); else f.p.out = Math.max(-24, f.p.out - d); })); } else if (x.add) add(t, n, SCBY[x.type] ? '這台本來就會加入破音或雜訊，是沙沙聲的來源之一。' : '聲音在這裡開始失真，可能是進來的音量太大。', '關閉', off(x.t, x.id), x.id); else if (x.pk > 3 && g > 3) add(t, n, `讓音量多了 ${g.toFixed(0)} dB，後面容易破音。`, '關閉', off(x.t, x.id), x.id); }
    for (const t of all()) for (const f of t.fx) if (f.on && FX[f.type].wk) wk.push([t, f]);
    for (const [t, f] of wk) add(t, `${nm(t)}・${FX[f.type].n}`, '這台會讓整首歌改用較容易斷音的方式運算。', '關閉', off(t.id, f.id), f.id);
    $('#nzP').textContent = F.length ? '找到以下可能的原因。可以一項一項關掉，再播放聽聽看。' : '這一段沒有找到破音、雜訊或斷音。如果播放時還是有雜音，請把下面的結果回報給網站作者。';
    const c1 = ctx.playbackStats, T = [`環境 ${ctx.sampleRate} 緩衝${MO.buf}/${bufL()} 基本延遲${Math.round((ctx.baseLatency || 0) * 1000)} 輸出延遲${Math.round((ctx.outputLatency || 0) * 1000)} 斷${dropN}${c1 ? `/${c1.underrunEvents}` : ''} 省電${eng.eco ? 1 : 0} 核心${navigator.hardwareConcurrency} 記憶體${navigator.deviceMemory || '?'} 快取${NOTES.size}/${Math.round(nbSize / 1e6)} 負擔${R.load.toFixed(0)}% ${navigator.userAgent.replace(/^.*?\) /, '')}`, `主軌 峰${R.pk.toFixed(1)} 失真${R.dist.toFixed(0)} 量${P.master.vol.toFixed(1)} 速度${P.bpm} 位置${o.sp.toFixed(1)} ${o.listen} Session${Object.keys(o.cur).length}`];
    all().forEach((t, i) => T.push(`${i + 1} ${t.inst ? t.inst.type + (t.inst.lib ? ':' + t.inst.lib : '') : t.type === 'audio' ? '音訊' : '匯流'} 量${(t.vol ?? 0).toFixed(1)}${t.mute ? ' 靜音' : ''}${t.sp?.on ? ' 空間' : ''}${t.mfx?.some(f => f.on) ? ' M' + t.mfx.filter(f => f.on).map(f => f.type).join('+') : ''}${t.sends?.some(Boolean) ? ' 送' + t.sends.map(v => v.toFixed(2)).join('/') : ''}${t.fx.map(f => { const x = R.L.find(x => x.id === f.id), p = {}, D = fxDef(f.type); for (const k in f.p) if (JSON.stringify(f.p[k]) !== JSON.stringify(D[k])) p[k] = typeof f.p[k] === 'number' ? +f.p[k].toPrecision(3) : f.p[k]; return `\n  ${f.type}${f.on ? '' : '(關)'}${x ? ` 峰${x.pk0.toFixed(0)}→${x.pk.toFixed(0)} 失真${x.r.toFixed(0)}` : ''} ${JSON.stringify(p).replace(/"/g, '').slice(0, 260)}`; }).join('')}${Object.keys(t.auto || {}).filter(k => t.auto[k]?.length).map(k => ' 自' + k.replace(/:.*?:/, ':')).join('')}`)); if (R.bad.length || errLog.length) T.push('錯誤 ' + [...R.bad, ...errLog].join(' ; '));
    $('#nzT').value = T.join('\n'); $('#nzR').hidden = false; $('#nzC').disabled = false;
  })().catch(e => { const p = $('#nzP'); if (p) p.textContent = '檢查中斷：' + (e?.message || e); }); return pr;
}
async function loadItem(it, at = {}) {
  if (isPh() && U.br) { U.br = false; U.min = true; rBar(); rBrowser(); }
  pvStop(); endAud();
  if (it.kind === 'audio' && isBuilt(it.id) && !await needLib([HIT[it.id]?.f], it.id) && HIT[it.id]) return; if (it.kind === 'pad' && HIT[it.pad.smp] && !await needLib([HIT[it.pad.smp].f])) return; if (it.kind === 'inst') await needLib(instLibs(it.make()));
  let t = T(at.tr || U.tr);
  if (it.kind === 'pad' || it.kind === 'audio' && at.pad != null) {
    if (t?.inst?.type !== 'drum') return toast('請先選取鼓組音軌，再放進打擊墊'); const i = at.pad ?? U.pad;
    edit(() => { setPad(t, i, it.kind === 'pad' ? { ...it.pad, n: it.n } : { s: 'smp', smp: it.id, n: it.n }); U.pad = i; U.tr = t.id; U.det = 'dev'; U.min = false; }); ctx.resume(); eng.noteOn(t, 36 + i, 100)?.off(); return;
  }
  if (it.kind === 'fx') { if (!t) return; const n = at.pos ?? t.fx.length; edit(() => { t.fx.splice(n, 0, mkFx(it.type, it.type === 'env' && t.type !== 'midi' ? { trig: 'audio' } : {})); U.tr = t.id; U.det = 'dev'; U.min = false; }); seeFx('', n); return; }
  if (it.kind === 'mfx') { if (t?.type !== 'midi') return toast('MIDI 效果只能放在 MIDI 軌'); const n = at.pos ?? t.mfx?.length ?? 0; edit(() => { t.mfx ||= []; t.mfx.splice(n, 0, mkMfx(it.type, it.o)); U.tr = t.id; U.det = 'dev'; U.min = false; }); seeFx('m', n); return; }
  edit(() => {
    if (it.kind === 'inst') { if (at.blank || t?.type !== 'midi') t = addTrack('midi', it.n, it.make()); else { const was = isDrum(t); t.inst = it.make(); if (isDrum(t)) { if (!was && toPads(t)) toast('原本的音符已對應到鼓組的 16 個格子；換回旋律音色時會還原', 5000); } else if (was) unPads(t); if (!t.named) t.name = it.n; }   /* 只有自己改過名的音軌才保留原名 */ U.tr = t.id; U.det = 'dev'; U.min = false; return; }
    const isA = it.kind === 'audio';
    if (isA && t?.inst?.type === 'sampler' && at.slot == null && at.beat == null) { t.inst.sample = it.id; U.det = 'dev'; return; }
    const ok = x => x && (isA ? x.type === 'audio' : x.type === 'midi' && (x.inst.type === 'drum') === it.drum);
    if (at.blank || !ok(t)) { t = at.blank ? null : P.tracks.find(ok); t ||= addTrack(isA ? 'audio' : 'midi', isA ? '音訊' : it.drum ? '鼓組' : '電鋼琴', it.drum ? PRESETS.find(p => p.n === '經典電子鼓').make() : null); at.slot = at.slot != null && !t.clips[at.slot] ? at.slot : null; }
    const c = isA ? it.clip || it.lp && lpClip(it, P.songKey) || (it.dur ? { ...audioClip(it.id, it.n, it.beats), len: Math.max(1, Math.ceil(it.beats - .01)), warp: 'raw' } : audioClip(it.id, it.n, it.beats)) : it.drum || it.raw ? it.make() : loopInKey(it.make(), P.songKey); U.tr = t.id; U.det = 'clip'; U.min = false;
    if (at.beat != null) { const a = { id: uid(), start: at.beat, len: c.len, off: 0, clip: c }; placeClip(t, a); pickArr(t, a.id); } else { const i = at.slot ?? firstFree(t); t.clips[i] = c; U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; } fitRoll();
  }, () => { renderAll(); drawAll(); });
}
/* 試聽：用選取音軌的效果、音量與傳送播放，聽到的就是載入後的聲音。之後彈鍵盤也會用這個音色，直到點別處或載入 */
let pv = {}, aud = null; const endAud = () => { if (!aud) return; aud = null; [...held.keys()].forEach(off); rKeys(); };
/* 試聽一律是原本的音色：不經過所選音軌與主軌的任何效果，只沿用音軌的音量 */
const pvTrack = (it, inst) => { const t = T(U.tr), ok = t?.type === (it.kind === 'audio' ? 'audio' : 'midi'); return { id: 'pv', type: ok ? t.type : 'midi', name: `試聽 ${it.n}`, inst, vol: ok ? t.vol : -6, pan: 0, sends: [0, 0], sp: null, fx: [], mfx: [], clips: [], arr: [] }; };
function pvStrip(f) {
  if (!pv.s) { const s = pv.s = new Strip(eng, 'pv'); s.an.connect(eng.strips.get(P.master.id).vol); }
  pv.s.sync(f, true); return pv.s;
}
/* 實錄樂器用它本來的音域試聽 */
const libNotes = i => { const z = i.type === 'multi' && LIB[i.lib].z, m = z ? Math.round((z[0][0] + z[z.length - 1][0]) / 2 / 12 - 5.4) * 12 : 0; return [62 + m, 65 + m, 69 + m]; };
/* 樂句沒有自己的音色，試聽時依種類用最經典的樂器 */
const LOOPV = { 鼓組節奏: '經典電子鼓', 過門: '經典電子鼓', 貝斯線: '實錄爵士貝斯' }, loopInst = it => PRESETS.find(p => p.n === (LOOPV[it.cat] || '實錄平台鋼琴')).make();
/* 試聽會一直重複，直到再點一次、點別的地方、載入，或按 Esc */
const pvSame = (a, b) => a && b && a.kind === b.kind && a.n === b.n && a.id === b.id;
function pvStop() { pv.no = (pv.no || 0) + 1; clearInterval(pv.tm); pv.it = null; pv.s?.kill(); pv.s = null; pv.xs?.forEach(s => s.kill()); pv.xs = null; $$('.it.pv').forEach(x => x.classList.remove('pv')); $$('.gnv.on').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); }
/* fire(t) 排一輪，每 per 秒一次。背景分頁的計時器一秒才跑一次，所以提早 1.2 秒排 */
function pvLoop(s, per, fire) { let nx = ctx.currentTime + .06; const go = () => { if (pv.s !== s) return; if (nx < ctx.currentTime) nx = ctx.currentTime + .05; while (nx < ctx.currentTime + 1.2) { fire(nx); nx += per; } }; go(); pv.tm = setInterval(go, 100); }
async function preview(it, el) {
  if (pvSame(pv.it, it)) return pvStop(); pvStop(); endAud(); if (!['inst', 'pad', 'audio', 'loop'].includes(it.kind)) return; const no = pv.no; pv.it = it; el?.classList.add('pv');
  await ctx.resume(); if (pv.no !== no) return; if (!eng.strips.get(P.master.id)) return pvStop(); const spb = 60 / P.bpm, bars = (sec, min) => Math.max(min, Math.ceil(sec / spb - .01)) * spb;
  const need = it.kind === 'audio' ? isBuilt(it.id) ? [HIT[it.id]?.f] : null : it.kind === 'inst' ? instLibs(it.make()) : it.kind === 'loop' ? instLibs(loopInst(it)) : HIT[it.pad.smp] ? [HIT[it.pad.smp].f] : null; if (need) { const ok = await needLib(need, it.kind === 'audio' ? it.id : undefined); if (pv.no !== no) return; if (ok === false) return pvStop(); }
  /* 每拍排一次音符，換速度或停止都能馬上生效；音高跟著曲子目前的調 */
  if (it.kind === 'loop') { const f = { ...pvTrack(it, loopInst(it)), vol: -6, pan: 0, sends: [0, 0], sp: null, fx: [], mfx: [] }, s = pvStrip(f), c = it.drum ? it.make() : loopInKey(it.make(), P.songKey); let b = 0; return pvLoop(s, spb, t => { for (const n of c.notes) if (n.s >= b - EPS && n.s < b + 1 - EPS) { const on = t + (n.s - b) * spb; s.note(f, n.p, n.v, on, on + n.d * spb); } b = (b + 1) % c.len; }); }
  if (it.kind === 'pad') { const pads = []; pads[0] = { vol: 0, pan: 0, ...it.pad }; const f = pvTrack(it, { type: 'drum', pads }), s = pvStrip(f); return pvLoop(s, bars(SAMPLES.get(it.pad.smp)?.buf?.duration || 0, 2), t => s.note(f, 36, 105, t, null)); }
  if (it.kind === 'audio') { const s = pvStrip(pvTrack(it, null)), b = SAMPLES.get(it.id)?.buf; if (!b) return pvStop(); if (it.lp) return pvLoop(s, it.beats * spb, t => eng.startSrc(s, lpClip(it, P.songKey), 0, t, 'pv', spb, 99)); return pvLoop(s, Math.max(.25, b.duration), t => eng.startSrc(s, { ...audioClip(it.id, '', it.beats), warp: 'raw' }, 0, t, 'pv', 1, 99)); }
  const inst = it.make(), f = pvTrack(it, inst), s = pvStrip(f); aud = { it, inst, tr: U.tr }; rKeys();
  if (inst.type === 'drum') { const N = beat({ 36: 'X..x..x.', 38: '....X...', 42: 'x.x.x.x.' }); return pvLoop(s, 2 * spb, t => { for (const n of N) s.note(f, n.p, n.v, t + n.s * spb, t + n.s * spb + .1); }); }
  const N = ((it.cat0 || it.cat) === '貝斯' ? [38, 38, 41] : libNotes(inst)).map((p, i) => [p, i * (inst.type === 'multi' ? .24 : .16), inst.type === 'multi' ? 1.5 : (it.cat0 || it.cat) === '鋪底' || (it.cat0 || it.cat) === '弦樂' && inst.type === 'bow' && inst.p.a > .05 ? 1.8 : i * .16 + (inst.type === 'pluck' ? 1.2 : .3)]);
  pvLoop(s, bars(Math.max(...N.map(n => n[2])) + .25, 2), t => { for (const [p, on, off] of N) s.note(f, p, 100, t + on, t + off); });
}
/* 點其他地方就停。觸控用 click 判斷，手指捲動清單時不會停；拉清單的捲軸也不算 */
let pvTouch = false; const pvOut = e => { if (!pv.it || pv.it.gen && e.target.closest?.('.gnl')) return; const el = e.target, it = el.closest?.('.it'); if (it && pvSame(items[it.dataset.n], pv.it) || e.type === 'pointerdown' && el.closest?.('#browser') && e.offsetX > el.clientWidth && el.scrollHeight > el.clientHeight) return; pvStop(); };
document.addEventListener('pointerdown', e => { pvTouch = e.pointerType === 'touch'; if (!pvTouch) pvOut(e); }, true); document.addEventListener('click', e => { if (pvTouch) pvOut(e); }, true);
/* 彈一個音：試聽中的音色用試聽軌，其餘用音軌本身，兩者都經過效果器 */
/* 編輯音符時的試聽：響到音符的長度為止（最長 2 秒），提早放開就提早停。走現場彈奏的路徑，但不會被錄進去 */
const tapN = (t, p, v, beats = 0) => { const s = eng.strips.get(t.id); if (!s) return () => { }; ctx.resume(); const h = eng.liveNote(s.eff || t, s, p, v), b = ctx.currentTime; let k = setTimeout(() => off(), clamp(beats * 60 / P.bpm, .25, 2) * 1000); const off = () => { if (!k) return; clearTimeout(k); k = 0; h?.release(Math.max(ctx.currentTime, b + .25)); }; return off; };
const playN = (t, p, v) => { if (t.id !== 'pv') return eng.noteOn(t, p, v); const s = pvStrip(t), h = eng.liveNote(t, s, p, v), b = ctx.currentTime; return { p, off: () => h?.release(Math.max(ctx.currentTime, b + .12)) }; };

/* 真正的彈奏（鍵盤、琴鍵、打擊墊、MIDI 樂器）另外記下來，供「找回剛才的彈奏」使用 */
const RC = new Recall(), rcRun = () => eng.playing ? eng.t0 : 0, playR = (t, p, v) => {
  const h = playN(t, p, v); if (!h || t.id === 'pv' || t.type !== 'midi' || h.at?.early) return h; const n = RC.on({ tr: t.id, p, v, at: h.at, run: rcRun() }, ctx.currentTime); rcBtn(); return { ...h, off() { h.off(); RC.off(n, ctx.currentTime, rcGb(n)); } };
}, rcGb = n => n.run && n.run === rcRun() ? eng.pos().gb : n.at.gb + (ctx.currentTime - n.t0) * eng.bpm / 60, rcBtn = () => $('#bCap')?.classList.toggle('rdy', RC.L.length > 0);

/* ───── 麥克風 ───── */
let mic; const MO = Object.assign({ dev: '', mon: false, off: 0, proc: false, ch: '', mi: 'off', mo: 'off', mt: 'sel', out: '', buf: 'auto' }, (() => { try { return JSON.parse(ls.get('mic')) || {}; } catch { return {}; } })()); if (MO.bv !== 1) { if (MO.buf === 'mid') MO.buf = 'auto'; MO.bv = 1; } let countIn = ls.get('countin') ?? (ls.get('count') === '0' ? '0' : 'b1');
const saveMO = () => ls.set('mic', JSON.stringify(MO)), audioArm = () => P.tracks.filter(t => t.type === 'audio' && t.arm);
/* 開著監聽的音訊軌。只在這次開啟期間有效，不存進專案，免得下次打開突然出聲。MO.mon 記住上次的選擇，預備錄音時沿用 */
const MON = new Set(), monB = t => t.type !== 'audio' ? '' : `<button class="monb ${MON.has(t.id) ? 'on' : ''}" data-a="mon" data-t="${t.id}" aria-label="監聽" aria-pressed="${MON.has(t.id)}" data-i="監聽|亮起時，從喇叭或耳機即時聽到麥克風的聲音，會經過這一軌的效果；不亮時只錄音、不出聲。請戴耳機，否則會產生回授尖叫。">I</button>`;
async function micOpen() {
  if (!Mic.supported) { toast('這個瀏覽器或檢視不提供麥克風'); return false; }
  try { await ctx.resume(); await mic.open(); if (audioArm().length || MON.size) micSync(); return true; } catch (e) { if (MON.size) { MON.clear(); renderAll(); } toast({ NotAllowedError: '沒有取得麥克風權限。如果剛按了允許，頁面重新載入後再試一次；如果仍然不行，請在瀏覽器的網站設定裡允許麥克風', NotFoundError: '找不到麥克風，請確認已接上裝置', NotReadableError: '麥克風正被其他程式使用' }[e.name] || '無法開啟麥克風：' + e.message, 6000); return false; }
}
/* 設定裡的裝置選項 */
let midi = null, micTest = false, devT = 0; const devMsg = { midi: '', out: '' }, MIDIBLOCK = '目前開啟網頁的環境不開放 MIDI 裝置，所以無法連接。這是檢視環境的限制，不是樂器或接線的問題', OUTBLOCK = '目前開啟網頁的環境不開放選擇輸出裝置。請改在電腦或手機的聲音設定切換喇叭、耳機或錄音介面';
const devName = (d, i, n) => [esc(d.deviceId || d.id), esc(window.BTX?.label(d) || d.label || d.name || `${n} ${i + 1}`)];
/* 已選但目前沒接上的裝置也列出來，不會無聲換掉 */
const devOpt = (L, v, keep) => opt(keep.includes(v) || L.some(x => x[0] === esc(v)) ? L : [...L, [esc(v), '（目前未連接）']], esc(v));
async function rDevs() {
  if (!$('#setDev')) return; const all = (await navigator.mediaDevices?.enumerateDevices?.().catch(() => []) || []).filter(d => d.deviceId && !/^(default|communications)$/.test(d.deviceId)), el = $('#setDev'); if (!el) return; const foc = focKeep(el), at = el.contains(document.activeElement) && document.activeElement.id, ai = all.filter(d => d.kind === 'audioinput').map((d, i) => devName(d, i, '麥克風')), ao = all.filter(d => d.kind === 'audiooutput').map((d, i) => devName(d, i, '輸出裝置'));
  const mb = devMsg.midi || (!Midi.supported ? '這個瀏覽器不支援 MIDI 裝置。電腦版 Chrome、Edge 與 Firefox 支援，Safari 不支援' : policyBlocks('midi') ? MIDIBLOCK : ''), ob = !ctx.setSinkId ? '這個瀏覽器不能在網頁裡選擇輸出裝置。請改在電腦或手機的聲音設定切換' : devMsg.out || (policyBlocks('speaker-selection') ? OUTBLOCK : ''), M = midi.acc;
  el.innerHTML = `<h4>聲音輸入</h4><div class="sets"><label for="sIn">錄音設備</label><select id="sIn" data-c="sin">${devOpt([['', window.BTX?.auto() || '系統預設'], ...ai], MO.dev, [''])}</select><label for="sCh">輸入聲道</label><select id="sCh" data-c="sch">${opt([['', '全部混合成單聲道'], ['1', '只用輸入 1（左）'], ['2', '只用輸入 2（右）']], MO.ch)}</select><label for="sPr">降噪</label><span><input id="sPr" type="checkbox" data-c="spr" ${MO.proc ? 'checked' : ''}><small>用喇叭錄人聲時開啟，錄樂器時關閉</small></span><button type="button" data-a="devtest" class="${micTest ? 'on' : ''}">${micTest ? '停止測試' : '偵測並測試'}</button><div class="inm" role="img" aria-label="輸入音量"><u id="setL"></u></div></div>${ai.length ? '' : '<p>按「偵測並測試」並允許使用麥克風後，才會列出接上的設備。</p>'}${window.BTX?.micUi() || ''}
  <h4>聲音輸出</h4>${ob ? `<p class="bad">${ob}。</p>` : `<div class="sets"><label for="sOut">播放設備</label><select id="sOut" data-c="sout">${devOpt([['', '系統預設'], ...ao], MO.out, [''])}</select></div>${ao.length ? '' : '<p>允許使用麥克風後，瀏覽器才會列出播放設備。</p>'}`}
  <div class="sets"><label for="sBuf">音訊緩衝</label><select id="sBuf" data-c="sbuf">${opt([['auto', '自動：有斷音就加大（建議）'], ['low', '小：彈奏反應最快'], ['mid', '中：兼顧反應與穩定'], ['safe', '大：不容易有雜音'], ['max', '最大：最穩定，彈奏會慢半拍']], MO.buf)}</select></div><p>播放或彈奏時有斷續、爆音，就選大一級。重新載入網頁後生效。<span id="dropN">${dropN ? `這次已偵測到 ${dropN} 次中斷` : ''}</span></p>
  <h4>外接樂器（MIDI）</h4>${mb ? `<p class="bad">${esc(mb)}。</p>` : !M && !midi.ins.length ? '<div class="sets"><button type="button" data-a="midion" style="grid-column:1/-1">連接 MIDI 裝置</button></div><p>接上 MIDI 鍵盤、打擊板或合成器後按下連接，瀏覽器會詢問權限。</p>' : `<div class="sets"><label for="mIn">MIDI 輸入</label><select id="mIn" data-c="mi">${devOpt([['off', '不使用'], ['all', '全部裝置'], ...midi.ins.map((d, i) => devName(d, i, 'MIDI'))], MO.mi, ['off', 'all'])}</select><label for="mOut">MIDI 輸出</label><select id="mOut" data-c="mo">${devOpt([['off', '不使用'], ...midi.outs.map((d, i) => devName(d, i, 'MIDI'))], MO.mo, ['off'])}</select><label for="mT">送出內容</label><select id="mT" data-c="mt">${opt([['sel', '選取的音軌（頻道 1）'], ['all', '全部 MIDI 軌（每軌一個頻道）']], MO.mt)}</select></div><p id="midiL">${midi.ins.length ? `已連接 ${midi.ins.length} 個輸入。彈一下樂器，這裡會顯示收到的音` : '沒有找到 MIDI 輸入。接上樂器後會自動出現'}</p>`}${window.BTX?.midiUi() || ''}${mb ? '' : '<div class="sets"><button type="button" data-a="mmap" style="grid-column:1/-1">MIDI 旋鈕對應</button></div>'}
  <p>網頁無法載入 VST、AU 等外掛程式，這是瀏覽器的限制。</p>`; if (at) $('#' + at)?.focus({ preventScroll: true }); else foc();
}
const midiInit = async () => { midi = eng.midi = new Midi(ctx, MO, { on: (k, p, v) => on(k, p, v), off: k => off(k), cc: mmGot, change: () => { rDevs(); if (FPS.mmP) rMm(); if (DAPP && U.home) Start.devs(); }, chan: id => { const L = P.tracks.filter(t => t.type === 'midi'), t = L.find(t => t.id === id); if (!t || t.mute || grpOf(P, t)?.mute || anySolo() && !t.solo && !grpOf(P, t)?.solo) return -1; if (MO.mt !== 'all') return id === U.tr ? 0 : -1; const i = L.indexOf(t) % 15; return t.inst.type === 'drum' ? 9 : i + (i > 8); } });
  navigator.mediaDevices?.addEventListener?.('devicechange', () => { rDevs(); if (DAPP && U.home) Start.devs(); }); if (MO.out && ctx.setSinkId) ctx.setSinkId(MO.out).catch(() => { });
  window.BTX?.init({ midi, mic, MO, saveMO, rDevs, idle: () => !mic.busy && !P.tracks.some(t => RT(t.id)?.rec || RT(t.id)?.aa), disarm: () => { MON.clear(); audioArm().forEach(t => t.arm = false); micSync(); renderAll(); } });
  if ((MO.mi !== 'off' || MO.mo !== 'off') && MO.wm !== false && Midi.supported) try { if ((await navigator.permissions.query({ name: 'midi' })).state === 'granted') await midi.open(); } catch { } };
/* 沒有音訊軌預備錄音時就關掉麥克風 */
function micSync() { if (!mic) return; for (const id of MON) if (trk(id)?.type !== 'audio') MON.delete(id); if (!audioArm().length && !MON.size && mic.on && !micTest && !P.tracks.some(t => RT(t.id)?.rec || RT(t.id)?.aa)) mic.close(); mic.route(mic.on ? [...MON].map(id => eng.strips.get(id)).filter(Boolean) : []); const b = $('#bMic'); if (b) b.hidden = !mic.on; }
function micCard(t) {
  const live = mic?.on && (t.arm || MON.has(t.id)); return `<div class="dev"><header><span data-i="音訊輸入|預備錄音後，按空格子的圓點錄成片段，或按控制列的編曲錄音，直接錄進時間軸。">音訊輸入</span>${live ? '<b class="live">麥克風開啟</b>' : ''}</header>${live ? `<div style="padding:8px;display:flex;gap:12px"><div style="display:flex;flex-direction:column;gap:7px;width:190px"><select id="micDev" data-c="micdev" aria-label="輸入裝置">${opt([['', window.BTX?.auto() || '預設麥克風'], ...mic.devs.filter(d => d.deviceId !== 'default').map((d, i) => [esc(d.deviceId), esc(window.BTX?.label(d) || d.label || '麥克風 ' + (i + 1))])], esc(MO.dev))}</select><div class="inm" role="img" aria-label="輸入音量"><u id="micL"></u></div><label class="ck" data-i="監聽|從喇叭聽到自己的聲音，會經過這一軌的效果。請戴耳機，否則會產生回授尖叫。"><input type="checkbox" id="micMon" data-c="micmon" data-t="${t.id}" ${MON.has(t.id) ? 'checked' : ''}>監聽（請戴耳機）</label><label class="ck" data-i="降噪與消除回音|適合用喇叭錄人聲。錄樂器時關閉，音質較完整。"><input type="checkbox" id="micProc" data-c="micproc" ${MO.proc ? 'checked' : ''}>降噪與消除回音</label></div>${knob('dev', { n: '延遲補償', min: -200, max: 400, def: 0, st: 1, u: 'ms', get: () => MO.off, set: v => { MO.off = v; saveMO(); }, i: '延遲補償|瀏覽器回報的延遲已自動扣除。錄音聽起來仍偏晚就調高，偏早就調低，下一次錄音生效。' })}</div>` : `<div style="padding:14px;width:230px;line-height:1.6"><button class="on" data-a="arm" data-t="${t.id}" style="width:100%;min-height:34px">開啟麥克風</button><p style="margin:10px 0 0;color:var(--dim)">瀏覽器會詢問權限。聲音只留在這個瀏覽器，不會上傳。</p></div>`}</div>`;
}

/* ───── 音量表與靜音鈕 ───── */
const meter = t => `<div class="meter" data-i="音量表|左邊是左聲道，右邊是右聲道。">${[0, 1].map(c => `<u data-m="${t.id}" data-ch="${c}"></u>`).join('')}</div>`;
/* 推桿、數字與音量條共用同一套刻度：推桿停在哪個數字旁，就是那個 dB。--cap 是推桿帽的高度，刻度對到帽子的中線 */
const mY = v => `calc(${v.toFixed(4)} * (100% - var(--cap)) + ${(Math.min(1, v / .1) / 2).toFixed(3)} * var(--cap))`, mP = d => `bottom:calc(${d <= -60 ? 0 : db2pos(d).toFixed(4)} * (100% - var(--cap)) + var(--cap) / 2)`;
const MTL = [12, 6, 0, -10, -20, -30, -40, -60].map(d => `<b class="${[6, -10, -30, -40].includes(d) ? 'm' : ''}${d ? '' : ' z'}" style="${mP(d)}">${d > 0 ? '+' + d : d}</b>`).join('') + [12, 9, 6, 3, 0, -3, -6, -10, -15, -20, -25, -30, -40, -50, -60].map(d => `<s style="${mP(d)}"></s>`).join('');
const FTK = [12, 9, 6, 3, 0, -3, -6, -9, -12, -16, -20, -25, -30, -40, -60].map(d => `<s class="${d ? d % 6 ? '' : 'l' : 'z'}" style="--p:${d <= -60 ? 0 : db2pos(d).toFixed(4)}"></s>`).join('');
/* 峰值：每軌記住播放以來最大的音量 max，以及兩聲道暫留的橫線 h */
const PKS = new Map(), pkOf = id => { let k = PKS.get(id); if (!k) PKS.set(id, k = { max: 0, h: [0, 0], t: [0, 0] }); return k; }, pkDb = v => v > 1e-3 ? 20 * Math.log10(v) : -60;
const pkTxt = id => fv(pkDb(pkOf(id).max)), pkCls = id => { const d = pkDb(pkOf(id).max); return d >= 0 ? 'over' : d >= -6 ? 'hot' : ''; };
const meterS = t => `<div class="mtl" aria-hidden="true">${MTL}</div><div class="mtr" data-i="音量條|左邊是左聲道，右邊是右聲道，橫線是剛才的最大音量。超過 0 dB 可能會失真。">${[0, 1].map(c => `<u data-m="${t.id}" data-ch="${c}" data-w="1"></u><em></em>`).join('')}</div>`;
const muteB = t => `<button class="mute ${t.mute ? 'on' : ''}" data-a="mute" data-t="${t.id}" aria-label="靜音" aria-pressed="${!!t.mute}" data-i="靜音|按下後這一軌不出聲，再按一次恢復。">M</button>`;

/* ───── Session ───── */
const mixer = (t, k) => `<div class="mix"><div class="snd">${(t.sends || []).map((v, i) => knob('mix', { n: 'AB'[i], min: 0, max: 1, def: 0, get: () => t.sends[i], set: x => t.sends[i] = x, u: '%', i: `傳送 ${'AB'[i]}|送到「${P.returns[i].name}」回送軌的量。` }, 's')).join('')}${knob('mix', panQ(t), 's')}</div>
    <div class="vb2"><output data-db="${t.id}" aria-label="音量" data-i="音量|推桿目前的位置，單位是 dB。">${fv(t.vol)}</output><button data-a="pkr" data-t="${t.id}" data-pk="${t.id}" class="${pkCls(t.id)}" aria-label="峰值 ${pkTxt(t.id)}，按下歸零" data-i="峰值|播放到現在最大的音量。黃色是接近上限，紅色是超過 0 dB。點一下重新計算。">${pkTxt(t.id)}</button></div>
    <div class="f"><div class="fw"><div class="ftk" aria-hidden="true">${FTK}</div>${knob('mix', volQ(t), 'fader')}</div>${meterS(t)}</div>${k === 'm' ? '' : `<div class="msr"><button class="act ${t.mute ? '' : 'on'}" data-a="mute" data-t="${t.id}" aria-pressed="${!t.mute}" data-i="音軌開關|關閉時這一軌靜音。">${k === 't' ? P.tracks.indexOf(t) + 1 : '開'}</button>${muteB(t)}${k === 't' || k === 'g' ? `<button class="solo ${t.solo ? 'on' : ''}" data-a="solo" data-t="${t.id}" aria-label="獨奏" data-i="獨奏|只聽這一軌。">S</button>` : ''}${k === 't' ? `<button class="armb ${t.arm ? 'on' : ''}" data-a="arm" data-t="${t.id}" aria-label="預備錄音" data-i="預備錄音|開啟後，MIDI 軌由鍵盤彈奏，音訊軌會開啟麥克風；空格子會變成錄音鈕。">${ic('rec')}</button>${monB(t)}` : ''}</div>`}</div>`;
function rSession() {
  const el = $('#session'); if (U.view !== 'session') return; KN.mix = []; el.classList.toggle('nomix', !U.mix); const sx = el.scrollLeft, sy = el.scrollTop;
  const col = t => `<div class="col ${t.type === 'audio' ? 'aud ' : ''}${U.tr === t.id ? 'sel' : ''}" data-t="${t.id}" style="--c:${t.color}"><button class="chead" data-a="seltr" data-t="${t.id}" data-i="音軌|點選後在下方看裝置，左右拖曳可移動位置。拖入音色或效果可直接載入，右鍵或長按有更多選項。">${esc(t.name)}</button>${P.scenes.map((s, i) => { const c = t.clips[i]; return `<div class="slot ${c ? 'has' : t.arm ? 'arm' : ''} ${c && LOST.has(c.sample) ? 'lost' : ''} ${U.ref?.k === 's' && U.ref.tr === t.id && U.ref.slot === i || (!U.ref && U.tr === t.id && U.slot === i) || c && U.ss.has(t.id + '/' + i) ? 'sel' : ''}" data-a="slot" data-t="${t.id}" data-s="${i}" ${c?.color ? `style="--c:${c.color}"` : ''} data-i="${c ? '片段|按三角形啟動，播放中再按一次會在這一輪循環結束後停止。點名稱編輯，拖曳可搬到別的格子。按住片段再按 Tab，可以帶到編曲視圖放置。按住 Shift 點選可以複選，再一起拖曳。' : '空格子|雙擊新增 MIDI 片段，或從瀏覽器拖入素材。'}"><button data-a="launch" aria-label="${c ? '啟動 ' + esc(c.name) : t.arm ? '錄製新片段' : '停止這一軌'}">${ic(c ? 'play' : t.arm ? 'rec' : 'stop')}</button>${c ? `${LOST.has(c.sample) ? `<em class="lo" role="img" aria-label="找不到聲音" title="找不到聲音">!</em>` : ''}<span>${esc(c.name)}</span>${clipAu(c) ? `<em class="aum" role="img" aria-label="有自動化" title="有自動化">${ic('env')}</em>` : ''}${c.fl?.a ? `<em class="aum" role="img" aria-label="播完後：${FLA.find(x => x[0] === c.fl.a)?.[1]}" title="播完後：${FLA.find(x => x[0] === c.fl.a)?.[1]}">${ic(c.fl.a === 'stop' ? 'flst' : 'fl')}</em>` : ''}<i></i>` : ''}</div>`; }).join('')}<button class="stop" data-a="stoptr" data-t="${t.id}" aria-label="停止 ${esc(t.name)} 的片段" data-i="停止片段|在下一個量化點停止這一軌的片段。">${ic('stop')}</button><div class="fill"></div>${mixer(t, 't')}</div>`;
  /* 群組的欄位：每一列的三角形會一起啟動成員在那一列的片段 */
  const grp = g => { const M = P.tracks.filter(t => t.grp === g.id); return `<div class="col gcol ${U.tr === g.id ? 'sel' : ''}" data-t="${g.id}" style="--c:${g.color}"><button class="chead" data-a="seltr" data-t="${g.id}" data-i="群組|裡面 ${M.length} 軌的聲音先在這裡匯合，可以一起調音量、加效果、靜音或獨奏。右鍵有更多選項。">${esc(g.name)}</button>${P.scenes.map((s, i) => { const n = M.filter(t => t.clips[i]).length; return `<div class="slot ${n ? 'gsl' : 'none'}">${n ? `<button data-a="launchgrp" data-t="${g.id}" data-s="${i}" aria-label="啟動群組第 ${i + 1} 列">${ic('play')}</button><span>${n} 個片段</span>` : ''}</div>`; }).join('')}<button class="stop" data-a="stopgrp" data-t="${g.id}" aria-label="停止 ${esc(g.name)} 的片段">${ic('stop')}</button><button class="gfold" data-a="tfold" data-t="${g.id}" aria-expanded="${!g.fold}">${g.fold ? '展開' : '收起'} ${M.length} 軌</button><div class="fill"></div>${mixer(g, 'g')}</div>`; };
  const bus = (t, k) => `<div class="col ${U.tr === t.id ? 'sel' : ''}" ${k === 'm' ? 'id="masterc"' : ''} data-t="${t.id}" style="--c:${t.color}"><button class="chead" data-a="seltr" data-t="${t.id}" data-i="${k === 'm' ? '主軌|所有聲音在這裡匯合。也可以加效果。' : '回送軌|共用效果。各音軌用 A、B 旋鈕決定送多少進來。'}">${esc(t.name)}</button>${P.scenes.map((s, i) => k === 'm' ? `<div class="slot scene" data-a="scene" data-s="${i}" data-i="場景|啟動整列片段。這一列空著的音軌會停止。右鍵或長按可改名、插入或放進編曲。"><button data-a="launchsc" aria-label="啟動場景 ${esc(s.name || i + 1)}">${ic('play')}</button><span>${esc(s.name || i + 1)}</span></div>` : '<div class="slot none"></div>').join('')}${k === 'm' ? `<button class="stop" data-a="stopall" data-i="全部停止|停止所有片段。">停止全部</button><button class="stop" data-a="addsc">+ 場景</button><button class="stop mxb" data-a="mixt">${U.mix ? '收起混音器' : '混音器'}</button>` : ''}<div class="fill"></div>${mixer(t, k)}</div>`;
  el.innerHTML = trkRows().map(t => t.isGrp ? grp(t) : col(t)).join('') + `<div class="addc"><button data-a="addmidi">+ MIDI 軌</button><button data-a="addaudio">+ 音訊軌</button><button data-a="mixt">${U.mix ? '收起' : '顯示'}混音器</button></div>` + P.returns.map(r => bus(r, 'r')).join('') + bus(P.master, 'm');
  el.scrollLeft = sx; el.scrollTop = sy; pState = '';
}

/* ───── 片段參照 ───── */
/* Session 複選：U.ss 存「音軌編號/格子」。傳回實際存在的片段，依場景、音軌排序 */
U.ss = new Set(); const skey = (t, i) => t.id + '/' + i;
const ssAll = () => P.tracks.flatMap((t, ti) => t.clips.flatMap((c, i) => c && !c.pend && U.ss.has(skey(t, i)) ? [{ t, ti, i, c }] : [])).sort((a, b) => a.i - b.i || a.ti - b.ti);
function ssToggle(t, i) { if (!ssAll().length) { U.ss.clear(); const r = U.ref; if (r?.k === 's' && trk(r.tr)?.clips[r.slot]) U.ss.add(r.tr + '/' + r.slot); } const k = skey(t, i); U.ss.has(k) ? U.ss.delete(k) : U.ss.add(k); U.ns.clear(); const L = ssAll(), f = U.ss.has(k) ? { t, i } : L[0]; if (f) { U.tr = f.t.id; U.slot = f.i; U.ref = { k: 's', tr: f.t.id, slot: f.i }; fitRoll(); } else U.ref = null; rSession(); rDetail(); rKeys(); }
/* 排進編曲時的相對位置：同一場景的對齊，不同場景依序往後接 */
function ssPlan(L) { let off = 0; const o = []; for (const i of [...new Set(L.map(x => x.i))]) { const S = L.filter(x => x.i === i); for (const x of S) o.push({ ...x, off }); off += Math.max(...S.map(x => x.c.len)); } return o; }
function ssPlace(L, start) {
  let over = false; edit(() => { const ac = new Set(); for (const { t, c, off } of ssPlan(L)) { const a = { id: uid(), start: start + off, len: c.len, off: 0, clip: { ...structuredClone(c), id: uid() } }; placeClip(t, a); pickArr(t, a.id); ac.add(a.id); over ||= RT(t.id).over; } U.ac = ac; U.ss.clear(); fitRoll(); });
  toast(`已放到編曲：${L.length} 個片段，從第 ${barN(start)} 小節開始${over ? '；按「回到編曲」就會播放' : ''}`);
}
/* 選取同一軌兩個以上的 MIDI 片段時，clipOf() 傳回把它們接在一起的編輯用片段；指定 r 時一律是原本那一個 */
let MC = null; const mcOf = () => { const r = U.ref; if (r?.k !== 'a' || U.ac.size < 2) return null; const t = trk(r.tr); if (t?.type !== 'midi') return null; const L = t.arr.filter(a => U.ac.has(a.id)); if (L.length < 2 || !U.ac.has(r.id) || L.some(a => !a.clip.notes)) return null; if (!multiOk(MC, P, L)) { if (MC) U.ns.clear(); MC = multiGet(P, t, L); } return MC; };
const mcSave = () => { if (!MC || MC.P !== P || !multiOk(MC, P, MC.its.map(i => i.a)) || !MC.its.every(i => MC.t.arr.includes(i.a))) return; const s = JSON.stringify(MC.clip.notes); if (s === MC.s) return; const ch = multiPut(MC); MC.s = JSON.stringify(MC.clip.notes); if (ch) { eng.sync(); if (U.view === 'arr') queueMicrotask(drawArr); } };
const clipOf = r => { if (!r) { const m = mcOf(); if (m) return m.clip; r = U.ref; } if (!r) return null; const t = trk(r.tr); return r.k === 's' ? t?.clips[r.slot] : t?.arr.find(a => a.id === r.id)?.clip; };
const pickArr = (t, id) => { U.ac = new Set([id]); U.ref = { k: 'a', tr: t.id, id }; U.tr = t.id; };
const newClip = t => ({ id: uid(), name: t.name, len: P.sig, notes: [] });
function selSlot(t, i, open) { U.ss.clear(); U.tr = t.id; U.slot = i; U.ac.clear(); U.ns.clear(); U.ref = t.clips[i] ? { k: 's', tr: t.id, slot: i } : null; if (U.ref && open) { U.det = 'clip'; fitRoll(); } rSession(); rDetail(); rKeys(); }

/* ───── 編曲視圖 ───── */
const RH = 56, AH = 52, BH = 34, buses = () => [...P.returns, P.master];
/* 每軌可以同時展開多條自動化；參數已不存在的不顯示 */
const aoOf = t => (U.ao[t.id] || []).filter(k => autoRef(t, k));
/* 音軌在上，傳送軌與主軌在最下面（bus，只有自動化） */
/* 每軌可以收合（t.fold）或自訂高度（t.ah）；錄音版本（take）排在自動化下面 */
const FH = 24, TKH = 34, HMAX = 240, trkRows = () => { const o = []; let last = null; for (const t of P.tracks) { const g = grpOf(P, t); if (g && g !== last) o.push(g); last = g; if (!g?.fold) o.push(t); } return o; };
const rowH = t => t.fold && !t.isGrp ? FH : t.type === 'bus' && (t.fold || !t.isGrp) ? BH : clamp(t.isGrp ? RH : t.ah || RH, RH, HMAX), subOf = t => t.fold ? [] : [...aoOf(t).map(k => ({ t, h: AH, auto: k })), ...(t.tv && t.takes || []).map(k => ({ t, h: TKH, take: k }))];
const rows = () => { let y = 0; return [...trkRows(), ...buses()].flatMap(t => [{ t, h: rowH(t), bus: t.type === 'bus' }, ...subOf(t)].map(r => { r.y = y; y += r.h; return r; })); };
const anySolo = () => P.tracks.some(t => t.solo) || P.groups.some(g => g.solo), noSolo = () => [...P.tracks, ...P.groups].forEach(t => t.solo = false);
/* 編曲左側的小旋鈕與下方混音器的推桿是同一個參數，動一個另一個跟著動 */
const knSame = (t, k) => { for (const e of $$('#arr [data-k]')) { const q = kq(e); if (q?.at !== t.id || q.ak !== k) continue; const v = q.get(); e.firstChild.style.setProperty('--v', kn(q, v)); e.children[1].textContent = kf(q, v); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', kf(q, v)); } };
const autoDef = (t, k) => { if (k === 'vol') return db2pos(t.vol); if (k === 'pan') return (panQ(t).get() + 1) / 2; if (k === 'sa' || k === 'sb') return t.sends[k === 'sa' ? 0 : 1]; if (SPAX[k]) return (t.sp[SPAX[k]] + 1) / 2; const r = autoRef(t, k); return autoFrom(r.q, r.get()); };
const autoFmt = (t, k, v) => { if (k === 'vol') return fv(pos2db(v)) + 'dB'; if (k === 'pan') return panQ(t).f(v * 2 - 1); if (k === 'sa' || k === 'sb') return Math.round(v * 100) + '%'; if (SPAX[k]) return spFmt(SPAX[k], v * 2 - 1); const { q } = autoRef(t, k), x = autoTo(q, v); return q.o ? q.o.find(o => o[0] === x)[1] : kf(q, x); };
const autoName = (t, k) => { for (const g of autoGroups(t)) { const i = g.items.find(i => i.k === k); if (i) return AMIXN[k] ? i.n : `${g.n}：${i.n}`; } return ''; };
const GRIDS = [['auto', '自動（依縮放）'], ['off', '關閉（自由）'], ['0.125', '1/32'], ['0.25', '1/16'], [String(1 / 6), '1/16 三連'], ['0.5', '1/8'], [String(1 / 3), '1/8 三連'], ['1', '1 拍'], ['2', '2 拍'], ['bar', '1 小節'], ['4bar', '4 小節']];
/* 目前格線的拍數。自動時隨縮放變細，畫面上一格至少 9 px */
const barN = x => barAt(P, x).n + 1, barsIn = (a, b) => { const L = sigSeg(P), o = []; for (let x = Math.max(0, a); x < b && o.length < 4000;) { const q = barAt(P, x, L); o.push(q); x = q.e; } return o; };
const gridA = () => { const S = barAt(P, U.ax).s, g = U.asnap; if (g === 'bar') return S; if (g === '4bar') return S * 4; if (g !== 'auto' && g !== 'off') return +g; return [.0625, .125, .25, .5, 1, S, S * 2, S * 4, S * 8].find(s => s * U.az >= 9) || S * 16; };
const AZ1 = 900, arrSel = () => P.tracks.flatMap(t => t.arr.filter(a => U.ac.has(a.id)).map(a => [t, a]));
function rArrBar() {
  $('#arrBar').innerHTML = `<label>格線<select data-c="asnap" id="asnap" data-i="編曲格線|片段移動、改長度與自動化節點對齊的單位。「自動」會隨縮放變細；「關閉」可放在任何位置。拖曳時按住 Alt 也能暫時不對齊。">${opt(GRIDS, U.asnap)}</select></label><div class="g"><button data-a="zout" aria-label="縮小" data-i="縮小|也可以用 Ctrl／⌘ + 滾輪，或在時間尺規上下拖曳。">−</button><button data-a="zin" aria-label="放大" data-i="放大|也可以用 Ctrl／⌘ + 滾輪，或在時間尺規上下拖曳。">+</button><button data-a="fit" data-i="全曲|縮放到看得見整首歌。">全曲</button></div><div class="g"><button data-a="fadein" data-i="淡入|替選取的片段加上淡入，再按一次移除。也可以直接拖曳片段左上角的圓點調長度，拖曳中間的小點調弧度。">淡入</button><button data-a="fadeout" data-i="淡出|替選取的片段加上淡出，再按一次移除。也可以直接拖曳片段右上角的圓點調長度，拖曳中間的小點調弧度。">淡出</button><button data-a="split" data-i="分割|在插入點或播放位置把選取的片段切成兩段。（Ctrl／⌘ + E）">分割</button></div><div class="g"><button data-a="edjoin" data-i="結合|把同一軌選取的片段合成一個，中間的空檔會保留。只選一個時，會把循環攤平成目前的長度。（Ctrl／⌘ + J）">結合</button><button data-a="edflip" data-i="倒轉|把選取的片段前後顛倒。音訊會倒著播，MIDI 會把音符順序反過來。（R）">倒轉</button><button data-a="edrep" data-i="重複播放|把選取的片段接在後面重複，可以指定次數，或填滿到某一小節。">重複…</button><button data-a="edbnc" data-i="轉成音訊|把選取的片段連同樂器與效果算成聲音，放到新的音訊軌。">轉成音訊…</button><button data-a="edmore" aria-haspopup="true" data-i="更多編輯|停用、切段、變速、移調、移除靜音，以及插入、複製或刪除整段時間。">更多 ▾</button></div><div class="g"><button data-a="alock" class="${P.alock === false ? 'on' : ''}" aria-pressed="${P.alock === false}" data-i="自動化跟著片段|亮起時，移動或複製片段會把那一段的自動化一起帶走。不亮時，自動化固定留在原本的時間位置。">自動化跟著片段</button><button data-a="arec" class="${AR.on ? 'on' : ''}" aria-pressed="${AR.on}" data-i="錄製自動化|亮起時，編曲錄音中轉動旋鈕、推桿或曲線圖，動作會寫成編曲裡的自動化。原本就有自動化的地方，按住時改用您的動作，放開後回到原本的線。">錄製自動化</button></div>${trk(U.tr)?.takes?.length ? `<div class="g"><button data-a="tkshow" class="${trk(U.tr).tv ? 'on' : ''}" aria-pressed="${!!trk(U.tr).tv}" data-i="錄音版本|同一段錄過好幾次時，每一次都會留下來。展開後在喜歡的版本上拖曳，那一段就會換成它。">錄音版本 ${trk(U.tr).takes.length}</button></div>` : ''}`;
}
function rArr() {
  if (U.view !== 'arr') return; KN.arr = [];
  rArrBar(); rArrT(); rArrMix();
  /* 「再加一條」每軌只放一個，在最後一條的右下角 */
  const ab = t => `<button data-a="autot" data-t="${t.id}" class="${aoOf(t).length ? 'on' : ''}" style="width:auto;padding:0 7px" data-i="自動化|展開包絡線：點一下新增節點，拖曳移動，再點一下刪除。按住 Shift 拖曳可微調數值。">自動化</button>`;
  const inG = t => t.grp ? ' in' : '', gc = t => t.grp ? `;--g:${grpOf(P, t).color}` : '', lanes = t => t.fold ? '' : aoOf(t).map((k, i, L) => `<div class="ah${inG(t)}" style="--c:${t.color}${gc(t)}"><button class="apk" data-a="apick" data-t="${t.id}" data-n="${i}" aria-haspopup="true" data-i="自動化參數|選擇這條包絡線要控制的參數，包括樂器與每個效果的參數。粗體是常用的參數，有圓點的已經有自動化。">${esc(autoName(t, k))}</button><button data-a="autoclr" data-t="${t.id}" data-n="${i}" ${t.auto[k]?.length ? '' : 'disabled'}>清除</button><span></span>${i === L.length - 1 ? `<button data-a="autoadd" data-t="${t.id}" aria-label="再加一條" data-i="再加一條|同時顯示另一個參數的包絡線。">+</button>` : '<span></span>'}<button data-a="autohide" data-t="${t.id}" data-n="${i}" aria-label="收起這條">✕</button></div>`).join('') + (t.tv && t.takes || []).map(k => `<div class="ah tkh${inG(t)}" style="--c:${t.color}${gc(t)}"><b>${esc(k.name)}</b><button data-a="tkall" data-t="${t.id}" data-id="${k.id}" data-i="整段採用|整段換成這個版本。只想用其中一段時，直接在右邊的版本上拖曳。">整段採用</button><button data-a="tkdel" data-t="${t.id}" data-id="${k.id}" aria-label="刪除 ${esc(k.name)}">✕</button></div>`).join('');
  const tri = (t, n) => `<button class="tri" data-a="tfold" data-t="${t.id}" aria-expanded="${!t.fold}" aria-label="${t.fold ? '展開' : '收合'} ${esc(t.name)}" data-i="收合|${n}">${t.fold ? '▸' : '▾'}</button>`, num = t => `<button class="act ${t.mute ? '' : 'on'}" data-a="mute" data-t="${t.id}" aria-label="音軌開關">${P.tracks.indexOf(t) + 1}</button>`, so = t => `<button class="solo ${t.solo ? 'on' : ''}" data-a="solo" data-t="${t.id}" aria-label="獨奏">S</button>`;
  const head = t => `<div class="hd${t.fold ? ' fd' : ''}${inG(t)} ${U.tr === t.id ? 'sel' : ''}" data-t="${t.id}" style="--c:${t.color};height:${rowH(t)}px${gc(t)}">${tri(t, '把這一軌收成細條，再按一次展開。拖曳下緣可以調整高度，雙擊下緣回到預設。')}<button class="nm" data-a="seltr" data-t="${t.id}" title="${esc(t.name)}"><span>${esc(t.name)}</span></button><div class="r">${num(t)}${muteB(t)}${so(t)}<button class="armb ${t.arm ? 'on' : ''}" data-a="arm" data-t="${t.id}" aria-label="預備錄音">${ic('rec')}</button></div>${t.fold ? '' : `<div class="r">${knob('arr', volQ(t), 'xs')}${knob('arr', panQ(t), 'xs')}${monB(t)}${meter(t)}${ab(t)}</div><div class="hrz" data-t="${t.id}"></div>`}</div>${lanes(t)}`;
  const ghead = g => `<div class="hd bus grp ${U.tr === g.id ? 'sel' : ''}" data-t="${g.id}" style="--c:${g.color};height:${rowH(g)}px">${tri(g, '收起或展開群組裡的音軌。')}<button class="nm" data-a="seltr" data-t="${g.id}" title="${esc(g.name)}"><span>${esc(g.name)}</span></button><div class="r">${muteB(g)}${so(g)}${g.fold ? meter(g) : ''}</div>${g.fold ? '' : `<div class="r">${knob('arr', volQ(g), 'xs')}${knob('arr', panQ(g), 'xs')}${meter(g)}${ab(g)}</div>`}</div>${lanes(g)}`;
  $('#heads').innerHTML = trkRows().map(t => t.isGrp ? ghead(t) : head(t)).join('') + buses().map(t => `<div class="hd bus ${U.tr === t.id ? 'sel' : ''}" data-t="${t.id}" style="--c:${t.color}"><button class="nm" data-a="seltr" data-t="${t.id}">${esc(t.name)}</button><div class="r">${t === P.master ? '' : muteB(t)}${meter(t)}${ab(t)}</div></div>${lanes(t)}`).join('') + '<div style="height:60px"></div>';
  drawArr();
}
/* 畫布顏色 */
let cc = {}; const probe = document.body.appendChild(document.createElement('i')); probe.style.display = 'none';
const css = v => cc[v] ||= (probe.style.color = `var(--${v})`, getComputedStyle(probe).color);
/* 自訂強調色：淺色外觀往黑調、深色外觀往白調，直到按鈕文字與面板上的對比都夠清楚 */
const accFit = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), L = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, R = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }, go = (to, ok) => { for (let k = 0; k <= 1; k += .02) { const d = c.map(v => Math.round(v + (to - v) * k)); if (ok(d)) return '#' + d.map(v => v.toString(16).padStart(2, '0')).join(''); } return to ? '#ffffff' : '#000000'; }; return `light-dark(${go(0, d => R(d, [255, 255, 255]) >= 4.5 && R(d, [213, 212, 208]) >= 3.6)},${go(255, d => R(d, [16, 19, 31]) >= 6 && R(d, [44, 44, 48]) >= 4.5)})`; };
const accSet = hex => { const v = accFit(hex); ls.set('accentc', hex); ls.set('accentv', v); document.documentElement.style.setProperty('--acc', v); pref('accent', 'custom'); themed(); };
const pref = (k, v) => { ls.set(k, v); if (v) document.documentElement.dataset[k] = v; else delete document.documentElement.dataset[k]; }; const themed = () => { srcK = ''; cc = {}; drawAll(); }; const themeObs = new MutationObserver(themed); themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'data-accent'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', themed);
const cv = (c, h) => { const r = devicePixelRatio || 1, W = c.clientWidth, H = h || c.clientHeight; if (h) c.style.height = h + 'px'; if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); return { g, W, H }; };
const peaks = new WeakMap(), pk = b => { let p = peaks.get(b); if (!p) { const d = b.getChannelData(0), n = 2000, s = d.length / n; p = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let j = i * s | 0, e = (i + 1) * s | 0, st = Math.max(1, s / 60 | 0); j < e; j += st) { const a = Math.abs(d[j]); if (a > m) m = a; } p[i] = m; } peaks.set(b, p); } return p; };
const smpBeats = (c, bpm = P.bpm) => { const b = SAMPLES.get(c.sample)?.buf; return b ? c.warp === 'raw' ? b.duration * bpm / 60 / Math.pow(2, c.tr / 12) : c.warp === 'pitch' ? c.sb / Math.pow(2, c.tr / 12) : c.sb : 0; };
function wave(g, c, x0, y, h, b0, b1, z, st) { const vt = c.warp === 'raw' && st != null && varT(P), b = SAMPLES.get(c.sample)?.buf, sb = vt ? b?.duration / Math.pow(2, c.tr / 12) : smpBeats(c), s0 = vt && secAt(P, st), qt = P.tracks.find(t => t.type === 'audio' && (t.clips.includes(c) || t.arr.some(a => a.clip === c) || t.takes?.some(k => k.clip === c))), q = srcOf(qt, c); if (!b) { g.fillText(LOST.has(c.sample) ? '找不到聲音' : '音檔載入中', x0 + 5, y + h / 2 + 4); return; } const p = pk(b); for (let x = 0; x < (b1 - b0) * z; x++) { const f0 = (vt ? secAt(P, st + b0 + x / z) - s0 : b0 + x / z) / sb * Math.pow(2, (q.tune || 0) / (c.warp === 'beats' ? Infinity : 12)), f = q.rev === 'on' ? (q.en ?? 1) - f0 : (q.st || 0) + f0; if (f >= (q.en ?? 1) || f < (q.st || 0)) break; const v = Math.max(.02, p[f * p.length | 0]) * h * .48; g.fillRect(x0 + x, y + h / 2 - v, 1, v * 2); } }
function drawArr() {
  if (U.view !== 'arr') return; const rs = rows(), Hh = (rs.at(-1)?.y + rs.at(-1)?.h || 0) + 60, { g, W, H } = cv($('#lanes'), Math.max(Hh, $('#arrBody').clientHeight)), z = U.az, X = b => (b - U.ax) * z, S = barAt(P, U.ax).s, vs = varS(P);
  const step = z * S < 14 ? S * 4 : Math.min(S, Math.max(gridA(), z < 9 ? S : 0) * (gridA() * z < 5 ? 4 : 1)); g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif';
  for (const r of rs) { g.fillStyle = css(r.auto || r.take ? 'panel' : r.bus ? 'panel2' : 'well'); g.fillRect(0, r.y, W, r.h - 1); }
  if (vs) for (const q of barsIn(U.ax, U.ax + W / z)) { const k = Math.round(step / S), L = [q.t]; if (step < S) for (let b = q.t + step; b < q.e - EPS; b += step) L.push(b); else if (q.n % k) continue; for (const b of L) { const br = b === q.t, bt = Math.abs(b - Math.round(b)) < 1e-4; g.fillStyle = css(br ? 'grid2' : 'grid'); g.globalAlpha = br ? .6 : bt ? .7 : .35; g.fillRect(Math.round(X(b)), 0, 1, H); } }
  else for (let b = Math.floor(U.ax / step) * step; X(b) < W; b += step) { const br = Math.abs(b / S - Math.round(b / S)) < 1e-4, bt = Math.abs(b - Math.round(b)) < 1e-4; g.fillStyle = css(br ? 'grid2' : 'grid'); g.globalAlpha = br ? .6 : bt ? .7 : .35; g.fillRect(Math.round(X(b)), 0, 1, H); } g.globalAlpha = 1;
  g.fillStyle = css('bg'); for (const r of rs) g.fillRect(0, r.y + r.h - 1, W, 1);
  for (const r of rs) if (r.take) drawTk(g, r, X, W); else if (r.t.isGrp && !r.auto) drawGrp(g, r, X, W); else if (!r.auto) for (const a of r.t.arr || []) {
    const x = X(a.start), w = a.len * z; if (x > W || x + w < 0) continue; const c = a.clip, y = r.y + 1, h = r.h - 3, thin = r.h < 40, sel = U.ac.has(a.id); g.save(); g.beginPath(); g.rect(x, y, Math.max(2, w - 1), h); g.clip(); g.globalAlpha = a.mu ? .28 : RT(r.t.id) && eng.src(RT(r.t.id)) !== 'a' || r.t.mute || grpOf(P, r.t)?.mute ? .45 : 1;
    g.fillStyle = c.color || r.t.color; g.fillRect(x, y, w, h); g.fillStyle = '#00000022'; if (!thin) g.fillRect(x, y, w, 16); g.fillStyle = '#17171a'; g.fillText(c.name, Math.max(x, 0) + (!thin && w > 30 && (sel || U.hc === a.id) ? 16 : 5), y + (thin ? 15 : 12)); if (clipAu(c) && w > 34) { const m = Math.min(x + w, W) - (!thin && (sel || U.hc === a.id) ? 34 : 19), k = y + (thin ? 5 : 2); g.fillStyle = c.color || r.t.color; g.fillRect(m - 3, y, 18, 16); if (!thin) { g.fillStyle = '#00000022'; g.fillRect(m - 3, y, 18, 16); } g.strokeStyle = g.fillStyle = '#17171a'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(m, k + 10); g.lineTo(m + 3.5, k + 4); g.lineTo(m + 7, k + 7.5); g.lineTo(m + 11, k + 1.5); g.stroke(); }   /* 有自動化的片段：標題右端畫一條小折線 */
    if (thin) g.globalAlpha *= .35;
    const ny = y + (thin ? 2 : 18), nh = h - (thin ? 4 : 20); for (let s = -a.off; s < a.len; s += c.len) { if (s > -a.off) { g.globalAlpha *= .5; g.fillRect(x + s * z, ny - 2, 1, 5); g.globalAlpha *= 2; } if ((s + c.len) * z + x < 0 || s * z + x > W) continue; if (c.sample) wave(g, c, x + s * z, ny, nh, 0, c.len, z, a.start + s); else if (c.notes.length) { let lo = 127, hi = 0; for (const n of c.notes) { lo = Math.min(lo, n.p); hi = Math.max(hi, n.p); } const k = Math.max(hi - lo + 1, 8); for (const n of c.notes) if (n.s < c.len) g.fillRect(x + (s + n.s) * z, ny + (hi - n.p) * nh / k, Math.max(1.5, Math.min(n.d, c.len - n.s) * z - .5), Math.max(1.5, nh / k - .5)); } }
    if (c.chs && !thin) { g.save(); g.globalAlpha = 1; g.font = '600 12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; for (let s = -a.off; s < a.len; s += c.len) for (const q of c.chs) { const l = Math.max(x + (s + q.s) * z, x, 0) + 2, m = x + (s + Math.min(q.s + q.d, c.len)) * z - l; if (q.s >= c.len || m < 14 || l > W || !crSee(c, q)) continue; const v = g.measureText(q.n).width + 6; if (v > m) continue; g.fillStyle = '#17171a'; g.fillRect(l, y + h - 16, v, 15); g.fillStyle = '#f1f0ec'; g.fillText(q.n, l + 3, y + h - 4); } g.restore(); }
    const [fi, fo] = fadeLen(a), FY = v => y + 17 + (1 - v) * (h - 18);
    if (!thin && (fi || fo)) {   // 淡化：曲線以上的部分壓暗
      const cu = () => { for (let i = 0; i <= 24; i++) g.lineTo(x + fi * z * i / 24, FY(fadeCv(i / 24, a.ic))); for (let i = 0; i <= 24; i++) g.lineTo(x + w - fo * z * (1 - i / 24), FY(fadeCv(1 - i / 24, a.oc))); };
      g.globalAlpha = .42; g.fillStyle = css('well'); g.beginPath(); g.moveTo(x, y + 16); if (!fi) g.lineTo(x, FY(1)); cu(); if (!fo) g.lineTo(x + w, FY(1)); g.lineTo(x + w, y + 16); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#17171a'; g.lineWidth = 1.5; g.beginPath(); cu(); g.stroke();
    }
    if (sel) { g.globalAlpha = 1; g.strokeStyle = css('ink'); g.lineWidth = 4; g.strokeRect(x, y, w - 1, h); }
    if (!thin && w > 30 && (sel || U.hc === a.id)) { g.globalAlpha = 1; const dot = (px, py, R) => { g.beginPath(); g.arc(px, py, R, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#17171a'; g.lineWidth = 1.5; g.stroke(); }; for (const q of fadeDots(a, r, x, w)) dot(q.x, q.y, q.k[1] === 'c' ? 3 : 4.5); } g.restore();
  } else {
    const pts = r.t.auto[r.auto] || [], Y = v => r.y + 5 + (1 - v) * (r.h - 11); g.strokeStyle = g.fillStyle = css('acc'); g.lineWidth = 2; g.beginPath(); const d = autoDef(r.t, r.auto), hold = !!autoRef(r.t, r.auto).q.o;
    if (!pts.length) { g.setLineDash([4, 4]); g.moveTo(0, Y(d)); g.lineTo(W, Y(d)); } else { g.moveTo(0, Y(autoVal(pts, U.ax, hold))); for (const p of pts) if (X(p.t) > 0) { if (hold) g.lineTo(X(p.t), Y(autoVal(pts, p.t - 1e-3, 1))); g.lineTo(X(p.t), Y(p.v)); } g.lineTo(W, Y(pts.at(-1).v)); if (X(pts.at(-1).t) < 0) { g.beginPath(); g.moveTo(0, Y(pts.at(-1).v)); g.lineTo(W, Y(pts.at(-1).v)); } } g.stroke(); g.setLineDash([]); for (const p of pts) { g.beginPath(); g.arc(X(p.t), Y(p.v), 4, 0, 7); g.fill(); }
  }
  /* 編曲錄音中：已錄的範圍與音符即時長出來 */
  if (eng.rec && eng.playing && eng.recSp != null) for (const r of rs) { if (r.auto || r.take || r.bus || !r.t.arm) continue; const now = eng.pos().sp, w = (now - recFrom()) * z, x = X(recFrom()); if (w <= 0) continue; g.fillStyle = css('rec'); g.globalAlpha = .28; g.fillRect(x, r.y + 1, w, r.h - 3); g.globalAlpha = 1; g.strokeStyle = css('rec'); g.lineWidth = 2; g.strokeRect(x, r.y + 1, w, r.h - 3); g.fillStyle = css('ink'); const N = [...recNotes(RT(r.t.id)), ...[...eng.hot].filter(k => k.tr === r.t).map(k => ({ p: k.p, s: k.at.sp, d: Math.max(.1, now - k.at.sp) }))]; if (N.length) { const lo = Math.min(...N.map(n => n.p)), k = Math.max(8, Math.max(...N.map(n => n.p)) - lo + 1), h = (r.h - 8) / k; for (const n of N) g.fillRect(X(n.s), r.y + r.h - 5 - (n.p - lo + 1) * h, Math.max(2, n.d * z), Math.max(2, h - .5)); } }
  for (const d of U.dp || []) { const r = d.t ? rs.find(r => r.t === d.t && !r.auto) : { y: rs.find(r => r.t === buses()[0]).y, h: RH }; if (!r) continue; const x = X(d.start), w = Math.max(3, d.len * z - 1); g.fillStyle = css('acc'); g.globalAlpha = .55; g.fillRect(x, r.y + 1, w, r.h - 3); g.globalAlpha = 1; g.lineWidth = 2; g.strokeStyle = css('ink'); g.strokeRect(x, r.y + 1, w, r.h - 3); g.fillStyle = css('ink'); g.fillRect(x, 0, 1, H); g.fillText(d.name, x + 5, r.y + 14); }
  if (eng.rec) for (const r of rs) { const a = RT(r.t.id)?.aa || RT(r.t.id)?.ar; if (a && !r.auto && !r.take) { g.fillStyle = css('rec'); g.globalAlpha = .75; g.fillRect(X(a.start), r.y + 1, Math.max(2, (eng.pos().sp - a.start) * z), r.h - 3); g.globalAlpha = 1; } }
  { const { g, W, H } = cv($('#ruler')), L = P.loop; g.font = '12px "IBM Plex Sans Condensed",sans-serif'; const lx = X(L.start), lw = (L.end - L.start) * z, lt = tx('循環'); g.fillStyle = g.strokeStyle = css(L.on ? 'acc' : 'dim'); if (L.on) { g.globalAlpha = .16; g.fillRect(lx, 0, lw, 14); g.globalAlpha = 1; }
    g.lineWidth = 2; g.beginPath(); g.moveTo(lx + 1, 14); g.lineTo(lx + 1, 2); g.lineTo(lx + lw - 1, 2); g.lineTo(lx + lw - 1, 14); g.stroke(); if (lw > g.measureText(lt).width + 14) g.fillText(lt, clamp(4, lx + 6, lx + lw - g.measureText(lt).width - 6), 14); const k = z * S < 6 ? 16 : z * S < 14 ? 8 : z * S < 36 ? 4 : 1; for (const q of barsIn(U.ax, U.ax + W / z)) { const m = q.n, x = X(q.t); g.fillStyle = css('dim'); if (m % k === 0) { g.fillRect(Math.round(x), 20, 1, H); g.fillText(m + 1, x + 4, 33); } } }
  if (U.mq) { const m = U.mq, x = X(m.a), y = m.y0, w = (m.b - m.a) * z, h = m.y1 - y; g.fillStyle = g.strokeStyle = css('acc'); g.globalAlpha = .18; g.fillRect(x, y, w, h); g.globalAlpha = 1; g.lineWidth = 1.5; g.strokeRect(x, y, w, h); }
  if (U.tip) { const { x, y, s } = U.tip, tw = Math.max(...s.map(s => g.measureText(s).width)) + 12, th = s.length * 16 + 6, tx = clamp(x + 14, 2, W - tw - 2), ty = clamp(y + 14, 2, H - th - 2); g.globalAlpha = 1; g.fillStyle = css('ink'); g.fillRect(tx, ty, tw, th); g.fillStyle = css('panel'); s.forEach((s, i) => g.fillText(s, tx + 6, ty + 15 + i * 16)); }
  drawScr(); drawMk(); drawCt(); drawSec(); const e = $('#ains'), x = X(U.ins); e.style.transform = `translateX(${x}px)`; e.hidden = x < 0 || x > W;
}
const zoomArr = (f, x) => { const b = U.ax + x / U.az; U.az = clamp(U.az * f, .8, AZ1); U.ax = Math.max(0, b - x / U.az); drawArr(); };
/* 編曲捲軸：整條是全曲加上後面 8 小節的空間，方塊是目前看得到的範圍 */
const scrG = (T0) => { const W = $('#ascr').clientWidth || 1, view = ($('#lanes').clientWidth || 1) / U.az, T = T0 || Math.max(songEnd() + P.sig * 8, P.loop.end, U.ax + view), w = clamp(view / T * W, Math.min(32, W), W), room = Math.max(0, T - view); return { W, view, T, w, room, x: room ? clamp(U.ax / room, 0, 1) * (W - w) : 0 }; };
function drawScr(T0) {
  const { g, W, H } = cv($('#ascr')), s = scrG(T0), k = W / s.T, n = P.tracks.length || 1, h = Math.max(1, (H - 6) / n); g.fillStyle = css('well'); g.fillRect(0, 0, W, H);
  g.globalAlpha = .75; P.tracks.forEach((t, i) => { for (const a of t.arr) { g.fillStyle = a.clip.color || t.color; g.fillRect(a.start * k, 3 + i * h, Math.max(1, a.len * k - .5), Math.max(1, h - .4)); } });
  g.globalAlpha = .22; g.fillStyle = css('ink'); g.fillRect(s.x, 0, s.w, H); g.globalAlpha = 1; g.strokeStyle = css('ink'); g.lineWidth = 2; g.strokeRect(s.x + 1, 1, s.w - 2, H - 2); g.fillStyle = css('ink'); g.fillRect(s.x, 0, 4, H); g.fillRect(s.x + s.w - 4, 0, 4, H);
  g.fillStyle = css('acc'); for (const m of P.marks) if (m.t < s.T) g.fillRect(Math.round(m.t * k), 0, 2, H);
  const v = s.room ? Math.round(clamp(U.ax / s.room, 0, 1) * 100) : 0; $('#ascr').setAttribute('aria-valuenow', v);
}
const songEnd = () => Math.max(P.sig * 4, ...P.tracks.flatMap(t => t.arr.map(a => a.start + a.len)));
const snapA = (v, e) => { if (e?.altKey || U.asnap === 'off') return Math.round(v * 960) / 960; const s = gridA(); if (varS(P)) { const q = barAt(P, v), k = s >= q.s - EPS ? Math.max(1, Math.round(s / barAt(P, U.ax).s)) : 0; if (!k) return Math.min(q.e, q.t + Math.round((v - q.t) / s) * s); const a = barT(P, Math.floor(q.n / k) * k), b = barT(P, (Math.floor(q.n / k) + 1) * k); return v - a < b - v ? a : b; } return Math.round(v / s) * s; };
/* 除了格線，也會吸到附近片段的頭尾與插入點 */
const snapE = (v, e, skip) => { const g = snapA(v, e); if (e?.altKey || U.asnap === 'off') return g; let best = g, d = Math.min(Math.abs(g - v), 7 / U.az); for (const t of P.tracks) for (const a of t.arr) if (!skip?.has(a.id)) for (const x of [a.start, a.start + a.len]) if (Math.abs(x - v) < d) { d = Math.abs(x - v); best = x; } if (Math.abs(U.ins - v) < d) { d = Math.abs(U.ins - v); best = U.ins; } for (const m of P.marks) if (Math.abs(m.t - v) < d) { d = Math.abs(m.t - v); best = m.t; } return best; };
const LMIN = 1 / 32, n3 = v => +v.toFixed(3), posS = b => { const q = barAt(P, b); return `第 ${q.n + 1} 小節第 ${n3(q.beat + 1)} 拍`; }, lenS = b => `長度 ${n3(b)} 拍`;
/* 淡化把手的位置：fi、fo 調長度，ic、oc 調弧度 */
function fadeDots(a, r, x, w) { if (r.h < 40) return []; const z = U.az, [i, o] = fadeLen(a), y = r.y + 1, FY = v => y + 17 + (1 - v) * (r.h - 21), D = [{ k: 'fi', x: x + Math.max(6, i * z), y: y + 8 }, { k: 'fo', x: x + w - Math.max(6, o * z), y: y + 8 }]; if (i * z > 22) D.push({ k: 'ic', x: x + i * z / 2, y: FY(fadeCv(.5, a.ic)) }); if (o * z > 22) D.push({ k: 'oc', x: x + w - o * z / 2, y: FY(fadeCv(.5, a.oc)) }); return D; }
/* 指到片段的哪個部位：l、r 是兩端，m 是本體，其餘是淡化把手 */
function zoneOf(a, r, px, py) { const z = U.az, x = (a.start - U.ax) * z, w = a.len * z; if (w > 30) { let b = 9, k; for (const q of fadeDots(a, r, x, w)) { const d = Math.hypot(q.x - px, q.y - py); if (d < b) { b = d; k = q.k; } } if (k) return k; } const e = Math.min(9, w / 4); return px - x < e ? 'l' : x + w - px < e ? 'r' : 'm'; }
/* 從空白處拖出方框選取片段。碰到就算選取，加 Shift 保留原本的選取；拖到邊緣會自動捲動 */
function marquee(e, b0, click) {
  const el = $('#lanes'), box = $('#arrBody'), y0 = e.offsetY, keep = e.shiftKey ? new Set(U.ac) : new Set(); let last = null, on = true;
  const go = () => {
    const o = el.getBoundingClientRect(), b = Math.max(0, U.ax + (last.clientX - o.left) / U.az), y = clamp(last.clientY - o.top, 0, o.height), m = U.mq = { a: Math.min(b0, b), b: Math.max(b0, b), y0: Math.min(y0, y), y1: Math.max(y0, y) };
    U.ac = new Set(keep); for (const r of rows()) if (!r.auto && !r.take && !r.bus && r.y < m.y1 && r.y + r.h > m.y0) for (const a of r.t.arr) if (a.start < m.b && a.start + a.len > m.a) U.ac.add(a.id); drawArr();
  };
  const roll = () => { if (!on) return; if (last) { const o = el.getBoundingClientRect(), v = box.getBoundingClientRect(), x = last.clientX - o.left, dx = x > o.width - 24 ? 1 : x < 24 && U.ax > 0 ? -1 : 0, dy = last.clientY > v.bottom - 20 ? 1 : last.clientY < v.top + 20 ? -1 : 0; if (dx) U.ax = Math.max(0, U.ax + dx * 9 / U.az); if (dy) box.scrollTop += dy * 8; if (dx || dy) go(); } requestAnimationFrame(roll); }; roll();
  drag(el, e, (dx, dy, v) => { last = v; go(); }, mv => { on = false; U.mq = null; if (!mv) return e.shiftKey ? drawArr() : click(); const f = arrSel()[0]; U.ns.clear(); if (f) { U.ref = { k: 'a', tr: U.tr = f[0].id, id: f[1].id }; fitRoll(); } else if (U.ref?.k === 'a') U.ref = null; rArr(); rDetail(); });
}
/* 編曲片段的拷貝與貼上：一次可以多個，保留相對位置、長度與淡化 */
let arrBd = null;
function copyA() {
  const S = U.view === 'arr' ? arrSel() : []; if (!S.length) return false; const s0 = Math.min(...S.map(([, a]) => a.start));
  arrBd = S.map(([t, a]) => ({ tr: t.id, i: P.tracks.indexOf(t), ty: t.type, a: { ...structuredClone(a), start: a.start - s0 } })); clipbd = structuredClone(S[0][1].clip); lastBd = 'a'; toast(S.length > 1 ? `已拷貝 ${S.length} 個片段` : '已拷貝片段'); return true;
}
/* 最上面那一軌對到目前選取的音軌，其餘依序往下；種類不同的音軌不能放 */
function pasteA() {
  const at = b => { const i = P.tracks.findIndex(t => t.id === b.tr); return i < 0 ? b.i : i; }, i0 = Math.min(...arrBd.map(at)), k = P.tracks.findIndex(t => t.id === U.tr), d = k < 0 ? 0 : k - i0, N = arrBd.map(b => ({ b, t: P.tracks[at(b) + d] })), ok = N.filter(({ b, t }) => t?.type === b.ty); if (!ok.length) return toast('請選取相同類型的音軌');
  edit(() => { const ac = new Set(); let end = 0; for (const { b, t } of ok) { const a = { ...structuredClone(b.a), id: uid(), start: U.ins + b.a.start }; a.clip.id = uid(); placeClip(t, a); if (!ac.size) U.ref = { k: 'a', tr: t.id, id: a.id }; ac.add(a.id); end = Math.max(end, a.start + a.len); } U.ac = ac; U.tr = U.ref.tr; U.ns.clear(); U.ins = end; if (!eng.playing) eng.sp = end; });
  if (ok.length < N.length) toast(`有 ${N.length - ok.length} 個片段因為音軌種類不同，沒有貼上`);
}
/* 拖曳工具：回傳 move/up 都在同一元素上處理 */
let dragN = 0; const drag = (el, e, move, up) => { dragN++; try { el.setPointerCapture(e.pointerId); } catch { } const x0 = e.clientX, y0 = e.clientY; let mv = false; const m = ev => { if (!mv && Math.hypot(ev.clientX - x0, ev.clientY - y0) < (e.pointerType === 'touch' ? 7 : 4)) return; mv = true; move(ev.clientX - x0, ev.clientY - y0, ev); }, u = ev => { el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); up?.(mv || ev.type === 'pointercancel', ev); }; el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); };
const scrZone = x => { const s = scrG(), n = Math.min(8, s.w / 4); return x < s.x - 2 || x > s.x + s.w + 2 ? 'j' : x < s.x + n ? 'l' : x > s.x + s.w - n ? 'r' : 'm'; };
$('#ascr').addEventListener('pointerdown', e => {
  if (e.button) return; e.preventDefault(); e.target.focus({ preventScroll: true }); if (dbl(e)) return fitArr();
  const z = scrZone(e.offsetX), T = scrG().T; if (z === 'j') { const s = scrG(); U.ax = clamp((e.offsetX - s.w / 2) / Math.max(1, s.W - s.w), 0, 1) * s.room; drawArr(); }
  const s = scrG(T), a = U.ax, b = a + s.view, W = $('#lanes').clientWidth;
  drag(e.target, e, dx => {
    if (z === 'l') { const n = clamp(a + dx * T / s.W, 0, b - W / AZ1); U.az = clamp(W / (b - n), .8, AZ1); U.ax = Math.max(0, b - W / U.az); }
    else if (z === 'r') U.az = clamp(W / Math.max(W / AZ1, b + dx * T / s.W - a), .8, AZ1);
    else U.ax = clamp((s.x + dx) / Math.max(1, s.W - s.w), 0, 1) * s.room;
    drawArr(); drawScr(Math.max(T, U.ax + W / U.az));
  }, mv => { if (!mv && tapD2) return fitArr(); drawArr(); });
});
$('#ascr').addEventListener('pointermove', e => { if (!e.buttons) e.target.style.cursor = { l: 'ew-resize', r: 'ew-resize', m: 'grab', j: 'pointer' }[scrZone(e.offsetX)]; });
$('#ascr').addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); e.stopPropagation(); U.ax = clamp(U.ax + (e.deltaX || e.deltaY) / U.az, 0, scrG().room); drawArr(); }, { passive: false });
$('#ascr').addEventListener('keydown', e => { const s = scrG(), n = { ArrowLeft: U.ax - P.sig, ArrowRight: U.ax + P.sig, PageUp: U.ax - s.view * .9, PageDown: U.ax + s.view * .9, Home: 0, End: s.room }[e.key]; if (n == null) return; e.preventDefault(); e.stopPropagation(); U.ax = clamp(n, 0, s.room); drawArr(); });
$('#ruler').addEventListener('pointermove', e => { if (e.buttons) return; const b = U.ax + e.offsetX / U.az, L = P.loop, z = U.az; e.target.style.cursor = e.offsetY >= 14 ? '' : Math.min(Math.abs(b - L.start), Math.abs(b - L.end)) * z < 9 ? 'ew-resize' : b > L.start && b < L.end ? 'grab' : 'crosshair'; });
$('#ruler').addEventListener('pointerdown', e => {
  const x = e.offsetX, b = U.ax + x / U.az, L = P.loop;
  if (e.offsetY < 14) { const s = L.start, n = L.end, z = U.az, ed = Math.abs(b - s) * z < 9 ? 'l' : Math.abs(b - n) * z < 9 ? 'r' : b > s && b < n ? 'm' : 'n'; let st = false; drag(e.target, e, (dx, dy, v) => { if (!st) { snap(); st = true; } const d = dx / z, k = t => Math.max(0, Math.round(snapA(t, v) * 8) / 8); if (ed === 'l') L.start = Math.min(k(s + d), n - .25); else if (ed === 'r') L.end = Math.max(k(n + d), s + .25); else if (ed === 'm') { L.start = k(s + d); L.end = L.start + n - s; } else { const a = k(b), c = k(b + d); L.start = Math.min(a, c); L.end = Math.max(a, c, L.start + .25); } drawArr(); }, mv => { if (mv) save(); else if (ed !== 'n') { L.on = !L.on; save(); rBar(); drawArr(); } }); return; }
  const az = U.az; drag(e.target, e, (dx, dy) => { U.az = clamp(az * Math.exp(dy / 90), .8, AZ1); U.ax = Math.max(0, b - (x + dx) / U.az); drawArr(); }, mv => { if (!mv) { U.ins = Math.max(0, snapA(b)); drawArr(); if (eng.playing) { eng.stop(); eng.play(U.ins); } else eng.sp = U.ins; } });
});
document.addEventListener('pointerdown', e => { U.foc = !!e.target.closest?.('#arr'); }, true);   /* 全選要選音符還是片段，看最後點在哪裡 */
let lastTap = { t: 0 }; const dbl = e => { if (e.pointerType === 'touch') return false; const n = performance.now(), d = n - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 9; lastTap = d ? { t: 0 } : { t: n, x: e.clientX, y: e.clientY }; return d; };
/* 觸控雙擊（畫布、標記、音軌下緣與總覽條）；滑鼠的在 dbl。兩下都要是單指輕點（短、幾乎沒移動），第二下放開才算。滑動、縮放、長按、停住慣性捲動都不算，並清掉前一下。
   掛在 window 的擷取階段，比長按、縮放與捲動的處理更早看到事件 */
let tapD2 = false, tapTwo = false; const onTap2 = f => { const g = () => { for (const v of ['pointerup', 'pointercancel']) document.removeEventListener(v, g); if (tapD2) f(); }; for (const v of ['pointerup', 'pointercancel']) document.addEventListener(v, g); };
/* 用名稱而不是元素來認：第一下放開後，裝置頁可能已經重畫 */
const tapKey = el => { const m = el.closest?.('.mk,.hrz'); return m ? m.className.split(' ')[0] + (m.dataset.mk || m.dataset.t) : ['lanes', 'roll', 'mks', 'ascr'].includes(el.id) ? el.id : el.closest?.('#chs') ? 'chs' : el.matches?.('canvas.eq,canvas.fxv,canvas.srcc') ? [U.tr, U.pad, el.classList[0], el.dataset.n].join() : ''; };
{
  let cur = null, last = null, sc = -1e4; $('#arrBody').addEventListener('scroll', e => { sc = e.timeStamp; }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return; tapD2 = tapTwo = false; const p = last, id = tapKey(e.target); last = null; if (!e.isPrimary || !id) { cur = null; return; }
    cur = { el: id, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, ok: e.timeStamp - sc > 120, two: p?.el === id && e.timeStamp - p.t < 350 && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 24 }; tapTwo = cur.ok && cur.two;
  }, true);
  addEventListener('pointermove', e => { if (cur && e.pointerId === cur.id && Math.hypot(e.clientX - cur.x, e.clientY - cur.y) > 8) cur.ok = false; }, true);
  for (const v of ['pointerup', 'pointercancel']) addEventListener(v, e => {
    const c = cur; if (!c || e.pointerId !== c.id) return; cur = null; if (v === 'pointercancel' || !c.ok || e.timeStamp - c.t > 300 || Math.hypot(e.clientX - c.x, e.clientY - c.y) > 8) return;
    if (c.two) tapD2 = true; else last = { el: c.el, t: e.timeStamp, x: c.x, y: c.y };
  }, true);
}
const laneHit = (x, y) => { const r = rows().find(r => y >= r.y && y < r.y + r.h), b = U.ax + x / U.az; return { r, b, a: r && !r.auto && !r.take && !r.bus && r.t.arr.find(a => b >= a.start && b < a.start + a.len) }; };
const laneDown = (e, re) => {
  if (e.button) return; closeMenu(); const z = U.az, { r, b, a } = laneHit(e.offsetX, e.offsetY), fin = e.pointerType === 'touch', tch = fin && !re, d2 = re ? re.d2 : dbl(e);
  /* 觸控：沒選取的片段與空白處先當成捲動，選取後才拖得動 */
  if (tch && !r?.take && !(r?.auto ? (r.t.auto[r.auto] || []).some(p => Math.abs(p.t - b) * z < 20 && Math.abs(clamp(1 - (e.offsetY - r.y - 5) / (r.h - 11), 0, 1) - p.v) < .4) : a && U.ac.has(a.id))) return panOr(e, panA(), () => laneDown(e, { d2: tapD2 }));
  if (r?.take) return takeDown(e, r, b, d2); if (r?.auto) {
    const A = r.t.auto[r.auto] ||= [], Y = y => clamp(1 - (y - r.y - 5) / (r.h - 11), 0, 1); let p = A.find(p => Math.abs(p.t - b) * z < (e.pointerType === 'touch' ? 20 : 8) && Math.abs(Y(e.offsetY) - p.v) < (e.pointerType === 'touch' ? .4 : .22)), had = !!p; snap(); if (!p) { p = { t: Math.max(0, snapA(b, e)), v: Y(e.offsetY) }; A.push(p); A.sort((x, y) => x.t - y.t); } const t0 = p.t, v0 = p.v; drawArr();
    const tip = () => U.tip = { x: (p.t - U.ax) * z, y: r.y + 5 + (1 - p.v) * (r.h - 11), s: [autoFmt(r.t, r.auto, p.v), posS(p.t)] }; tip(); drawArr(); let ly = 0, vv = v0;
    drag(e.target, e, (dx, dy, v) => { const i = A.indexOf(p); p.t = clamp(snapE(t0 + dx / z, v), A[i - 1]?.t ?? 0, A[i + 1]?.t ?? 1e5); vv -= (dy - ly) / (r.h - 11) * (v.shiftKey ? .15 : 1); ly = dy; p.v = clamp(vv, 0, 1); tip(); drawArr(); }, mv => { U.tip = null; if (!mv && had) A.splice(A.indexOf(p), 1); eng.sync(); save(); rArr(); if (U.det === 'dev') rDetail(); }); return;
  }
  if (!a) { if (r && d2 && r.t.type === 'midi') { const q = barAt(P, b), s = q.t, S = q.e - q.t; edit(() => { const n = { id: uid(), start: s, len: S, off: 0, clip: { ...newClip(r.t), len: S } }; placeClip(r.t, n); pickArr(r.t, n.id); U.det = 'clip'; if (!isPh()) U.min = false; fitRoll(); }); return; }   // 手機留在編曲畫面
    return marquee(e, b, () => { U.ac.clear(); if (r) { U.tr = r.t.id; U.ins = Math.max(0, snapA(b, e)); if (!eng.playing) eng.sp = U.ins; } rArr(); rDetail(); });
  }
  if (e.shiftKey) { U.ac.has(a.id) ? U.ac.delete(a.id) : U.ac.add(a.id); const f = U.ac.has(a.id) ? [r.t, a] : arrSel()[0]; U.ref = f ? { k: 'a', tr: U.tr = f[0].id, id: f[1].id } : null; fitRoll(); drawArr(); rDetail(); return; }
  if (!U.ac.has(a.id)) { pickArr(r.t, a.id); } else U.ref = { k: 'a', tr: r.t.id, id: a.id }; U.tr = r.t.id; U.ns.clear(); const open = () => { U.det = 'clip'; U.min = false; }; if (d2 && !fin) open(); fitRoll(); rArr(); rDetail();
  const ed = zoneOf(a, r, e.offsetX, e.offsetY), el = e.target, ax0 = U.ax; let st = false, copy = false, last = null, on = true;
  const sel = P.tracks.flatMap((t, i) => t.arr.filter(q => U.ac.has(q.id)).map(q => { const [fi, fo] = fadeLen(q); return { a: q, t, i, s: q.start, len: q.len, off: q.off, fi, fo, ic: q.ic || 0, oc: q.oc || 0 }; })), me = sel.find(s => s.a === a);
  /* 選取的片段彼此不重疊：改長度時最多碰到隔壁那一個 */
  const lim = (s, side) => { const o = sel.filter(q => q !== s && q.t === s.t); return side > 0 ? Math.min(Infinity, ...o.filter(q => q.s >= s.s + s.len - EPS).map(q => q.s)) : Math.max(0, ...o.filter(q => q.s + q.len <= s.s + EPS).map(q => q.s + q.len)); };
  const go = () => {
    const { dx, dy, v } = last, db = dx / z + U.ax - ax0; let s;
    if (!st) { snap(); st = true; if ((v.ctrlKey || v.metaKey) && ed === 'm') { copy = true; for (const s of sel) s.t.arr.push({ ...structuredClone(s.a), id: uid() }); } }
    if (ed === 'r') { const d = snapE(me.s + me.len + db, v, U.ac) - me.s - me.len; for (const s of sel) s.a.len = clamp(s.len + d, LMIN, lim(s, 1) - s.s); s = [lenS(a.len), posS(a.start + a.len)]; }
    else if (ed === 'l') { const d0 = snapE(me.s + db, v, U.ac) - me.s; for (const s of sel) { const n = clamp(s.s + d0, lim(s, -1), s.s + s.len - LMIN), d = n - s.s; s.a.start = n; s.a.len = s.len - d; s.a.off = ((s.off + d) % s.a.clip.len + s.a.clip.len) % s.a.clip.len; } s = [posS(a.start), lenS(a.len)]; }
    else if (ed === 'fi' || ed === 'fo') { const d = ed === 'fi' ? db : -db; for (const s of sel) { const v = Math.round(clamp(s[ed] + d, 0, s.len - (ed === 'fi' ? s.fo : s.fi)) * 960) / 960; s.a[ed] = v; } s = [`${ed === 'fi' ? '淡入' : '淡出'} ${n3(a[ed])} 拍`]; }
    else if (ed === 'ic' || ed === 'oc') { for (const s of sel) if (s.a[ed === 'ic' ? 'fi' : 'fo']) s.a[ed] = clamp(s[ed] - dy / 40, -1, 1); s = [`弧度 ${Math.round(a[ed] * 100)}%`]; }
    else {
      const min = -Math.min(...sel.map(s => s.s)), c1 = snapE(me.s + db, v, U.ac) - me.s, c2 = snapE(me.s + me.len + db, v, U.ac) - me.s - me.len, free = v.altKey || U.asnap === 'off', g1 = snapA(me.s + db, v) - me.s, d = Math.max(min, free || Math.abs(c1 - g1) > EPS || Math.abs(c2 - db) >= Math.abs(c1 - db) || Math.abs(snapA(me.s + me.len + db, v) - me.s - me.len - c2) < EPS ? c1 : c2);   // 開頭優先，結尾只吸附片段邊緣
      const o = laneHit(v.offsetX, v.offsetY).r, di = o ? (o.t.isGrp ? P.tracks.findIndex(t => t.grp === o.t.id) : o.t.type === 'bus' ? P.tracks.length - 1 : P.tracks.indexOf(o.t)) - me.i : 0; for (const s of sel) { s.a.start = s.s + d; const to = P.tracks[s.i + di]; if (to && to.type === s.t.type && !to.arr.includes(s.a)) { const f = P.tracks.find(t => t.arr.includes(s.a)); f.arr.splice(f.arr.indexOf(s.a), 1); to.arr.push(s.a); if (s.a === a) U.ref = { k: 'a', tr: U.tr = to.id, id: a.id }; } } s = [posS(a.start)];
    }
    U.tip = { x: v.offsetX, y: v.offsetY, s }; drawArr();
  };
  /* 拖到畫面左右邊緣時自動捲動 */
  const roll = () => { if (!on) return; if (last && /^[mlr]$/.test(ed)) { const x = last.v.offsetX, W = el.clientWidth, k = x > W - 24 ? 1 : x < 24 && U.ax > 0 ? -1 : 0; if (k) { U.ax = Math.max(0, U.ax + k * 7 / z); go(); } } requestAnimationFrame(roll); }; roll();
  drag(el, e, (dx, dy, v) => { last = { dx, dy, v }; go(); }, mv => { on = false; U.tip = null; if (!mv) { if (!fin || !tapD2) return drawArr(); open(); fitRoll(); rArr(); return rDetail(); } const keep = new Set(sel.map(s => s.a.id)); if (ed === 'm') autoWith(sel.map(s => ({ t: s.t, s: s.s, len: s.len, to: P.tracks.find(t => t.arr.includes(s.a)), d: s.a.start - s.s })), copy); for (const s of sel) { const t = P.tracks.find(t => t.arr.includes(s.a)); clearRange(t, s.a.start, s.a.start + s.a.len, keep); t.arr.sort((x, y) => x.start - y.start); } eng.sync(); save(); rArr(); rDetail(); });
}; $('#lanes').addEventListener('pointerdown', e => laneDown(e));
$('#lanes').addEventListener('pointermove', e => { if (e.buttons) return; const { a, r } = laneHit(e.offsetX, e.offsetY), k = a && zoneOf(a, r, e.offsetX, e.offsetY); e.target.style.cursor = r?.auto || r?.take ? 'crosshair' : !a ? 'text' : k === 'm' ? 'grab' : k[1] === 'c' ? 'ns-resize' : 'ew-resize'; const h = a?.id || null; if (h !== (U.hc || null)) { U.hc = h; drawArr(); } });
$('#lanes').addEventListener('pointerleave', () => { if (U.hc) { U.hc = null; drawArr(); } });
/* 淡入淡出的快速按鈕：預設 1 小節，短片段取四分之一。全部都有時再按一次就移除 */
function fadeQ(k) { const S = arrSel(); if (!S.length) return toast('請先在編曲中選取片段'); const off = S.every(([, a]) => a[k] > 0); edit(() => { for (const [, a] of S) { a[k] = off ? 0 : Math.min(P.sig, a.len / 4); } }, () => { rArr(); rDetail(); }); }
/* 用鍵盤微移或改長度 */
function nudge(d, len) { const S = arrSel(), g = U.asnap === 'off' ? 1 / 32 : gridA(); edit(() => { if (len) for (const [, a] of S) a.len = Math.max(LMIN, a.len + d * g); else { const m = Math.max(d * g, -Math.min(...S.map(([, a]) => a.start))); autoWith(S.map(([t, a]) => ({ t, to: t, s: a.start, len: a.len, d: m }))); for (const [, a] of S) a.start += m; } const keep = new Set(U.ac); for (const [t, a] of S) { clearRange(t, a.start, a.start + a.len, keep); t.arr.sort((x, y) => x.start - y.start); } }, () => { rArr(); rDetail(); }); }
$('#arr').addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomArr(Math.exp(-e.deltaY / 200), e.offsetX); } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); U.ax = Math.max(0, U.ax + (e.deltaX || e.deltaY) / U.az); drawArr(); } }, { passive: false });

/* ───── 編曲：標記、時間軸、收合、混音器、群組、錄音版本 ───── */
U.follow = ls.get('follow') !== '0'; U.amix = ls.get('amix') === '1';
const tm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/* 目前位置的速度與拍號由誰決定：專案本身，或前面的某個標記 */
const zoneAt = () => eng.playing ? eng.pos().sp : eng.sp, zone = k => eng.listen === 'ses' ? P : markFor(P, zoneAt(), k);
const zoneMsg = z => { if (z !== P) toast(`已修改標記「${z.n || posS(z.t)}」之後的設定`); else if (P.marks.some(m => m.bpm || m.sig)) toast('已修改歌曲開頭的設定，後面有標記的地方不變'); };
function zoneShow() { const b = $('#bpm'), s = $('#sig'), v = zone('bpm').bpm, q = zone('sig').sig; if (b && b !== document.activeElement && +b.value !== v) b.value = v; if (s && s !== document.activeElement && +s.value !== q) s.value = q; }
/* 開著「自動化跟著片段」時，把片段範圍裡的自動化一起搬走 */
const autoWith = (M, copy) => { if (P.alock === false) moveAuto(P, M, copy, edHold, autoDef); };

function rArrT() {
  $('#arrTop').classList.toggle('ct', !!P.ct?.on); $('#chs').hidden = !P.ct?.on;
  $('#arrTools').innerHTML = `<div><button data-a="addmenu" aria-label="新增音軌">+ 軌</button><button data-a="follow" class="${U.follow ? 'on' : ''}" aria-pressed="${U.follow}" data-i="跟隨播放|亮起時，播放線走出畫面，編曲會自動翻到下一頁。關閉後畫面停在原地，方便邊聽邊改別的段落。">跟隨</button></div>
  <div class="mkc"><button data-a="mkadd" data-i="新增標記|在播放位置或插入點加一個段落標記，例如主歌、副歌。">+ 標記</button><button data-a="mkprev" aria-label="上一個標記" ${P.marks.length ? '' : 'disabled'}>◂</button><button data-a="mknext" aria-label="下一個標記" ${P.marks.length ? '' : 'disabled'}>▸</button><button data-a="ctgl" class="${P.ct?.on ? 'on' : ''}" aria-pressed="${!!P.ct?.on}" data-i="和弦軌|在編曲最上方顯示整首歌的和弦。可以自己輸入，也可以從和弦進行、辨識和弦或文字產生放進來。">和弦</button></div>${P.ct?.on ? '<div class="ctr"><button data-a="ctmenu" aria-haspopup="true" data-i="和弦軌選單|加入和弦進行、轉成 MIDI 音軌、在鋼琴捲軸顯示和弦音，或收起和弦軌。">和弦軌 ▾</button><button data-a="gen" data-i="文字產生和弦與旋律|寫下想要的感覺，產生可以再修改的音符。">文字產生…</button></div>' : ''}`;
  $('#arrFt').innerHTML = `<output data-i="全長|編曲最後一個片段結束的時間。">${tm(secAt(P, songEnd()))}</output><button data-a="fith" class="${P.tracks.every(t => t.fold) ? 'on' : ''}" aria-label="顯示全部音軌" data-i="顯示全部音軌|調整每一軌的高度，讓所有音軌都看得到；再按一次回到原本的高度。（H，電腦鍵盤彈奏關閉時）">H</button><button data-a="fitw" aria-label="顯示整首歌" data-i="顯示整首歌|縮放到看得見整首歌，再按一次回到剛才的位置。（W，電腦鍵盤彈奏關閉時）">W</button><button data-a="amix" class="${U.amix ? 'on' : ''}" aria-pressed="${U.amix}" data-i="混音器|在編曲下方顯示每一軌的推桿、聲像與傳送，不用切回 Session。">混音器</button>`;
}
/* 編曲下方的混音器，和 Session 用同一套推桿 */
function rArrMix() {
  const el = $('#arrMix'); el.hidden = !U.amix; if (!U.amix) { el.innerHTML = ''; return; } KN.mix = []; $('#session').innerHTML = ''; const x = el.scrollLeft, y = el.scrollTop;
  const col = (t, k) => `<div class="col ${t.type === 'audio' ? 'aud ' : ''}${k === 'g' ? 'gcol ' : ''}${U.tr === t.id ? 'sel' : ''}" data-t="${t.id}" style="--c:${t.color}"><button class="chead" data-a="seltr" data-t="${t.id}">${esc(t.name)}</button>${mixer(t, k)}</div>`;
  el.innerHTML = trkRows().map(t => col(t, t.isGrp ? 'g' : 't')).join('') + P.returns.map(t => col(t, 'r')).join('') + col(P.master, 'm'); el.scrollLeft = x; el.scrollTop = y;
}

/* 標記列：標記是真正的按鈕，內容沒變時只移動位置，拖曳與鍵盤焦點才不會中斷 */
let mkK = '';
function drawMk() {
  const el = $('#mks'), W = el.clientWidth, k = JSON.stringify(P.marks.map(m => [m.id, m.n, m.bpm, m.sig])) + document.documentElement.lang; if (k !== mkK || el.children.length !== P.marks.length) { mkK = k; el.innerHTML = P.marks.map(m => `<button class="mk" data-a="mkgo" data-mk="${m.id}">${esc(m.n)}${m.bpm ? `<small translate="no">${+m.bpm.toFixed(2)} BPM</small>` : ''}${m.sig ? `<small translate="no">${m.sig}/4</small>` : ''}</button>`).join(''); }
  P.marks.forEach((m, i) => { const e = el.children[i], x = (m.t - U.ax) * U.az, n = P.marks[i + 1], w = n ? (n.t - m.t) * U.az - 2 : 180; e.style.transform = `translateX(${x}px)`; e.style.maxWidth = clamp(w, 12, 180) + 'px'; e.style.visibility = x < -180 || x > W ? 'hidden' : ''; });
}
/* 分：秒。標籤間隔隨縮放改變，速度中途改變時間距也會跟著變 */
function drawSec() {
  const { g, W, H } = cv($('#secs')), z = U.az, s0 = secAt(P, U.ax), pps = z * bpmAt(P, U.ax) / 60, st = [.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find(s => s * pps >= 58) || 1200; g.font = '12px "IBM Plex Sans Condensed",sans-serif'; g.fillStyle = css('dim');
  for (let i = Math.floor(s0 / st), n = 0; n < 400; i++, n++) { const s = i * st, x = (beatAt(P, s) - U.ax) * z; if (x > W) break; g.fillRect(Math.round(x), 0, 1, 8); g.fillText(tm(s) + (st < 1 && s % 1 ? '.5' : ''), x + 4, 18); }
}
const markSort = () => P.marks.sort((a, b) => a.t - b.t);
function goBeat(t) { U.ins = t; if (eng.playing) { eng.stop(); eng.play(t); } else eng.sp = t; const w = $('#lanes').clientWidth / U.az; if (t < U.ax || t > U.ax + w * .95) U.ax = Math.max(0, t - w * .1); drawArr(); zoneShow(); }
function addMark(t) {
  t = Math.max(0, t); const h = P.marks.find(m => Math.abs(m.t - t) < .05); if (h) return markDlg(h); let i = P.marks.length + 1; while (P.marks.some(m => m.n === `段落 ${i}`)) i++;
  edit(() => { P.marks.push({ id: uid(), t, n: `段落 ${i}` }); markSort(); }, rArr); toast('已加上標記，雙擊標記可以改名');
}
const markDel = m => edit(() => { P.marks = P.marks.filter(k => k !== m); });
async function markDlg(m) {
  const b0 = bpmAt(P, m.t), s0 = barAt(P, m.t).s, pr = dlg(`<h3>標記設定</h3><div class="xb kd"><label class="kr3"><span>名稱</span><input type="text" name="n" value="${esc(tx(m.n))}" maxlength="40" autocomplete="off"></label><div class="mkq">${['前奏', '主歌', '導歌', '副歌', '間奏', '橋段', '尾奏'].map(n => `<button type="button" data-qn="${n}">${n}</button>`).join('')}</div>
  <label class="o"><input type="checkbox" name="tb" ${m.bpm ? 'checked' : ''}><span>從這裡改變速度</span><input type="number" name="b" min="40" max="240" step="any" value="${m.bpm || b0}" aria-label="速度 BPM" class="w1"></label>
  <label class="o"><input type="checkbox" name="ts" ${m.sig ? 'checked' : ''}><span>從這裡改變拍號</span><select name="s" aria-label="拍號" class="w1">${opt([[3, '3/4'], [4, '4/4'], [5, '5/4'], [6, '6/4'], [7, '7/4']], m.sig || s0)}</select></label><p>會維持到下一個改變速度或拍號的標記。</p></div><div class="row">${isPh() ? '<button type="button" class="mkx">刪除標記</button>' : ''}<button type="button" data-a="dclose">取消</button><button class="on" value="ok">確定</button></div>`);
  const fm = $('#dlg form'); fm.addEventListener('click', e => { const q = e.target.dataset.qn; if (q) { fm.elements.n.value = tx(q); fm.dataset.q = q; } }); fm.addEventListener('input', e => { const n = e.target.name; if (n === 'b') fm.elements.tb.checked = true; if (n === 's') fm.elements.ts.checked = true; });
  $('#dlg .mkx')?.addEventListener('click', () => $('#dlg').close('del')); const r = await pr; if (!r || !P.marks.includes(m)) return; if (r.v === 'del') return markDel(m); const d = r.f, v = d.get('n').trim(), q = fm.dataset.q;
  edit(() => { m.n = v === tx(m.n) ? m.n : q && v === tx(q) ? q : v; if (d.get('tb')) m.bpm = clamp(+d.get('b') || b0, 40, 240); else delete m.bpm; if (d.get('ts')) m.sig = +d.get('s'); else delete m.sig; if (m.bpm || m.sig) m.t = Math.round(m.t); markSort(); });
}
function markMenu(x, y, m) {
  if (!m) return; menu(x, y, [['從這裡播放', () => { goBeat(m.t); if (!eng.playing) A.play(); }], ['循環到下一個標記', () => { const n = P.marks.find(k => k.t > m.t + EPS), e = n ? n.t : songEnd(); if (e - m.t < .25) return toast('後面沒有內容可以循環'); edit(() => Object.assign(P.loop, { start: m.t, end: e, on: true })); }], '-', ['改名、速度與拍號…', () => markDlg(m)], ['刪除標記', () => markDel(m)]]);
}
$('#mks').addEventListener('pointerdown', e => {
  if (e.button) return; const b = e.target.closest('.mk'); const fin = e.pointerType === 'touch'; if (!b) { if (dbl(e)) addMark(snapA(U.ax + e.offsetX / U.az)); return; }
  const m = P.marks.find(k => k.id === b.dataset.mk), t0 = m.t; let st = false; if (dbl(e)) { e.preventDefault(); suppress = true; setTimeout(() => suppress = false, 400); return markDlg(m); }
  drag(b, e, (dx, dy, v) => { if (!st) { if (fin && Math.hypot(dx, dy) < 10) return; snap(); st = true; b.classList.add('on'); } const r = Math.max(0, snapA(t0 + dx / U.az, v)); m.t = m.bpm || m.sig ? Math.round(r) : r; drawArr(); }, () => { if (!st) return; b.classList.remove('on'); suppress = true; setTimeout(() => suppress = false); markSort(); eng.sync(); save(); mkK = ''; rArr(); zoneShow(); });
});

/* 觸控雙擊等到 click 才處理：太早開視窗，這次點擊會落在視窗的按鈕上 */
$('#mks').addEventListener('click', e => { if (e.pointerType !== 'touch' || !tapD2 || suppress) return; const b = e.target.closest('.mk'); tapD2 = false; e.stopPropagation(); if (b) markDlg(P.marks.find(k => k.id === b.dataset.mk)); else addMark(snapA(U.ax + e.offsetX / U.az)); });

/* ───── 和弦軌：編曲最上方的一條，資料與運算在 compose.js ───── */
let ctK = '', ctBd = null; U.cts = new Set(); U.ctn = ls.get('ctn') === '1';
const ctL = () => P.ct?.L || [], ctKeyOf = () => chKey || chKey0(), ctSel = () => ctL().filter(x => U.cts.has(x.id)), ctNew = () => (P.ct ||= { on: true, L: [] }), ctX = e => U.ax + (e.clientX - $('#chs').getBoundingClientRect().left) / U.az;
/* 點選和弦時放掉片段的選取，Delete 與拷貝才不會弄錯對象 */
const ctPick = (x, add) => { if (!add) U.cts.clear(); if (x) { add && U.cts.has(x.id) ? U.cts.delete(x.id) : U.cts.add(x.id); U.ac.clear(); U.ns.clear(); if (U.ref?.k === 'a') { U.ref = null; rDetail(); } } drawArr(); };
function drawCt() {
  if (!P.ct?.on) return; const el = $('#chs'), W = el.clientWidth, a = U.ax, b = a + W / U.az, V = ctL().filter(x => x.s < b && x.s + x.d > a), k = JSON.stringify(V.map(x => [x.id, crName(x)])) + '|' + !ctL().length;
  if (k !== ctK) { ctK = k; const f = document.activeElement?.dataset?.cx; el.innerHTML = V.map(x => `<button class="cx" data-cx="${x.id}" translate="no">${esc(crName(x))}</button>`).join('') + (ctL().length ? '' : `<span class="cxh">${isPh() ? '點兩下新增和弦' : '雙擊新增和弦'}</span>`); if (f) el.querySelector(`[data-cx="${f}"]`)?.focus({ preventScroll: true }); }
  V.forEach((x, i) => { const e = el.children[i], l = Math.max((x.s - a) * U.az, -4), r = Math.min((x.s + x.d - a) * U.az, W + 4); e.style.transform = `translateX(${l}px)`; e.style.width = Math.max(3, r - l - 1) + 'px'; const s = U.cts.has(x.id); e.classList.toggle('on', s); e.setAttribute('aria-pressed', s); e.classList.toggle('sm', r - l < 26); });
}
/* 雙擊的那一小節如果是空的就放滿整個小節，否則填滿那個空格 */
const ctGap = b => { const q = barAt(P, Math.max(0, b)), L = ctL(), p = L.filter(x => x.s <= b).pop(), n = L.find(x => x.s > b), s = Math.max(q.t, p ? p.s + p.d : 0), e = Math.min(q.e, n ? n.s : Infinity); return { s, d: Math.max(CTMIN, e - s) }; };
async function ctDlg(x, at) {
  const K = ctKeyOf(), g = x || { ...ctGap(at), r: crRoot(K.root, K), q: K.type === 'minor' ? 'm' : 'maj', v: 0 }, v = { r: g.r, q: g.q, v: g.v || 0 }, Q = [0, 1, 2, 3, 4, 5, 6].map(i => chOn(K, i, [1, 3, 5])).filter(Boolean).map(c => ({ r: crRoot(c.pc, K), q: c.q, v: 0 }));
  const pr = dlg(`<h3>${x ? '編輯和弦' : '新增和弦'}</h3><div class="xb kd ctd"><label class="kr3"><span>和弦名稱</span><input id="ctN" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" translate="no"></label><p class="bad" id="ctE" hidden>看不懂這個和弦名稱。例如 C、Am7、F♯m、G/B。</p>
  <div class="mkq" role="group" aria-label="這個調常用的和弦" translate="no">${Q.map((c, i) => `<button type="button" data-ctq="${i}">${crName(c)}</button>`).join('')}</div>
  <div class="cre"><label>根音<select data-ct="r" translate="no"></select></label><label>種類<select data-ct="q">${Object.entries(CHQ).map(([q, y]) => `<option value="${q}">${y.n}</option>`).join('')}</select></label><label>最低音<select data-ct="v" translate="no"></select></label></div>
  <label class="kr3"><span>長度（拍）</span><input type="number" name="d" min="${CTMIN}" max="256" step="any" value="${+g.d.toFixed(3)}" class="w1"></label></div><div class="row">${x ? '<button type="button" class="mkx">刪除</button>' : ''}<button type="button" id="ctP">試聽</button><button type="button" data-a="dclose">取消</button><button class="on" value="ok" ${pvTouch || isPh() ? 'autofocus' : ''}>${x ? '確定' : '新增'}</button></div>`);
  const fm = $('#dlg form'), N = $('#ctN'), sh = nm => { const p = notePc(v.r); fm.querySelector('[data-ct=r]').innerHTML = opt(CRS.map((_, i) => [i, i === p ? v.r : crRoot(i, K)]), p); fm.querySelector('[data-ct=q]').value = v.q; fm.querySelector('[data-ct=v]').innerHTML = opt(CHQ[v.q].t.map((y, i) => [i, chNote(v.r, y)]), v.v); if (nm) N.value = crName(v); $('#ctE').hidden = true; fm.querySelector('.row .on').disabled = false; fm.querySelectorAll('[data-ctq]').forEach((b, i) => b.classList.toggle('on', Q[i].r === v.r && Q[i].q === v.q)); }; sh(true);
  N.addEventListener('input', () => { const c = chParse(N.value); if (c) { Object.assign(v, c); sh(); } else { $('#ctE').hidden = !N.value.trim(); fm.querySelector('.row .on').disabled = true; } });
  fm.addEventListener('change', e => { const f = e.target.dataset.ct; if (!f) return; if (f === 'r') v.r = crRoot(+e.target.value, K); else if (f === 'q') { v.q = e.target.value; v.v = Math.min(v.v, CHQ[v.q].t.length - 1); } else v.v = +e.target.value; sh(true); chPlay({ ...v, o: 0 }, 1.2); });
  fm.addEventListener('click', e => { const q = e.target.dataset.ctq; if (q) { Object.assign(v, Q[q]); sh(true); chPlay({ ...v, o: 0 }, 1.2); } if (e.target.id === 'ctP') chPlay({ ...v, o: 0 }, 1.2); if (e.target.matches('.mkx')) $('#dlg').close('del'); });
  const r = await pr; chHush(); if (!r || x && !ctL().includes(x)) return; if (r.v === 'del') return ctDel1([x]); const d = clamp(+r.f.get('d') || g.d, CTMIN, 256);
  edit(() => { const c = ctNew(), n = { id: x?.id || uid(), s: g.s, ...v, d }; if (x) c.L.splice(c.L.indexOf(x), 1); ctPut(c.L, [n]); U.cts = new Set([n.id]); }, rArr); drawRoll();
}
const ctDel1 = S => { if (!S.length) return; edit(() => { P.ct.L = P.ct.L.filter(x => !S.includes(x)); U.cts.clear(); }, rArr); drawRoll(); };
const ctCopy1 = S => { if (!S.length) return false; const o = S[0].s; ctBd = S.map(x => ({ ...x, s: x.s - o })); lastBd = 'h'; toast(S.length > 1 ? `已拷貝 ${S.length} 個和弦` : '已拷貝和弦'); return true; };
const ctPaste = at => { if (!ctBd?.length) return toast('還沒有拷貝任何和弦'); edit(() => { const N = ctCopy(ctBd).map(x => ({ ...x, s: x.s + at })); ctPut(ctNew().L, N); P.ct.on = true; U.cts = new Set(N.map(x => x.id)); }, rArr); drawRoll(); };
const ctEnd = S => Math.max(...S.map(x => x.s + x.d));
/* 移動或改長度：每次都從原本的樣子重算，拖過頭再拖回來不會吃掉別的和弦 */
const ctMove = (B, S, d) => { const I = new Set(S.map(x => x.id)); d = Math.max(d, -S[0].s); P.ct.L = ctPut(structuredClone(B.filter(x => !I.has(x.id))), S.map(x => ({ ...x, s: x.s + d }))); }, ctSize = (B, x, d) => { P.ct.L = ctPut(structuredClone(B.filter(y => y.id !== x.id)), [{ ...x, d: Math.max(CTMIN, d) }]); };
$('#chs').addEventListener('pointerdown', e => {
  if (e.button) return; const el = $('#chs'), b = ctX(e), x = ctAt(ctL(), b), th = e.pointerType === 'touch'; if (!th && dbl(e)) { e.preventDefault(); return ctDlg(x, b); }
  const go = () => {
    if (!x) return drag(el, e, () => { }, mv => { if (!mv) { if (U.cts.size) ctPick(null); U.ins = Math.max(0, snapA(b)); drawArr(); } });
    const w = x.d * U.az, edge = (x.s + x.d - b) * U.az < (th ? 16 : 7) && w > (th ? 44 : 18), was = U.cts.has(x.id), add = e.shiftKey || e.ctrlKey || e.metaKey; if (!was && !add) ctPick(x); const B = structuredClone(ctL()), S = B.filter(y => y.id === x.id || !add && U.cts.has(y.id)); let st = false;
    drag(el, e, (dx, dy, v) => { if (!st) { snap(); st = true; if (!U.cts.has(x.id)) ctPick(x, true); } if (edge) ctSize(B, x, snapA(x.s + x.d + dx / U.az, v) - x.s); else ctMove(B, S, snapA(x.s + dx / U.az, v) - x.s); drawArr(); }, mv => { if (st) { eng.sync(); save(); rArr(); drawRoll(); } else if (!mv) { if (add) ctPick(x, true); else if (was && U.cts.size > 1) ctPick(x); } });
  };
  /* 手指在還沒選取的和弦或空白處滑動是捲動；選取後才拖得動，按住不放也可以直接拖 */
  if (th && !(x && U.cts.has(x.id))) return panOr(e, panA(), go); go();
});
$('#chs').addEventListener('pointermove', e => { if (e.pointerType === 'touch' || e.buttons) return; const b = ctX(e), x = ctAt(ctL(), b); $('#chs').style.cursor = !x ? 'copy' : (x.s + x.d - b) * U.az < 7 && x.d * U.az > 18 ? 'ew-resize' : 'grab'; });
$('#chs').addEventListener('click', e => { if (e.pointerType === 'touch') { if (!tapD2) return; tapD2 = false; e.stopPropagation(); const b = ctX(e); return ctDlg(ctAt(ctL(), b), b); } const c = e.detail === 0 && e.target.closest('.cx'); if (c) ctDlg(ctL().find(x => x.id === c.dataset.cx)); });
$('#chs').addEventListener('focusin', e => { const c = e.target.closest('.cx'); if (c && !U.cts.has(c.dataset.cx) && c.matches(':focus-visible')) ctPick(ctL().find(x => x.id === c.dataset.cx)); });
document.addEventListener('pointerdown', e => { if (U.cts.size && !e.target.closest?.('#chs,#arrTools,.menu,dialog,#toast')) { U.cts.clear(); if (U.view === 'arr') drawCt(); } }, true);
function ctKey(e, k, low, cmd) {
  const S = ctSel(); if (!S.length || U.view !== 'arr') return false; const st = Math.max(CTMIN, Math.min(gridA() || 1, 4)), f = cmd ? { c: () => ctCopy1(S), x: () => { ctCopy1(S); ctDel1(S); }, v: () => ctPaste(ctEnd(S)), d: () => { ctCopy1(S); ctPaste(ctEnd(S)); }, a: () => { U.cts = new Set(ctL().map(x => x.id)); drawArr(); } }[low] : { Delete: () => ctDel1(S), Backspace: () => ctDel1(S), ArrowLeft: () => mv(-1), ArrowRight: () => mv(1) }[k];
  function mv(d) { edit(() => e.shiftKey ? ctSize(ctL(), S[0], S[0].d + d * st) : ctMove(ctL(), structuredClone(S), d * st), rArr); drawRoll(); }
  if (!f) return false; e.preventDefault(); f(); return true;
}
function ctCtx(x, y, e) {
  const b = ctX(e), c = ctAt(ctL(), b); if (!c) return menu(x, y, [['在這裡新增和弦…', () => ctDlg(null, b)], ...(ctBd ? [['貼上和弦', () => ctPaste(ctGap(b).s)]] : []), '-', ...ctList()]);
  if (!U.cts.has(c.id)) ctPick(c); const S = ctSel(); menu(x, y, [['編輯…', () => ctDlg(c)], ['試聽', () => chPlay({ ...c, o: 0 }, 1.4)], ['拷貝', () => ctCopy1(S)], ['就地複製', () => { ctCopy1(S); ctPaste(ctEnd(S)); }], ...(ctBd ? [['貼到後面', () => ctPaste(ctEnd(S))]] : []), ['選取全部和弦', () => { U.cts = new Set(ctL().map(q => q.id)); drawArr(); }], ['刪除', () => ctDel1(S)], '-', ...ctList()]);
}
const ctShow = v => { edit(() => { ctNew().on = v; U.cts.clear(); }, rArr); };
const ctList = () => [['文字產生和弦與旋律…', () => genOpen()], ...(U.cp.length ? [['加入「和弦進行」', ctFromCp]] : []), ...(ctL().length ? [['轉成 MIDI 音軌', ctMidi], ['清空和弦軌', () => ctDel1([...ctL()])]] : []), [(U.ctn ? '✓ ' : '') + '鋼琴捲軸顯示和弦音', ctTone], '-', ['收起和弦軌', () => ctShow(false)]];
const ctTone = () => { U.ctn = !U.ctn; ls.set('ctn', U.ctn ? '1' : ''); drawRoll(); toast(U.ctn ? '編曲片段的鋼琴捲軸會標出當下和弦的組成音' : '鋼琴捲軸不再標出和弦音'); };
/* 放進和弦軌：同一段原本的和弦會被取代，按一次復原就能還原 */
function ctAdd(N, msg) { if (!N.length) return; if (ctL().length + N.length > CTMAX) return toast(`和弦軌最多放 ${CTMAX} 個和弦`); const a = N[0].s, b = ctEnd(N), was = ctCut(ctL(), a, b).length; edit(() => { const c = ctNew(); c.on = true; ctPut(c.L, N.map(({ s, d, r, q, v }) => ({ id: uid(), s, d, r, q, v: v || 0 }))); U.cts.clear(); }); if (U.view !== 'arr') A.view({ dataset: { v: 'arr' } }); goSee(a); toast(was ? `已放進和弦軌，取代了原本的 ${was} 個和弦` : msg || `已把 ${N.length} 個和弦放進和弦軌`, 4000); }
const goSee = t => { const w = $('#lanes').clientWidth / U.az; if (t < U.ax || t > U.ax + w * .9) { U.ax = Math.max(0, t - w * .1); drawArr(); } };
function ctFromCp() { let s = nextBar(P, U.ins); const N = U.cp.map(c => { const x = { s, d: c.b, r: c.r, q: c.q, v: clamp(c.v | 0, 0, CHQ[c.q].t.length - 1) }; s += c.b; return x; }).filter(ctOk); ctAdd(N); }
const ctChs = L => L.map(x => ({ s: x.s, d: x.d, n: crName(x), k: ctPcs(x) })), genInst = () => PRESETS.find(p => p.n === '實錄平台鋼琴').make();
function ctMidi() {
  const L = ctL(); if (!L.length) return; const a = barAt(P, L[0].s).t, e = ctEnd(L), z = nextBar(P, e), M = L.map(x => ({ ...x, s: x.s - a, g: [x.s - a] })); let n = 0;
  edit(() => { const t = addTrack('midi', '和弦', genInst()), N = crNotes(M, { low: true, beat: false }); n = L.length; const x = { id: uid(), start: a, len: z - a, off: 0, clip: { id: uid(), name: '和弦', len: z - a, notes: N, chs: ctChs(M) } }; placeClip(t, x); pickArr(t, x.id); }); toast(`已把 ${n} 個和弦放進新的 MIDI 音軌`);
}
/* 鋼琴捲軸：標出和弦軌當下和弦的組成音。只畫底色，不會動到音符 */
function ctRoll(g, c, q, X, Y, W) {
  if (!U.ctn || q.dr || !ctL().length || U.ref?.k !== 'a') return; let o, a, b; if (c.multi) { o = MC.o; a = 0; b = c.len; } else { const r = trk(U.ref.tr)?.arr.find(x => x.id === U.ref.id); if (!r) return; o = r.start - r.off; a = r.off; b = Math.min(c.len, r.off + r.len); }
  for (const x of ctL()) { const s = Math.max(a, x.s - o), e = Math.min(b, x.s + x.d - o); if (e - s < EPS || X(e) < q.kw || X(s) > W) continue; const l = Math.max(X(s), q.kw), w = Math.min(X(e), W) - l, K = new Set(ctPcs(x)), r = notePc(x.r); g.fillStyle = css('acc'); q.R.forEach((p, i) => { const y = Y(i); if (!K.has(p % 12) || y < q.top - q.rh || y > q.bot) return; g.globalAlpha = p % 12 === r ? .34 : .2; g.fillRect(l, y, w - 1, q.rh - 1); }); g.globalAlpha = 1; }
}

/* 拖曳音軌標題的下緣調整高度，拖到很窄就收合；雙擊回到預設 */
document.addEventListener('pointerdown', e => {
  const h = e.target.closest?.('.hrz'), t = h && trk(h.dataset.t); if (!t || e.button) return; e.preventDefault(); const rst = () => { delete t.ah; save(); rArr(); }; if (dbl(e)) return rst(); const h0 = rowH(t); let v = h0;
  drag(h, e, (dx, dy) => { v = h0 + dy; t.ah = clamp(Math.round(v), RH, HMAX); h.parentElement.style.height = rowH(t) + 'px'; drawArr(); }, mv => { if (!mv) { if (tapD2) rst(); return; } if (v < 38) { t.fold = true; t.ah = h0; } save(); rArr(); });
});

/* 群組的列：收起時把裡面的片段畫成細條 */
function drawGrp(g, r, X, W) {
  const M = P.tracks.filter(t => t.grp === r.t.id), h = (r.h - 8) / Math.max(1, M.length); g.globalAlpha = r.t.mute ? .3 : r.t.fold ? .9 : .4;
  M.forEach((t, i) => { for (const a of t.arr) { const x = X(a.start), w = a.len * U.az; if (x > W || x + w < 0) continue; g.fillStyle = a.clip.color || t.color; g.fillRect(x, r.y + 3 + i * h, Math.max(1, w - 1), Math.max(1.5, h - 1)); } }); g.globalAlpha = 1;
}
/* 錄音版本的列：正在使用的部分塗滿，其餘變淡 */
const tkUsed = (t, k) => t.arr.filter(a => a.tk === k.id && !a.mu && a.start < k.start + k.len - EPS && a.start + a.len > k.start + EPS);
function drawTk(g, r, X, W) {
  const k = r.take, c = k.clip, x = X(k.start), w = k.len * U.az, y = r.y + 1, h = r.h - 3; if (x > W || x + w < 0) return;
  const body = () => { g.fillStyle = c.color || r.t.color; g.fillRect(x, y, w, h); g.fillStyle = '#17171a'; for (let s = -k.off; s < k.len; s += c.len) { if (c.sample) wave(g, c, x + s * U.az, y + 3, h - 6, 0, c.len, U.az, k.start + s); else if (c.notes.length) { const L = c.notes.map(n => n.p), lo = Math.min(...L), hi = Math.max(...L), q = Math.max(8, hi - lo + 1); for (const n of c.notes) if (n.s < c.len) g.fillRect(x + (s + n.s) * U.az, y + 3 + (hi - n.p) * (h - 6) / q, Math.max(1.5, Math.min(n.d, c.len - n.s) * U.az - .5), Math.max(1.5, (h - 6) / q - .5)); } } };
  g.save(); g.beginPath(); g.rect(x, y, Math.max(2, w - 1), h); g.clip(); g.globalAlpha = .32; body(); g.restore();
  for (const a of tkUsed(r.t, k)) { const s = Math.max(a.start, k.start), e = Math.min(a.start + a.len, k.start + k.len), x0 = X(s), w0 = (e - s) * U.az; g.save(); g.beginPath(); g.rect(x0, y, Math.max(2, w0 - 1), h); g.clip(); body(); g.strokeStyle = css('ink'); g.lineWidth = 3; g.strokeRect(x0, y, w0 - 1, h); g.restore(); }
}
/* 在版本上拖曳一段範圍，那一段就換成這個版本；雙擊採用整段 */
function takeDown(e, r, b0, d2) {
  const t = r.t, k = r.take, y = r.y + 1; U.tr = t.id; if (d2) return takeUse(t, k, k.start, k.start + k.len); let s, n;
  drag(e.target, e, (dx, dy, v) => { const b = b0 + dx / U.az, p = q => clamp(snapA(q, v), k.start, k.start + k.len); s = p(Math.min(b0, b)); n = p(Math.max(b0, b)); U.mq = { a: s, b: n, y0: y, y1: y + r.h - 3 }; drawArr(); }, mv => { U.mq = null; if (!mv && tapD2) return takeUse(t, k, k.start, k.start + k.len); if (mv && n - s > 1 / 32) return takeUse(t, k, s, n); rArr(); rDetail(); if (!mv) toast('拖曳一段範圍，那一段就會換成這個版本；雙擊採用整段'); });
}
function takeUse(t, k, s, e) { if (eng.rec) return toast('錄音中，請先停止'); edit(() => { const a = useTake(t, k, s, e); if (a) { pickArr(t, a.id); U.ns.clear(); fitRoll(); } }); }

/* 群組：勾選要放在一起的音軌 */
async function grpDlg(o) {
  const g = o?.isGrp ? o : null, S = new Set(g ? P.tracks.filter(t => t.grp === g.id).map(t => t.id) : [o?.id, ...arrSel().map(([t]) => t.id)]);
  const pr = dlg(`<h3>${g ? '群組裡的音軌' : '編成群組'}</h3><div class="xb kd"><p style="margin-top:0">勾選的音軌會排在一起，共用一個音量、效果、靜音與獨奏。</p><label class="kr3"><span>名稱</span><input type="text" name="n" value="${esc(tx(g?.name || '群組'))}" maxlength="40" autocomplete="off"></label><div class="gpl">${P.tracks.map(t => { const q = grpOf(P, t); return `<label class="o"><input type="checkbox" name="t" value="${t.id}" ${S.has(t.id) ? 'checked' : ''}><span>${esc(t.name)}${q && q !== g ? `（${esc(q.name)}）` : ''}</span></label>`; }).join('')}</div></div><div class="row"><output id="xL"></output><button type="button" data-a="dclose">取消</button><button class="on" value="ok">確定</button></div>`);
  const fm = $('#dlg form'), show = () => { const n = new FormData(fm).getAll('t').length; $('#xL').textContent = `${n} 軌`; fm.querySelector('.row .on').disabled = !n; }; fm.addEventListener('input', show); show();
  const r = await pr; if (!r) return; const L = r.f.getAll('t').filter(id => trk(id)), v = r.f.get('n').trim() || '群組'; if (!L.length) return;
  edit(() => { let q = g; if (!q) { q = { ...mkBus(v, trk(L[0]).color, []), isGrp: true, solo: false, auto: {}, sends: P.returns.map(() => 0) }; P.groups.push(q); U.tr = q.id; } if (v !== tx(q.name)) q.name = v; setGrp(P, q, L); });
}
/* 移出群組：排到群組後面 */
function outGrp(t) { const M = P.tracks.filter(x => x.grp === t.grp); delete t.grp; if (M.length < 2) return; P.tracks.splice(P.tracks.indexOf(t), 1); P.tracks.splice(P.tracks.indexOf(M.filter(x => x !== t).at(-1)) + 1, 0, t); }
const arrOnly = () => { save(); rSession(); rArr(); };

/* ───── 下方面板 ───── */
/* 下方面板每次重畫都會換掉整塊內容：記住捲到哪裡、鍵盤焦點在哪個控制項，畫完放回原位。
   效果用自己的編號記住左右位置，所以換了順序也不會套到別的效果；換音軌或換片段就從頭開始 */
let kept = {}, lastKey = ''; addEventListener('keydown', e => { lastKey = e.key; }, true); addEventListener('pointerdown', () => { lastKey = ''; }, true);
const devId = (t, e, i) => { const n = e.dataset.n; return n == null ? 'x' + i : e.dataset.l + ':' + (e.dataset.l ? t.mfx : t.fx)[n]?.id; }, devEls = t => { let i = 0; return $$('#chain>.dev').map(e => [e._id ||= devId(t, e, e.dataset.n == null ? i++ : 0), e]); };
const FOC = 'button,select,input,textarea,[tabindex]', focSig = e => [e.tagName, e.id, ...['a', 'c', 'pad', 'v', 'q', 'pd', 'd', 'ck'].map(k => e.dataset[k])].join('|');
const focKeep = box => { const a = document.activeElement; if (!a || a === box || !box?.contains(a) || !a.matches(':focus-visible') || lastKey === 'Enter' && a.matches('input')) return () => { }; const g = a.closest('.dev'), id = g?._id, s = focSig(a), n = [...(g || box).querySelectorAll(FOC)].filter(x => focSig(x) === s).indexOf(a);
  return () => { if (document.activeElement && document.activeElement !== document.body) return; const r = id ? $$('#chain>.dev').find(x => x._id === id) : box, L = r ? [...r.querySelectorAll(FOC)] : []; (L.filter(x => focSig(x) === s)[n] || id && L.find(x => !x.disabled))?.focus({ preventScroll: true }); }; };
const capPos = U._cap = () => {
  const ch = $('#chain'), cp = $('#cp'), min = $('#detail').classList.contains('min'); if (!min && ch?.clientHeight && ch._t) kept.dev = { t: ch._t, x: ch.scrollLeft, y: ch.scrollTop, d: new Map(devEls().map(([k, e]) => [k, [e, ...e.children].map(x => x.scrollLeft)])) }; if (!min && cp?.clientHeight && cp._t) kept.cp = { t: cp._t, x: cp.scrollLeft, y: cp.scrollTop };
};
const keepPos = (t, c) => {
  capPos(); const foc = focKeep($('#dbody')), ck = c && [c.id, U.ref?.tr, U.cv].join('|');
  return () => {
    const n = $('#chain'), p = $('#cp'), k = kept.dev, q = kept.cp;
    if (n && t) { n._t = t.id; const L = devEls(t); if (k?.t === t.id) { for (const [i, e] of L) k.d.get(i)?.forEach((x, j) => { const o = j ? e.children[j - 1] : e; if (x && o) o.scrollLeft = x; }); n.scrollLeft = k.x; n.scrollTop = k.y; } }
    if (p && ck) { p._t = ck; if (q?.t === ck) { p.scrollLeft = q.x; p.scrollTop = q.y; } } foc();
  };
};
/* 把剛加入的效果捲進畫面（直式是上下，橫式與電腦是左右） */
const seeFx = (m, n) => { const c = $('#chain'), e = $(`#chain>.dev[data-l="${m}"][data-n="${n}"]`); if (!c || !e) return; const a = c.getBoundingClientRect(), r = e.getBoundingClientRect(), f = (s0, s1, r0, r1) => r0 < s0 + 5 || r1 - r0 > s1 - s0 - 10 ? r0 - s0 - 5 : r1 > s1 - 5 ? r1 - s1 + 5 : 0; c.scrollLeft += f(a.left, a.right, r.left, r.right); c.scrollTop += f(a.top, a.bottom, r.top, r.bottom); };
function rDetail() {
  const t = T(U.tr), c = clipOf(), D = $('#detail'), back = keepPos(t, U.det === 'clip' && c); tcSync(); D.classList.toggle('min', U.min); D.classList.toggle('noinfo', !U.info);
  $('#dtabs').innerHTML = `<button data-a="det" data-v="clip" class="${U.det === 'clip' ? 'on' : ''}">片段</button><button data-a="det" data-v="dev" class="${U.det === 'dev' ? 'on' : ''}">裝置</button><span style="--c:${t?.color}"><i></i>${esc(t?.name)}${U.det === 'clip' && c ? '：' + esc(c.name) : ''}</span><div class="sp"></div><button class="trn" data-a="trn" data-v="-1" aria-label="上一軌">◂</button><button class="trn" data-a="trn" data-v="1" aria-label="下一軌">▸</button><button data-a="min" aria-label="${U.min ? '展開' : '收起'}面板">${U.min ? '展開' : '收起'}</button>`;
  U.det === 'dev' ? rDev(t) : rClip(c); back(); U._back = back;
}
const BAKE = c => `<button class="${c}" data-a="bake" data-i="寫回片段|把 MIDI 效果算出來的結果變成片段裡可編輯的音符，再關閉效果，聲音不會重複套用。">寫回片段</button>`;
const multiHd = c => `<p class="w mcn" role="status" data-i="一起編輯多個片段|選取的片段接在同一個畫面，可以跨片段框選、移動、量化音符。移到空檔的音，會讓前一個片段加長。有循環的片段，改到音符時會攤平成一整段。">一起編輯 ${c.multi} 個片段</p>`;
const drumT = () => T(U.ref?.tr)?.inst?.type === 'drum';
const arrOf = () => U.ref?.k === 'a' ? trk(U.ref.tr)?.arr.find(a => a.id === U.ref.id) : null;
/* 編曲片段的精確數值 */
const arrBox = a => { const q = barAt(P, a.start), b = q.n, num = (id, v, o) => `<input ${id ? `id="${id}"` : ''} type="number" step="any" value="${n3(v)}" ${o}>`; return `<div class="w qzb abox"><label>起點<span class="fr">${num('abar', b + 1, 'min="1" data-c="apos" aria-label="起點：小節"')}<span>小節</span>${num('abeat', q.beat + 1, 'min="1" data-c="apos" aria-label="起點：拍"')}<span>拍</span></span></label><label>片段長度<span class="fr">${num('', a.len, 'min="0" data-c="alen"')}<span>拍</span></span></label><label>淡入<span class="fr">${num('', a.fi || 0, 'min="0" data-c="afade" data-f="fi"')}<span>拍</span></span></label><label>淡出<span class="fr">${num('', a.fo || 0, 'min="0" data-c="afade" data-f="fo"')}<span>拍</span></span></label></div>`; };
function rClip(c) {
  const b = $('#dbody'); KN.clip = []; const L = lvShown(); if (L) return rLive(L);
  if (!c) { b.innerHTML = '<p class="none-msg">選取一個片段來編輯。雙擊 MIDI 軌的空格子可以新增片段，也可以從左側瀏覽器拖入樂句。</p>'; return; }
  const S = P.sig, len = `<div class="w lenb" data-i="循環長度|片段重複一輪的長度，可任意輸入小節與拍，最短 1/4 拍。縮短時超出的音符會保留，只是不播放。"><span>循環長度</span><div class="fr"><input id="cbar" type="number" min="0" max="256" step="1" data-c="clen" value="${Math.floor(c.len / S + EPS)}" aria-label="循環長度：小節"><span>小節</span></div><div class="fr"><input id="cbeat" type="number" min="0" step="0.25" data-c="clen" value="${+(c.len - Math.floor(c.len / S + EPS) * S).toFixed(3)}" aria-label="循環長度：拍"><span>拍</span></div></div>`, nm = `<label class="w">名稱<input id="cname" data-c="cname" value="${esc(tx(c.name))}"></label>`;
  if (U.cv === 'a') return caPage(b, c, len); if (stOn(c)) return stPage(b, c, len);
  b.innerHTML = `<div id="cp">${caTabs(c)}${fitBtn(c)}${c.multi ? multiHd(c) : nm + (arrOf() ? arrBox(arrOf()) : '') + len + flBox(c)}` + (c.sample ? `<label class="w">伸縮模式<select data-c="warp" data-i="伸縮模式|「保持音高」把素材對到專案速度但不變調；「重調音高」像變速唱盤；「原速」不跟隨速度。">${opt([['beats', '保持音高'], ['pitch', '重調音高'], ['raw', '原速']], c.warp)}</select></label><label class="w">素材拍數<input type="number" data-c="sb" min="0.25" step="1" value="${+c.sb.toFixed(2)}" data-i="素材拍數|整段音檔實際有幾拍。設對了，節奏就會貼齊專案速度。"></label>${knob('clip', { n: '移調', min: -24, max: 24, def: 0, st: 1, u: 'st', get: () => c.tr, set: v => c.tr = v, rr: drawAll })}${knob('clip', { n: '增益', min: -60, max: 24, def: 0, u: 'dB', mu: 1, get: () => c.gain, set: v => c.gain = v })}<button class="w" data-a="tomidi" data-i="轉成 MIDI|偵測錄音裡的音高，在旁邊新增一條 MIDI 音軌。適合一次一個音的聲音，原本的錄音不會變。">轉成 MIDI…</button><button class="w" data-a="tochord" data-i="辨識和弦|聽出這段音檔用了哪些和弦，確認後在旁邊新增一條 MIDI 音軌。原本的音檔不會變。">辨識和弦…</button><button class="w" data-a="toslice" data-i="切片成鼓組|把這段音檔依敲擊的位置切開，每一片放進鼓組的一格，再用音符重現原本的節奏。之後可以換順序、換聲音，改速度時音高不變。原本的音檔不會變。">切片成鼓組…</button>`
    : `<label>格線<select data-c="grid">${opt([['1', '1/4'], ['0.5', '1/8'], ['0.25', '1/16'], ['0.125', '1/32'], [String(1 / 3), '1/8 三連'], [String(1 / 6), '1/16 三連']], U.grid)}</select></label><label>畫筆<button data-a="draw" class="${U.draw ? 'on' : ''}" data-i="畫筆模式|開啟時點格子就畫音符，點音符就刪除。關閉時拖曳可框選，雙擊新增或刪除音符。（B）">${U.draw ? '開' : '關'}</button></label><div class="w qzb nops"><div class="fr"><button data-a="ncopy" data-i="拷貝音符|拷貝選取的音符，可貼到同一個或其他 MIDI 片段。（Ctrl／⌘ + C）">拷貝</button><button data-a="npaste" data-i="貼上音符|貼在橘色插入線的位置。點捲軸空白處或上方尺規，可以移動插入線。（Ctrl／⌘ + V）">貼上</button></div><div class="fr"><button data-a="nfast" data-i="快 2 倍|把選取的音符壓縮成一半的時間。沒有選取時處理整個片段，循環長度也減半。">快 2 倍</button><button data-a="nslow" data-i="慢 2 倍|把選取的音符拉長成兩倍的時間，超出循環時片段會自動加長。沒有選取時處理整個片段。">慢 2 倍</button></div></div>${drumT() ? '' : `<label>調性<select data-c="root">${opt(NOTE.map((n, i) => [i, n]), P.scale.root)}</select></label><label>音階<select data-c="scale">${opt(Object.entries(SCALES).map(([k, v]) => [k, v[0]]), P.scale.type)}</select></label><button data-a="fold" class="w ${U.fold ? 'on' : ''}" data-i="只顯示音階內音|捲軸只列出目前音階的音高。">只顯示音階內音</button>`}<div class="w qzb"><label>力度<input id="nv" type="number" min="1" max="127" data-c="nv" data-i="力度|選取音符的力度，1 到 127。也可以在下方力度區拖曳標記，或按住 Alt 在音符上往上下拖。"></label><label>隨機範圍<span class="fr"><input type="number" min="1" max="126" data-c="vr" value="${U.vr}"><button data-a="hum" data-i="隨機力度|把力度隨機增減，最多到左邊設定的數值。沒有選取時處理全部。">隨機</button></span></label><label>漸變<span class="fr"><input type="number" min="1" max="127" data-c="vra" value="${U.vra}" aria-label="漸變起點"><span>→</span><input type="number" min="1" max="127" data-c="vrb" value="${U.vrb}" aria-label="漸變終點"></span></label><button data-a="ramp" data-i="力度漸變|依時間先後，把力度從起點平均排到終點，做漸強或漸弱。沒有選取時處理全部。">套用漸變</button></div><div class="w qzb"><label>量化對齊到<select data-c="qzg" data-i="量化對齊|量化時音符要對齊的間隔。選「自訂」可輸入任何分數，例如 3/16。">${opt([['grid', '目前格線'], ['4/4', '1/1（4 拍）'], ['1/2', '1/2（2 拍）'], ['1/4', '1/4（1 拍）'], ['1/8', '1/8'], ['1/16', '1/16'], ['1/32', '1/32'], ['1/6', '1/4 三連'], ['1/12', '1/8 三連'], ['1/24', '1/16 三連'], ['3/8', '1/4 附點'], ['3/16', '1/8 附點'], ['custom', '自訂…']], U.qz.g)}</select></label>${U.qz.g === 'custom' ? `<div class="fr"><input type="number" min="1" max="64" data-c="qzn" value="${U.qz.n}" aria-label="自訂分子"><span>/</span><input type="number" min="1" max="128" data-c="qzd" value="${U.qz.d}" aria-label="自訂分母"><span>＝${+(qzStep()).toFixed(3)} 拍</span></div>` : ''}<label>Swing<select data-c="qzs" data-i="Swing 節奏|讓每一對音符前長後短，產生搖擺感。數字是前一個音佔的比例，50% 是直拍，67% 接近三連音。對齊的間隔比成對的音符大時，會改用成對的音符來對齊。">${opt([...[['50', '關閉（直拍）'], ['54', '輕微 54%'], ['58', '中等 58%'], ['62', '明顯 62%'], ['67', '三連音 67%'], ['71', '強烈 71%']], ...([50, 54, 58, 62, 67, 71].includes(U.qz.sw) ? [] : [[String(U.qz.sw), U.qz.sw + '%']]), ['c', '自訂…']], U.qz.swc ? 'c' : String(U.qz.sw))}</select></label>${U.qz.swc ? `<label>Swing 比例<span class="fr"><input type="number" min="50" max="72" step="1" data-c="qzsn" value="${U.qz.sw}"><span>%</span></span></label>` : ''}${U.qz.sw > 50 || U.qz.swc ? `<label>成對的音符<select data-c="qzsu" data-i="成對的音符|16 分音符適合嘻哈、浩室與放克，8 分音符適合爵士與藍調。">${opt([['16', '16 分音符'], ['8', '8 分音符']], String(U.qz.su))}</select></label>` : ''}<label>強度<span class="fr"><input type="number" min="1" max="100" step="5" data-c="qza" value="${U.qz.amt}" data-i="量化強度|100% 完全對齊；較低的數值只拉近一部分，保留人味。"><span>%</span></span></label><label class="ck"><input type="checkbox" data-c="qze" ${U.qz.end ? 'checked' : ''}>也對齊音符結尾</label><button class="on" data-a="qz" data-i="量化|把音符對齊到上面設定的間隔。沒有選取時處理全部。（Ctrl／⌘ + U）">量化</button><label>彈奏錄音時<select data-c="recq" data-i="錄音量化|用鍵盤錄音時自動對齊的間隔。">${opt([['0', '不對齊'], ['1', '1/4'], ['0.5', '1/8'], [String(1 / 3), '1/8 三連'], ['0.25', '1/16'], ['0.125', '1/32']], P.recq)}</select></label></div>${drumT() ? '' : '<button data-a="up">+八度</button><button data-a="dn">−八度</button>'}${c.multi ? '' : `<button data-a="dup2" class="w" data-i="長度加倍|把循環加長一倍並複製內容。">長度加倍並複製</button>${hasFx(trk(U.ref.tr)) ? BAKE('w') : ''}`}`) + `</div><div id="rollw"><canvas id="roll" aria-label="${c.sample ? '波形' : '鋼琴捲軸'}" data-i="${c.sample ? '波形|灰色區域在循環之外，不會播放。' : '鋼琴捲軸|拖曳音符移動，拉左右兩端改長度（按住 Alt 不對齊格線），下方直條調力度。點空白處移動橘色插入線，貼上會放在那裡。滾輪上下捲動，Ctrl／⌘ + 滾輪縮放。上緣可拖曳捲動與縮放。'}"></canvas><div id="rph" class="ph"></div></div>`;
  drawRoll();
}
U.vh = ls.get('vh') ?? undefined; { const g = ls.get('asnap'); U.asnap = GRIDS.some(x => x[0] === g) ? g : 'auto'; } U.vr = 16; U.vra = 40; U.vrb = 110; U.nh = null;
const saveQz = () => ls.set('qz', JSON.stringify(U.qz)), qzStep = () => { const q = U.qz; if (q.g === 'grid') return U.grid; const [n, d] = q.g === 'custom' ? [q.n, q.d] : q.g.split('/').map(Number); return 4 * n / d; };
/* Swing：每一對音符裡，後面那個往後挪。sw 是前一個音佔的百分比，50 是直拍，66.7 是三連音；su 是以 8 分或 16 分音符成對 */
const qzNear = L => { const g0 = qzStep(), r = U.qz.sw / 100, u = 4 / U.qz.su; if (r <= .5) return (x, lo) => { const t = Math.round(x / g0) * g0; return lo == null ? t : Math.max(t, Math.round(lo / g0) * g0 + g0); }; const k = u / g0, g = Math.abs(k - Math.round(k)) < 1e-6 && k > .99 ? g0 : u, at = i => { const x = i * g, b = Math.floor(x / (2 * u) + 1e-6) * 2 * u, y = x - b; return b + (y <= u ? y * 2 * r : 2 * u * r + (y - u) * 2 * (1 - r)); }; const nr = (x, lo) => { const c = Math.floor(x / g + 1e-6); let b = 0, m = 1e9; for (let i = Math.max(0, c - 2); i < c + 4; i++) { const t = at(i), d = Math.abs(t - x); if (lo != null && t < lo + g * .3) continue; if (d < m - 1e-6) { m = d; b = t; } } return b; }, st = (x, lo) => at(Math.max(Math.round(x / g), lo == null ? 0 : Math.round(lo / g) + 1));
  /* 原本就有搖擺的彈奏找最近的搖擺位置；直拍的先對齊格線再搖擺，音符才不會擠在一起 */ return L.reduce((d, n) => d + Math.abs(nr(n.s) - n.s) - Math.abs(Math.round(n.s / g) * g - n.s), 0) < -1e-6 ? nr : st; };
const inScale = p => SCALES[P.scale.type][1].includes((p - P.scale.root + 120) % 12);
function geo() {
  const w = $('#rollw'), dr = drumT(), W = w.clientWidth, H = w.clientHeight, top = 16, vh = clamp(U.vh ?? H * .3, 36, Math.max(36, H - 90)) | 0, gh = H - top - vh; let R;
  if (dr) R = Array.from({ length: 16 }, (_, i) => 51 - i); else { R = []; const use = new Set(clipOf().notes.map(n => n.p)); for (let p = 127; p >= 0; p--) if (!U.fold || inScale(p) || use.has(p)) R.push(p); }
  const rh = dr ? Math.max(13, gh / 16) : 14; U.ry = clamp(U.ry, 0, Math.max(0, R.length - gh / rh)); return { W, H, top, vh, gh, R, rh, kw: dr ? 76 : 44, dr, bot: top + gh };
}
/* 力度標記：頂端圓點的位置，以及游標指到哪一個音符的標記。和弦的標記重疊時取高度最近的，已選取的優先 */
const vY = (q, v) => q.H - 5 - (v - 1) / 126 * (q.vh - 16), vV = (q, y) => clamp(Math.round((q.H - 5 - y) / (q.vh - 16) * 126 + 1), 1, 127);
function vHit(c, q, x, y, r = 9, head) {
  let best = 1e9, hit = null; for (const n of c.notes) { const nx = q.kw + (n.s - U.rx) * U.rz + 5, dx = Math.abs(nx - x); if (dx > r || nx < q.kw || n.s >= c.len) continue; const dy = y - vY(q, n.v); if (dy < -r || head && dy > r) continue; const k = (dy > r ? 50 + dy : Math.hypot(dx, dy)) - (U.ns.has(n) ? 12 : 0); if (k <= best) { best = k; hit = n; } } return hit;
}
const velSel = c => U.ns.size ? c.notes.filter(n => U.ns.has(n)) : [], bySt = (a, b) => a.s - b.s || a.p - b.p;
function fitRoll() { U._fit = true; U.ns.clear(); U.rp = 0; }
/* 指到哪個音符的哪個部位：l、r 是頭尾（可拉長度），m 是本體。音符很短時，外側幾個像素也能抓 */
function noteHit(c, q, x, y, touch) {
  const p = q.R[Math.floor((y - q.top) / q.rh + U.ry)], T0 = touch ? 10 : U.draw ? 0 : 5; let best = null, bd = 1e9; if (p == null) return null;
  for (const n of c.notes) { if (n.p !== p) continue; const x0 = q.kw + (n.s - U.rx) * U.rz, w = Math.max(3, n.d * U.rz), x1 = x0 + w, out = x < x0 ? x0 - x : x > x1 ? x - x1 : 0; if (out > T0 || out > bd) continue; const e = clamp(w * .3, 2, touch ? 14 : 9); bd = out; best = { n, z: x > x1 - e ? 'r' : x < x0 + Math.min(e, 7) && (x < x0 || w > 16) ? 'l' : 'm' }; } return best;
}
/* 內容超出循環時，把片段加長到整小節 */
function growClip(c, end) { if (c.multi || end <= c.len + EPS) return; c.len = Math.ceil(end / P.sig - EPS) * P.sig; if (U.ref?.k === 'a') { const t = trk(U.ref.tr), a = t.arr.find(a => a.id === U.ref.id); if (a && a.len < c.len) { a.len = c.len; placeClip(t, a); } } }
let noteBd = null, lastBd = '';
const noteSel = () => { const c = U.det === 'clip' && !caOn() && clipOf(); return c?.notes ? c.notes.filter(n => U.ns.has(n)) : []; };
function copyN() { const S = noteSel(); if (!S.length) return false; const s0 = Math.min(...S.map(n => n.s)); noteBd = S.map(n => ({ ...n, s: n.s - s0 })); lastBd = 'n'; toast(`已拷貝 ${S.length} 個音符`); return true; }
function cutN() { if (copyN()) del(); }
/* 貼在插入線的位置，貼完插入線移到尾端，可以連續貼 */
function pasteN() {
  const c = U.det === 'clip' && clipOf(); if (!c?.notes) return toast('請先打開一個 MIDI 片段'); if (!noteBd) return toast('還沒有拷貝任何音符');
  edit(() => { const N = noteBd.map(n => ({ ...n, s: n.s + U.rp })), end = Math.max(...N.map(n => n.s + n.d)); growClip(c, end); c.notes.push(...N); U.ns = new Set(N); U.rp = Math.ceil(end / U.grid - EPS) * U.grid; }, () => { rDetail(); drawAll(); });
}
/* 時間縮放：f 為 .5 時快 2 倍，2 時慢 2 倍。沒有選取時處理整個片段，循環長度一起變 */
function scaleN(f) {
  const c = clipOf(); if (!c?.notes?.length) return; const S = noteSel(), all = !S.length, L = all ? c.notes : S, s0 = all ? 0 : Math.min(...S.map(n => n.s)); if (all && c.multi) return toast('一次編輯多個片段時，請先選取要處理的音符');
  edit(() => { if (all) scaleA(c, f); for (const n of L) { n.s = s0 + (n.s - s0) * f; n.d = Math.max(1 / 64, n.d * f); delete n.sw; } if (!all) growClip(c, Math.max(...L.map(n => n.s + n.d))); else if (f > 1) growClip(c, c.len * f); else c.len = Math.max(.25, c.len * f); }, () => { rDetail(); drawAll(); });
  toast(f < 1 ? '已改成快 2 倍' : '已改成慢 2 倍');
}
function rollMenu(e) {
  const c = clipOf(); if (c && caOn()) return caMenu(e, c); if (!c?.notes) return; const q = geo(), h = e.offsetY < q.bot && e.offsetX > q.kw && noteHit(c, q, e.offsetX, e.offsetY); if (h && !U.ns.has(h.n)) U.ns = new Set([h.n]); if (!h && e.offsetX > q.kw) U.rp = clamp(Math.round((U.rx + (e.offsetX - q.kw) / U.rz) / U.grid) * U.grid, 0, c.len); drawRoll();
  menu(e.clientX, e.clientY, [...(U.ns.size ? [['剪下音符', cutN], ['拷貝音符', copyN]] : []), ...(noteBd ? [['貼上音符', pasteN]] : []), ...(U.ns.size ? [['就地複製', dupl]] : []), ['全選音符', () => { U.ns = new Set(c.notes); drawRoll(); }], ...(ctL().length && U.ref?.k === 'a' && !drumT() ? [[(U.ctn ? '✓ ' : '') + '顯示和弦軌的和弦音', ctTone]] : []), '-', ['快 2 倍', () => scaleN(.5)], ['慢 2 倍', () => scaleN(2)], ...(U.ns.size ? ['-', ['刪除', del]] : [])]);
}
/* 顯示整段：把整個片段縮到一個畫面；已經是整段時回到平常的大小 */
const rollKw = c => caOn() ? CAW : drumT() ? 76 : 44, rollAll = c => ($('#rollw').clientWidth - rollKw(c) - 8) / c.len, zMin = c => Math.min(6, rollAll(c)), isAll = c => U.rx < .01 && U.rz <= rollAll(c) * 1.02, barStep = z => { let k = 1; while (k * P.sig * z < 30) k *= 2; return k; };
const rollWhole = c => { U.rz = Math.min(200, rollAll(c)); U.rx = 0; }, fitBtn = c => c.sample ? '' : '<button class="w" id="cfit" data-a="cfit" data-i="顯示整段|把整個片段縮到一個畫面，再按一次回到放大的畫面。也可以按住 Ctrl／⌘ 用滾輪縮放。">顯示整段</button>', fitShow = c => { const b = $('#cfit'); if (b) { const v = isAll(c); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); } };
function rollFit(c) { U._fit = false; const k = drumT() ? 76 : 44; U.rz = clamp(($('#rollw').clientWidth - k - 8) / Math.min(c.len, c.multi ? 64 : 16), 12, 200); U.rx = 0; const G0 = geo(); if (!G0.dr && c.notes.length) { const m = c.notes.reduce((s, n) => s + n.p, 0) / c.notes.length, i = G0.R.findIndex(p => p <= m); U.ry = i - G0.gh / G0.rh / 2; } else if (!G0.dr) U.ry = G0.R.findIndex(p => p <= 66) - G0.gh / G0.rh / 2; }
function drawRoll() {
  const c = clipOf(), el = $('#roll'); if (!c || !el || U.det !== 'clip' || U.min || !el.clientWidth) return;
  if (c.pend) { const { g } = cv(el); g.font = '14px "Noto Sans TC",sans-serif'; g.fillStyle = css('rec'); g.fillText('錄音中…', 16, 30); return; }
  if (caOn()) return drawCA(c, el);
  if (c.sample) { const { g, W, H } = cv(el), z = W / Math.max(c.len, smpBeats(c) || 1); U.rz = z; U.rx = 0; g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; for (let b = 0; b * z < W; b++) { g.fillStyle = css(b % P.sig ? 'grid' : 'grid2'); g.fillRect(b * z, 0, 1, H); if (b % P.sig === 0) { g.fillStyle = css('dim'); g.fillText(b / P.sig + 1, b * z + 4, 12); } } g.fillStyle = css('ink'); wave(g, c, 0, 16, H - 20, 0, W / z, z); g.globalAlpha = .6; g.fillStyle = css('bg'); g.fillRect(c.len * z, 0, W, H); g.globalAlpha = 1; return; }
  if (U._fit) rollFit(c); fitShow(c);
  const q = geo(), { g, W, H } = cv(el), X = b => q.kw + (b - U.rx) * U.rz, Y = i => q.top + (i - U.ry) * q.rh, t = T(U.ref.tr); g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif';
  g.save(); g.beginPath(); g.rect(0, q.top, W, q.gh); g.clip();
  q.R.forEach((p, i) => { const y = Y(i); if (y < 0 || y > q.bot) return; const bl = [1, 3, 6, 8, 10].includes(p % 12); g.fillStyle = css(q.dr ? (i >> 2) % 2 ? 'black' : 'panel' : P.scale.type !== 'chromatic' ? inScale(p) ? 'panel' : 'black' : bl ? 'black' : 'panel'); g.fillRect(q.kw, y, W, q.rh - 1); });
  ctRoll(g, c, q, X, Y, W); g.restore(); g.fillStyle = css('panel'); g.fillRect(0, 0, W, q.top); g.fillStyle = css('field'); g.fillRect(q.kw, q.bot + 2, W, q.vh);
  const bs = barStep(U.rz), gs = U.rz < 5 ? P.sig : U.grid * U.rz < 7 ? 1 : U.grid; for (let i = Math.max(0, Math.floor(U.rx / gs)), b; (b = i * gs, X(b) < W); i++) { if (X(b) < q.kw) continue; const bar = Math.abs(b / P.sig - Math.round(b / P.sig)) < EPS, bt = Math.abs(b - Math.round(b)) < EPS; g.fillStyle = css(bar ? 'grid2' : 'grid'); g.globalAlpha = bar ? 1 : bt ? .9 : .45; g.fillRect(Math.round(X(b)), bar ? 0 : q.top, 1, H); g.globalAlpha = 1; if (bar && Math.round(b / P.sig) % bs === 0) { g.fillStyle = css('dim'); g.fillText(b / P.sig + 1 + (c.multi ? barAt(P, MC.o).n : 0), X(b) + 4, 12); } }
  const col = c.color || t.color; g.save(); g.beginPath(); g.rect(q.kw, 0, W, H); g.clip();
  for (const n of c.notes) { const i = q.R.indexOf(n.p), x = X(n.s), w = Math.max(3, n.d * U.rz - 1), s = U.ns.has(n); if (i >= 0) { const y = Y(i); if (y > q.top - q.rh && y < q.bot) { g.save(); g.beginPath(); g.rect(q.kw, q.top, W, q.gh); g.clip(); g.globalAlpha = .45 + n.v / 127 * .55; g.fillStyle = col; g.fillRect(x, y, w, q.rh - 1); g.globalAlpha = 1; g.strokeStyle = css('ink'); g.lineWidth = s ? 2.5 : 1; g.strokeRect(x + .5, y + .5, w - 1, q.rh - 2); if (!q.dr && w > 26) { g.fillStyle = '#17171a'; g.fillText(nn(n.p), x + 4, y + 11); } g.restore(); } } }
  lvHeld(g, q, X, Y, c); g.fillStyle = css('grid'); for (const v of [1, 64, 127]) g.fillRect(q.kw, Math.round(vY(q, v)), W, 1);
  for (const n of [...c.notes].sort((a, b) => U.ns.has(a) - U.ns.has(b) || (a === U.nh) - (b === U.nh))) { const x = X(n.s) + 5, y = vY(q, n.v), on = U.ns.has(n) || n === U.nh; if (x < q.kw - 6 || x > W + 6) continue; g.fillStyle = on ? css('acc') : css('ink'); g.globalAlpha = on ? 1 : .55; g.fillRect(x - 1, y, 2, q.H - y); g.globalAlpha = 1; g.beginPath(); g.arc(x, y, on ? 5.5 : 4.5, 0, 7); g.fillStyle = on ? css('acc') : col; g.fill(); g.strokeStyle = css('ink'); g.lineWidth = 1; g.stroke(); }
  if (c.chs && !c.multi) { g.font = '600 12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; for (const h of c.chs) { const x = X(h.s), w = h.d * U.rz; if (x > W || x + w < q.kw || h.s >= c.len || !crSee(c, h)) continue; const y = q.top + 3, l = Math.max(x, q.kw) + 3, m = Math.min(g.measureText(h.n).width + 8, x + w - l); if (m < 12) continue; g.fillStyle = css('ink'); g.fillRect(l, y, m, 17); g.save(); g.beginPath(); g.rect(l, y, m, 17); g.clip(); g.fillStyle = css('bg'); g.fillText(h.n, l + 4, y + 13); g.restore(); } g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; }   /* 辨識出來的和弦名稱 */
  if (c.multi) { let e = 0; for (const i of MC.its) { const a = i.start - MC.o, x = X(a); g.fillStyle = css('bg'); g.globalAlpha = .62; if (a > e + EPS) g.fillRect(X(e), 0, x - X(e), H); e = a + i.len; g.globalAlpha = 1; g.fillStyle = css('ink'); g.fillRect(Math.round(x), 0, 1.5, H); const w = i.len * U.rz - 10; if (w > 40) { g.save(); g.beginPath(); g.rect(x, 0, w, H); g.clip(); g.fillStyle = css('dim'); g.fillText(tx(i.a.clip.name), x + 6, q.bot - 6); g.restore(); } } }   /* 每個片段的開頭畫線並寫上名稱，空檔蓋暗 */
  g.fillStyle = css('bg'); g.globalAlpha = .62; g.fillRect(X(c.len), 0, W, H); g.globalAlpha = 1; { const x = Math.round(X(U.rp)); g.fillStyle = css('warn'); g.fillRect(x, 0, 2, q.bot); g.beginPath(); g.moveTo(x - 4, 0); g.lineTo(x + 6, 0); g.lineTo(x + 1, 7); g.fill(); } g.restore();
  g.save(); g.beginPath(); g.rect(0, q.top, q.kw, q.gh); g.clip(); q.R.forEach((p, i) => { const y = Y(i); if (y < 0 || y > q.bot) return; if (q.dr) { const dn = U.kp.has(p); g.fillStyle = css(dn ? 'field' : 'panel2'); g.fillRect(0, y, q.kw - 1, q.rh - 1); if (dn) { g.fillStyle = css('acc'); g.fillRect(0, y, 4, q.rh - 1); } g.fillStyle = css('ink'); g.fillText(t.inst.pads[p - 36].n, 6, y + q.rh / 2 + 4); } else { const bl = [1, 3, 6, 8, 10].includes(p % 12); const dn = U.kp.has(p); g.fillStyle = bl ? dn ? '#6a6a77' : '#26262b' : dn ? '#ffffff' : '#dddbd4'; g.fillRect(0, y, q.kw - 1, q.rh - .5); if (dn) { g.fillStyle = '#00000038'; g.fillRect(0, y, q.kw - 1, 2); g.fillStyle = css('acc'); g.fillRect(0, y, 4, q.rh - .5); } else { g.fillStyle = bl ? '#ffffff22' : '#ffffffaa'; g.fillRect(0, y, q.kw - 1, 1); g.fillStyle = '#00000030'; g.fillRect(q.kw - 4, y, 3, q.rh - .5); } if (p % 12 === 0 || U.fold) { g.fillStyle = bl ? '#f1f0ec' : '#19191b'; g.fillText(nn(p), 5, y + 11); } } }); g.restore();
  g.fillStyle = css('panel'); g.fillRect(0, q.bot + 2, q.kw - 1, q.vh); g.fillStyle = css('dim'); g.fillText('力度', 6, q.bot + 18); g.fillStyle = css('grid2'); g.fillRect(0, q.bot, W, 2);
  const vs = (U.nh && c.notes.includes(U.nh) && !U.ns.has(U.nh) ? [U.nh] : velSel(c)).map(n => n.v), lo = Math.min(...vs), hi = Math.max(...vs), vt = !vs.length ? '' : lo === hi ? String(lo) : lo + '–' + hi; g.fillStyle = css('ink'); g.fillText(vt, 6, q.bot + 34);
  const nv = $('#nv'); if (nv && nv !== document.activeElement) { const S = velSel(c).map(n => n.v), same = S.length && S.every(v => v === S[0]); nv.value = same ? S[0] : ''; nv.placeholder = S.length ? '多個' : '—'; }
}
const kvTouch = matchMedia('(pointer:coarse)').matches;

/* ───── 片段的自動化分頁 ─────
   和編曲的包絡線同一套參數與手勢，只是時間從片段開頭算，跟著片段循環 */
const CAW = 64; U.cak = {}; U.ap = null;
const caOn = () => U.cv === 'a' && U.det === 'clip', caRef = t => { const c = clipOf(); return c && !c.multi && !c.pend && U.ref?.tr === t.id ? c : null; };
const caUsed = (c, t) => Object.keys(c.auto || {}).filter(k => c.auto[k].length && autoRef(t, k)), caKey = (c, t) => { const k = U.cak[c.id]; return k && autoRef(t, k) ? k : U.cak[c.id] = caUsed(c, t)[0] || 'vol'; };
const caShow = () => { U.ap = null; rDetail(); drawRoll(); };
/* 進自動化分頁時先顯示整段，離開時回到原本看的位置 */
const caView = v => { const c = clipOf(), was = U.cv; U.cv = v; U.ns.clear(); if (c && !c.sample && v !== was) { if (v === 'a') { U.nz = U._fit ? null : { id: c.id, rx: U.rx, rz: U.rz }; U.ca1 = true; } else if (U.nz?.id === c.id) Object.assign(U, { rx: U.nz.rx, rz: U.nz.rz }); else U._fit = true; } caShow(); }, caOpen = k => { const c = clipOf(); U.cak[c.id] = k; U.det = 'clip'; U.min = false; caView('a'); };
const caClr = all => { const c = clipOf(), k = caKey(c, T(U.ref.tr)); edit(() => { if (all) delete c.auto; else delete c.auto[k]; }, () => { rArr(); caShow(); }); };
const caTabs = c => { const n = !c.multi && clipAu(c), now = U.cv === 'a' ? 'a' : stOn(c) ? 's' : 'n', st = stCan(c), b = (v, s, x = '') => `<button data-a="cvw" data-v="${v}" class="${now === v ? 'on' : ''}" aria-pressed="${now === v}">${s}${x}</button>`; return `<div class="w ctab${st ? ' c3' : ''}" data-i="片段的自動化|讓這個片段播放時自動改變音量、聲像、樂器或效果的參數，跟著片段一起循環。和音軌的自動化衝突時，以片段的為準。">${b('n', c.sample ? '波形' : '音符')}${st ? b('s', '步進') : ''}${b('a', '自動化', n ? '<i></i>' : '')}</div>`; };
function caPage(b, c, len) {
  const t = T(U.ref.tr); if (c.multi || c.pend) { b.innerHTML = `<div id="cp">${caTabs(c)}</div><p class="none-msg">一次只能編輯一個片段的自動化，請只選取一個片段。</p>`; return; }
  const k = caKey(c, t), L = caUsed(c, t);
  b.innerHTML = `<div id="cp">${caTabs(c)}${fitBtn(c)}<button class="w apk" data-a="cpick" aria-haspopup="true" data-i="自動化參數|選擇這條包絡線要控制的參數，包括樂器與每個效果的參數。粗體是常用的參數，有圓點的已經有自動化。">${esc(autoName(t, k))}</button>${L.length ? `<div class="w cak" role="group" aria-label="已有自動化">${L.map(x => `<button data-a="ckey" data-ck="${x}" class="${x === k ? 'on' : ''}">${esc(autoName(t, x))}</button>`).join('')}</div>` : ''}<button data-a="cclr" ${c.auto?.[k]?.length ? '' : 'disabled'}>清除這條</button><button data-a="cclra" ${L.length ? '' : 'disabled'}>全部清除</button><label class="w">格線<select data-c="grid">${opt([['1', '1/4'], ['0.5', '1/8'], ['0.25', '1/16'], ['0.125', '1/32'], [String(1 / 3), '1/8 三連'], [String(1 / 6), '1/16 三連']], U.grid)}</select></label>${len}</div><div id="rollw"><canvas id="roll" style="cursor:crosshair" aria-label="片段的自動化" data-i="片段的自動化|點一下新增節點，拖曳移動，再點一下刪除。按住 Shift 微調數值，按住 Alt 不對齊格線。選取的節點也可以用方向鍵移動，按 Delete 刪除。"></canvas><div id="rph" class="ph"></div></div>`;
}
const caY = (H, v) => 26 + (1 - v) * (H - 40), caX = b => CAW + (b - U.rx) * U.rz;
function drawCA(c, el) {
  const t = T(U.ref.tr); if (c.multi) return; if ((U._fit || U.ca1) && !c.sample) { if (U._fit) { rollFit(c); U.nz = null; } U.ca1 = false; rollWhole(c); } fitShow(c); const { g, W, H } = cv(el), k = caKey(c, t), S = P.sig, Y = v => caY(H, v), F = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; g.font = F;
  if (c.sample) { U.rz = (W - CAW - 8) / Math.max(c.len, smpBeats(c) || 1); U.rx = 0; } const z = U.rz, X = caX;
  g.fillStyle = css('panel'); g.fillRect(0, 0, W, 16); g.save(); g.beginPath(); g.rect(CAW - 5, 0, W, H); g.clip();
  const bs = barStep(z), gs = z < 5 ? S : U.grid * z < 7 ? 1 : U.grid; for (let i = Math.max(0, Math.floor(U.rx / gs)), b; (b = i * gs, X(b) < W); i++) { const bar = Math.abs(b / S - Math.round(b / S)) < EPS, bt = Math.abs(b - Math.round(b)) < EPS; g.fillStyle = css(bar ? 'grid2' : 'grid'); g.globalAlpha = bar ? 1 : bt ? .9 : .45; g.fillRect(Math.round(X(b)), bar ? 0 : 16, 1, H); g.globalAlpha = 1; if (bar && Math.round(b / S) % bs === 0) { g.fillStyle = css('dim'); g.fillText(b / S + 1, X(b) + 4, 12); } }
  /* 音符或波形淡淡地放在後面，方便對位置 */
  g.fillStyle = c.color || t.color; g.globalAlpha = .28; if (c.sample) wave(g, c, X(0), 20, H - 28, 0, (W - CAW) / z, z); else if (c.notes.length) { let lo = 127, hi = 0; for (const n of c.notes) { lo = Math.min(lo, n.p); hi = Math.max(hi, n.p); } const m = Math.max(hi - lo + 1, 12), h = (H - 40) / m; for (const n of c.notes) g.fillRect(X(n.s), 26 + (hi - n.p + (m - hi + lo - 1) / 2) * h, Math.max(2, n.d * z - 1), Math.max(2, h - 1)); } g.globalAlpha = 1;
  g.fillStyle = css('grid2'); for (const v of [0, .5, 1]) g.fillRect(CAW, Math.round(Y(v)), W, 1);
  const pts = c.auto?.[k] || [], st = stepA(t, k); g.strokeStyle = g.fillStyle = css('acc'); g.lineWidth = 2; g.beginPath();
  if (!pts.length) { const y = Y(autoDef(t, k)); g.setLineDash([4, 4]); g.moveTo(X(0), y); g.lineTo(X(c.len), y); } else { g.moveTo(X(0), Y(pts[0].v)); let l = pts[0].v; for (const p of pts) { if (st) g.lineTo(X(p.t), Y(l)); g.lineTo(X(p.t), Y(p.v)); l = p.v; } if (X(c.len) > X(pts.at(-1).t)) g.lineTo(X(c.len), Y(l)); } g.stroke(); g.setLineDash([]);
  for (const p of pts) { g.beginPath(); g.arc(X(p.t), Y(p.v), p === U.ap ? 6 : 4.5, 0, 7); g.fillStyle = css('acc'); g.fill(); if (p === U.ap) { g.strokeStyle = css('ink'); g.lineWidth = 1.5; g.stroke(); } }
  g.fillStyle = css('bg'); g.globalAlpha = .62; g.fillRect(X(c.len) + 1, 0, W, H); g.globalAlpha = 1; g.restore();
  g.fillStyle = css('panel'); g.fillRect(0, 16, CAW - 6, H); g.fillStyle = css('dim'); g.save(); g.beginPath(); g.rect(0, 16, CAW - 8, H); g.clip(); for (const v of H > 110 ? [1, .5, 0] : [1, 0]) g.fillText(tx(autoFmt(t, k, v)), 5, Y(v) + 4); g.restore();
  if (!pts.length) { g.fillStyle = css('dim'); const s = tx('點一下新增節點'); g.fillText(s, CAW + 10, 44); }
  if (U.ct) { const s = U.ct, w = Math.max(...s.s.map(x => g.measureText(x).width)) + 12, x = clamp(X(s.p.t) + 12, 2, W - w - 2), y = clamp(Y(s.p.v) + 12, 2, H - 40); g.fillStyle = css('ink'); g.fillRect(x, y, w, 38); g.fillStyle = css('panel'); s.s.forEach((q, i) => g.fillText(q, x + 6, y + 15 + i * 16)); }
}
/* ───── 步進鼓機 ─────
   鼓組片段的另一種編輯方式：每一格鼓件一列，一格就是一步。和音符分頁編輯的是同一份音符 */
const stCan = c => !!c?.notes && !c.multi && !c.pend && drumT(), stOn = c => U.cv === 's' && stCan(c);
const STH = 92, stG = () => U.grid, stN = c => Math.ceil(c.len / stG() - 1e-6), stLbl = (c, p, i, N) => `${T(U.ref.tr).inst.pads[p - 36].n}：${i + 1}${N ? `（${tx(ST_V.reduce((a, b) => Math.abs(b[1] - N.v) < Math.abs(a[1] - N.v) ? b : a)[0])}）` : ''}`;
U.stv = 85; U.stp = 0; U.stf = null;
/* 一頁放得下幾步：電腦一小節，窄的畫面減半，直到每格夠大 */
const stPer = () => { let n = Math.max(1, Math.round(P.sig / stG())); const w = ($('#rollw')?.clientWidth || 600) - STH, m = kvTouch ? 30 : 17; while (n > 4 && n % 2 === 0 && w / n < m) n /= 2; return n; };
function stPage(b, c, len) {
  b.innerHTML = `<div id="cp">${caTabs(c)}<label>每一步<select data-c="grid">${opt([['1', '1/4'], ['0.5', '1/8'], ['0.25', '1/16'], ['0.125', '1/32'], [String(1 / 3), '1/8 三連'], [String(1 / 6), '1/16 三連']], U.grid)}</select></label><label>力度<select data-c="stv" data-i="新增時的力度|點空的格子時使用的力度。已經有的格子，按右鍵或長按可以改成輕、一般、重。">${opt(ST_V.map(([n, v]) => [v, n]), U.stv)}</select></label><div class="w fr" id="stP" role="group" aria-label="頁"></div>${len}${flBox(c)}</div><div id="rollw" class="stw"><div id="stg" role="grid" aria-label="步進鼓機" data-i="步進鼓機|點一下新增，再點一下移除，左右拖曳可以連續填。右鍵或長按改力度。"></div><div id="sth" aria-hidden="true"></div></div>`; stDraw(true);
}
const stMap = c => { const g = stG(), M = new Map(); for (const n of c.notes) if (n.s < c.len - EPS) { const k = n.p + '/' + stAt(n.s, g), o = M.get(k); if (!o || n.v > o.v) M.set(k, n); } return M; };
function stDraw(all) {
  const c = clipOf(), el = $('#stg'); if (!el || !stOn(c)) return; const g = stG(), N = stN(c), per = stPer(), pg = Math.ceil(N / per); U.stp = clamp(U.stp, 0, pg - 1); const o = U.stp * per, M = stMap(c), pads = T(U.ref.tr).inst.pads, sig = [c.id, per, o, N, g, LANG, pads.map(p => p.n)].join('|'), bt = Math.max(1, Math.round(1 / g));
  if (all || el._k !== sig) { el._k = sig; const fc = U.stf && U.stf[1] >= o && U.stf[1] < o + per ? U.stf : U.stf = [36, o]; el.style.setProperty('--n', per);
    el.innerHTML = `<div class="str sth0" role="row"><span></span>${Array.from({ length: per }, (_, i) => `<span class="${(o + i) % bt ? '' : 'bt'}">${o + i < N ? (o + i) % bt ? '' : Math.floor((o + i) * g / P.sig + EPS) + 1 + '.' + (Math.floor((o + i) * g % P.sig + EPS) + 1) : ''}</span>`).join('')}</div>` + Array.from({ length: 16 }, (_, r) => 51 - r).map(p => `<div class="str" role="row"><div class="stn"><button data-a="sthead" data-p="${p}" title="${esc(pads[p - 36].n)}">${esc(pads[p - 36].n)}</button><button class="stm" data-a="strow" data-p="${p}" aria-haspopup="true" aria-label="${esc(pads[p - 36].n)}：更多選項">${ic('more')}</button></div>${Array.from({ length: per }, (_, i) => o + i < N ? `<button class="st${Math.floor((o + i) / bt) % 2 ? ' b2' : ''}" role="gridcell" data-p="${p}" data-s="${o + i}" tabindex="${fc[0] === p && fc[1] === o + i ? 0 : -1}"></button>` : '<span></span>').join('')}</div>`).join('');
    $('#stP').hidden = pg < 2; $('#stP').innerHTML = pg < 2 ? '' : pg <= 8 ? Array.from({ length: pg }, (_, i) => `<button data-a="stpg" data-n="${i}" class="${i === U.stp ? 'on' : ''}" aria-pressed="${i === U.stp}" aria-label="第 ${i + 1} 頁">${i + 1}</button>`).join('') : `<button data-a="stpg" data-n="${U.stp - 1}" ${U.stp ? '' : 'disabled'} aria-label="上一頁">◂</button><output>${U.stp + 1}/${pg}</output><button data-a="stpg" data-n="${U.stp + 1}" ${U.stp < pg - 1 ? '' : 'disabled'} aria-label="下一頁">▸</button>`; stNow(-1);
    if (el._c !== c.id) { el._c = c.id; const used = new Set(c.notes.map(n => n.p)), w = $('#rollw'); w.scrollTop = 1e6; if (used.size) { const e = el.querySelector(`.st[data-p="${Math.max(...used)}"]`); if (e && e.offsetTop < w.scrollTop) w.scrollTop = Math.max(0, e.parentNode.offsetTop - 22); } } }
  for (const e of el.querySelectorAll('.st')) { const n = M.get(e.dataset.p + '/' + e.dataset.s), v = n ? n.v : 0; if (e._v !== v) { e._v = v; e.classList.toggle('on', !!v); e.style.setProperty('--h', (.25 + v / 127 * .75).toFixed(2)); e.setAttribute('aria-pressed', !!v); e.setAttribute('aria-label', stLbl(c, +e.dataset.p, +e.dataset.s, n)); } }
}
/* 播放中的那一步。只在換步時才動，不必每一格畫面都更新 */
function stNow(i) { const h = $('#sth'), el = $('#stg'); if (!h || !el || h._i === i) return; h._i = i; const e = i < 0 ? null : el.querySelector(`.st[data-s="${i}"]`); h.style.visibility = e ? 'visible' : 'hidden'; if (e) { h.style.width = e.offsetWidth + 'px'; h.style.height = el.scrollHeight + 'px'; h.style.transform = `translateX(${e.offsetLeft}px)`; } const per = stPer(); for (const b of $$('#stP [data-n]')) b.classList.toggle('live', i >= 0 && Math.floor(i / per) === +b.dataset.n); }
function stTick(gb, sp) { const c = clipOf(), R = U.ref; if (!stOn(c)) return; const r = RT(R.tr); let q = -1; if (eng.playing) { if (R.k === 's') { if (r.cur?.slot === R.slot && eng.listen !== 'arr') q = (gb - r.cur.start) % c.len; } else if (eng.src(r) === 'a') { const a = arrOf(); if (a && sp >= a.start && sp < a.start + a.len) q = (a.off + sp - a.start) % c.len; } } stNow(q < 0 ? -1 : Math.floor(q / stG() + 1e-6)); }
/* 改一步的內容。v 為 0 時移除這一步裡的所有音 */
function stPut(c, p, i, v) { const g = stG(), L = c.notes.filter(n => n.p === p && n.s < c.len - EPS && stAt(n.s, g) === i); if (!v) c.notes = c.notes.filter(n => !L.includes(n)); else if (L.length) L.forEach(n => { n.v = v; }); else c.notes.push({ id: uid(), p, v, s: i * g, d: Math.min(g, c.len - i * g) }); }
const stDone = () => { eng.sync(); save(); stDraw(); rSession(); drawArr(); };
function stHit(p, v) { if (!eng.playing) { ctx.resume(); eng.noteOn(T(U.ref.tr), p, v)?.off(); } }
function stRowMenu(e, ev) {
  const c = clipOf(), p = +e.dataset.p, r = e.getBoundingClientRect(), N = stN(c), fill = k => edit(() => { for (let i = 0; i < N; i++) stPut(c, p, i, i % k ? 0 : U.stv); }, stDone), sh = d => edit(() => { const g = stG(); for (const n of c.notes) if (n.p === p && n.s < c.len - EPS) n.s = (n.s + d * g + c.len) % c.len; }, stDone);
  menu(ev?.clientX || r.left, ev?.clientY || r.bottom, [['每 4 步放一下', () => fill(4)], ['每 2 步放一下', () => fill(2)], ['每一步都放', () => fill(1)], '-', ['往左移一步', () => sh(-1)], ['往右移一步', () => sh(1)], '-', ['清除這一列', () => edit(() => { c.notes = c.notes.filter(n => n.p !== p); }, stDone)]]);
}
function stMenu(e, el) { const c = clipOf(), p = +el.dataset.p, i = +el.dataset.s, on = el.classList.contains('on'), r = el.getBoundingClientRect(), set = v => edit(() => stPut(c, p, i, v), () => { stDone(); if (v) stHit(p, v); }); menu(e.clientX || r.left, e.clientY || r.bottom, [...ST_V.map(([n, v]) => [`力度：${n}`, () => set(v)]), ...(on ? ['-', ['刪除', () => set(0)]] : [])]); }
/* 滑鼠按下就改；手指先看是點、是左右拖，還是上下捲動，捲動時不會改到內容 */
let stD = null; const stCell = (x, y) => { const e = document.elementFromPoint(x, y); return e?.matches?.('#stg .st') ? e : null; }, stPaint = e => { const p = +e.dataset.p, i = +e.dataset.s, c = clipOf(), D = stD, k = p + '/' + i; if (D.seen.has(k) || !stOn(c)) return; D.seen.add(k); if (D.v == null) D.v = e.classList.contains('on') ? 0 : U.stv; if (!!D.v === e.classList.contains('on')) return; if (!D.snap) { snap(); D.snap = true; } stPut(c, p, i, D.v); stDraw(); if (D.v && D.seen.size === 1) stHit(p, D.v); stFoc(e, false); };
const stFoc = (e, f = true) => { for (const o of $$('#stg .st[tabindex="0"]')) o.tabIndex = -1; e.tabIndex = 0; U.stf = [+e.dataset.p, +e.dataset.s]; if (f) e.focus(); };
document.addEventListener('pointerdown', e => { const s = e.target.closest?.('#stg .st'); if (!s || e.button || !e.isPrimary || stD) return; stD = { id: e.pointerId, t: e.pointerType === 'touch', x: e.clientX, y: e.clientY, s, seen: new Set() }; if (!stD.t) stPaint(s); });
document.addEventListener('pointermove', e => { if (!stD || e.pointerId !== stD.id) return; if (stD.t && !stD.go) { if (Math.abs(e.clientX - stD.x) < 9) return; stD.go = true; stPaint(stD.s); } const s = stCell(e.clientX, stD.t ? stD.y : e.clientY); if (s) stPaint(s); });
for (const v of ['pointerup', 'pointercancel']) document.addEventListener(v, e => { const D = stD; if (!D || e.pointerId !== D.id) return; if (v === 'pointerup' && D.t && !D.go && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 10 && D.s.isConnected) stPaint(D.s); stD = null; if (D.snap) stDone(); });
document.addEventListener('keydown', e => {
  const s = e.target.closest?.('#stg .st'); if (!s || e.ctrlKey || e.metaKey || e.altKey || menuEl) return; const k = e.key, p = +s.dataset.p, i = +s.dataset.s; if (!/^(Arrow\w+|Enter|Delete|Backspace)$/.test(k)) return; e.preventDefault(); e.stopPropagation(); const c = clipOf();
  if (k === 'Enter' || k[0] !== 'A') { const on = s.classList.contains('on'); if (k !== 'Enter' && !on || e.repeat) return; edit(() => stPut(c, p, i, on ? 0 : U.stv), stDone); if (!on) stHit(p, U.stv); return; }
  const P2 = clamp(p + (k === 'ArrowUp') - (k === 'ArrowDown'), 36, 51), i2 = clamp(i + (k === 'ArrowRight') - (k === 'ArrowLeft'), 0, stN(c) - 1); U.stf = [P2, i2]; const z = Math.floor(i2 / stPer()); if (z !== U.stp) { U.stp = z; stDraw(); } const e2 = $(`#stg .st[data-p="${P2}"][data-s="${i2}"]`); if (e2) stFoc(e2);
}, true);
/* 片段接續 */
const flBox = c => U.ref?.k !== 's' || c.multi ? '' : `<label class="w">播完後<select data-c="fla" data-i="播完後|片段在 Session 播放時，重複指定的次數後自動換片段。上下相連、中間沒有空格的片段算一組。「隨機換一個」不會連續播同一個。">${opt(FLA, c.fl?.a || '')}</select></label>${c.fl?.a ? `<label class="w">先播幾次<input type="number" min="1" max="99" step="1" data-c="fln" value="${c.fl.n || 1}"></label>` : ''}`;
const caPt = () => caOn() && U.ap && Object.values(clipOf()?.auto || {}).some(L => L.includes(U.ap)) ? U.ap : null, caLine = () => { const c = clipOf(); return c.auto[caKey(c, T(U.ref.tr))]; };
const caDone = () => { eng.sync(); save(); const p = U.ap; rDetail(); U.ap = p; drawAll(); };
function caDel() { const p = U.ap, L = caLine(); snap(); L.splice(L.indexOf(p), 1); U.ap = null; caDone(); }
function caNudge(dx, dy, fine, rep) { const c = clipOf(), L = caLine(), p = U.ap, i = L.indexOf(p); if (i < 0) return; if (!rep) snap(); const q = autoRef(T(U.ref.tr), caKey(c, T(U.ref.tr))).q; p.t = clamp(p.t + dx * U.grid * (fine ? .25 : 1), L[i - 1]?.t ?? 0, Math.min(c.len, L[i + 1]?.t ?? c.len)); p.v = clamp(p.v + dy * (q.o ? 1 / Math.max(1, q.o.length - 1) : fine ? .005 : .02), 0, 1); eng.sync(); save(); drawRoll(); }
const caHit = (L, x, y, H, r = kvTouch ? 16 : 9) => { let b = null, d = r; for (const p of L || []) { const q = Math.hypot(caX(p.t) - x, caY(H, p.v) - y); if (q < d) { d = q; b = p; } } return b; };
function caDown(e, c, re) {
  if (c.multi || c.pend) return; const el = e.target, t = T(U.ref.tr), k = caKey(c, t), z = U.rz, H = el.clientHeight, x = e.offsetX, y = e.offsetY, b = U.rx + (x - CAW) / z; document.activeElement?.blur();
  if (y < 16) { if (!c.sample) drag(el, e, (dx, dy) => { U.rz = clamp(z * Math.exp(dy / 90), zMin(clipOf()), 500); U.rx = Math.max(0, b - (x + dx - CAW) / U.rz); drawRoll(); }, () => { }); return; }
  let L = c.auto?.[k] || [], p = caHit(L, x, y, H); if (!p && e.pointerType === 'touch' && !re) return panOr(e, panR(), () => caDown(e, c, true)); if (!p && (x < CAW - 8 || b > c.len + 8 / z)) return; const had = !!p, sn = (v, a) => a ? v : Math.round(v / U.grid) * U.grid, V = y => clamp(1 - (y - 26) / (H - 40), 0, 1); snap(); L = (c.auto ||= {})[k] ||= [];
  if (!p) { p = { t: clamp(sn(b, e.altKey), 0, c.len), v: V(y) }; let i = L.findIndex(q => q.t > p.t); L.splice(i < 0 ? L.length : i, 0, p); } U.ap = p; const t0 = p.t, v0 = p.v; let ly = 0, vv = v0;
  const tip = () => { U.ct = { p, s: [tx(autoFmt(t, k, p.v)), `${Math.floor(p.t / P.sig + EPS) + 1}.${n3(p.t - Math.floor(p.t / P.sig + EPS) * P.sig + 1)}`] }; drawRoll(); }; tip();
  drag(el, e, (dx, dy, v) => { const i = L.indexOf(p); if (i < 0) return; p.t = clamp(Math.abs(dx) < 5 && p.t === t0 ? t0 : sn(t0 + dx / z, v.altKey), L[i - 1]?.t ?? 0, Math.min(Math.max(c.len, t0), L[i + 1]?.t ?? 1e5)); vv -= (dy - ly) / (H - 40) * (v.shiftKey ? .15 : 1); ly = dy; p.v = clamp(vv, 0, 1); tip(); }, mv => { U.ct = null; if (!mv && had) { L.splice(L.indexOf(p), 1); U.ap = null; } caDone(); });
}
function caMenu(e, c) {
  if (c.multi || c.pend) return; const t = T(U.ref.tr), k = caKey(c, t), p = caHit(c.auto?.[k], e.offsetX, e.offsetY, e.target.clientHeight); if (p) { U.ap = p; drawRoll(); } const m = [...(p ? [['刪除節點', caDel]] : []), ...(c.auto?.[k]?.length ? [['清除這條', () => caClr()]] : []), ...(caUsed(c, t).length ? [['全部清除', () => caClr(true)]] : [])]; if (m.length) menu(e.clientX, e.clientY, m);
}
const rollDown = (e, re) => {
  if (e.target.id !== 'roll' || e.button) return; const c = clipOf(); if (c && caOn()) return caDown(e, c, re); if (!c || c.sample) return; const el = e.target, q = geo(), x = e.offsetX, y = e.offsetY, z = U.rz, b = U.rx + (x - q.kw) / z, row = Math.floor((y - q.top) / q.rh + U.ry), p = q.R[row], t = T(U.ref.tr), fin = e.pointerType === 'touch', d2 = re ? re.d2 : dbl(e), sn = (v, f = Math.round) => e.altKey ? v : f(v / U.grid + (f === Math.floor ? EPS : 0)) * U.grid; let st = false; const go = () => { if (!st) { snap(); st = true; } }, done = () => { save(); drawAll(); }; document.activeElement?.blur();
  if (y < q.top) { const ax = b; drag(el, e, (dx, dy) => { U.rz = clamp(z * Math.exp(dy / 90), zMin(clipOf()), 500); U.rx = Math.max(0, ax - (x + dx - q.kw) / U.rz); drawRoll(); }, mv => { if (!mv) { U.rp = clamp(sn(b), 0, c.len); drawRoll(); } }); return; }
  if (x < q.kw && y < q.bot) {   // 滑鼠按住可滑奏；觸控拖曳則捲動
    const r0 = U.ry; let cur = null; const hit = n => { if (n === cur) return; if (cur != null) { h?.off(); lift(cur); } cur = n; h = null; if (n != null) { h = eng.noteOn(t, n, U.vel); press(n); if (q.dr) U.pad = n - 36; } }; let h; ctx.resume(); hit(p ?? null);
    drag(el, e, (dx, dy) => { if (e.pointerType === 'mouse') hit(q.R[Math.floor((y + dy - q.top) / q.rh + U.ry)] ?? null); else { U.ry = r0 - dy / q.rh; drawRoll(); } }, () => hit(null)); return;
  }
  if (Math.abs(y - q.bot) < 5) { const v0 = q.vh; drag(el, e, (dx, dy) => { U.vh = clamp(v0 - dy, 36, Math.max(36, q.H - 90)); drawRoll(); }, () => ls.set('vh', U.vh)); return; }
  /* 相對調整一組音符的力度，彼此的差距不變；放開後試聽 */
  const velDrag = n0 => { const S = velSel(c).map(n => ({ n, v: n.v })); U.nh = n0; const hush = tapN(t, n0.p, n0.v, n0.d); drawRoll(); drag(el, e, (dx, dy) => { hush(); go(); const d = Math.round(-dy / (q.vh - 16) * 126); for (const o of S) o.n.v = clamp(o.v + d, 1, 127); drawRoll(); }, mv => { hush(); if (!mv) return; tapN(t, n0.p, n0.v); done(); }); };
  if (y > q.bot) {
    if (x < q.kw) return;
    const n = vHit(c, q, x, y, e.pointerType === 'mouse' ? 9 : 18, U.draw);
    if (n) { if (e.shiftKey) { U.ns.has(n) ? U.ns.delete(n) : U.ns.add(n); drawRoll(); return; } if (!U.ns.has(n)) U.ns = new Set([n]); velDrag(n); return; }
    if (U.draw) { const set = (X, Y) => { const bb = U.rx + (X - q.kw - 5) / z; let best = 1e9, N = []; for (const n of c.notes) { const d = Math.abs(n.s - bb); if (d < best - EPS) { best = d; N = [n]; } else if (d < best + EPS) N.push(n); } if (best * z > 14) return; go(); const S = N.filter(n => U.ns.has(n)); (S.length ? S : N).forEach(n => n.v = vV(q, Y)); drawRoll(); }; set(x, y); drag(el, e, (dx, dy) => set(x + dx, y + dy), done); return; }
    if (!e.shiftKey) U.ns.clear(); drawRoll(); const base = new Set(U.ns);
    drag(el, e, (dx, dy) => { const xa = Math.min(x, x + dx), xb = Math.max(x, x + dx), ya = Math.min(y, y + dy), yb = Math.max(y, y + dy); U.ns = new Set(base); for (const n of c.notes) { const nx = q.kw + (n.s - U.rx) * z + 5, ny = vY(q, n.v); if (nx > xa && nx < xb && ny > ya && ny < yb) U.ns.add(n); } drawRoll(); const g = el.getContext('2d'); g.strokeStyle = css('ink'); g.lineWidth = 1; g.strokeRect(x, y, dx, dy); }, drawRoll); return;
  }
  if (p == null) return; const nh = noteHit(c, q, x, y, e.pointerType !== 'mouse'), hit = nh?.n;
  if (hit) {
    if (e.shiftKey) { U.ns.has(hit) ? U.ns.delete(hit) : (U.ns.add(hit), tapN(t, hit.p, hit.v)); drawRoll(); return; } const was = U.ns.has(hit); if (!was) U.ns = new Set([hit]); drawRoll();
    const rs = nh.z === 'r', ls0 = nh.z === 'l', hs = hit.s, he = hit.s + hit.d; let S = [...U.ns].map(n => ({ n, s: n.s, d: n.d, i: q.R.indexOf(n.p) })), lp = p, ax = null, V = null, hush = U.draw || d2 || fin && tapTwo ? () => { } : tapN(t, hit.p, hit.v, hit.d);
    drag(el, e, (dx, dy, v) => {
      if (e.altKey && !ax && !rs && !ls0) { ax = Math.abs(dy) > Math.abs(dx) ? 'v' : 'h'; if (ax === 'v') V = velSel(c).map(n => ({ n, v: n.v })); }   // Alt 往上下拖：直接改力度
      if (V) { go(); for (const o of V) o.n.v = clamp(o.v - Math.round(dy), 1, 127); U.nh = hit; drawRoll(); return; }
      if (!st) { go(); if ((v.ctrlKey || v.metaKey) && !rs && !ls0) { S = S.map(o => { const n = { ...o.n }; c.notes.push(n); return { ...o, n }; }); U.ns = new Set(S.map(o => o.n)); } }
      const mn = v.altKey ? 1 / 64 : Math.min(U.grid, .125);
      if (rs) { const d = (v.altKey ? he + dx / z : sn(he + dx / z)) - he; for (const o of S) { o.n.d = Math.max(Math.min(mn, o.d), o.d + d); delete o.n.sw; } }
      else if (ls0) { const d = (v.altKey ? hs + dx / z : sn(hs + dx / z)) - hs; for (const o of S) { const s = clamp(o.s + d, 0, o.s + o.d - Math.min(mn, o.d)); o.n.s = s; o.n.d = o.s + o.d - s; delete o.n.sw; } }
      else { const m = S.find(o => o.s === hit.s) || S[0], db = Math.max(sn(m.s + dx / z) - m.s, -Math.min(...S.map(o => o.s))), di = Math.round(dy / q.rh); for (const o of S) { delete o.n.sw; o.n.s = Math.min(o.s + db, c.len - .0625); o.n.p = q.R[clamp(o.i + di, 0, q.R.length - 1)]; } const np = S[0].n.p; if (np !== lp) { lp = np; hush(); hush = tapN(t, np, hit.v); } }
      drawRoll();
    }, mv => { hush(); if (!mv && (U.draw || (fin ? tapD2 : d2))) { go(); c.notes.splice(c.notes.indexOf(hit), 1); U.ns.clear(); } done(); }); return;
  }
  if (fin && !re && !U.draw) return panOr(e, panR(), () => rollDown(e, { d2: tapD2 }));
  if (U.draw || d2) { if (b >= c.len || b < 0) return; go(); const n = { p, s: sn(b, Math.floor), d: U.grid, v: U.vel }; c.notes.push(n); U.ns = new Set([n]); tapN(t, p, U.vel); drawRoll(); drag(el, e, dx => { n.d = Math.max(U.grid, sn(b + dx / z, Math.ceil) - n.s); drawRoll(); }, done); return; }
  if (!e.shiftKey) U.ns.clear(); drawRoll(); const base = new Set(U.ns);
  drag(el, e, (dx, dy) => { const b1 = b + dx / z, r1 = (y + dy - q.top) / q.rh + U.ry, r0 = (y - q.top) / q.rh + U.ry; U.ns = new Set(base); for (const n of c.notes) { const i = q.R.indexOf(n.p); if (n.s < Math.max(b, b1) && n.s + n.d > Math.min(b, b1) && i + 1 > Math.min(r0, r1) && i < Math.max(r0, r1)) U.ns.add(n); } drawRoll(); const g = el.getContext('2d'); g.strokeStyle = css('ink'); g.lineWidth = 1; g.strokeRect(x, y, dx, dy); }, mv => { if (!mv) U.rp = clamp(sn(b), 0, c.len); drawRoll(); });
}; document.addEventListener('pointerdown', e => rollDown(e));
document.addEventListener('pointermove', e => {   // 指到音符或力度標記時兩邊一起亮起，並顯示數值
  if (e.buttons || e.pointerType === 'touch' || caOn()) return; const ro = e.target.id === 'roll', c = ro && clipOf(); let h = null, zz; if (ro && c && !c.sample && !c.pend) { const q = geo(), x = e.offsetX, y = e.offsetY, ed = Math.abs(y - q.bot) < 5; if (!ed && x > q.kw) { if (y > q.bot) h = vHit(c, q, x, y, 9, U.draw); else if (y > q.top) { const k = noteHit(c, q, x, y); h = k?.n || null; zz = k?.z; } } e.target.style.cursor = ed || h && y > q.bot ? 'ns-resize' : zz ? zz === 'm' ? 'grab' : 'ew-resize' : ''; }
  if (h !== (U.nh || null)) { U.nh = h; drawRoll(); }
});
document.addEventListener('wheel', e => { if (e.target.id !== 'roll') return; const c = clipOf(); if (!c || c.sample) return; e.preventDefault(); const au = caOn(); if (e.ctrlKey || e.metaKey) { const k = au ? CAW : geo().kw, b = U.rx + (e.offsetX - k) / U.rz; U.rz = clamp(U.rz * Math.exp(-e.deltaY / 200), zMin(clipOf()), 500); U.rx = Math.max(0, b - (e.offsetX - k) / U.rz); } else if (au || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) U.rx = Math.max(0, U.rx + (e.deltaX || e.deltaY) / U.rz); else U.ry += e.deltaY / 40; drawRoll(); }, { passive: false });

/* 等化：左邊曲線圖，右邊是選取點的精確數值 */
function eqBody(f, i) {
  const cv = `<canvas class="eq" data-n="${i}" aria-label="等化曲線" data-i="等化曲線|拖曳圓點改頻率與增益，滾輪改 Q 值，雙擊圓點開關該段。灰色是即時頻譜。${f.type === 'deq' ? '橘線是此刻實際的曲線，直條是動態量可到的範圍。' : ''}${f.type === 'eq8' ? '在空白處雙擊可啟用一個新的點。' : ''}"></canvas>`;
  if (f.type === 'eq') return `<div class="eqb">${cv}<div class="db">${FX.eq.params.map(q => pknob('dev', q, f.p)).join('')}</div></div>`;
  const k = U.eqb[f.id] || 0, b = f.p.b[k];
  return `<div class="eqb">${cv}<div class="eqr ${f.type}"><div class="eqn">${f.p.b.map((x, j) => `<button data-a="eqsel" data-n="${i}" data-v="${j}" class="${x.on ? 'lit' : ''} ${j === k ? 'sel' : ''}" aria-pressed="${j === k}" aria-label="第 ${j + 1} 段${x.on ? '' : '（關閉）'}">${j + 1}</button>`).join('')}</div><div class="fr"><button data-a="eqon" data-n="${i}" class="${b.on ? 'on' : ''}" aria-pressed="${b.on}">${b.on ? '開' : '關'}</button><select data-c="eqt" data-n="${i}" data-f="${f.id}" aria-label="濾波類型">${opt(f.type === 'deq' ? EQT.filter(([t]) => EQG(t)) : EQT, b.t)}</select></div><div class="kr">${knob('dev', { ak: `fx:${f.id}:b${k}.f`, n: '頻率', min: 20, max: 20000, def: (f.type === 'deq' ? deqInit() : eqInit())[k].f, log: 1, u: 'Hz', get: () => b.f, set: v => b.f = v }, 's')}${knob('dev', { ak: `fx:${f.id}:b${k}.g`, n: '增益', min: -24, max: 24, def: 0, u: 'dB', get: () => b.g, set: v => b.g = v }, 's' + (EQG(b.t) ? '' : ' na'))}${knob('dev', { ak: `fx:${f.id}:b${k}.q`, n: 'Q', min: .1, max: 18, def: .71, log: 1, f: v => v.toFixed(2), get: () => b.q, set: v => b.q = v }, 's' + (EQQ(b.t) ? '' : ' na'))}${pknob('dev', FX[f.type].params.find(q => q.k === 'out'), f.p, 's')}</div>${f.type === 'deq' ? `<div class="kr">${knob('dev', { ak: `fx:${f.id}:b${k}.th`, n: '臨界值', i: '臨界值|這一段的音量超過多少才開始動作。圖右上角會顯示目前偵測到的音量。', min: -70, max: 0, def: -30, u: 'dB', get: () => b.th, set: v => b.th = v }, 's')}${knob('dev', { ak: `fx:${f.id}:b${k}.rg`, n: '動態量', i: '動態量|超過臨界值時最多增減多少。負值是壓低太突出的頻率，正值是推高。', min: -24, max: 24, def: 0, u: 'dB', get: () => b.rg, set: v => b.rg = v }, 's')}${['ra', 'at', 're'].map(x => pknob('dev', FX.deq.params.find(q => q.k === x), f.p, 's')).join('')}</div>` : ''}</div></div>`;
}
const eqOf = el => T(U.tr)?.fx[el.dataset.n], liveF = el => liveT(T(U.tr))?.fx[el.dataset.n], eqPaint = () => { srcPaint(); for (const el of $$('canvas.eq')) { const f = liveF(el); if (f && FX[f.type].eq && el.clientWidth) eqDraw(cv(el), ctx, f, eng.strips.get(U.tr)?.fx.find(x => x.id === f.id), f.p.b ? U.eqb[f.id] || 0 : U.eqb[f.id] ?? -1, css); } for (const el of $$('canvas.envc')) { const f = liveF(el); if (f?.type === 'env' && el.clientWidth) envDraw(cv(el), f, eng.strips.get(U.tr)?.fx.find(x => x.id === f.id), css); }
  for (const el of $$('canvas.fxv')) { const f = liveF(el); if (f && FXV[f.type] && el.clientWidth) fxDraw(cv(el), f, eng.strips.get(U.tr)?.fx.find(x => x.id === f.id), css, kf, ctx, P.bpm, U.fxh?.id === f.id ? U.fxh.k : -1); }
  if ($('.rkp')) rackPaint(document, id => { if (id.startsWith('inst-')) { const f = rkInst(liveT(T(U.tr))), s = eng.strips.get(U.tr), now = ctx.currentTime; return f && { f, node: { m: s ? [...s.voices].filter(v => !(v.end < now)).length : 0 } }; } const f = liveT(T(U.tr))?.fx.find(x => x.id === id); return f && { f, node: eng.strips.get(U.tr)?.fx.find(x => x.id === id) }; }, eng.playing); };
document.addEventListener('pointerdown', e => {
  const el = e.target; if (!el.classList?.contains('eq') || e.button) return; const f = eqOf(el), W = el.clientWidth, H = el.clientHeight, d2 = dbl(e); let k = eqHit(liveF(el), e.offsetX, e.offsetY, W, H); if (k >= 0) autoTip(f, f.p.b ? [`b${k}.f`, `b${k}.g`] : FX.eq.params.map(q => q.k));
  const two = () => { if (k >= 0) { if (f.p.b) edit(() => f.p.b[k].on = !f.p.b[k].on, rDetail); else edit(() => eqBands(f)[k].set({ g: 0 }), rDetail); return; }
    if (!f.p.b) return; k = f.p.b.findIndex(b => !b.on); if (k < 0) k = f.p.b.findIndex(b => EQG(b.t) && !b.g); if (k < 0) return toast('每一段都已使用'); edit(() => Object.assign(f.p.b[k], { on: true, t: 'peaking', f: eqF(e.offsetX, W), g: eqGn(e.offsetY, H) }), () => { U.eqb[f.id] = k; rDetail(); }); };
  if (k >= 0) U.eqb[f.id] = k; if (d2) return two(); if (k < 0) { if (e.pointerType === 'touch') onTap2(two); return; }
  const b = eqBands(f)[k], lb = eqBands(liveF(el))[k], x0 = eqX(lb.f, W), y0 = eqY(EQG(b.t) ? lb.g : 0, H), q0 = lb.q; let st = false; eqPaint();
  drag(el, e, (dx, dy, v) => { if (!st) { snap(); st = true; if (!b.on) b.set({ on: true }); } const m = v.shiftKey ? .2 : 1, o = {}; if (v.altKey && q0) o.q = clamp(q0 * Math.exp(-dy / 50), .1, 18); else { o.f = eqF(x0 + dx * m, W); if (EQG(b.t)) o.g = eqGn(y0 + dy * m, H); else if (q0) o.q = clamp(q0 * Math.exp(-dy / 50), .1, 18); } b.set(o); eng.sync(); save(); eqPaint(); }, mv => { if (!mv && tapD2) return two(); save(); rDetail(); });
});
let eqWT; document.addEventListener('wheel', e => { const el = e.target; if (!el.classList?.contains('eq')) return; const f = eqOf(el); if (!f.p.b) return; const k = eqHit(f, e.offsetX, e.offsetY, el.clientWidth, el.clientHeight); if (k < 0) return; e.preventDefault(); if (!eqWT) snap(); clearTimeout(eqWT); eqWT = setTimeout(() => { eqWT = 0; rDetail(); }, 350); U.eqb[f.id] = k; const b = f.p.b[k]; b.q = clamp(b.q * Math.exp(-e.deltaY / 400), .1, 18); eng.sync(); save(); eqPaint(); }, { passive: false });
/* 包絡圖的拖曳 */
const envBody = (f, i) => `<div class="envb"><canvas class="envc" data-n="${i}" aria-label="包絡曲線" data-i="包絡曲線|左邊的點調起音，中間的點左右調衰減、上下調延持，右邊的點調釋放。右緣橘色是此刻的包絡高度。"></canvas><div class="db">${FX.env.params.filter(q => !q.if || q.if(f.p)).map(q => pknob('dev', q, f.p)).join('')}</div></div>`;
document.addEventListener('pointerdown', e => {
  const el = e.target; if (!el.classList?.contains('envc') || e.button) return; const f = eqOf(el), p = f.p, W = el.clientWidth, H = el.clientHeight, m = envPts(liveF(el).p, W, H), hs = [[m.x1, m.y(1)], [m.x2, m.sy], [m.x4, m.y(0)]].map(([x, y]) => Math.hypot(x - e.offsetX, y - e.offsetY)), k = hs.indexOf(Math.min(...hs)); if (hs[k] > 26) return;
  const o = { ...liveF(el).p }; let st = false; drag(el, e, (dx, dy) => { if (!st) { snap(); st = true; } const q = ['a', 'd', 'r'][k]; p[q] = envV(q, envN(q, o[q]) + dx / m.w); if (k === 1) p.s = clamp(o.s - dy / (H - 20), 0, 1); eng.sync(); eqPaint(); }, () => { save(); rDetail(); });
});
/* 效果圖形：圓點與右邊的旋鈕連動 */
const fxvBody = (f, i) => `<div class="envb"><canvas class="fxv" data-n="${i}" role="img" aria-label="${FX[f.type].n}" data-i="${FX[f.type].n}|${FXV[f.type].i}按住 Shift 微調，雙擊圓點回到預設值。"></canvas><div class="db">${FX[f.type].params.filter(q => !q.if || q.if(f.p)).map(q => pknob('dev', q, f.p)).join('')}</div></div>`;
const knobRef = card => { for (const e of card.querySelectorAll('[role=slider][data-k]')) { const q = kq(e), v = q.get(); e.firstChild.style.setProperty('--v', kn(q, v)); e.children[1].textContent = kf(q, v); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', kf(q, v)); } };
document.addEventListener('pointerdown', e => {
  const el = e.target; if (!el.classList?.contains('fxv') || e.button) return; const f = eqOf(el), W = el.clientWidth, H = el.clientHeight, d2 = dbl(e), k = fxHit(liveF(el), W, H, e.offsetX, e.offsetY, P.bpm, e.pointerType === 'touch'); if (k < 0) return; const h = FXV[f.type].h[k]; autoTip(f, h.n);
  const rst = () => edit(() => h.n.forEach(k => f.p[k] = qq(f.type, k).def), rDetail); if (d2) return rst();
  const [x0, y0] = h.at(liveF(el).p, P.bpm).map(c01), card = el.closest('.dev'); let st = false; U.fxh = { id: f.id, k, on: true }; eqPaint();
  drag(el, e, (dx, dy, v) => { if (!st) { snap(); st = true; } const m = v.shiftKey ? .2 : 1; Object.assign(f.p, h.put(f.p, x0 + dx * m / (W - 18), y0 - dy * m / (H - 18), P.bpm)); eng.sync(); save(); knobRef(card); eqPaint(); }, mv => { U.fxh = null; if (!mv && tapD2) return rst(); save(); if (st) rDetail(); else eqPaint(); });
});
document.addEventListener('pointermove', e => { if (e.buttons || U.fxh?.on) return; const el = e.target, f = el.classList?.contains('fxv') && e.pointerType !== 'touch' && eqOf(el), k = f ? fxHit(f, el.clientWidth, el.clientHeight, e.offsetX, e.offsetY, P.bpm) : -1; if (f) el.style.cursor = k < 0 ? 'default' : 'grab'; U.fxh = k < 0 ? null : { id: f.id, k }; });
/* 音源圖：b 是要畫的錄音，p 是參數所在的物件，env 表示有包絡 */
const srcOf = t => {
  if (t.type === 'audio') { const c = U.ref && clipOf(), k = c?.sample && t.clips.concat(t.arr.map(a => a.clip)).includes(c) ? c : t.clips.find(c => c?.sample) || t.arr.find(a => a.clip.sample)?.clip; return { b: SAMPLES.get(k?.sample)?.buf, p: t.src, env: false }; }
  const i = t.inst; if (i.type === 'drum') { const p = i.pads[U.pad]; return { b: p.s === 'smp' ? SAMPLES.get(p.smp)?.buf : null, p, env: false }; }
  return { b: i.type === 'multi' ? LIBBUF.get(i.lib)?.[zoneAt(i.lib, 60 + i.p.tune)] : i.type === 'sampler' ? SAMPLES.get(i.sample)?.buf : null, p: i.p, env: true };
};
const srcCv = S => `<canvas class="srcc${S.env ? '' : ' s'}" aria-label="音源圖" data-i="音源圖|${S.b || !S.env ? '拖曳波形兩側的線，決定播放哪一段；拖曳中間可整段移動，雙擊恢復完整長度。' : ''}${S.env ? '下方的圓點調整起音、衰減與延持、釋放。' : ''}原始錄音不會被更動。"></canvas>`.replace('錄音不會', S.b ? '錄音不會' : '音色不會');
const padOrig = p => ({ ...qDef(PADQ), ...qDef(PADS2), ...p.o }), srcReset = (o, d) => `<button class="srcr" data-a="srcreset" ${srcChanged(o, d) ? '' : 'disabled'} data-i="還原|把這個音源的所有調整恢復成原本的設定。">還原</button>`;
let srcK = ''; const srcPaint = f => { const el = $('canvas.srcc'), t = T(U.tr); if (!el?.clientWidth || !t || t.type !== 'audio' && !t.inst) return; const S = srcOf(liveT(t)), k = [U.tr, U.pad, el.clientWidth, el.clientHeight, !!S.b, S.b?.length, JSON.stringify(S.p)].join(); if (k === srcK && el.dataset.d) return; srcK = k; el.dataset.d = 1; srcDraw(cv(el), S.b, S.p, S.env, css, pk); };
const srcAfter = () => { srcPaint(); const t = T(U.tr), R = $$('.srcr'); if (t && R.length) { const x = !(t.type === 'audio' ? srcChanged(t.src, qDef(SRCQ)) : t.inst.type === 'drum' ? srcChanged(t.inst.pads[U.pad], padOrig(t.inst.pads[U.pad])) : srcChanged(t.inst.p, t.inst.o)); for (const r of R) r.disabled = x; } if (t?.type === 'audio') drawAll(); };
const srcHit = (el, x, y) => { const S = srcOf(T(U.tr)), W = el.clientWidth, H = el.clientHeight, m = srcGeo(W, H, !!S.b, S.env), w = W - 12, p = S.p; if (S.b && y < m.h) { const a = 6 + p.st * w, e = 6 + p.en * w, da = Math.abs(x - a), de = Math.abs(x - e); return { S, w, m, k: Math.min(da, de) < 14 ? da < de || da === de && x < a ? 'st' : 'en' : x > a && x < e ? 'mv' : '' }; } if (!S.env) return { k: '' }; const P0 = srcPts(p, srcEnv(p, W, H, m)).map(([a, b, k]) => [Math.hypot(a - x, b - y), k]).sort((a, b) => a[0] - b[0])[0]; return { S, w, m, k: P0[0] < 26 ? P0[1] : '' }; };
document.addEventListener('pointerdown', e => {
  const el = e.target; if (!el.classList?.contains('srcc') || e.button) return; const h = srcHit(el, e.offsetX, e.offsetY), t = T(U.tr); if (!h.k) return; const p = h.S.p, o = { ...p }, wav = /st|en|mv/.test(h.k), H = el.clientHeight; let st = false;
  const rst = () => edit(() => { p.st = 0; p.en = 1; }, () => { rDetail(); drawAll(); }); if (dbl(e) && wav) return rst();
  drag(el, e, (dx, dy, v) => {
    if (!st) { snap(); st = true; } const d = dx / h.w * (v.shiftKey ? .2 : 1);
    if (h.k === 'st') p.st = clamp(o.st + d, 0, Math.min(.95, p.en - .01)); else if (h.k === 'en') p.en = clamp(o.en + d, Math.max(.05, p.st + .01), 1); else if (h.k === 'mv') { const x = clamp(d, -o.st, Math.min(1 - o.en, .95 - o.st)); p.st = o.st + x; p.en = o.en + x; }
    else { const [, lo, hi] = { a: ['a', .001, 4], d: ['d', .01, 5], r: ['r', .01, 6] }[h.k]; p[h.k] = clamp(o[h.k] * Math.pow(hi / lo, dx / h.m.w), lo, hi); if (h.k === 'd') p.s = clamp(o.s - dy / (h.m.y0 - h.m.y1), 0, 1); }
    eng.sync(); save(); srcAfter();
  }, mv => { if (!mv && tapD2 && wav) return rst(); if (!st) return; save(); rDetail(); drawAll(); if (!eng.playing && t.inst) { ctx.resume(); if (t.inst.type === 'drum') eng.noteOn(t, 36 + U.pad, 100)?.off(); else tapN(t, 60, 100, 2); } });
});
document.addEventListener('pointermove', e => { const el = e.target; if (e.buttons || !el.classList?.contains('srcc')) return; const k = srcHit(el, e.offsetX, e.offsetY).k; el.style.cursor = k === 'mv' ? 'grab' : k === 'd' ? 'move' : k ? 'ew-resize' : ''; });
/* 經典硬體：面板在 rackui.js，這裡是共用的旋鈕、預設組合與放大視窗 */
const rkInst = t => t?.inst && INST[t.inst.type].rack ? { type: t.inst.type, id: 'inst-' + t.id, p: t.inst.p, o: t.inst.o, on: true, inst: 1 } : null, rkU = (t, n) => n === 'i' ? rkInst(t) : t.fx[n];
const rkD = { knob, akOf, reg: q => KN.dev.push(q) - 1, after: f => { rackSync(f, knobRef); rkpSync(f); if (f.inst) srcAfter(); } }, rkW = { ...rkD, reg: q => KN.rkw.push(q) - 1 };
/* 選單顯示目前套用的組合。之後有微調就標示「已調整」，此時再選同一組可以還原成它的設定 */
const rkpAt = f => RKP[f.type].findIndex(([, o]) => { const q = { ...fxDef(f.type), ...o }; return Object.keys(q).every(k => f.p[k] === q[k]); }), rkpTxt = f => f.pre && RKP[f.type].some(x => x[0] === f.pre) ? `${f.pre}（已調整）` : '預設組合';
const rkpSync = f => { if (f.inst || !RKP[f.type]) return; const k = rkpAt(f), t = k < 0 ? rkpTxt(f) : '預設組合'; for (const s of $$(`.rkpre[data-f="${f.id}"]`)) { if (s._t !== t) { s._t = t; s.options[0].textContent = t; } s.value = k < 0 ? '' : String(k); } };
const rkTools = (f, i, w) => (!f.inst && CLN[f.type] ? `<button class="${f.p.nr === 'off' ? '' : 'on'}" data-a="rknr" data-n="${i}" aria-pressed="${f.p.nr !== 'off'}" data-i="降噪|音符之間自動壓低底噪，避免跟著增益一起變大。很小聲的尾音聽起來太早收掉時，可以關掉。">降噪</button>` : '') + (f.inst ? srcReset(f.p, f.o) : `<select class="rkpre" data-c="rkpre" data-f="${f.id}" data-n="${i}" aria-label="預設組合" data-i="預設組合|常用的設定，選了會直接套用，之後仍可微調。"><option value="">${rkpAt(f) < 0 ? rkpTxt(f) : '預設組合'}</option>${RKP[f.type].map(([n], k) => `<option value="${k}"${rkpAt(f) === k ? ' selected' : ''}>${n}</option>`).join('')}</select>`) + `${w ? '' : `<button data-a="rkbig" data-n="${i}" data-i="放大|把這台外掛開成獨立視窗，面板更大、更好操作。">放大</button>`}`;
const rkPos = (w, x, y) => { w.style.left = clamp(x, 0, Math.max(0, innerWidth - w.offsetWidth)) + 'px'; w.style.top = clamp(y, 0, Math.max(0, innerHeight - w.offsetHeight)) + 'px'; };
function rkWin() {
  let w = $('#rkw'); const t = T(U.tr), i = t && U.rkw === 'inst-' + t.id ? 'i' : t?.fx.findIndex(f => f.id === U.rkw) ?? -1, f = t && rkU(t, i), nm = f && (FX[f.type] || INST[f.type]).n; if (!f || !(FX[f.type] || INST[f.type]).rack || U.home) { U.rkw = null; w?.remove(); return; }
  if (!w) { w = document.createElement('section'); w.id = 'rkw'; w.setAttribute('role', 'dialog'); document.body.append(w); } const W = RKUI[f.type].w, z = innerWidth <= 820 ? 1 : clamp(Math.min((innerWidth - 48) / W, (innerHeight - 110) / RKH, (W > 900 ? 1380 : 1080) / W), 1, 1.6); KN.rkw = []; w.setAttribute('aria-label', nm);
  const sx = w.lastElementChild?.scrollLeft || 0, sy = w.lastElementChild?.scrollTop || 0; w.innerHTML = `<header>${f.inst ? '' : `<button class="pw ${f.on ? 'on' : ''}" data-a="fxon" data-m="" data-n="${i}" aria-label="開關 ${nm}" aria-pressed="${f.on}"></button>`}<b>${nm}</b><span>${esc(t.name)}</span>${rkTools(f, i, 1)}<button data-a="rkbig" data-n="${i}" aria-label="關閉視窗">✕</button></header><div class="rkz ${f.on ? '' : 'off'}"><div style="zoom:${z.toFixed(3)}">${rackHtml(f, i, 'rkw', rkW)}</div></div>`; w.lastElementChild.scrollLeft = sx; w.lastElementChild.scrollTop = sy;
  const [x, y] = U.rkxy || [(innerWidth - w.offsetWidth) / 2, Math.max(50, (innerHeight - w.offsetHeight) / 2 - 40)]; rkPos(w, x, y);
}
document.addEventListener('pointerdown', e => { const h = e.target.closest?.('#rkw>header'); if (!h || e.button || e.target.closest('button,select')) return; const w = h.parentElement, x = w.offsetLeft, y = w.offsetTop; drag(h, e, (dx, dy) => { U.rkxy = [x + dx, y + dy]; rkPos(w, ...U.rkxy); }, () => { }); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.closest?.('#rkw')) { e.stopPropagation(); U.rkw = null; rkWin(); } }, true);
addEventListener('resize', () => { if (U.rkw) { rkWin(); eqPaint(); } });
addEventListener('fxfail', () => toast('有效果沒有載入成功，聲音會直接通過。請按 Ctrl+Shift+R（Mac 是 Command+Shift+R）重新載入網頁', 9000));
/* 裝置區比面板矮時，把面板縮小到放得下，底部的開關才按得到 */
const rkFit = () => { const h = $('#dbody')?.clientHeight; if (h) document.documentElement.style.setProperty('--rz', clamp((h - 41) / RKH, .5, 1).toFixed(3)); };
/* 踏板組：點踏板開關、左右拖曳換順序，鍵盤用左右鍵 */
let pedMv = false; document.addEventListener('pointerdown', () => { pedMv = false; }, true);
document.addEventListener('click', e => { const el = e.target.closest?.('.rkpd'); if (!el || pedMv || e.target.closest('button,[role=slider]')) return; el.querySelector('.rksw,.rkwb').click(); });
const pedMove = (el, to) => { const f = T(U.tr)?.fx[el.dataset.n], k = el.dataset.pd, L = pedOrd(f.p), a = L.indexOf(k), w = !!el.closest('#rkw'); to = clamp(to, 0, L.length - 1); if (a === to) return; L.splice(a, 1); L.splice(to, 0, k); edit(() => { f.p.ord = L.join(); }, rDetail); $(`${w ? '#rkw' : '#dbody'} .rkp[data-f="${f.id}"] [data-pd=${k}]`)?.focus({ preventScroll: true }); };
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('.rkpd'); if (!el || e.button || e.target.closest('button,[role=slider]') || e.pointerType === 'touch' && document.activeElement !== el) return; const R = [...el.parentElement.querySelectorAll('.rkpd')], a = R.indexOf(el), z = el.getBoundingClientRect().width / 128 || 1; let to = a, mvd = false; el.focus({ preventScroll: true });
  drag(el, e, (dx, dy) => { if (!mvd && Math.hypot(dx, dy) < 6) return; mvd = true; const x = clamp(dx / z, -a * 128, (7 - a) * 128); to = clamp(a + Math.round(x / 128), 0, 7); el.classList.add('mv'); el.style.transform = `translateX(${x}px)`; R.forEach((r, i) => { if (r !== el) r.style.transform = i > a && i <= to ? 'translateX(-128px)' : i < a && i >= to ? 'translateX(128px)' : ''; }); }, () => { R.forEach(r => { r.style.transform = ''; r.classList.remove('mv'); }); pedMv = mvd; if (mvd) pedMove(el, to); });
});
document.addEventListener('keydown', e => { const el = e.target; if (el.classList?.contains('rkpd') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); el.querySelector('.rksw,.rkwb').click(); return; } if (!el.classList?.contains('rkpd') || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); pedMove(el, pedOrd(T(U.tr).fx[el.dataset.n].p).indexOf(el.dataset.pd) + (e.key === 'ArrowLeft' ? -1 : 1)); }, true);
function rDev(t) {
  const b = $('#dbody'); KN.dev = []; if (!t) { b.innerHTML = ''; rkWin(); return; } let h = '';
  if (t.type === 'audio') { h = micCard(t); const S = srcOf(t); h += `<div class="dev"><header data-i="音源調整|套用在這條音軌所有的音訊片段。只改變播放方式，原始音檔不會被更動。"><span>音源調整</span>${srcReset(t.src, qDef(SRCQ))}</header><div class="srcb">${S.b ? srcCv(S) : ''}<div class="db">${SRCQ.map(q => pknob('dev', { ...q, after: srcAfter, re: 1 }, t.src)).join('')}</div></div></div>`; }
  if (t.inst) {
    const hd = `<header data-i="更換音色|把左側的音色拖到這裡，或拖到上方的音軌，就會換成那個音色。"><span>${INST[t.inst.type].n}</span>${t.inst.type === 'drum' ? srcReset(t.inst.pads[U.pad], padOrig(t.inst.pads[U.pad])) : srcReset(t.inst.p, t.inst.o)}</header>`;
    if (t.inst.type === 'drum') { const p = t.inst.pads[U.pad]; h = `<div class="dev">${hd}<div class="drumb"><div class="pads" data-i="打擊墊|點一下選取並試聽。下緣的橫條是這個鼓件目前的音量。把左側的鼓件、音訊素材，或電腦裡的音檔拖到格子上，就會換成那個聲音。">${[12, 13, 14, 15, 8, 9, 10, 11, 4, 5, 6, 7, 0, 1, 2, 3].map(i => `<button data-pad="${i}" class="${i === U.pad ? 'sel' : ''}"><span>${esc(t.inst.pads[i].n)}</span><u data-pm="${i}"></u></button>`).join('')}</div>${p.s === 'smp' ? srcCv(srcOf(t)) : ''}<div class="db" style="padding:0">${PADQ.concat(p.s === 'smp' ? PADS2 : []).map(q => pknob('dev', { ...q, def: padOrig(p)[q.k], after: srcAfter }, p)).join('')}${pknob('dev', volP('vol', '音量', -4), p)}${padPan(t, U.pad)}<button class="padimp" data-a="padimp" data-i="匯入到這一格|選一個音檔放進選取的格子，格子名稱會改成檔名。一次選多個檔案，會依序放進後面的格子。">匯入音檔…</button><button class="padimp" data-a="padfull" data-i="收音方式套用到全部|把這一格的收音方式套用到整組鼓的每一格。">收音套用全部</button></div></div></div>`; }
    else if (INST[t.inst.type].rack) h = `<div class="dev">${hd.replace('</header>', `<button data-a="rkbig" data-n="i" data-i="放大|把這台外掛開成獨立視窗，面板更大、更好操作。">放大</button></header>`)}${rackHtml(rkInst(t), 'i', 'dev', rkD)}</div>`;
    else h = `<div class="dev">${hd}${t.inst.type === 'sampler' ? `<div style="padding:7px 8px 0"><button data-a="smp">${t.inst.sample ? '取樣：' + esc(SAMPLES.get(t.inst.sample)?.name || '遺失') : '選擇音檔…'}</button></div>` : ''}<div class="srcb">${srcCv(srcOf(t))}<div class="db">${INST[t.inst.type].params.map(q => pknob('dev', { ...q, def: t.inst.o[q.k] ?? q.def, after: srcAfter }, t.inst.p)).join('')}</div></div></div>`;
  }
  /* 可以連動的效果，底下多一列選擇由誰觸發 */
  const lkRow = (f, i) => { const s = f.p.src || '', own = t.inst?.type === 'drum', nm = f.type === 'env' ? '自己（本軌的音符或音量）' : f.type === 'duck' ? '固定節拍' : '自己（本軌的聲音）', op = (v, n) => `<option value="${esc(v)}" ${v === s ? 'selected' : ''}>${esc(n)}</option>`, pads = (x, all) => `<optgroup label="${esc(x.name)}">${all ? op(x.id, `${tx(x.name)} · ${tx('整組鼓')}`) : ''}${x.inst.pads.map((p, k) => p ? op(x.id + ':' + k, `${tx(x.name)} · ${tx(p.n || '') || k + 1}`) : '').join('')}</optgroup>`;
    return `<label class="lkr${s ? ' on' : ''}" data-i="${LKFX[f.type]}|選另一條音軌，或鼓組裡的某一格，讓它來控制這個效果，例如大鼓一響貝斯就變小聲。聲音取自來源的效果之後、推桿之前，所以來源靜音時仍會觸發。">${LKFX[f.type]}<select data-c="fxsrc" data-n="${i}" aria-label="${LKFX[f.type]}">${op('', nm)}${own ? pads(t) : ''}${P.tracks.filter(x => x !== t && (x.inst || f.type !== 'duck')).map(x => x.inst?.type === 'drum' ? pads(x, 1) : op(x.id, x.name)).join('')}</select></label>`; };
  const card = (D, L, m) => (f, i) => `<div class="dev ${m ? 'mfx' : ''} ${f.on ? '' : 'off'}" data-l="${m}" data-n="${i}"><header ${m ? '' : 'data-i="效果順序|聲音由左到右依序經過每個效果。左右拖曳標題列就能調整順序。"'}><button class="pw ${f.on ? 'on' : ''}" data-a="fxon" data-m="${m}" data-n="${i}" aria-label="開關 ${D[f.type].n}" aria-pressed="${f.on}"></button><span ${D[f.type].hint ? `data-i="${D[f.type].n}|${D[f.type].hint}"` : ''}>${D[f.type].n}</span>${D[f.type].rack ? rkTools(f, i) : ''}${i ? `<button data-a="fxl" data-m="${m}" data-n="${i}" aria-label="往前移">‹</button>` : ''}${i < L.length - 1 ? `<button data-a="fxr" data-m="${m}" data-n="${i}" aria-label="往後移">›</button>` : ''}<button data-a="fxdel" data-m="${m}" data-n="${i}" aria-label="移除 ${D[f.type].n}">✕</button></header>${D[f.type].rack ? rackHtml(f, i, 'dev', rkD) : D[f.type].eq ? eqBody(f, i) : D[f.type].env ? envBody(f, i) : !m && FXV[f.type] ? fxvBody(f, i) : `<div class="db">${D[f.type].params.map(q => pknob('dev', q, f.p)).join('')}</div>`}${!m && LKFX[f.type] ? lkRow(f, i) : ''}</div>`;
  if (t.inst) h = (t.mfx || []).map(card(MFX, t.mfx, 'm')).join('') + '<button class="addfx" data-a="addmfx" data-i="MIDI 效果|放在樂器前面，改寫音符本身：琶音、和弦、音階等。">加入 MIDI 效果</button>' + (hasFx(t) ? BAKE('addfx') : '') + h;
  h += t.fx.map(card(FX, t.fx, '')).join('');
  b.innerHTML = `<div id="chain">${h}<button class="addfx" data-a="addfx">加入音訊效果</button></div>`; rkWin(); eqPaint();
}

/* ───── 螢幕鍵盤與電腦鍵盤 ───── */
/* 依實體按鍵位置判斷，開著注音等輸入法也能彈 */
const kcode = e => /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : e.code === 'Semicolon' ? ';' : e.key.toLowerCase();
const KEYS = 'awsedftgyhujkolp;'.split(''), held = new Map();
/* 彈奏對象：平常是選取的音軌（和點擊琴鍵相同）；錄音時才固定為預備錄音的音軌。選取的軌也有預備時，其他預備的軌一起發聲 */
/* 錄到的就是現在聽得到的：開始錄音前，把預備錄音移到正在彈奏的那一軌，並確定鍵盤彈得出聲音 */
const armSel = () => { document.activeElement?.blur?.(); const t = trk(U.tr), a = P.tracks.filter(t => t.arm && t.type === 'midi'); if (t?.type === 'midi' && !t.arm && !P.tracks.some(x => RT(x.id)?.rec) && (a.length || !audioArm().length)) { a.forEach(x => x.arm = false); t.arm = true; rSession(); rArr(); rDetail(); } if (!U.kb && P.tracks.some(t => t.arm && t.type === 'midi')) A.kb(); rKeys(); };
/* 目前的錄製狀態：rec 正在錄、wait 還沒開始、warn 開著但彈奏錄不到 */
function recState() {
  if (!eng.playing) return null; const Q = t => `「${t.name}」`, M = P.tracks.filter(t => t.arm && t.type === 'midi'), R = P.tracks.filter(t => RT(t.id)?.rec), W = P.tracks.filter(t => RT(t.id)?.q?.rec), hot = f => [...eng.hot].filter(k => k.tr.arm && f(k.tr)).length;
  const cnt = ctx.currentTime < eng.t0 - .03 ? Math.ceil((eng.t0 - ctx.currentTime) * eng.bpm / 60 - .02) : 0; if (cnt && (eng.rec || R.length || W.length)) return { c: 'wait', m: '還沒開始錄', d: `預備拍倒數 ${cnt}`, stop: eng.rec ? 'a' : 't' };
  if (R.length) { const t = R[0], r = RT(t.id), n = r.rec.clip.notes; return { c: 'rec', m: '錄製中', d: r.q?.fin ? `錄進 Session ${Q(t)}，到下一個量化點結束` : `錄進 Session ${Q(t)}`, n: n ? n.length + hot(x => x === t) : -1, from: r.rec.start, stop: r.q?.fin ? '' : 's' }; }
  if (W.length) return { c: 'wait', m: '還沒開始錄', d: `等到下一個量化點，開始錄進 Session ${Q(W[0])}`, stop: 'q' };
  if (eng.rec) { const A1 = P.tracks.filter(t => RT(t.id)?.aa), L = [...M, ...A1]; return L.length ? { c: 'rec', m: '錄製中', d: `錄進編曲 ${L.map(Q).join('、')}`, n: M.length ? M.reduce((s, t) => s + (RT(t.id).an?.length || 0), 0) + hot(() => true) : -1, from: null, stop: 'a' } : { c: 'warn', m: '彈奏不會被錄下', d: '編曲錄音只會記錄你啟動的片段。要錄彈奏，請按音軌的圓點預備錄音', stop: 'a' }; }
  if (eng.over) { const L = M.filter(t => t.clips[RT(t.id).cur?.slot]?.notes); return L.length ? { c: 'rec', m: '疊錄中', d: `加進 ${L.map(t => Q(t.clips[RT(t.id).cur.slot])).join('、')}`, n: (eng.dubN || 0) + hot(t => L.includes(t)), stop: 'd' } : { c: 'warn', m: '彈奏不會被錄下', d: '疊錄已開啟，但預備錄音的音軌沒有正在播放的 Session 片段', stop: 'd' }; }
  return null;
}
let recK = '';
function rRec(sp, gb) {
  const s = recState(), el = $('#recS'), k = s ? s.c + s.m + s.d + s.stop + (s.n >= 0) : ''; document.body.classList.toggle('recing', s?.c === 'rec');
  if (k !== recK) { const tog = !k !== !recK; recK = k; el.hidden = !s; el.className = s?.c || ''; if (s) el.innerHTML = `<i></i><span class="t"><b>${s.m}</b>　<span>${esc(s.d)}</span></span>${s.c === 'rec' ? '<span class="n" aria-hidden="true"><span id="recT"></span>　<span id="recC"></span></span>' : ''}${s.stop ? `<button data-a="recstop" data-k="${s.stop}">${s.c === 'rec' ? '停止錄製' : s.c === 'wait' ? '取消' : '關閉'}</button>` : ''}`; if (tog) drawAll(); }
  if (s?.c === 'rec') { const b = Math.max(0, s.from != null ? gb - s.from : eng.rec ? sp - recFrom() : 0), T = $('#recT'), C = $('#recC'), x = s.stop === 'd' ? '' : `${Math.floor(b / P.sig) + 1}.${Math.floor(b % P.sig) + 1}`, y = s.n >= 0 ? `已錄到 ${s.n} 個音符` : '麥克風收音中'; if (T.textContent !== x) T.textContent = x; if (C.dataset.s !== y) { C.dataset.s = y; C.textContent = y; } }
}
/* ───── 錄製中的即時畫面 ─────
   lvOf 回報一條音軌此刻錄到哪裡；s 是 Session 格子、a 是編曲、d 是疊錄到正在循環的片段 */
/* 循環錄音時，畫面從這一輪的開頭算起 */
const recFrom = () => eng.recAt ?? eng.recSp ?? 0, recNotes = r => { const b = eng.pass?.at(-1); return b == null ? r.an || [] : (r.an || []).filter(n => n.g >= b - EPS); };
const lvOf = t => {
  const r = t && RT(t.id); if (!r || !eng.playing) return null;
  if (r.rec) return { t, k: 's', slot: r.rec.slot, key: `s${t.id}/${r.rec.slot}/${r.rec.start}`, from: r.rec.start, base: 0, notes: r.rec.clip.notes, t0: r.rec.t0 };
  const c = r.cur && t.clips[r.cur.slot]; if (t.type === 'midi' && t.arm && eng.over && c?.notes) return { t, k: 'd', slot: r.cur.slot, key: `d${t.id}/${r.cur.slot}`, from: r.cur.start, c };
  if (eng.rec && r.aa) return { t, k: 'a', key: `a${t.id}`, from: r.aa.start, base: r.aa.start, t0: r.aa.t0 };
  if (eng.rec && t.type === 'midi' && t.arm) return { t, k: 'a', key: `a${t.id}`, from: recFrom(), base: recFrom(), notes: recNotes(r) };
  return null;
};
/* 片段面板該顯示即時畫面的時候；使用者改選別的片段時就讓開 */
const lvShown = () => { const L = lvOf(trk(U.tr)), R = U.ref; return L && L.k !== 'd' && (!R || L.k === 's' && R.k === 's' && R.tr === L.t.id && R.slot === L.slot) ? L : null; };
/* 還按著的音。編曲用整首的位置，Session 用循環經過的拍數 */
const lvHot = L => [...eng.hot].filter(k => k.tr === L.t && L.t.arm && !k.at.early);
let lvK = '', lv = {};
/* 開始錄的那一刻切到片段面板一次，之後不再搶畫面 */
function lvSync() {
  const N = P.tracks.map(lvOf).filter(Boolean), k = N.map(x => x.key).join(); if (k === lvK) return; const old = lvK.split(','), S = N.filter(x => !old.includes(x.key)), L = S.find(x => x.t.id === U.tr) || S[0]; lvK = k;
  if (!L) { if (U.det === 'clip' && $('#rlv')) rDetail(); return; } U.min = false; lv = { key: L.key };
  if (L.k !== 'a') { if (L.k !== 'd' || U.det !== 'clip' || U.ref?.tr !== L.t.id || U.ref.slot !== L.slot || U.ref.k !== 's') selSlot(L.t, L.slot, true); else rDetail(); }
  else if (U.det === 'dev' && AR.on) { U.ref = null; U.ac.clear(); U.ns.clear(); rArr(); }   /* 正在看裝置時多半是要錄旋鈕，不切走；按「片段」就能看錄音進度 */
  else { U.tr = L.t.id; U.ref = null; U.ac.clear(); U.ns.clear(); U.det = 'clip'; rSession(); rArr(); rDetail(); rKeys(); }
}
function rLive(L) {
  const s = recState(), k = L.k === 'a' ? 'a' : 's'; if (lv.key !== L.key) lv = { key: L.key };
  $('#dbody').innerHTML = `<div id="cp" class="lvp"><b class="w" id="lvM"></b><output class="w" id="lvP" aria-label="已錄製的長度"></output><span class="w">小節．拍</span><p class="w" id="lvN"></p>${L.notes ? '<p class="w" id="lvL"></p>' : ''}<button class="w" data-a="recstop" data-k="${k}">停止錄製</button></div><div id="rollw"><canvas id="rlv" role="img" aria-label="錄製中的內容"></canvas></div>`; lvDraw();
}
/* 麥克風的波形：新到的聲音依時間放進每 1/32 拍一格的峰值 */
function lvPeaks(L) {
  if (lv.t0 !== L.t0) { lv.t0 = L.t0; lv.pk = null; lv.last = L.t0 + mic.lat - .5; } const A = lv.pk ||= [], bt = eng.bpm / 60, t0 = L.t0 + mic.lat, sr = ctx.sampleRate; let last = lv.last ?? -1;
  for (let i = mic.chunks.length - 1; i >= 0 && mic.chunks[i].t > (lv.last ?? -1); i--) { const c = mic.chunks[i]; last = Math.max(last, c.t); for (let j = 0; j < c.d.length; j += 256) { let m = 0; for (let x = j; x < Math.min(j + 256, c.d.length); x++) m = Math.max(m, Math.abs(c.d[x])); const a = Math.floor((c.t + j / sr - t0) * bt * 32), b = Math.floor((c.t + (j + 255) / sr - t0) * bt * 32); for (let q = Math.max(0, a); q <= b; q++) A[q] = Math.max(A[q] || 0, m); } }
  lv.last = last; return A;
}
function lvDraw() {
  const el = $('#rlv'), L = el && lvShown(); if (!L || !el.clientWidth) return; const { gb, sp } = eng.pos(), S = P.sig, cnt = ctx.currentTime < eng.t0 - .03 ? Math.ceil((eng.t0 - ctx.currentTime) * eng.bpm / 60 - .02) : 0;
  const pos = L.k === 'a' ? sp : gb, now = cnt ? 0 : Math.max(0, pos - L.from), dr = L.t.inst?.type === 'drum', rq = x => P.recq ? Math.round(x / P.recq) * P.recq : x;
  const N = L.notes ? L.notes.map(n => ({ p: n.p, v: n.v, s: n.s - L.base, d: n.d })) : [], H0 = L.notes ? lvHot(L).map(k => { const s = Math.max(0, rq((L.k === 'a' ? k.at.sp : k.at.gb) - L.from)); return { p: k.p, v: k.v, s, d: Math.max(.06, now - s), hot: 1 }; }) : [], all = [...N, ...H0];
  /* 左邊的數字 */
  const set = (q, x) => { const e = $(q); if (e && e.dataset.s !== x) { e.dataset.s = x; e.textContent = x; } }, nm = p => dr ? tx(L.t.inst.pads[p - 36]?.n || nn(p)) : nn(p), top = H0.length ? H0 : all.slice(-1);
  set('#lvM', cnt ? `預備拍倒數 ${cnt}` : '錄製中'); set('#lvP', `${Math.floor(now / S + EPS) + 1}.${Math.floor(now % S + EPS) + 1}`); set('#lvN', L.notes ? `已錄到 ${all.length} 個音符` : '麥克風收音中'); set('#lvL', top.map(n => nm(n.p)).join('　') || '　');
  /* 時間軸：先看得到 4 小節，不夠時放寬到 8 小節，再長就跟著往右捲 */
  const { g, W, H } = cv(el), kw = L.notes ? dr ? 76 : 44 : 0, span = now > S * 4 - .5 ? S * 8 : S * 4, z = (W - kw) / (lv.span = Math.abs(span - (lv.span ??= span)) < .01 ? span : lv.span + (span - lv.span) * .16), x0 = Math.max(0, now - lv.span * .85), X = b => kw + (b - x0) * z, TOP = 16;
  g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; const vh = L.notes ? Math.max(30, H * .22) | 0 : 0, bot = H - vh, gh = bot - TOP;
  let hi = 51, lo = 36; if (!dr && L.notes) { for (const n of all) { lv.lo = Math.min(lv.lo ?? n.p, n.p); lv.hi = Math.max(lv.hi ?? n.p, n.p); } const m = ((lv.lo ?? 60) + (lv.hi ?? 60)) / 2, r = Math.max(8, Math.ceil(((lv.hi ?? 60) - (lv.lo ?? 60)) / 2) + 2); lo = Math.max(0, Math.floor(m - r)); hi = Math.min(127, Math.ceil(m + r)); }
  const rows = hi - lo + 1, rh = gh / rows, Y = p => TOP + (hi - p) * rh, bl = p => [1, 3, 6, 8, 10].includes(p % 12);
  if (L.notes) for (let p = lo; p <= hi; p++) { g.fillStyle = css(dr ? (51 - p >> 2) % 2 ? 'black' : 'panel' : bl(p) ? 'black' : 'panel'); g.fillRect(kw, Y(p), W, rh - 1); }
  g.fillStyle = css('panel'); g.fillRect(0, 0, W, TOP); if (vh) { g.fillStyle = css('field'); g.fillRect(kw, bot + 2, W, vh); }
  g.save(); g.beginPath(); g.rect(kw, 0, W, H); g.clip(); g.globalAlpha = .13; g.fillStyle = css('rec'); g.fillRect(X(0), TOP, now * z, H); g.globalAlpha = 1;
  for (let b = Math.ceil(x0 + L.base - EPS); X(b - L.base) < W; b++) { const x = Math.round(X(b - L.base)), bar = b % S === 0; g.fillStyle = css(bar ? 'grid2' : 'grid'); g.fillRect(x, bar ? 0 : TOP, 1, H); if (bar) { g.fillStyle = css('dim'); g.fillText(b / S + 1, x + 4, 12); } }
  if (L.notes) for (const n of all) { const x = X(n.s), w = Math.max(3, n.d * z - 1), y = Y(n.p); if (x + w < kw) continue; g.globalAlpha = n.hot ? 1 : .45 + n.v / 127 * .55; g.fillStyle = n.hot ? css('rec') : L.t.color; g.fillRect(x, y, w, Math.max(2, rh - 1)); g.globalAlpha = 1; g.strokeStyle = css('ink'); g.lineWidth = 1; if (rh > 4) g.strokeRect(x + .5, y + .5, Math.max(1, w - 1), rh - 2); if (!dr && w > 26 && rh > 11) { g.fillStyle = n.hot ? css('panel') : '#17171a'; g.fillText(nn(n.p), x + 4, y + rh / 2 + 4); } const vy = H - 5 - (n.v - 1) / 126 * (vh - 14); g.fillStyle = n.hot ? css('rec') : css('ink'); g.globalAlpha = n.hot ? 1 : .55; g.fillRect(x + 4, vy, 2, H - vy); g.globalAlpha = 1; g.beginPath(); g.arc(x + 5, vy, 4, 0, 7); g.fillStyle = n.hot ? css('rec') : L.t.color; g.fill(); g.stroke(); }
  else if (mic) { const A = lvPeaks(L), m = TOP + (H - TOP) / 2, h = (H - TOP) * .47; g.fillStyle = css('dim'); g.fillRect(kw, m, W, 1); g.fillStyle = css('ink'); for (let i = Math.max(0, Math.floor(x0 * 32)); i < A.length; i++) { const v = Math.max(.008, Math.min(1, A[i] || 0)) * h; g.fillRect(X(i / 32), m - v, z / 32 + .6, v * 2); } }
  g.fillStyle = css('rec'); g.fillRect(Math.round(X(now)), 0, 2, H); g.beginPath(); g.moveTo(X(now) - 5, 0); g.lineTo(X(now) + 7, 0); g.lineTo(X(now) + 1, 9); g.fill(); g.restore();
  /* 左側琴鍵，正在按的亮起 */
  if (kw) { const D = new Set(H0.map(n => n.p)); for (let p = lo; p <= hi; p++) { const dn = D.has(p) || U.kp.has(p), y = Y(p); g.fillStyle = dn ? css('rec') : dr ? css('panel2') : bl(p) ? '#26262b' : '#dddbd4'; g.fillRect(0, y, kw - 1, rh - (dr ? 1 : .5)); if (dr) { if (rh > 9) { g.fillStyle = css(dn ? 'panel' : 'ink'); g.fillText(nm(p), 6, y + rh / 2 + 4); } } else if ((p % 12 === 0 || dn) && rh > 6) { g.fillStyle = dn ? css('panel') : bl(p) ? '#f1f0ec' : '#19191b'; g.fillText(nn(p), 5, y + rh / 2 + 4); } } g.fillStyle = css('panel'); g.fillRect(0, bot, kw - 1, vh); g.fillStyle = css('dim'); g.fillText('力度', 6, bot + 16); g.fillStyle = css('grid2'); g.fillRect(0, bot, W, 2); }
}
/* 疊錄：原本的鋼琴捲軸照常可以編輯，只把播放線留在畫面內，並畫出還按著的音 */
function lvDub() {
  const L = lvOf(trk(U.tr)); if (L?.k !== 'd' || !$('#roll')) return; const R = U.ref; if (R?.k !== 's' || R.tr !== L.t.id || R.slot !== L.slot) return; const H0 = lvHot(L), len = L.c.len, W = $('#roll').clientWidth - (drumT() ? 76 : 44), q = ((eng.pos().gb - L.from) % len + len) % len; let ch = false;
  if (!dragging && len * U.rz > W + 4 && (q < U.rx || (q - U.rx) * U.rz > W)) { U.rx = Math.max(0, Math.floor(q / P.sig) * P.sig); ch = true; } if (H0.length || lv.h) { lv.h = H0.length; ch = true; }
  if (H0.length && !dragging) { const G0 = geo(), i = G0.R.indexOf(H0[H0.length - 1].p), n = G0.gh / G0.rh; if (i >= 0 && (i < U.ry || i + 1 > U.ry + n)) U.ry = i - n / 2; } if (ch) drawRoll();
}
function lvHeld(g, q, X, Y, c) {
  const L = lvOf(trk(U.ref.tr)); if (L?.k !== 'd' || L.c !== c) return; const gb = eng.pos().gb, rq = x => P.recq ? Math.round(x / P.recq) * P.recq : x;
  for (const k of lvHot(L)) { const i = q.R.indexOf(k.p); if (i < 0) continue; const s = rq(((k.at.gb - L.from) % c.len + c.len) % c.len) % c.len, y = Y(i); g.save(); g.beginPath(); g.rect(q.kw, q.top, q.W, q.gh); g.clip(); g.fillStyle = css('rec'); g.fillRect(X(s), y, Math.max(3, (gb - k.at.gb) * U.rz), q.rh - 1); g.restore(); }
}
/* 錄完後說清楚錄到什麼、放在哪裡 */
/* 錄完直接選取那個片段並打開片段面板（鋼琴捲軸或波形）。同時錄了好幾軌時，以正在彈奏的那軌為準；已接著錄下一格時不打斷 */
const recPick = i => queueMicrotask(() => {
  if (i.k === 's') { if (RT(i.t.id)?.rec || !i.t.clips[i.slot]) return; U.min = false; selSlot(i.t, i.slot, true); $(`.slot[data-t="${i.t.id}"][data-s="${i.slot}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
  const s = i.sel.find(x => x.t.id === U.tr) || i.sel[0]; if (!s) return; U.ss.clear(); pickArr(s.t, s.id); U.det = 'clip'; U.min = false; fitRoll(); rSession(); rArr(); rDetail(); rKeys();
});
function recDone(i) {
  arFin(); const na = AR.done.size; AR.done.clear(); AR.v = null; if (na && i.k !== 's' && !i.n && !i.audio) return toast(`錄好了：寫入 ${na} 條自動化，已在編曲中展開`, 5000);
  recPick(i);
  if (i.k === 's') return i.n < 0 ? toast(`錄好了：「${i.t.name}」的錄音已開始循環`, 4500) : toast(i.n ? `錄好了：「${i.t.name}」共 ${i.n} 個音符，已開始循環。要再加音，請開啟疊錄` : `「${i.t.name}」這次沒有錄到任何音符`, 4500);
  if (eng.pass?.length && (i.n || i.audio) && P.tracks.some(t => t.tv && t.takes)) return toast('每一輪都留在音軌下方。在喜歡的版本上拖曳，那一段就會換成它', 6000);
  if (i.n) return toast(`錄好了：${i.n} 個音符，放在編曲${i.names.map(n => `「${n}」`).join('、')}第 ${barN(i.at)} 小節`, 5000); if (i.audio) return toast('錄好了：錄音放在編曲', 4500); toast(i.clips ? `錄好了：編曲記錄了 ${i.clips} 個片段，沒有彈奏的音符` : '這次沒有錄到任何音符', 4500);
}
const recOn = () => eng.rec || eng.over && eng.playing || P.tracks.some(t => RT(t.id)?.rec);
const target = () => { const a = P.tracks.filter(t => t.arm && t.type === 'midi'), t = trk(U.tr), r = recOn(); if (r && a.length) return a; if (aud) { if (aud.tr === U.tr && !r) return [pvTrack(aud.it, aud.inst)]; aud = null; } return t?.type !== 'midi' ? a : t.arm ? a : [t]; };
const kbSig = () => target().map(t => t.id + t.name + t.inst.type + (t.inst.kit || '')).join('|'); let kbS = '';
function rKeys() {
  let k = $('#keys'); if (!U.kb) { k?.remove(); return; } if (!k) { k = document.createElement('div'); k.id = 'keys'; $('#split').before(k); }
  const ts = target(), dr = ts[0]?.inst.type === 'drum', base = dr ? 36 : 12 * (U.oct + 2), n = dr ? 16 : innerWidth < 600 ? 12 : 24, wn = n / 12 * 7, W = []; let bk = ''; k.classList.toggle('dr', dr);
  for (let i = 0; i < n; i++) { const p = base + i, l = kvTouch ? '' : KEYS[i]?.toUpperCase() || ''; if (dr) W.push(`<div class="w" data-p="${p}" style="flex-direction:column;align-items:center;justify-content:flex-end">${esc(ts[0].inst.pads[i].n)}<br>${l}</div>`); else if ([1, 3, 6, 8, 10].includes(p % 12)) bk += `<div class="bk" data-p="${p}" style="left:${W.length / wn * 100 - 28 / wn}%;width:${56 / wn}%">${l}</div>`; else W.push(`<div class="w" data-p="${p}">${l || (p % 12 ? '' : nn(p))}</div>`); }
  k.innerHTML = `<div class="c"><div><button data-a="oct" data-v="-1" aria-label="降八度" title="X">−</button><span>八度 ${U.oct}</span><button data-a="oct" data-v="1" aria-label="升八度" title="Z">+</button></div><div><button data-a="vel" data-v="-10">−</button><span>力度 ${U.vel}</span><button data-a="vel" data-v="10">+</button></div></div><div class="k">${W.join('')}${bk}</div><div class="c" style="max-width:110px"><span>${ts.length ? '彈奏：' + esc(ts.map(t => t.name).join('、')) : '請選取 MIDI 軌'}</span></div>`; for (const p of U.kp.keys()) k.querySelector(`[data-p="${p}"]`)?.classList.add('dn');
}
/* 目前按下的琴鍵，鋼琴捲軸與螢幕鍵盤共用 */
const press = p => { U.kp.set(p, (U.kp.get(p) || 0) + 1); $(`#keys [data-p="${p}"]`)?.classList.add('dn'); drawRoll(); }, lift = p => { const n = (U.kp.get(p) || 1) - 1; n ? U.kp.set(p, n) : (U.kp.delete(p), $(`#keys [data-p="${p}"]`)?.classList.remove('dn')); drawRoll(); };
const reMic = async () => { if (mic.on) { mic.close(); if (!await micOpen()) micTest = false; } rDevs(); rDetail(); };
const on = (key, p, v = U.vel) => { if (U.home || held.has(key) || p > 127) return; ctx.resume(); held.set(key, { p, n: target().map(t => playR(t, p, v)) }); press(p); }, off = key => { const h = held.get(key); if (!h) return; held.delete(key); h.n.forEach(n => n?.off()); lift(h.p); };
document.addEventListener('pointerdown', e => {
  const k = e.target.closest?.('#keys [data-p]'); if (k) { e.preventDefault(); k.releasePointerCapture?.(e.pointerId); on('p' + e.pointerId, +k.dataset.p); return; }
  const d = e.target.closest?.('[data-pad]'); if (d) { const t = T(U.tr); U.pad = +d.dataset.pad; ctx.resume(); const h = playR(t, 36 + U.pad, 110), up = () => { removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); h?.off(); }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); rDetail(); }
});
document.addEventListener('pointerover', e => { if (held.has('p' + e.pointerId)) { const k = e.target.closest?.('#keys [data-p]'); if (k) { off('p' + e.pointerId); on('p' + e.pointerId, +k.dataset.p); } } });
for (const v of ['pointerup', 'pointercancel']) document.addEventListener(v, e => off('p' + e.pointerId));

/* ───── 選單與對話框 ───── */
let menuEl; const closeMenu = () => { menuEl?.remove(); menuEl = null; };
function menu(x, y, list) { closeMenu(); const m = menuEl = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu'); m.innerHTML = list.map((l, i) => l === '-' ? '<hr>' : l.h ? `<p class="mh">${l.h}</p>` : l.colors ? `<div class="cs">${COLORS.map(c => `<button style="--c:${c}" data-col="${c}" data-mi="${i}" aria-label="顏色 ${c}"></button>`).join('')}</div>` : `<button role="menuitem" data-mi="${i}">${esc(l[0])}</button>`).join(''); document.body.append(m); const r = m.getBoundingClientRect(); m.style.left = clamp(x, 4, innerWidth - r.width - 4) + 'px'; m.style.top = clamp(y, 4, innerHeight - r.height - 4) + 'px'; m.onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; e.stopPropagation(); const l = list[b.dataset.mi]; closeMenu(); l.colors ? l.colors(b.dataset.col) : l[1](); }; m.querySelector('button')?.focus(); }
const dlg = html => new Promise(res => { const d = $('#dlg'); d.innerHTML = `<form method="dialog">${html}</form>`; d.returnValue = ''; d.showModal(); d.querySelector('input[type=text]')?.select(); d.onclose = () => res(d.returnValue ? { v: d.returnValue, f: new FormData(d.firstChild) } : null); d.firstChild.onsubmit = e => { e.preventDefault(); d.close(e.submitter?.value || 'ok'); }; });
const ask = async (title, v) => { const r = await dlg(`<h3>${esc(title)}</h3><input type="text" name="v" id="askv" value="${esc(tx(v))}" aria-label="${esc(title)}" autocomplete="off"><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">確定</button></div>`); const n = r?.f.get('v').trim(); return n === tx(v) ? v : n; };   /* 沒改就保留原名 */
const sure = async (title, body, ok) => !!await dlg(`<h3>${esc(title)}</h3><p>${esc(body)}</p><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">${esc(ok)}</button></div>`);
function trackMenu(x, y, t) {
  const isT = P.tracks.includes(t), gp = isT && grpOf(P, t), G = t.isGrp ? t : gp; menu(x, y, [['重新命名', async () => { const n = await ask('音軌名稱', t.name); if (n && n !== t.name) edit(() => { t.name = n; t.named = true; }); }], { colors: c => edit(() => t.color = c) }, ...(isT ? ['-', ['複製音軌', () => edit(() => { const c = structuredClone(t); c.id = uid(); for (const f of c.fx) if (f.p.src?.startsWith(t.id + ':')) f.p.src = f.p.src.replace(t.id, c.id); delete c.takes; delete c.tv; autoIds(c); c.arr.forEach(a => a.id = uid()); c.arm = false; P.tracks.splice(P.tracks.indexOf(t) + 1, 0, c); U.tr = c.id; })], ...(root.classList.contains('cb') ? [['自動化', () => { if (U.view !== 'arr') A.view({ dataset: { v: 'arr' } }); A.autot({ dataset: { t: t.id } }); }]] : []), ['往左移', () => moveT(t, -1)], ['往右移', () => moveT(t, 1)], ['刪除音軌', () => delTrack(t)]] : []), '-', ...(t.isGrp || isT && !gp ? [[t.isGrp ? '選擇群組裡的音軌…' : '編成群組…', () => grpDlg(t)]] : []), ...(gp ? [['選擇群組裡的音軌…', () => grpDlg(gp)], ['移出群組', () => edit(() => outGrp(t))]] : []), ...(G ? [['解散群組', () => edit(() => { P.tracks.forEach(x => { if (x.grp === G.id) delete x.grp; }); if (U.tr === G.id) U.tr = P.tracks[0].id; })]] : []), ...(isT && t.takes?.length ? [[`${t.tv ? '收起' : '顯示'}錄音版本（${t.takes.length}）`, () => A.tkshow()], ['清除所有錄音版本', () => edit(() => { delete t.takes; delete t.tv; })]] : []), '-', ['新增 MIDI 軌', A.addmidi], ['新增音訊軌', A.addaudio]]);
}
const moveT = (t, d) => { const i = P.tracks.indexOf(t), j = i + d; if (j < 0 || j >= P.tracks.length) return; edit(() => { P.tracks.splice(j, 0, P.tracks.splice(i, 1)[0]); dropGrp(P, t); }); };
const delTrack = t => { if (!P.tracks.includes(t)) return; if (P.tracks.length < 2) return toast('至少要保留一條音軌'); edit(() => { P.tracks.splice(P.tracks.indexOf(t), 1); U.ref = null; U.tr = P.tracks[0].id; }); };
/* 錄音轉 MIDI：先分析一次，視窗裡改選項時只重新整理音符 */
let p2m = false; async function toMidi(r = U.ref) {
  const t = r && trk(r.tr), c = clipOf(r), a = r?.k === 'a' ? t?.arr.find(x => x.id === r.id) : null; if (!c?.sample || p2m) return; const buf = SAMPLES.get(c.sample)?.buf; if (!buf) return toast('音檔還沒載入，請稍後再試');
  p2m = true; let F, bps; const sq = srcOf(t, c), tr = (c.tr || 0) + (sq.tune || 0), k = Math.pow(2, tr / 12);
  try {
    bps = (c.warp === 'beats' ? c.sb : c.warp === 'pitch' ? c.sb / k : buf.duration * (a ? bpmAt(P, a.start) : P.bpm) / 60 / k) / buf.duration;
    const g = region(ctx, buf, { ...sq, loop: 'off' }), sr = g.b.sampleRate, i0 = Math.round(g.off * sr), n = Math.min(Math.round(g.len * sr), Math.ceil(c.len / bps * sr)), x = new Float32Array(Math.max(0, n)), C = g.b.numberOfChannels;
    for (let h = 0; h < C; h++) { const d = g.b.getChannelData(h); for (let i = 0; i < n; i++) x[i] += (d[i0 + i] || 0) / C; }
    toast('正在分析音高…', 60000); F = await pitchFrames(x, sr, async q => { toast(`正在分析音高 ${Math.round(q * 100)}%`, 60000); await new Promise(z => setTimeout(z)); });
  } finally { p2m = false; $('#toast').classList.remove('on'); }
  if (clipOf(r) !== c || $('#dlg').open || U.home) return; const N = [0, 1, 2].map(l => pitchNotes(F, l)); if (!N[0].length) return toast('沒有偵測到清楚的音高。請確認錄音裡一次只有一個音，而且音量足夠');
  const sc = P.scale.type !== 'chromatic', fit = p => { for (let i = 0; i < 7; i++) { if (inScale(p - i)) return p - i; if (inScale(p + i)) return p + i; } return p; };
  const pr = dlg(`<h3>轉成 MIDI</h3><div class="xb kd"><p style="margin-top:0">適合一次一個音的聲音，例如哼唱、管樂或弦樂。和弦或多種樂器同時出現時不準。</p>
  <div class="kr2"><span>對齊</span><select name="g" class="w2">${opt([['0', '不對齊，保留原本的節奏'], ['1', '1/4'], ['0.5', '1/8'], ['0.25', '1/16'], ['0.125', '1/32']], '0')}</select></div>
  <div class="kr2"><span>過濾</span><select name="l" class="w2">${opt([['0', '少，保留短音與輕聲'], ['1', '一般'], ['2', '多，去掉雜音']], N[1].length ? '1' : '0')}</select></div>
  <label class="o"><input type="checkbox" name="s" ${sc ? '' : 'disabled'}><span>${sc ? `把走音的音移到 ${keyName(P.scale)}` : '把走音的音移到音階內（要先設定調性）'}</span></label>
  <label class="o"><input type="checkbox" name="m"><span>轉換後將原本的音軌靜音</span></label></div><div class="row"><output id="xL"></output><button type="button" data-a="dclose">取消</button><button class="on" value="ok">轉換</button></div>`);
  const fm = $('#dlg form'), get = () => { const d = new FormData(fm); return { mute: !!d.get('m'), notes: pitchClip(N[+d.get('l')], { bps, tr, len: c.len, grid: +d.get('g'), fit: d.get('s') ? fit : null }) }; };
  const show = () => { const { notes: n } = get(), p = n.map(x => x.p); $('#xL').textContent = n.length ? `${n.length} 個音，${nn(Math.min(...p))} 到 ${nn(Math.max(...p))}` : '沒有音符'; fm.querySelector('.row .on').disabled = !n.length; };
  fm.addEventListener('input', show); show(); if (!await pr) return; const { notes, mute } = get(); if (!P.tracks.includes(t)) return;
  edit(() => { putMidi(r, t, c, a, { id: uid(), name: c.name, len: c.len, notes: notes.map(n => ({ id: uid(), ...n })) }, `${t.name} MIDI`, 'p2m', mute);
  }); toast(`已轉成 ${notes.length} 個音符，放在「${t.name} MIDI」音軌`);
}
/* ───── 切片成鼓組 ─────
   切點在 slice.js 找，使用者可以在波形上增減。每一片是鼓組的一格，用同一份音檔的不同範圍 */
async function toSlices(r = U.ref) {
  const t = r && trk(r.tr), c = clipOf(r), a = r?.k === 'a' ? t?.arr.find(x => x.id === r.id) : null; if (!c?.sample || p2m || crOn) return; const buf = SAMPLES.get(c.sample)?.buf; if (!buf) return toast('音檔還沒載入，請稍後再試');
  const sq = srcOf(t, c), tr = (c.tr || 0) + (sq.tune || 0), k = Math.pow(2, tr / 12), bps = (c.warp === 'beats' ? c.sb : c.warp === 'pitch' ? c.sb / k : buf.duration * (a ? bpmAt(P, a.start) : P.bpm) / 60 / k) / buf.duration;
  const g = region(ctx, buf, { ...sq, loop: 'off' }), sr = g.b.sampleRate, i0 = Math.round(g.off * sr), n = Math.max(0, Math.min(Math.round(g.len * sr), g.b.length - i0, Math.ceil(c.len / bps * sr))), C = Array.from({ length: g.b.numberOfChannels }, (_, h) => g.b.getChannelData(h).subarray(i0, i0 + n)), x = new Float32Array(n), dur = n / sr; if (dur < .05) return toast('這段音檔太短，不能切片');
  for (const d of C) for (let i = 0; i < n; i++) x[i] += d[i] / C.length; const O = onsets(x, sr), GR = [['0', '依敲擊的位置'], ['4', '每 1 拍'], ['2', '每 1/2 拍'], ['1', '每 1/4 拍'], ['s', '每小節']]; let L = [], over = 0;
  const pr = dlg(`<h3>切片成鼓組</h3><div class="xb kd"><p style="margin-top:0">點波形可以新增切點，點在切點上就移除。最多 ${SLMAX} 片。</p><canvas id="slC" tabindex="0" role="img" aria-label="波形與切點"></canvas>
  <div class="kr2"><span>切法</span><select name="g" class="w2">${opt(GR, O.length > 1 ? '0' : '4')}</select></div>
  <div class="kr2" id="slS"><span>靈敏度</span><input type="range" name="s" min="0" max="1" step="0.02" value="0.8" aria-label="靈敏度"></div>
  <label class="o"><input type="checkbox" name="m" checked><span>轉換後將原本的音軌靜音</span></label></div><div class="row"><output id="xL"></output><button type="button" data-a="slplay">試聽</button><button type="button" data-a="dclose">取消</button><button class="on" value="ok">切片</button></div>`);
  const fm = $('#dlg form'), el = $('#slC'), get = () => new FormData(fm), draw = () => {
    const { g, W, H } = cv(el), m = H / 2; g.fillStyle = css('well'); g.fillRect(0, 0, W, H); g.fillStyle = css('ink'); let top = 1e-4; for (let i = 0; i < n; i += 7) top = Math.max(top, Math.abs(x[i])); for (let i = 0; i < W; i++) { let p = 0; const s = Math.floor(i / W * n), e = Math.max(s + 1, Math.floor((i + 1) / W * n)), d = Math.max(1, Math.floor((e - s) / 60)); for (let j = s; j < e; j += d) p = Math.max(p, Math.abs(x[j])); const h = Math.max(.5, p / top * (m - 4)); g.fillRect(i, m - h, 1, h * 2); }
    g.fillStyle = css('acc'); for (const t of L) { const q = Math.round(t / dur * W); g.fillRect(Math.min(W - 2, q), 0, 2, H); g.beginPath(); g.moveTo(q - 3, 0); g.lineTo(q + 6, 0); g.lineTo(q + 1, 8); g.fill(); }
    $('#xL').textContent = over ? `切成 ${L.length} 片，已達上限` : `切成 ${L.length} 片`; fm.querySelector('.row .on').disabled = !L.length;
  }, calc = () => {
    const f = get(), m = f.get('g'); $('#slS').hidden = m !== '0'; over = 0; if (m === '0') { const s = +f.get('s'); L = pickOns(O, s, dur); over = pickOns(O, s, dur, 999).length > L.length; } else { const u = (m === 's' ? P.sig : +m / 4) / bps; L = []; for (let t = 0; t < dur - .02; t += u) { if (L.length >= SLMAX) { over = 1; break; } L.push(t); } } draw();
  };
  fm.addEventListener('input', calc); el.addEventListener('pointerdown', e => { const w = el.clientWidth, px = e.offsetX, near = L.map((t, i) => [Math.abs(t / dur * w - px), i]).sort((p, q) => p[0] - q[0])[0]; if (near && near[0] < (e.pointerType === 'touch' ? 14 : 7)) L.splice(near[1], 1); else if (L.length < SLMAX) { L.push(clamp(px / w * dur, 0, dur - .02)); L.sort((p, q) => p - q); } over = 0; draw(); if (L.length >= SLMAX) $('#xL').textContent = `切成 ${L.length} 片，已達上限`; });
  let sh = []; const hush = () => { for (const s of sh) try { s.stop(); } catch { } sh = []; }; slPlay = () => { ctx.resume(); if (sh.length) return hush(); let at = ctx.currentTime + .05; const o = G(ctx, .7); o.connect(ctx.destination); L.forEach((t, i) => { const d = (L[i + 1] ?? dur) - t, s = ctx.createBufferSource(), q = G(ctx, 1); s.buffer = g.b; s.connect(q).connect(o); q.gain.setValueAtTime(1, at + Math.max(0, d - .006)); q.gain.linearRampToValueAtTime(0, at + d); s.start(at, g.off + t, d); at += d + .12; s.onended = () => { sh = sh.filter(x => x !== s); }; sh.push(s); }); };
  calc(); const ok = await pr; hush(); slPlay = null; if (!ok || !L.length || clipOf(r) !== c || !P.tracks.includes(t)) return; const mute = !!ok.f.get('m');
  /* 整份音檔都用到時直接沿用，否則另外存一份，切點才夠精確 */
  let id = c.sample, whole = i0 === 0 && sq.rev !== 'on' && n >= buf.length * .98; const D = whole ? buf.duration : dur; if (!whole) { const D2 = C.map(d => d.slice()), nb = ctx.createBuffer(D2.length, n, sr); D2.forEach((d, h) => nb.copyToChannel(d, h)); id = await edSave(c.name, { buf: nb, bytes: encodeWav(D2, sr) }); if (clipOf(r) !== c || !P.tracks.includes(t)) return; }
  const Q = L.map((s, i) => ({ s, e: L[i + 1] ?? dur })).filter(q => q.e - q.s > .004), pads = Array.from({ length: 16 }, (_, i) => { const q = Q[i]; return q ? { s: 'smp', smp: id, n: `切片 ${i + 1}`, tu: clamp(Math.round(tr), -24, 24), de: 1, vol: clamp(c.gain || 0, -60, 12), pan: 0, st: q.s / D, en: Math.min(1, q.e / D) } : { s: 'smp', smp: null, n: '空', tu: 0, de: 1, vol: 0, pan: 0 }; });
  const notes = Q.map((q, i) => ({ id: uid(), p: 36 + i, v: 100, s: Math.round(q.s * bps * 960) / 960, d: Math.max(1 / 32, (q.e - q.s) * bps) })).filter(x => x.s < c.len - EPS);
  edit(() => { putMidi(r, t, c, a, { id: uid(), name: c.name, len: c.len, notes }, `${t.name} 切片`, 'slc', mute, { type: 'drum', pads }); }); toast(`已切成 ${Q.length} 片，放在「${t.name} 切片」音軌`);
}
let slPlay = null;
/* 由音訊片段產生的 MIDI 放在原音軌旁邊，位置對齊。上次建立的音軌還有空位就沿用，不會每轉一次就多一軌 */
function putMidi(r, t, c, a, nc, name, tag, mute, inst) {
  const busy = q => a ? q.arr.some(x => x.start < a.start + a.len - EPS && x.start + x.len > a.start + EPS) : q.clips[r.slot]; let q = inst ? null : P.tracks.find(x => x.type === 'midi' && x[tag] === t.id && !busy(x));
  if (!q) { q = addTrack('midi', name, inst); q[tag] = t.id; q.named = true; q.color = t.color; if (t.grp) q.grp = t.grp; P.tracks.splice(P.tracks.indexOf(q), 1); P.tracks.splice(P.tracks.indexOf(t) + 1, 0, q); }
  if (mute) t.mute = true; U.tr = q.id; U.det = 'clip'; U.min = false;
  if (a) { const x = { id: uid(), start: a.start, len: a.len, off: a.off, clip: nc }; placeClip(q, x); pickArr(q, x.id); } else { q.clips[r.slot] = nc; U.slot = r.slot; U.ref = { k: 's', tr: q.id, slot: r.slot }; } U.ns = new Set(); fitRoll(); return q;
}
/* ───── 辨識和弦：分析在 chordrec.js，這裡是操作畫面與建立音軌 ───── */
/* 音符改過、和名稱對不起來的和弦就不顯示名稱 */
const crSee = (c, h) => { const S = new Set(); for (const n of c.notes) if (n.s >= h.s - .01 && n.s < h.s + h.d - .01) S.add(n.p % 12); return S.size === h.k.length && h.k.every(p => S.has(p)); };
let crOn = false; async function toChords(r = U.ref) {
  const t = r && trk(r.tr), c = clipOf(r), a = r?.k === 'a' ? t?.arr.find(x => x.id === r.id) : null; if (!c?.sample || p2m || crOn) return; const buf = SAMPLES.get(c.sample)?.buf; if (!buf) return toast('音檔還沒載入，請稍後再試');
  if (eng.playing) eng.stop(); pvStop(); const sq = srcOf(t, c), tr = (c.tr || 0) + (sq.tune || 0), k = Math.pow(2, tr / 12), o0 = a ? a.start - a.off : 0, lo = a ? Math.min(a.off, c.len) : 0, hi = a ? a.off + a.len > c.len ? c.len : a.off + a.len : c.len, b0 = a && a.off + a.len > c.len ? 0 : lo;
  const bps = (c.warp === 'beats' ? c.sb : c.warp === 'pitch' ? c.sb / k : buf.duration * (a ? bpmAt(P, a.start) : P.bpm) / 60 / k) / buf.duration, vt = a && c.warp === 'raw' && varT(P), z0 = Math.max(0, o0), b2s = b => vt ? (secAt(P, Math.max(0, o0 + b)) - secAt(P, z0)) * k : b / bps;
  const g = region(ctx, buf, { ...sq, loop: 'off' }), sr = g.b.sampleRate, i0 = Math.round(g.off * sr), n = Math.max(0, Math.min(Math.round(g.len * sr), g.b.length - i0, Math.ceil(b2s(c.len) * sr))), end = Math.min(hi, c.len);
  /* 切點對齊專案的拍與小節，片段從半拍開始也一樣 */
  const cut = [], info = []; for (let b = b0, h = 0; b < end - EPS && h < 20000; h++) { const x = o0 + b, q = a ? barAt(P, Math.max(0, x) + EPS) : { n: Math.floor(b / P.sig + EPS), beat: b % P.sig, s: P.sig, e: (Math.floor(b / P.sig + EPS) + 1) * P.sig }, bt = Math.floor(q.beat + 1e-3), nx = Math.min(q.e, q.e - q.s + bt + 1) - (a ? o0 : 0); cut.push(b); info.push({ n: q.n, bt, s: q.s, head: q.beat < .02 }); b = nx > b + .05 ? nx : b + 1; } cut.push(end); if (cut.length > 2 && cut[1] - cut[0] < .2) { cut.splice(1, 1); info.splice(0, 1); }
  crOn = true; let stop = false, C, tp; const w = dlg(`<h3>辨識和弦</h3><div class="wt">${Ori.html('work', 'pan')}<div><p role="status" id="crS">正在分析…</p><progress id="crP" max="1" value="0" style="width:100%"></progress></div></div><p>分析在這台裝置上進行，音檔不會上傳。</p><div class="row"><button type="button" data-a="dclose">取消</button></div>`).then(() => { stop = true; });
  try {
    const A = await chordSpec(Array.from({ length: g.b.numberOfChannels }, (_, i) => g.b.getChannelData(i)), i0, n, sr, async q => { const p = $('#crP'); if (p) p.value = q; await new Promise(z => setTimeout(z)); return !stop; });
    if (A && !A.silent) { C = await chordChroma(A, cut, b2s, async q => { const p = $('#crP'); if (p) p.value = q; await new Promise(z => setTimeout(z)); return !stop; }); const near = (a ? bpmAt(P, a.start) : P.bpm) / k * (c.warp === 'raw' ? k : 1), own = c.warp === 'raw' ? near : bps * 60; tp = chordTempo(A, own); if (tp) tp.own = own; }
    if (stop || A === null) return; const none = A.silent || !C?.some(x => x.e); $('#dlg').close(); await w; if (none) return toast('這段音檔沒有聲音，或音量太小');
  } catch (e) { stop = true; if ($('#crS')) $('#dlg').close(); toast('無法分析這個音檔'); return; } finally { crOn = false; }
  if (clipOf(r) !== c || U.home || $('#dlg').open) return;
  const O = { g: 'half', seven: true, low: true, beat: false }; let L = [], K = null, sel = 0, ed = false, src = null, tm = 0, mode = '';
  const calc = () => {
    const st = i => { const q = info[i]; return O.g === 'beat' || q.bt === 0 || O.g === 'half' && q.s % 2 === 0 && q.bt === q.s / 2; }, R = chordPath(C, { seven: O.seven, step: st, bar: i => info[i].bt === 0 }), up = Math.round(tr);
    const F = R.filter(x => x.r != null).flatMap(x => CHQ[x.q].t.map(([s], j) => ({ p: 48 + (x.r + up + 120) % 12 + s, s: x.i ? 1 : 0, d: Math.min(4, x.n), j }))); K = F.length ? detectKey([{ type: 'midi', clips: [{ notes: F }], arr: [] }]) : null;
    L = R.map(x => ({ s: cut[x.i], d: cut[x.i + x.n] - cut[x.i], g: cut.slice(x.i, x.i + x.n), i: x.i, r: x.r == null ? null : crRoot((x.r + up + 120) % 12, K), q: x.q, v: x.v, c: x.c })); sel = 0; ed = false;
  };
  calc(); const warn = tp && !tp.ok && Math.abs(tp.bpm / tp.own - 1) > .015 ? tp : null;
  const pr = dlg(`<h3>辨識和弦</h3><div class="xb kd crd">${warn ? `<p class="bad" id="crW">音檔聽起來和專案的速度不同（大約差 ${Math.round(Math.abs(warn.bpm / warn.own - 1) * 100)}%），和弦可能對不上拍子。請先調整片段的「素材拍數」或專案速度，再重新辨識。</p>` : ''}
  <div class="crt"><label>細緻程度<select id="crG">${opt([['beat', '每拍'], ['half', '每半小節'], ['bar', '每小節']], O.g)}</select></label><label class="o"><input type="checkbox" id="cr7" checked><span>包含七和弦</span></label></div>
  <div class="crb" role="group" aria-label="試聽"><button type="button" data-cr="src">原音檔</button><button type="button" data-cr="ch">和弦</button><button type="button" data-cr="both">一起播放</button><output id="crK"></output></div>
  <div class="crl" id="crL"></div><div class="cre" id="crE"></div>
  <div class="crt"><label>彈法<select id="crB">${opt([['0', '長音'], ['1', '每拍彈一次']], '0')}</select></label><label class="o"><input type="checkbox" id="crO" checked><span>加上低音</span></label></div>
  <p>伴奏清楚的音樂比較準。只有鼓、清唱或樂器很多的混音可能不準，請自己聽過再使用。</p></div><div class="row"><output id="crN"></output><button type="button" data-a="dclose">取消</button>${a ? '<button value="ct" class="crx">放進和弦軌</button>' : ''}<button class="on" value="ok">建立 MIDI 音軌</button></div>`);
  const fm = $('#dlg form'), at = x => { const q = info[x.i]; return `${q.n + 1}${q.bt ? '.' + (q.bt + 1) : ''}`; };
  const list = () => { $('#crL').innerHTML = L.map((x, i) => `<button type="button" data-ci="${i}" class="${i === sel ? 'on' : ''}${x.r == null ? ' no' : x.c < .5 && !x.ed ? ' un' : ''}" aria-pressed="${i === sel}"><small translate="no">${at(x)}</small><b ${x.r == null ? '' : 'translate="no"'}>${crName(x)}</b>${x.r != null && x.c < .5 && !x.ed ? '<i>不確定</i>' : ''}</button>`).join(''); const n = L.filter(x => x.r != null).length, u = L.filter(x => x.r != null && x.c < .5 && !x.ed).length; $('#crN').textContent = !n ? '沒有辨識到和弦' : u ? `${n} 個和弦，${u} 個不確定` : `${n} 個和弦`; fm.querySelectorAll('.row .on,.crx').forEach(b => b.disabled = !n); $('#crK').textContent = K ? `大約是 ${keyName(K)}` : ''; };
  const edt = () => { const x = L[sel], E = $('#crE'); if (!x) { E.innerHTML = ''; return; } const pc = x.r == null ? -1 : notePc(x.r); E.innerHTML = `<label>根音<select data-ce="r">${opt([['', '無和弦'], ...CRS.map((_, i) => [String(i), i === pc ? x.r : crRoot(i, K)])], pc < 0 ? '' : String(pc))}</select></label><label>種類<select data-ce="q" ${x.r == null ? 'disabled' : ''}>${Object.entries(CHQ).map(([q, y]) => `<option value="${q}" ${q === (x.q || 'maj') ? 'selected' : ''}>${y.n}</option>`).join('')}</select></label><label>最低音<select data-ce="v" ${x.r == null ? 'disabled' : ''}>${x.r == null ? '' : CHQ[x.q].t.slice(0, 4).map((y, i) => `<option value="${i}" ${i === x.v ? 'selected' : ''}>${chNote(x.r, y)}</option>`).join('')}</select></label><button type="button" data-cr="one" ${x.r == null ? 'disabled' : ''}>試聽</button><button type="button" data-cr="del" ${x.r == null ? 'disabled' : ''}>刪除</button>`; };
  const halt = () => { clearInterval(tm); if (src) { const o = src; src = null; o.g.gain.setTargetAtTime(0, ctx.currentTime, .02); setTimeout(() => { o.N.forEach(x => { try { x.stop(); } catch { } }); o.g.disconnect(); }, 150); } mode = ''; fm.querySelectorAll('[data-cr]').forEach(b => b.classList.remove('on')); fm.querySelectorAll('.now').forEach(b => b.classList.remove('now')); };
  const tone = (o, x, t0, t1) => { if (x.r == null || t1 <= t0) return; for (const n of crNotes([{ ...x, s: 0, d: 1, g: [0] }], { low: true })) { const v = ctx.createOscillator(), e = ctx.createGain(); v.type = 'triangle'; v.frequency.value = 440 * 2 ** ((n.p - 69) / 12); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(n.p < 48 ? .16 : .085, t0 + .015); e.gain.setTargetAtTime(.04, t0 + .02, .5); e.gain.setTargetAtTime(0, Math.max(t0 + .05, t1 - .06), .03); v.connect(e).connect(o.g); v.start(t0); v.stop(t1 + .2); o.N.push(v); } };
  const play = async (m, only) => {
    const was = mode; halt(); if (was === m && !only) return; await ctx.resume(); if (!fm.isConnected || !L.length) return; const o = src = { g: ctx.createGain(), N: [] }, i1 = only ? sel + 1 : L.length, s0 = L[sel].s, T0 = ctx.currentTime + .08, tt = b => T0 + (b2s(b) - b2s(s0)) / k; o.g.connect(ctx.destination); mode = m; if (!only) fm.querySelector(`[data-cr=${m}]`)?.classList.add('on');
    if (m !== 'ch') { const s = ctx.createBufferSource(), e = ctx.createGain(); s.buffer = g.b; s.playbackRate.value = k; e.gain.value = m === 'both' ? .6 : .9; s.connect(e).connect(o.g); s.start(T0, g.off + b2s(s0), Math.max(.01, n / sr - b2s(s0))); o.N.push(s); }
    let q = sel; const fin = Math.min(tt(L[i1 - 1].s + L[i1 - 1].d), only ? T0 + 2 : Infinity), go = () => { if (src !== o) return; const now = ctx.currentTime; while (q < i1 && tt(L[q].s) < now + 1.2) { if (m !== 'src') tone(o, L[q], Math.max(now + .02, tt(L[q].s)), Math.min(fin, tt(L[q].s + L[q].d))); q++; } const j = L.findIndex(x => now >= tt(x.s) && now < tt(x.s + x.d)); fm.querySelectorAll('#crL button').forEach((b, i) => { const on = i === j && now >= T0; if (on && !b.classList.contains('now')) { const v = $('#crL').getBoundingClientRect(), w = b.getBoundingClientRect(); if (w.bottom > v.bottom) $('#crL').scrollTop += w.bottom - v.bottom + 4; else if (w.top < v.top) $('#crL').scrollTop -= v.top - w.top + 4; } b.classList.toggle('now', on); }); if (now > fin + .1) halt(); }; go(); tm = setInterval(go, 60);
  };
  fm.addEventListener('click', e => { const b = e.target.closest('[data-ci]'), q = e.target.closest('[data-cr]')?.dataset.cr; if (b) { const m = mode; sel = +b.dataset.ci; list(); edt(); $(`#crL [data-ci="${sel}"]`)?.focus({ preventScroll: true }); if (m && m !== 'one') { halt(); play(m); } } else if (q === 'one') play('ch', true); else if (q === 'del') { Object.assign(L[sel], { r: null, q: null, v: 0, ed: true }); ed = true; halt(); list(); edt(); } else if (q) play(q); });
  fm.addEventListener('change', async e => {
    const el = e.target, x = L[sel], f = el.dataset.ce; if (f) { if (f === 'r') { x.r = el.value === '' ? null : crRoot(+el.value, K); if (x.r) x.q ||= 'maj'; else { x.q = null; x.v = 0; } } else if (f === 'q') { x.q = el.value; x.v = Math.min(x.v, CHQ[x.q].t.length - 1); } else x.v = +el.value; x.ed = ed = true; list(); edt(); $(`#crE [data-ce=${f}]`)?.focus({ preventScroll: true }); if (x.r) play('ch', true); else halt(); return; }
    if (el.id === 'crB') O.beat = el.value === '1'; else if (el.id === 'crO') O.low = el.checked; else { if (ed && !confirm(tx('重新計算會取消您修改過的和弦，要繼續嗎？'))) { $('#crG').value = O.g; $('#cr7').checked = O.seven; return; } O.g = $('#crG').value; O.seven = $('#cr7').checked; halt(); calc(); list(); edt(); }
  });
  list(); edt(); const ok = await pr; halt(); if (!ok || !P.tracks.includes(t) || clipOf(r) !== c) return; const J = []; for (const x of L) { const l = J[J.length - 1]; if (l && l.r === x.r && l.q === x.q && l.v === x.v) { l.d += x.d; l.g = [...l.g, ...x.g]; } else J.push({ ...x }); }
  if (ok.v === 'ct') { const N = []; for (let k = 0, m = 0; k < a.off + a.len - EPS && m < 400; k += c.len, m++) N.push(...ctCut(J.filter(x => x.r != null).map(({ s, d, r, q, v }) => ({ s: s + k, d, r, q, v })), a.off, a.off + a.len).map(x => ({ ...x, s: x.s + a.start - a.off }))); return ctAdd(N); }
  const V = J.filter(x => x.r != null), Nm = `${t.name} ${tx('和弦')}`; edit(() => { putMidi(r, t, c, a, { id: uid(), name: `${c.name} ${tx('和弦')}`, len: c.len, notes: crNotes(J, O), chs: V.map(x => ({ s: x.s, d: x.d, n: crName(x), k: CHQ[x.q].t.map(([y]) => (notePc(x.r) + y) % 12) })) }, Nm, 'crt'); }); toast(`已建立 ${V.length} 個和弦，放在「${Nm}」音軌`);
}
/* ───── 文字產生和弦與旋律：規則在 compose.js，這裡是操作畫面 ───── */
const GS = { text: '', key: '', bars: '', what: 'both', mode: 'dev', L: [], sel: 0, paste: '', m: null, K: null }, GNEX = ['下雨的夜晚，有點寂寞的鋼琴', '輕快開心的流行歌', '咖啡店裡慵懶的爵士', '史詩電影感，激昂', '簡單可愛的遊戲音樂', '鋼琴分解和弦，輕柔的小提琴旋律'];
/* 描述裡的樂器與奏法（players.js）。沒寫樂器的部分用鋼琴 */
const genSnd = p => PRESETS.find(x => x.n === p?.p)?.make() || genInst(), genPs = c => [['和弦', c.cn, c.pl?.ch], ['旋律', c.mn, c.pl?.me], ['貝斯', c.bn || [], c.pl?.ba]].filter(x => x[1].length), plN = k => esc(PLAY[k].n[LANG]), arN = k => esc(ARTS[k].n[LANG]);
function genPlay(p) {
  if (!p) return ''; const b = s => `<b data-notx>${s}</b>`, J = L => L.join(/^(zh|hans|ja)$/.test(LANG) ? '、' : ', '), o = [['和弦：', p.ch], ['旋律：', p.me], ['貝斯：', p.ba]].filter(x => x[1]).map(([t, x]) => `<span><span>${t}</span>${b(plN(x.k))}</span>`), W = {
    auto: () => '沒有寫誰彈和弦、誰彈旋律，先這樣分配。', solo: (m, c) => `「${plN(m)}」一次只演奏一個音，和弦改用「${plN(c)}」。`, line: k => `「${plN(k)}」一次只演奏一個音，和弦會拆成一個一個的音。`, def: k => `沒有寫要用的樂器，先用「${plN(k)}」。`, off: L => `<span>這次沒有用到：</span>${b(J(L.map(plN)))}`, near: (k, n) => `音色庫沒有「${plN(k)}」，先用最接近的「${esc(tx(n))}」。`,
    both: (a, c, k) => `「${arN(a)}」和「${arN(c)}」不能同時使用，先用「${arN(k)}」。`, slide: () => '滑音用快速經過的音來表現，不是真正連續的滑動。', nome: L => `<span>只能用在旋律，這次沒有用到：</span>${b(J(L.map(arN)))}`, noch: L => `<span>只能用在和弦，這次沒有用到：</span>${b(J(L.map(arN)))}`, trem: () => '這個音色沒有震音，改用快速重複的音。', novib: k => `「${plN(k)}」的音色沒有另外的揉弦，這次沒有加上。`, nopl: k => `「${plN(k)}」的音色沒有撥弦，改成短音。`, drum: () => GDRUM };
  return `<p class="gns gni">${o.join('')}</p>${p.arts.length ? `<p class="gni"><span>演奏方式：</span>${b(J(p.arts.map(arN)))}</p>` : ''}${p.why.map(([k, ...a]) => `<p>${W[k](...a)}</p>`).join('')}`;
}
const GDRUM = '這裡只產生和弦與旋律，沒有鼓。鼓組節奏可以從「樂句」加入。';
/* 產生用的調：自己選的，其次是描述裡寫的，再來是專案的調性 */
function genKey(m) { if (GS.key) { const [r, t] = GS.key.split('.'); return { key: { root: +r, type: t }, src: 'own' }; } if (m.key) return { key: m.key, src: 'text' }; const k = P.songKey || (P.scale.type !== 'chromatic' ? P.scale : null) || detectKey(P.tracks) || { root: 0, type: 'major' }; return { key: { root: k.root, type: K7[k.type] ? k.type : K7OF[k.type] || 'major' }, mel: /^pm/.test(k.type) ? 'pent' : '', src: 'proj' }; }
const genAt = () => U.view === 'arr' ? nextBar(P, U.ins) : 0, genB = (at, n) => { if (U.view !== 'arr') return Array(n).fill(P.sig); const o = []; let t = at; for (let i = 0; i < n; i++) { const q = barAt(P, t + EPS); o.push(q.e - q.t); t = q.e; } return o; };
const genN = m => { const v = Math.round(+GS.bars); return clamp(GS.bars !== '' && v >= 1 ? v : m.bars || 8, 1, GAI.bars); };
function genRun() { const m = readMood(GS.text), k = genKey(m), n = genN(m), B = genB(genAt(), n), o = { key: k.key, mel: k.mel, B, bpm: bpmAt(P, genAt()), what: GS.what, pl: planPlay(m.play, GS.what) }, s = Math.random() * 2 ** 31 | 0; Object.assign(GS, { m, K: k, B, bpm: o.bpm, sel: 0, L: [0, 1, 2, 3].map(i => compose(m, o, s + i * 7919, i)) }); }
function genNote() {
  const { m, K, B, L } = GS, w = a => `<b data-notx>${a.map(esc).join('、')}</b>`, o = [], k = keyName(K.key), c = L[0];
  if (m.empty) o.push('<p>沒有寫描述，先用一般的流行風格產生。</p>'); else if (m.none) o.push('<p class="bad">看不懂這段描述，先用一般的流行風格產生。可以改寫成心情、風格或快慢，例如「輕快的流行歌」。</p>');
  o.push(genPlay(c.pl)); if (!c.pl && m.play.drum) o.push(`<p>${GDRUM}</p>`); if (m.hit.length) o.push(`<p><span>依照這些字：</span>${w(m.hit)}</p>`); if (m.no.length) o.push(`<p><span>避開：</span>${w(m.no)}</p>`); if (m.hit.length || m.no.length || c.pl) o.push('<p>其他的字沒有用到。</p>');
  o.push(`<p class="gns"><span>${k}</span><span>${B.length} 小節</span><span>${+GS.bpm.toFixed(2)} BPM</span></p>`);
  const T = [...new Set(L.filter(x => x.off).map(x => x.tonic))]; if (T.length) o.push(`<p>${T.length && L.every(x => x.off) ? `音符都在 ${k}裡，但以 ${T[0]} 為中心，聽起來更接近描述。` : `音符都在 ${k}裡，有幾個結果以 ${T[0]} 為中心。`}</p>`);
  if (m.cm) o.push('<p>描述裡同時有明亮和憂傷，所以兩種都做了。</p>'); if (m.cp) o.push('<p>同時寫了快和慢，音符的疏密取中間。</p>'); if (K.src === 'text' && !sameNotes(genKey({}).key, K.key)) o.push('<p>描述裡的調性和專案不同。音符會用描述的調性，專案設定不變。</p>');
  if (m.bpm && Math.abs(m.bpm - GS.bpm) > .5 || m.p) o.push('<p>快慢只影響音符的疏密，專案的速度不變。</p>'); if (m.bars > GAI.bars && GS.bars === '') o.push(`<p>一次最多產生 ${GAI.bars} 小節。</p>`); return o.join('');
}
function genDraw() { $$('#gnL canvas').forEach((el, i) => { const c = GS.L[i], { g, W, H } = cv(el), A = [...c.cn, ...c.mn, ...(c.bn || [])]; if (!A.length) return; const lo = Math.min(...A.map(n => n.p)) - 1, hi = Math.max(...A.map(n => n.p)) + 1, h = H / (hi - lo + 1); for (const [L, col, a] of [[c.cn, 'dim', .6], [c.bn || [], 'dim', .6], [c.mn, 'acc', 1]]) { g.fillStyle = css(col); g.globalAlpha = a; for (const n of L) g.fillRect(n.s / c.len * W, (hi - n.p) * h, Math.max(1.5, n.d / c.len * W - 1), Math.max(2, h)); } g.globalAlpha = 1; }); }
function genList() {
  const el = $('#gnL'); if (!el) return; const e = c => { const s = c.C.slice(0, 8).map(crName).join('  ') + (c.C.length > 8 ? ' …' : ''); return `<b translate="no">${esc(s)}</b>`; };
  $('.gne').hidden = !!GS.L.length; $('#gnN').innerHTML = !GS.L.length ? '' : GS.L[0].ai ? genPlay(GS.L[0].pl) : genNote(); el.innerHTML = GS.L.map((c, i) => `<div class="gn${i === GS.sel ? ' on' : ''}"><label><input type="radio" name="gs" value="${i}" ${i === GS.sel ? 'checked' : ''}><span class="gnh"><span>${c.ai ? '貼上的內容' : GSTY[c.st].n}</span>${c.ai || !c.cn.length ? '' : `<small>${GCOMP[c.bp]}</small>`}<small>${c.cn.length + c.mn.length + (c.bn?.length || 0)} 個音符</small></span>${c.C.length ? e(c) : ''}<canvas aria-hidden="true"></canvas></label><button type="button" class="gnv" data-gv="${i}" aria-pressed="false">試聽</button></div>`).join('');
  $('#dlg form .row .on').disabled = !GS.L.length; const r = $('#gnR'); if (r) r.textContent = GS.L.length && !GS.L[0].ai ? '再產生一次' : '產生'; genDraw();
}
async function genPv(c, el) {
  if (pv.it?.gen === c) return pvStop(); pvStop(); const no = pv.no, it = pv.it = { kind: 'loop', n: 'gen', cat: '', gen: c }; el.classList.add('on'); el.setAttribute('aria-pressed', 'true'); await ctx.resume(); if (pv.no !== no) return; if (!eng.strips.get(P.master.id)) return pvStop();
  const D = []; for (const [, N, p] of genPs(c)) { const z = D.find(x => x.k === (p?.p || '')); if (z) z.N.push(...N); else D.push({ k: p?.p || '', N: [...N], inst: genSnd(p) }); }   /* 每種樂器各走一條，音色相同就共用 */
  if (await needLib([...new Set(D.flatMap(x => instLibs(x.inst)))]) === false && pv.no === no) return pvStop(); if (pv.no !== no) return; const Q = D.map(({ N, inst }, i) => { const f = { ...pvTrack(it, inst), vol: -6, pan: 0, sends: [0, 0], sp: null, fx: [], mfx: [] }; if (!i) return { N, f, s: pvStrip(f) }; const s = new Strip(eng, 'pv' + i); s.an.connect(eng.strips.get(P.master.id).vol); s.sync(f, true); (pv.xs ||= []).push(s); return { N, f, s }; }), spb = 60 / GS.bpm || 60 / P.bpm; let b = 0; pvLoop(Q[0].s, spb, t => { for (const { N, f, s } of Q) for (const n of N) if (n.s >= b - EPS && n.s < b + 1 - EPS) { const on = t + (n.s - b) * spb; s.note(f, n.p, n.v, on, on + n.d * spb); } b = (b + 1) % c.len; });
}
async function genOpen() {
  if (eng.rec || P.tracks.some(t => RT(t.id).rec)) return toast('錄音中，請先停止'); const P0 = P; if (GS.L[0] && !GS.L[0].ai) GS.L = [];
  for (; ;) {
    const pk = keyName(genKey({}).key), pr = dlg(`<h3>文字產生和弦與旋律</h3><div class="xb kd gnd"><div class="gnm" role="group" aria-label="產生方式"><button type="button" data-gm="dev">在這台裝置產生</button><button type="button" data-gm="ai">用自己的 AI</button></div>
    <label class="gnt"><span>想要什麼感覺？可以寫心情、風格、樂器和演奏方式。</span><textarea id="gnT" rows="2" maxlength="1000" placeholder="例如：${GNEX[0]}">${esc(GS.text)}</textarea></label><div class="gne">${GNEX.map(x => `<button type="button" data-gx="${x}">${x}</button>`).join('')}</div>
    <div class="cre"><label>內容<select id="gnW">${opt([['both', '和弦與旋律'], ['ch', '只要和弦'], ['me', '只要旋律']], GS.what)}</select></label><label>調性<select id="gnK"><option value="">自動</option>${['major', 'minor'].map(t => `<optgroup label="${SCALES[t][0]}">${NOTE.map((n, i) => `<option value="${i}.${t}" ${GS.key === i + '.' + t ? 'selected' : ''}>${keyName({ root: i, type: t })}</option>`).join('')}</optgroup>`).join('')}</select></label><label>小節數<input type="number" id="gnB" min="1" max="${GAI.bars}" placeholder="自動" value="${GS.bars}"></label></div>
    <p>沒有指定時，用專案的 <span>${pk}</span>、速度與拍號。專案設定不會改變。</p>
    <div data-gp="dev"><p>依樂理規則在這台裝置上產生，沒有使用 AI 模型，您寫的描述也不會傳出去。</p><button type="button" class="on gng" id="gnR">產生</button></div>
    <div data-gp="ai"><p>織音會準備一段提示。請貼到您自己使用的 AI 服務，再把回覆貼回來。織音不會連到那個服務，費用與隱私依該服務的規定。</p><div class="gna"><button type="button" class="on" id="gnC">複製提示</button></div><textarea id="gnO" rows="3" readonly aria-label="要複製的提示" translate="no" data-notx></textarea><label class="gnt"><span>貼上 AI 的回覆</span><textarea id="gnP" rows="3" spellcheck="false" data-notx>${esc(GS.paste)}</textarea></label><div class="gna"><button type="button" id="gnI">讀取</button></div><p class="bad" id="gnE" role="alert" hidden></p></div>
    <div id="gnN" role="status"></div><div id="gnL" class="gnl"></div></div><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">放進專案…</button></div>`);
    const fm = $('#dlg form'), prom = () => { const m = readMood(GS.text), k = genKey(m), n = genN(m), q = genB(genAt(), n)[0]; $('#gnO').value = aiPrompt({ text: GS.text, key: `${NOTE[k.key.root].replace('♯', '#')} ${{ major: 'major', minor: 'minor', dorian: 'dorian', mixo: 'mixolydian', harm: 'harmonic minor' }[k.key.type]}`, bars: n, sig: q, bpm: +bpmAt(P, genAt()).toFixed(2), what: GS.what, pl: planPlay(m.play, GS.what, true) }); }, mode = v => { GS.mode = v; fm.querySelectorAll('[data-gm]').forEach(b => { b.classList.toggle('on', b.dataset.gm === v); b.setAttribute('aria-pressed', b.dataset.gm === v); }); fm.querySelectorAll('[data-gp]').forEach(b => b.hidden = b.dataset.gp !== v); if (GS.L[0] && !!GS.L[0].ai !== (v === 'ai')) { pvStop(); GS.L = []; } prom(); genList(); };
    mode(GS.mode); const run = () => { pvStop(); genRun(); genList(); const W = $('.gnd').getBoundingClientRect(), G = $('.gnd .gn').getBoundingClientRect(); if (G.bottom > W.bottom) $('.gnd').scrollTop += Math.min(G.bottom - W.bottom + 4, $('#gnR').getBoundingClientRect().top - W.top - 4); };
    fm.addEventListener('input', e => { const t = e.target; if (t.id === 'gnT') GS.text = t.value; else if (t.id === 'gnB') GS.bars = t.value; else if (t.id === 'gnP') GS.paste = t.value.slice(0, GAI.text + 1); else if (t.id === 'gnW') GS.what = t.value; else if (t.id === 'gnK') GS.key = t.value; else if (t.name === 'gs') { GS.sel = +t.value; fm.querySelectorAll('.gn').forEach((b, i) => b.classList.toggle('on', i === GS.sel)); return; } else return; prom(); });
    fm.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.gm) return mode(b.dataset.gm); if (b.dataset.gx) { GS.text = $('#gnT').value = tx(b.dataset.gx); prom(); if (GS.mode === 'dev') run(); return; } if (b.id === 'gnR') return run(); if (b.dataset.gv) return genPv(GS.L[b.dataset.gv], b);
      if (b.id === 'gnC') { const T = $('#gnO'); T.select(); let ok = false; try { await navigator.clipboard.writeText(T.value); ok = true; } catch { ok = document.execCommand('copy'); } b.textContent = ok ? '已複製' : '請手動複製'; setTimeout(() => { if (b.isConnected) b.textContent = '複製提示'; }, 2000); }
      if (b.id === 'gnI') { const E = $('#gnE'); pvStop(); try { const B = genB(genAt(), 1)[0], c = aiRead(GS.paste, B); c.pl = planPlay(readMood(GS.text).play, !c.cn.length ? 'me' : !c.mn.length ? 'ch' : 'both', true); GS.L = [c]; GS.sel = 0; GS.B = Array(c.bars).fill(B); GS.bpm = bpmAt(P, genAt()); E.hidden = true; } catch (x) { GS.L = []; E.textContent = (x instanceof GenErr ? x.message : '無法讀取這段內容') + '。'; E.hidden = false; } genList(); (E.hidden ? $('#gnL') : E).scrollIntoView({ block: 'nearest' }); }
    });
    /* 在描述裡按 Enter 直接產生；輸入法選字的 Enter 不算 */
    $('#gnT').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && GS.mode === 'dev') { e.preventDefault(); run(); } });
    const r = await pr; pvStop(); if (!r || P !== P0 && !P.tracks.length) return; const c = GS.L[GS.sel]; if (!c) return; if (await genPut(c)) return;
  }
}
/* 放進專案前先問位置。全部在同一次編輯裡完成，按一次復原就會全部移除 */
async function genPut(c) {
  const PS = genPs(c), one = PS.length === 1, cur = trk(U.tr), ok = one && cur?.type === 'midi' && !isDrum(cur), ins = nextBar(P, U.ins), end = nextBar(P, P.tracks.some(t => t.arr.length) ? songEnd() : 0), arr = U.view === 'arr', n = t => barAt(P, t + EPS).n + 1, where = [[`a${ins}`, `編曲，從第 ${n(ins)} 小節開始`], ...(ins > EPS ? [['a0', '編曲，從最前面開始']] : []), ...(end > EPS && Math.abs(end - ins) > EPS ? [[`a${end}`, `編曲，接在最後面（第 ${n(end)} 小節）`]] : []), ['s', `Session，第 ${U.slot + 1} 列的格子`]];
  const pr = dlg(`<h3>放在哪裡？</h3><div class="xb kd"><label class="kr3"><span>位置</span><select name="w">${opt(where, arr ? `a${ins}` : 's')}</select></label><label class="kr3"><span>音軌</span><select name="t"><option value="new">${one ? '新增一軌' : `新增${PS.length === 3 ? '三' : '兩'}軌：${PS.map(x => x[0]).join('、')}`}</option>${ok ? `<option value="cur">目前的音軌：${esc(tx(cur.name))}</option>` : ''}</select></label>${c.C.length ? `<label class="o" id="gpC"><input type="checkbox" name="c" checked><span>同時放進和弦軌</span></label>` : ''}<p id="gpN" role="status"></p></div><div class="row"><button type="button" data-a="dclose">上一步</button><button class="on" value="ok">放進專案</button></div>`);
  const fm = $('#dlg form'), get = () => { const d = new FormData(fm), w = d.get('w'), s = w === 's', at = s ? 0 : +w.slice(1); return { s, at, cur: d.get('t') === 'cur', ct: !s && !!d.get('c') }; }, chk = () => {
    const g = get(), N = []; let bad = false; if (g.cur && c.pl) N.push('這條音軌的音色不會改變，可能和描述的樂器不同。'); if ($('#gpC')) $('#gpC').hidden = g.s; if (g.cur && (g.s ? cur.clips[U.slot] : cur.arr.some(a => a.start < g.at + c.len - EPS && a.start + a.len > g.at + EPS))) { bad = true; N.push('這條音軌的這個位置已經有片段，請換位置或改用新的音軌。'); }
    const k = g.ct ? ctCut(ctL(), g.at, g.at + c.len).length : 0; if (k) N.push(`和弦軌這一段原本的 ${k} 個和弦會被取代。`); if (!g.s) { let t = g.at, df = false; for (const b of GS.B || []) { const q = barAt(P, t + EPS); if (Math.abs(q.e - q.t - b) > EPS) df = true; t = q.e; } if (df) N.push('那裡的拍號和產生時不同，小節線會對不齊。'); }
    $('#gpN').innerHTML = N.map(x => `<span>${x}</span>`).join(' '); fm.querySelector('.row .on').disabled = bad; };
  fm.addEventListener('change', chk); chk(); if (!await pr) return false; const g = get();
  edit(() => {
    let L = []; for (const [k, N, p] of PS) { const t = g.cur ? cur : addTrack('midi', k, genSnd(p)), q = { id: uid(), name: k, len: c.len, notes: N.map(n => ({ ...n, id: uid() })), ...(k === '和弦' && c.C.length ? { chs: ctChs(c.C) } : {}) }; if (g.s) t.clips[U.slot] = q; else { const a = { id: uid(), start: g.at, len: c.len, off: 0, clip: q }; placeClip(t, a); L.push([t, a]); } U.tr = t.id; }
    U.ac.clear(); U.ns.clear(); if (g.s) U.ref = { k: 's', tr: U.tr, slot: U.slot }; else { const [t, a] = L[L.length - 1]; U.ref = { k: 'a', tr: t.id, id: a.id }; U.ac = new Set(L.map(x => x[1].id)); U.tr = t.id; }
    if (g.ct) { const k = ctNew(); k.on = true; ctPut(k.L, c.C.map(({ s, d, r, q, v }) => ({ id: uid(), s: s + g.at, d, r, q, v: v || 0 }))); U.cts.clear(); }
  });
  if (U.view !== (g.s ? 'session' : 'arr')) A.view({ dataset: { v: g.s ? 'session' : 'arr' } }); if (!g.s) goSee(g.at); $(`#heads .hd[data-t="${U.tr}"]`)?.scrollIntoView({ block: 'nearest' }); fitRoll(); rDetail(); toast('已放進專案，按一次復原就能全部移除', 5000); return true;
}

let clipbd; function clipMenu(x, y, r) {
  const t = trk(r.tr), c = clipOf(r); if (!c) return menu(x, y, [...(t.type === 'midi' ? [['新增 MIDI 片段', () => mkSlot(t, r.slot)]] : [['匯入音檔…', () => { fileAt = { tr: r.tr, slot: r.slot }; $('#fileIn').click(); }]]), ...(clipbd && !!clipbd.sample === (t.type === 'audio') ? [['貼上', paste]] : [])]);
  menu(x, y, [['重新命名', async () => { const n = await ask('片段名稱', c.name); if (n) edit(() => c.name = n); }], { colors: k => edit(() => c.color = k) }, '-', ...(c.sample ? [['轉成 MIDI…', () => toMidi(r)], ['辨識和弦…', () => toChords(r)]] : []), ['拷貝', () => { if (r.k === 'a' && copyA()) return; clipbd = structuredClone(c); lastBd = 'c'; toast('已拷貝片段'); }], ['就地複製', dupl], ...(r.k === 's' ? [['放進編曲（插入點）', () => { edit(() => placeClip(t, { id: uid(), start: U.ins, len: c.len, off: 0, clip: structuredClone(c) })); toast(`已放到編曲第 ${barN(U.ins)} 小節`); }]] : [['在播放位置分割', split], ['淡入', () => fadeQ('fi')], ['淡出', () => fadeQ('fo')], '-', ['結合', edJoin], ['倒轉', edFlip], ['重複…', edRepeat], ['轉成音訊…', edBounce], ['更多編輯…', () => edMenu(x, y)], '-', ['拷貝到 Session', () => edit(() => { t.clips[firstFree(t)] = structuredClone(c); toast('已放到 Session'); })]]), '-', ['刪除', del]]);
}
/* 自動化參數選單：可搜尋、依裝置分組，常用參數用粗體 */
function pickAuto(el, t, n, A = t.auto, cb = k => showAuto(t, k, n)) {
  closeMenu(); const m = menuEl = document.createElement('div'); m.className = 'menu apop'; const G = autoGroups(t);
  m.innerHTML = `<input type="search" placeholder="搜尋參數" aria-label="搜尋參數"><p>粗體是常用參數</p><div>${G.map(g => `<section><h5>${esc(g.n)}</h5>${g.items.map(i => `<button data-ak="${i.k}" class="${i.com ? 'com' : ''}">${esc(i.n)}${A[i.k]?.length ? '<i aria-label="已有自動化"></i>' : ''}</button>`).join('')}</section>`).join('')}</div>`;
  document.body.append(m); const b = el.getBoundingClientRect(), r = m.getBoundingClientRect(); m.style.left = clamp(b.right - r.width, 4, innerWidth - r.width - 4) + 'px'; m.style.top = clamp(b.bottom + 2, 4, innerHeight - r.height - 4) + 'px';
  const q = m.querySelector('input'); q.oninput = () => { const s = q.value.trim().toLowerCase(); m.querySelectorAll('section').forEach(x => { const h = x.firstChild.textContent.toLowerCase().includes(s); let k = 0; x.querySelectorAll('button').forEach(b => { b.hidden = !(h || b.textContent.toLowerCase().includes(s)); k += !b.hidden; }); x.hidden = !k; }); };
  q.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); m.querySelector('section:not([hidden]) button:not([hidden])')?.focus(); } if (e.key === 'Enter') m.querySelector('section:not([hidden]) button:not([hidden])')?.click(); if (e.key === 'Escape') closeMenu(); e.stopPropagation(); };
  m.onclick = e => { const k = e.target.closest('[data-ak]')?.dataset.ak; if (!k) return; e.stopPropagation(); closeMenu(); cb(k); }; if (!kvTouch) q.focus();
}
function showAuto(t, k, n = -1) { const L = aoOf(t); if (!L.includes(k)) { if (n >= 0) L[n] = k; else L.push(k); } U.ao[t.id] = L; rArr(); }
const paste = () => { if (U.view === 'arr' && lastBd === 'h') return ctPaste(nextBar(P, U.ins)); if (U.view === 'arr' && arrBd && lastBd !== 'c') return pasteA(); if (!clipbd) return toast('還沒有拷貝任何片段'); const t = trk(U.tr); if (!t || !!clipbd.sample !== (t.type === 'audio')) return toast('請選取相同類型的音軌'); edit(() => { const c = { ...structuredClone(clipbd), id: uid() }; if (U.view === 'arr') { const a = { id: uid(), start: U.ins, len: c.len, off: 0, clip: c }; placeClip(t, a); pickArr(t, a.id); } else { t.clips[U.slot] = c; U.ref = { k: 's', tr: t.id, slot: U.slot }; } }); };
const mkSlot = (t, i) => edit(() => { t.clips[i] = newClip(t); U.tr = t.id; U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; U.det = 'clip'; U.min = false; fitRoll(); });
function del() {
  if (caPt()) return caDel();
  if (lvShown() && U.det === 'clip') return toast('錄音中，請先停止');
  if (U.det === 'clip' && U.ns.size && clipOf()?.notes) { const c = clipOf(); return edit(() => { c.notes = c.notes.filter(n => !U.ns.has(n)); U.ns.clear(); }, drawAll); }
  if (U.view === 'arr' && U.ac.size) return edit(() => { for (const t of P.tracks) t.arr = t.arr.filter(a => !U.ac.has(a.id)); U.ac.clear(); U.ref = null; });
  { const L = U.view === 'session' ? ssAll() : []; if (L.length > 1) { if (L.some(x => RT(x.t.id).rec)) return; return edit(() => { for (const x of L) x.t.clips[x.i] = null; U.ss.clear(); U.ref = null; }); } }
  if (U.ref?.k === 's') { const r = U.ref; if (RT(r.tr).rec) return; edit(() => { trk(r.tr).clips[r.slot] = null; U.ref = null; }); }
}
function dupl() {
  const c = clipOf(); if (U.det === 'clip' && U.ns.size && c?.notes) { return edit(() => { const S = [...U.ns], a = Math.min(...S.map(n => n.s)), b = Math.max(...S.map(n => n.s + n.d)), w = Math.max(U.grid, Math.ceil((b - a) / U.grid - EPS) * U.grid); const N = S.map(n => ({ ...n, s: n.s + w })); growClip(c, Math.max(...N.map(n => n.s + n.d))); U.ns = new Set(N); c.notes.push(...N); }, () => { rDetail(); drawAll(); }); }
  if (U.view === 'arr' && U.ac.size) return edit(() => { const S = P.tracks.flatMap(t => t.arr.filter(a => U.ac.has(a.id)).map(a => [t, a])), a0 = Math.min(...S.map(([, a]) => a.start)), w = Math.max(...S.map(([, a]) => a.start + a.len)) - a0; U.ac = new Set(); autoWith(S.map(([t, a]) => ({ t, to: t, s: a.start, len: a.len, d: w })), true); for (const [t, a] of S) { const n = { ...structuredClone(a), id: uid(), start: a.start + w }; placeClip(t, n); U.ac.add(n.id); U.ref = { k: 'a', tr: t.id, id: n.id }; } });
  if (U.ref?.k === 's' && c) { const t = trk(U.ref.tr); edit(() => { let i = t.clips.findIndex((x, i) => i > U.ref.slot && !x); if (i < 0) { addScene(); i = P.scenes.length - 1; } t.clips[i] = { ...structuredClone(c), id: uid() }; U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; }); }
}
function split() { const at = eng.playing ? snapA(eng.pos().sp) : U.ins; let n = 0; const S = P.tracks.flatMap(t => t.arr.filter(a => (U.ac.size ? U.ac.has(a.id) : t.id === U.tr) && at > a.start && at < a.start + a.len).map(a => [t, a])); if (!S.length) return toast('插入點不在選取的片段內'); edit(() => { for (const [t, a] of S) { const L = a.len, { fo, oc } = a; a.len = at - a.start; a.fo = 0; t.arr.push({ id: uid(), start: at, len: L - a.len, off: (a.off + a.len) % a.clip.len, clip: structuredClone(a.clip), fo, oc }); t.arr.sort((x, y) => x.start - y.start); n++; } }); }

/* ───── 編曲片段的編輯 ───── */
/* 選取的片段，依音軌分組 */
const edSel = () => { if (U.view !== 'arr') return []; let S = arrSel(); if (!S.length && U.ref?.k === 'a') { const t = trk(U.ref.tr), a = t?.arr.find(a => a.id === U.ref.id); if (a) S = [[t, a]]; } return S; };
const edGrp = S => { const M = new Map(); for (const [t, a] of S) M.has(t) ? M.get(t).push(a) : M.set(t, [a]); return [...M]; };
const edOk = S => { if (eng.rec) { toast('錄音中，請先停止'); return false; } if (!S.length) { toast('請先在編曲中選取片段'); return false; } return true; };
const edPick = L => { U.ac = new Set(L.map(([, a]) => a.id)); U.ns.clear(); const [t, a] = L[0] || []; U.ref = a ? { k: 'a', tr: U.tr = t.id, id: a.id } : null; };
const edHold = (t, k) => !!autoRef(t, k)?.q.o;
const barsS = (a, b) => { const x = barF(P, a), y = barF(P, b), w = x => Math.abs(x - Math.round(x)) < 1e-3; return w(x) && w(y) ? `第 ${Math.round(x) + 1} 到 ${Math.round(y)} 小節` : `第 ${n3(x + 1)} 到 ${n3(y + 1)} 小節`; };
/* 算圖期間片段可能被改掉或刪掉，先確認還在 */
let edBusy = false; async function edRun(S, f) {
  if (edBusy) return; edBusy = true; const sig = () => JSON.stringify(S.map(([t, a]) => [P.tracks.includes(t) && t.arr.includes(a), a])), k = sig(); toast('正在處理音訊…', 60000);
  try { await loadSamples(); const lost = S.find(([, a]) => a.clip.sample && !SAMPLES.get(a.clip.sample)?.buf); if (lost) return toast('找不到這個片段的音檔'); const r = await f((i, n) => q => toast(`正在處理音訊 ${Math.round((i + q) / n * 100)}%`, 60000)); if (sig() !== k) return toast('片段已變更，請再試一次'); return r; }
  catch (e) { toast('處理失敗：' + (e?.message || e)); } finally { edBusy = false; if (/^(正在處理音訊|Processing audio)/.test($('#toast').textContent)) $('#toast').classList.remove('on'); }
}
async function edSave(name, r) { const id = uid(); SAMPLES.set(id, { name, bytes: r.bytes, buf: r.buf }); await putS(id, { name, bytes: r.bytes }); return id; }
const edClip = (c, id, r) => ({ id: uid(), name: c.name, ...(c.color ? { color: c.color } : {}), len: r.len, sample: id, sb: r.len, warp: 'beats', tr: 0, gain: +r.gain.toFixed(2) });
const dryT = t => ({ ...t, fx: [], mfx: [], auto: {} });

async function edJoin() {
  const S = edSel(); if (!edOk(S)) return; const G = edGrp(S).filter(([, L]) => L.length > 1 || L[0].len > L[0].clip.len + EPS || L[0].len < L[0].clip.len - EPS || L[0].off > EPS); if (!G.length) return toast('請選取同一軌的兩個以上片段');
  const A1 = G.filter(([t]) => t.type === 'audio'), W = new Map(); if (A1.length) { const ok = await edRun(S, async p => { let i = 0; for (const [t, L] of A1) { const r = await renderClips(P, dryT(t), L, { prog: p(i++, A1.length) }); W.set(t, [r, await edSave(L[0].clip.name, r)]); } return true; }); if (!ok) return; }
  edit(() => { const N = S.filter(([t]) => !G.some(g => g[0] === t)); for (const [t, L] of G) { const w = W.get(t), a = w ? { id: uid(), start: w[0].start, len: w[0].len, off: 0, clip: { ...edClip(L.reduce((x, y) => x.start <= y.start ? x : y).clip, w[1], w[0]), ...joinA(t, L, autoDef), ...(srcFlat(t) ? {} : { nq: 1 }) } } : joinNotes(t, L, autoDef); t.arr = t.arr.filter(x => !L.includes(x)); placeClip(t, a); N.push([t, a]); } edPick(N); fitRoll(); });
  toast(S.length > 1 ? `已結合 ${S.length} 個片段` : '已把片段固定成目前的長度');
}
async function edFlip() {
  const S = edSel(); if (!edOk(S)) return; const D = S.filter(([, a]) => a.clip.sample), W = new Map();
  if (D.length) { const ok = await edRun(S, async p => { let i = 0; for (const [t, a] of D) { const r = await renderClips(P, dryT(t), [{ ...a, fi: 0, fo: 0, clip: { ...a.clip, gain: 0 } }], { prog: p(i++, D.length) }); r.buf = reversed(ctx, r.buf); r.bytes = encodeWav(Array.from({ length: r.buf.numberOfChannels }, (_, h) => r.buf.getChannelData(h)), r.buf.sampleRate); W.set(a, [r, await edSave(a.clip.name, r)]); } return true; }); if (!ok) return; }
  edit(() => { for (const [t, a] of S) { const w = W.get(a); if (w) { const A = joinA(t, [a], autoDef).auto; a.clip = { ...edClip(a.clip, w[1], w[0]), ...(A ? { auto: flipA(t, A, a.len) } : {}), gain: +clamp((a.clip.gain || 0) + w[0].gain, -60, 24).toFixed(2), ...(srcFlat(t) ? {} : { nq: 1 }) }; a.off = 0; } else flipNotes(t, a); } U.ns.clear(); fitRoll(); });
  toast(S.length > 1 ? `已倒轉 ${S.length} 個片段` : '已倒轉');
}
async function edRepeat() {
  const S = edSel(); if (!edOk(S)) return; const [s0, e0] = spanOf(S.map(x => x[1])), w = e0 - s0, lp = P.loop.end > e0 + EPS ? P.loop.end : 0, end = songEnd(), t0 = Math.ceil(barF(P, lp || (end > e0 + EPS ? end : e0 + w * 4)) - EPS);
  const pr = dlg(`<h3>重複播放</h3><div class="xb kd"><p style="margin-top:0">${S.length > 1 ? `把選取的 ${S.length} 個片段當成一組，接在後面重複。` : '把選取的片段接在後面重複。'}</p>
  <label class="o"><input type="radio" name="m" value="n" checked><span>重複次數</span><input type="number" name="n" min="1" max="64" value="3" aria-label="重複次數" class="w1"></label>
  <label class="o"><input type="radio" name="m" value="t"><span>填滿到第幾小節</span><input type="number" name="t" min="${Math.ceil(barF(P, e0) + EPS)}" max="999" value="${t0}" aria-label="填滿到第幾小節" class="w1"></label></div><div class="row"><output id="xL"></output><button type="button" data-a="dclose">取消</button><button class="on" value="ok">重複</button></div>`);
  const fm = $('#dlg form'), get = () => { const d = new FormData(fm), k = d.get('m') === 'n'; return { n: k ? clamp(Math.round(+d.get('n')) || 1, 1, 64) : 256, to: k ? Infinity : barT(P, Math.max(0, +d.get('t') || 0)) }; }, lim = o => Math.min(e0 + w * o.n, o.to);
  const show = e => { if (e?.target.type === 'number') fm.querySelector(`[value="${e.target.name}"]`).checked = true; const o = get(), z = lim(o), id = new Set(S.map(x => x[1])), hit = z > e0 ? edGrp(S).reduce((q, [t]) => q + t.arr.filter(a => !id.has(a) && a.start < z - EPS && a.start + a.len > e0 + EPS).length, 0) : 0; $('#xL').textContent = z <= e0 + EPS ? '長度不夠' : hit ? `到第 ${n3(barF(P, z))} 小節，會蓋掉 ${hit} 個片段` : `到第 ${n3(barF(P, z))} 小節`; fm.querySelector('.row .on').disabled = z <= e0 + EPS; };
  fm.addEventListener('input', show); show(); if (!await pr) return; const o = get(); if (S.some(([t, a]) => !t.arr.includes(a))) return;
  edit(() => { const N = [...S], src = S.map(([t, a]) => [t, structuredClone(a)]); for (let i = 1; i <= o.n && s0 + w * i < o.to - EPS; i++) autoWith(src.map(([t, a]) => ({ t, to: t, s: a.start, len: Math.min(a.len, o.to - a.start - w * i), d: w * i })).filter(m => m.len > LMIN), true); for (let i = 1; i <= o.n && s0 + w * i < o.to - EPS; i++) for (const [t, a] of src) { const st = a.start + w * i, len = Math.min(a.len, o.to - st); if (len < LMIN) continue; const x = { ...structuredClone(a), id: uid(), start: st, len }; x.clip.id = uid(); if (len < a.len - EPS) x.fo = 0; placeClip(t, x); N.push([t, x]); } edPick(N); });
}
async function edBounce() {
  const S = edSel(); if (!edOk(S)) return; const G = edGrp(S), md = G.some(([t]) => t.type === 'midi'), hf = G.some(([t]) => t.fx.some(f => f.on)), o = (n, v, l, on, x = '') => `<label class="o"><input type="radio" name="${n}" value="${v}" ${on ? 'checked' : ''} ${x}><span>${l}</span></label>`;
  const r = await dlg(`<h3>${md ? 'MIDI 轉成音訊' : '轉成新的音訊'}</h3><div class="xb kd"><p style="margin-top:0">把選取的片段算成聲音，放在新的音訊軌${G.length > 1 ? `，共 ${G.length} 軌` : ''}。之後可以倒轉、切割或淡化，也比較省電腦效能。</p>
  <fieldset><legend>包含的聲音</legend>${o('x', 'fx', '樂器和音訊效果', 1)}${o('x', 'dry', '只有樂器，效果搬到新音軌繼續調整', 0, hf ? '' : 'disabled')}</fieldset>
  <fieldset><legend>原本的片段</legend>${o('k', 'mu', '停用（留在原位，不出聲）', 1)}${o('k', 'keep', '保留（兩軌會同時出聲）')}${o('k', 'del', '刪除')}</fieldset></div><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">轉換</button></div>`);
  if (!r) return; const fx = r.f.get('x') !== 'dry', keep = r.f.get('k'), W = [], quietG = [];
  const ok = await edRun(S, async p => { for (const [i, [t, L]] of G.entries()) { const q = await renderClips(P, t, L, { fx, tail: Math.max(2.5, fullTail(ctx, [t])), prog: p(i, G.length) }); if (q.peak < -90) { quietG.push(t); continue; } W.push([t, L, q, await edSave(L.length > 1 ? t.name : L[0].clip.name, q)]); } return true; }); if (!ok) return;
  if (!W.length) return toast('選取的片段沒有聲音，所以沒有轉換');
  edit(() => { const N = []; for (const [t, L, q, id] of W) {
    /* 上次轉換建立的音軌還有空位就沿用 */
    const busy = x => x.arr.some(a => a.start < q.start + q.len - EPS && a.start + a.len > q.start + EPS); let n = P.tracks.find(x => x.type === 'audio' && x.m2a === t.id + (fx ? '' : '/d') && !busy(x));
    if (!n) {
      n = addTrack('audio', `${t.name} 音訊`); Object.assign(n, { ...(t.grp ? { grp: t.grp } : {}), m2a: t.id + (fx ? '' : '/d'), named: true, color: t.color, vol: t.vol, pan: t.pan, sends: [...t.sends], ...(t.sp && !kitOn(t) ? { sp: { ...t.sp } } : {}) }); if (kitOn(t)) n.pan = 0; n.auto = {}; for (const k in t.auto) if (AMIX.includes(k) && !(kitOn(t) && /^(pan|s[xyz])$/.test(k))) n.auto[k] = structuredClone(t.auto[k]);
      if (!fx) n.fx = t.fx.map(f => { const g = { ...structuredClone(f), id: uid() }; for (const k in t.auto) if (k.startsWith(`fx:${f.id}:`)) n.auto[k.replace(f.id, g.id)] = structuredClone(t.auto[k]); return g; });
      P.tracks.splice(P.tracks.indexOf(n), 1); P.tracks.splice(P.tracks.indexOf(t) + 1, 0, n);
    }
    const a = { id: uid(), start: q.start, len: q.len, off: 0, clip: { ...edClip({ name: L.length > 1 ? t.name : L[0].clip.name, color: L[0].clip.color }, id, q), auto: keyMap(joinA(t, L, autoDef, k => AMIX.includes(k) ? !(kitOn(t) && /^(pan|s[xyz])$/.test(k)) : !fx && k.startsWith('fx:')).auto || {}, Object.fromEntries(t.fx.map((f, i) => [f.id, n.fx[i]?.type === f.type && n.fx[i].id]))) } }; placeClip(n, a); N.push([n, a]); if (keep === 'mu') L.forEach(x => x.mu = true); if (keep === 'del') t.arr = t.arr.filter(x => !L.includes(x));
  } edPick(N); });
  toast(quietG.length ? `已轉成音訊。${quietG.map(t => `「${t.name}」`).join('')}沒有聲音，所以略過` : W.length > 1 ? `已轉成 ${W.length} 軌音訊` : `已轉成音訊，放在「${trk(U.tr).name}」音軌`);
}
/* 停用的片段留在原位但不出聲 */
function edMute() { const S = edSel(); if (!edOk(S)) return; const v = S.some(([, a]) => !a.mu); edit(() => S.forEach(([, a]) => { if (v) a.mu = true; else delete a.mu; })); }
function edChop(step) { const S = edSel(); if (!edOk(S)) return; if (S.reduce((n, [, a]) => n + a.len / step, 0) > 512) return toast('會切出太多片段，請選少一點或切大段一點'); const N = []; edit(() => { for (const [t, a] of S) { N.push([t, a]); let c = a; const e = a.start + a.len; for (let x = (Math.floor(a.start / step + EPS) + 1) * step; x < e - EPS; x += step) { c = cutClip(t, c, x) || c; if (N.at(-1)[1] !== c) N.push([t, c]); } } edPick(N); }); toast(N.length > S.length ? `已切成 ${N.length} 段` : '片段太短，沒有可以切的地方'); }
function edSpeed(f) { const S = edSel(); if (!edOk(S)) return; edit(() => { const D = [...S].sort((x, y) => (x[1].start - y[1].start) * (f > 1 ? -1 : 1)), s0 = spanOf(S.map(x => x[1]))[0], keep = new Set(S.map(x => x[1].id)); for (const [, a] of D) { scaleClip(a, f, smpBeats(a.clip)); a.start = s0 + (a.start - s0) * f; } for (const [t, a] of S) { clearRange(t, a.start, a.start + a.len, keep); t.arr.sort((x, y) => x.start - y.start); } U.ns.clear(); fitRoll(); }); }
async function edTrans() {
  const S = edSel().filter(([t]) => t.inst?.type !== 'drum'); if (!S.length) return edSel().length ? toast('鼓組不能移調') : edOk(S); if (!edOk(S)) return;
  const r = await dlg(`<h3>移調</h3><div class="xb kd"><label class="kr3"><span>半音數（12 是一個八度，負數是往下）</span><input type="number" name="n" min="-24" max="24" step="1" value="12" class="w1"></label></div><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">移調</button></div>`), n = clamp(Math.round(+r?.f.get('n')) || 0, -24, 24); if (!n) return;
  edit(() => S.forEach(([, a]) => { const c = a.clip; if (c.sample) c.tr = clamp((c.tr || 0) + n, -24, 24); else c.notes.forEach(m => m.p = clamp(m.p + n, 0, 127)); }));
}
async function edNorm() {
  const S = edSel().filter(([, a]) => a.clip.sample); if (!S.length) return edSel().length ? toast('只有音訊片段可以調整到最大音量') : edOk(S); if (!edOk(S)) return; const W = [];
  if (!await edRun(S, async p => { for (const [i, [t, a]] of S.entries()) W.push((await renderClips(P, dryT(t), [{ ...a, fi: 0, fo: 0, clip: { ...a.clip, gain: 0 } }], { prog: p(i, S.length) })).peak); return true; })) return;
  edit(() => S.forEach(([, a], i) => { if (W[i] > -90) a.clip.gain = +clamp(-1 - W[i], -60, 24).toFixed(1); })); toast('已把最大音量調到 -1 dB');
}
async function edStrip() {
  const S = edSel().filter(([, a]) => a.clip.sample); if (!S.length) return edSel().length ? toast('只有音訊片段可以移除靜音') : edOk(S); if (!edOk(S)) return; const W = [];
  if (!await edRun(S, async p => { for (const [i, [t, a]] of S.entries()) { const r = await renderClips(P, dryT(t), [{ ...a, fi: 0, fo: 0 }], { prog: p(i, S.length) }); W.push(r); } return true; })) return;
  const pr = dlg(`<h3>移除靜音</h3><div class="xb kd"><p style="margin-top:0">安靜的地方會被剪掉，有聲音的段落各自變成一個片段，位置不變。</p><div class="kr3"><span>多小聲算靜音</span><select name="t">${opt([['-50', '-50 dB（只去掉幾乎無聲）'], ['-40', '-40 dB（一般）'], ['-30', '-30 dB（去掉較多）'], ['-20', '-20 dB（只留大聲的）']], '-40')}</select></div><div class="kr3"><span>安靜多久才切開</span><select name="g">${opt([['0.1', '0.1 秒'], ['0.25', '0.25 秒'], ['0.5', '0.5 秒'], ['1', '1 秒']], '0.25')}</select></div></div><div class="row"><output id="xL"></output><button type="button" data-a="dclose">取消</button><button class="on" value="ok">移除</button></div>`);
  const fm = $('#dlg form'), get = () => { const d = new FormData(fm); return W.map(r => loudParts(r.buf, clamp(+d.get('t') - r.gain, -90, -1), +d.get('g'))); }, show = () => { const n = get().reduce((q, x) => q + x.length, 0); $('#xL').textContent = n ? `會留下 ${n} 段` : '全部都算靜音，請降低門檻'; fm.querySelector('.row .on').disabled = !n; };
  fm.addEventListener('input', show); show(); if (!await pr) return; const R = get(); if (S.some(([t, a]) => !t.arr.includes(a))) return;
  edit(() => { const N = []; S.forEach(([t, a], i) => { const L = R[i]; if (!L.length) return; t.arr = t.arr.filter(x => x !== a); L.forEach(([s, e], k) => { const z = secAt(P, a.start), at = x => beatAt(P, z + x) - a.start; s = at(s); e = Math.min(a.len, at(e)); if (e - s < 1e-3) return; const x = { ...structuredClone(a), id: uid(), start: a.start + s, len: e - s, off: (a.off + s) % a.clip.len }; x.clip.id = uid(); if (s > EPS) x.fi = 0; if (e < a.len - EPS) x.fo = 0; t.arr.push(x); N.push([t, x]); }); t.arr.sort((x, y) => x.start - y.start); }); edPick(N); });
}
/* 時間範圍：有選取片段就用選取的頭尾，否則用循環範圍 */
const edSpan = () => { const S = edSel(); return S.length ? spanOf(S.map(x => x[1])) : [P.loop.start, P.loop.end]; };
const edTime = f => { if (eng.rec) return toast('錄音中，請先停止'); if (eng.playing) eng.stop(); edit(() => { f(); for (const m of P.marks) if (m.bpm || m.sig) m.t = Math.round(m.t * 8) / 8; }); };
function edLoop() { const S = edSel(); if (!edOk(S)) return; const [a, b] = edSpan(); if (b - a < .25) return; edit(() => Object.assign(P.loop, { start: a, end: b, on: true })); rBar(); }
async function edInsert() { const at = U.ins, S = barAt(P, at).s, r = await dlg(`<h3>插入空白</h3><div class="xb kd"><p style="margin-top:0">從第 ${n3(barF(P, at) + 1)} 小節開始插入，後面所有音軌的片段與自動化一起往後移。</p><label class="kr3"><span>幾個小節</span><input type="number" name="n" min="1" max="64" value="4" class="w1"></label></div><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">插入</button></div>`); if (!r) return; const n = clamp(Math.round(+r.f.get('n')) || 1, 1, 64); edTime(() => insTime(P, at, n * S, edHold)); toast(`已插入 ${n} 個空白小節`); }
function edMenu(x, y) {
  const S = edSel(), n = S.length, au = S.some(([, a]) => a.clip.sample), [a, b] = edSpan(), B = barAt(P, a).s, off = n && S.every(([, a]) => a.mu);
  menu(x, y, [...(n ? [{ h: n > 1 ? `選取的 ${n} 個片段` : '選取的片段' }, [off ? '啟用片段（0）' : '停用片段（0）', edMute], ['切成每小節一段', () => edChop(B)], ['切成每拍一段', () => edChop(1)], ['放慢一半', () => edSpeed(2)], ['加快一倍', () => edSpeed(.5)], ['移調…', edTrans], ...(au ? [['調整到最大音量', edNorm], ['移除靜音…', edStrip]] : []), ['設為循環範圍（Ctrl／⌘ + L）', edLoop], '-'] : []),
  { h: `所有音軌：${barsS(a, b)}` }, ['複製這段時間', () => { edTime(() => dupTime(P, a, b, edHold)); toast('已複製這段時間，後面的內容往後移'); }], ['刪除這段時間', () => { edTime(() => { delTime(P, a, b, edHold); U.ac.clear(); if (U.ref?.k === 'a') U.ref = null; U.ins = a; eng.sp = a; }); toast('已刪除這段時間，後面的內容往前移'); }], ['在插入點插入空白…', edInsert], ...(root.classList.contains('cb') ? ['-', [(P.alock === false ? '✓ ' : '') + '自動化跟著片段', () => A.alock()], [(AR.on ? '✓ ' : '') + '錄製自動化', () => A.arec()]] : [])]);
}

/* ───── 把 MIDI 效果寫回片段 ───── */
const hasFx = t => !!t?.mfx?.some(f => f.on);
async function bake() {
  const t = trk(U.tr); if (!hasFx(t)) return toast('這一軌沒有開啟中的 MIDI 效果'); const rt = RT(t.id); if (rt.rec || eng.rec) return toast('錄音中無法寫回，請先停止錄音');
  let ref = U.ref?.tr === t.id && clipOf() ? U.ref : rt.cur && t.clips[rt.cur.slot] ? { k: 's', tr: t.id, slot: rt.cur.slot } : t.clips[U.slot] ? { k: 's', tr: t.id, slot: U.slot } : null; const c = clipOf(ref);
  if (!c) return toast('請先點選要寫回的片段'); if (!c.notes.length) return toast('這個片段沒有音符');
  const others = t.clips.filter(Boolean).length + t.arr.length - 1, S = P.sig, ln = l => l % S ? l + ' 拍' : l / S + ' 小節', o = (v, n, on) => `<label class="o"><input type="radio" name="w" value="${v}" ${on ? 'checked' : ''}>${n}</label>`;
  const r = await dlg(`<h3>把 MIDI 效果寫回「${esc(c.name)}」</h3><fieldset><legend>寫到哪裡</legend>${o('one', others ? `這個片段，並關閉這一軌的 MIDI 效果（另外 ${others} 個片段也會失去效果）` : '這個片段，並關閉這一軌的 MIDI 效果', 1)}${others ? o('all', `這一軌全部 ${others + 1} 個片段，並關閉 MIDI 效果`) : ''}${o('new', '新音軌（原本的音軌不變）')}</fieldset><fieldset><legend>展開長度</legend><select name="n" id="bakeN" aria-label="展開長度">${[1, 2, 4, 8].filter(n => n === 1 || c.len * n <= 256).map(n => `<option value="${n}">${n} 輪（${ln(c.len * n)}）</option>`).join('')}</select><p style="margin:6px 0 0;color:var(--dim);line-height:1.5">琶音的循環和片段不等長，或用了隨機效果時，展開多輪能保留更多變化。</p></fieldset><div class="row"><button type="button" data-a="dclose">取消</button><button class="on" value="ok">寫回</button></div>`);
  if (!r) return; const w = r.f.get('w'), n = +r.f.get('n'); if (clipOf(ref) !== c) return toast('片段已變更，請再試一次'); let count = 0;
  const run = (x, a) => { const k = x.len * n > 256 ? 1 : n, b = bakeClip(eng, t, x, k, !a || a.len > x.len * k + EPS); count += b.notes.length; return b; };
  edit(() => {
    U.ns.clear(); const one = q => { if (q.k === 's') t.clips[q.slot] = run(t.clips[q.slot]); else { const a = t.arr.find(a => a.id === q.id); a.clip = run(a.clip, a); } };
    if (w === 'new') {
      const a = ref.k === 'a' && t.arr.find(a => a.id === ref.id), b = run(c, a), m = structuredClone(t); Object.assign(m, { id: uid(), name: t.name + ' 寫回', mfx: [], arm: false, clips: P.scenes.map(() => null), arr: [] }); P.tracks.splice(P.tracks.indexOf(t) + 1, 0, m);
      if (a) { const na = { ...a, id: uid(), clip: b }; m.arr.push(na); pickArr(m, na.id); } else { m.clips[ref.slot] = b; U.tr = m.id; U.slot = ref.slot; U.ref = { ...ref, tr: m.id }; } autoIds(m);
    } else { if (w === 'all') { t.clips.forEach((x, i) => x?.notes && one({ k: 's', slot: i })); t.arr.forEach(a => one({ k: 'a', id: a.id })); } else one(ref); t.mfx.forEach(f => f.on = false); U.ref = ref; if (ref.k === 's') U.slot = ref.slot; }
    U.det = 'clip'; U.min = false; fitRoll();
  }); toast(`已寫回 ${count} 個音符`);
}

/* ───── 匯出 ───── */
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
/* 只打包、不壓縮的 ZIP。一次讀一小塊來算檢查碼，大檔案才不會佔滿記憶體 */
async function zipAll(L, prog) {
  const H = [], C = []; let at = 0, all = 0, k = 0; for (const [, b] of L) all += b.size; if (all > 4e9) throw new Error('檔案太大，請縮短範圍或改用 MP3');
  for (const [name, blob] of L) {
    const nm = new TextEncoder().encode(name); let c = ~0; for (let i = 0; i < blob.size; i += 4194304) { const d = new Uint8Array(await blob.slice(i, i + 4194304).arrayBuffer()); for (let j = 0; j < d.length; j++) c = crcT[(c ^ d[j]) & 255] ^ c >>> 8; k += d.length; if (prog && prog(k / all) === false) throw new Error('abort'); } c = ~c >>> 0;
    const h = ctr => { const v = new DataView(new ArrayBuffer(ctr ? 46 : 30)); let o = 0; const w2 = x => { v.setUint16(o, x, true); o += 2; }, w4 = x => { v.setUint32(o, x, true); o += 4; }; w4(ctr ? 0x02014b50 : 0x04034b50); if (ctr) w2(20); w2(20); w2(0x800); w2(0); w2(0); w2(0x5a21); w4(c); w4(blob.size); w4(blob.size); w2(nm.length); w2(0); if (ctr) { o = 42; w4(at); } return v; };
    H.push(h(0), nm, blob); C.push(h(1), nm); at += 30 + nm.length + blob.size;
  }
  const E = new DataView(new ArrayBuffer(22)), cs = C.reduce((n, x) => n + x.byteLength, 0); E.setUint32(0, 0x06054b50, true); E.setUint16(8, L.length, true); E.setUint16(10, L.length, true); E.setUint32(12, cs, true); E.setUint32(16, at, true); return new Blob([...H, ...C, E], { type: 'application/zip' });
}
const zip = (name, blob) => zipAll([[name, blob]]);
let lameP; const lame = () => lameP ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/lame.js'; s.onload = ok; s.onerror = () => { lameP = null; no(new Error('MP3 編碼器載入失敗，請改用 WAV')); }; document.head.append(s); });
async function toMp3(b, kbps, prog, ab) { await lame(); const L = b.getChannelData(0), R = b.getChannelData(1), n = b.length, e = new lamejs.Mp3Encoder(2, b.sampleRate, kbps), out = [], B = 1152 * 40; for (let i = 0; i < n; i += B) { const m = Math.min(B, n - i), l = new Int16Array(m), r = new Int16Array(m); for (let k = 0; k < m; k++) { l[k] = clamp(L[i + k], -1, 1) * 32767; r[k] = clamp(R[i + k], -1, 1) * 32767; } out.push(new Uint8Array(e.encodeBuffer(l, r))); prog(i / n); await new Promise(q => setTimeout(q)); if (ab?.on) throw new Error('abort'); } out.push(new Uint8Array(e.flush())); return new Blob(out, { type: 'audio/mpeg' }); }
async function saveFile(name, blob) {
  if (window.DESK) { try { const r = DESK.saveBlob ? await DESK.saveBlob(name, blob) : await DESK.save(name, await blob.arrayBuffer()); toast(r.canceled ? '已取消儲存' : r.error ? '無法儲存檔案：' + r.error : '已儲存 ' + r.name); } catch (e) { toast('無法儲存檔案：' + e.message); } return; }
  if (window.claude?.use) { if (!DL) { toast('這個檢視無法下載檔案，請登入後在瀏覽器開啟此頁'); return; } if (/\.(wav|mid|musicxml)$/.test(name)) { blob = await zip(name, blob); name += '.zip'; } try { await DL.save({ filename: name, data: blob }); toast('已儲存 ' + name); } catch (e) { toast(e.code === 'declined' ? '已取消儲存' : '無法儲存檔案：' + (e.message || e.code)); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); toast('已儲存 ' + name);
}
const b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
/* 專案檔：專案內容加上用到的匯入音檔 */
async function packP(p) { const s = {}; for (const id of usedSamples(p)) { const x = SAMPLES.get(id) || await db('samples', 'readonly', o => o.get(id)); if (x?.bytes) s[id] = { name: x.name, b64: b64(x.bytes) }; } return new Blob([JSON.stringify({ app: 'webdaw', project: p, samples: s })], { type: 'application/json' }); }
/* 不開啟，直接把專案檔存進這台裝置。已經有同名的就不動它 */
async function keepP(text) { const j = JSON.parse(text), n = j.project?.name; if (j.app !== 'webdaw' || !n || !j.project.tracks?.length) throw Error('bad'); if (await db('projects', 'readonly', s => s.get(n))) return false; for (const id in j.samples) { const s = j.samples[id]; if (await db('samples', 'readwrite', o => o.put({ name: s.name, bytes: Uint8Array.from(atob(s.b64), c => c.charCodeAt(0)).buffer }, id)) == null) throw Error('full'); } if (await db('projects', 'readwrite', s => s.put(JSON.stringify(j.project), n)) == null) throw Error('full'); atSet(n); return true; }
/* 全部場景依序：把每個場景的片段排成一條臨時的編曲，之後各種格式都照編曲處理 */
function sceneSong() { const Q = structuredClone(P); Q.marks = []; for (const t of Q.tracks) { t.arr = []; t.auto = {}; } let at = 0; P.scenes.forEach((_, i) => { const len = Math.max(0, ...P.tracks.map(t => t.clips[i]?.len || 0)); if (len) Q.tracks.forEach(t => { const c = t.clips[i]; if (c) t.arr.push({ id: uid(), start: at, len, off: 0, clip: c }); }); at += len; }); return { Q, end: at }; }
/* 等待畫面：真正的進度、可以取消，旁邊是織布的 Ori。ab.on 為 true 就是使用者按了取消 */
function busyDlg(title, msg) {
  const d = $('#dlg'), ab = { on: false }; let end = false; d.innerHTML = `<h3>${title}</h3><div class="wt">${Ori.html('work', 'pan')}<div><p id="xp" role="status">${msg}</p><progress id="xg" max="1" value="0"></progress></div></div><div class="row"><button type="button" data-a="dclose">取消</button></div>`; d.oncancel = null;
  d.onclose = () => { if (!end && !ab.on) { ab.on = true; ab.stop?.(); toast('已取消'); } }; if (!d.open) d.showModal();
  return { ab, say(t, v) { if (ab.on || end) return; const p = $('#xp'), g = $('#xg'); if (p) { p.textContent = t; g.value = v; } }, close: () => new Promise(q => { end = true; if (!d.open) return q(); d.onclose = q; d.close(); }) };
}
/* 只留一條音軌的專案，用來算分軌。音量、聲像和自動化都保留；fx 為 true 時再加上這一軌、所屬群組與傳送效果。主控的效果不算進去，各軌疊起來才會等於混音 */
function stemP(Q, t, fx) {
  const cut = o => { const c = structuredClone({ ...o, takes: [] }); Object.assign(c, { mute: false, solo: false, arm: false }); if (!fx) { c.fx = []; if (c.sends) c.sends = c.sends.map(() => 0); const A = a => a && Object.fromEntries(Object.entries(a).filter(([k]) => !k.startsWith('fx:') && k !== 'sa' && k !== 'sb')); c.auto = A(c.auto) || {}; for (const x of c.arr || []) if (x.clip.auto) x.clip.auto = A(x.clip.auto); for (const x of c.clips || []) if (x?.auto) x.auto = A(x.auto); } return c; };
  const c = cut(t), g = grpOf(Q, t), G = g ? [cut(g)] : [], rt = fx ? Q.returns : [], lk = new Set(); for (const w of [c, ...G, ...rt]) for (const f of w.fx) { const L = f.on && lkOf(Q, t, f); if (L && L.id !== t.id) lk.add(L.id); }
  return { ...Q, tracks: [c, ...Q.tracks.filter(x => lk.has(x.id)).map(x => { const y = structuredClone({ ...x, takes: [], mute: true, solo: false, sends: x.sends?.map(() => 0) }); delete y.grp; return y; })], groups: G, returns: rt, master: { ...Q.master, vol: 0, pan: 0, mute: false, fx: [], auto: {} } };
}
/* 會匯出的音軌：這個範圍裡有片段，而且沒有靜音 */
const stemT = ({ a, b, sc, Q }) => Q.tracks.filter(t => !t.mute && !grpOf(Q, t)?.mute && t.vol > -60 && (sc != null ? t.clips[sc] : t.arr.some(x => !x.mu && x.start < b - EPS && x.start + x.len > a + EPS)));
async function doStems(R, { f, fx, xq, name }) {
  const { a, b, sc, Q } = R, T1 = stemT(R), sr = f === 'mp3' ? xq.sr3 : xq.srw, L = [], loud = [], W = busyDlg('正在匯出分軌…', '每一軌會分開計算，請保持此頁開啟。'); eng.stop();
  try {
    await loadSamples(); const mk = sc != null && varT(Q) ? { ...Q, marks: [] } : Q, tail = Math.max(2.5, fullTail(new OfflineAudioContext(1, 1, sr), T1)), n = Math.ceil((secAt(mk, b) - secAt(mk, a) + tail + .06) * sr);
    for (const [i, t] of T1.entries()) {
      const nm = tx(t.name), P1 = `${i + 1}/${T1.length} ${nm}：`, at = v => (i + v) / T1.length; if (W.ab.on) throw new Error('abort');
      let buf = await renderBuf(stemP(Q, t, fx), a, b, { scene: sc, sr, dry: true, tail, ab: W.ab, prog: p => W.say(`${P1}${tx('混音')} ${Math.round(p * 100)}%`, at(p * (f === 'mp3' ? .6 : .9))) });
      /* 每一軌補到同樣的長度，放進別的軟體時才會對齊 */
      let ch = [0, 1].map(c => { const s = buf.getChannelData(c); if (s.length === n) return s; const o = new Float32Array(n); o.set(s.length > n ? s.subarray(0, n) : s); return o; }), pk = 0; for (const d of ch) for (let k = 0; k < n; k++) { const v = Math.abs(d[k]); if (v > pk) pk = v; } if (pk > 1 && !(f === 'wav' && xq.bits === 32)) loud.push(nm); buf = null; if (W.ab.on) throw new Error('abort');
      const blob = f === 'wav' ? new Blob([encodeWav(ch, sr, xq.bits)], { type: 'audio/wav' }) : await toMp3({ getChannelData: c => ch[c], length: n, sampleRate: sr }, xq.kbps, p => W.say(`${P1}${tx('編碼 MP3')} ${Math.round(p * 100)}%`, at(.6 + p * .4)), W.ab); ch = null;
      L.push([`${String(i + 1).padStart(2, '0')} ${nm.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').slice(0, 60)}.${f}`, blob]); await new Promise(q => setTimeout(q));
    }
    const z = await zipAll(L, p => { W.say('正在打包 ZIP…', p); return !W.ab.on; }); if (W.ab.on) throw new Error('abort'); await W.close();
    const go = await dlg(`<h3>分軌已經準備好</h3><div class="wt">${Ori.html('done', 'pan')}<div><p style="margin:0">${L.length} 軌，${(z.size / 1048576).toFixed(1)} MB</p><p>每個檔案的起點和長度都相同，全部從同一個位置放進別的軟體就會對齊。</p></div></div>${loud.length ? `<p class="bad">${esc(loud.join('、'))}：音量超過 0 dB 的部分會破音。請調小這幾軌的音量，或改用 32 位元浮點 WAV。</p>` : ''}<div class="row"><button type="button" data-a="dclose">關閉</button><button class="on" value="ok">下載</button></div>`); if (go) await saveFile(`${name} ${tx('分軌')}.zip`, z);
  } catch (e) { if (e.message !== 'abort') { await W.close(); toast('匯出失敗：' + tx(e.message), 5000); } }
}
/* 量測響度並用白話說明；只提供建議，不改作品 */
async function loudDlg(buf) {
  const W = busyDlg('響度檢查', '正在量測…'); let r = null; try { r = await loudness([0, 1].map(c => buf.getChannelData(c)), buf.sampleRate, async p => { W.say(`正在量測 ${Math.round(p * 100)}%`, p); await new Promise(z => setTimeout(z)); return !W.ab.on; }); } catch (e) { await W.close(); toast('無法量測響度'); return; } if (!r) return; await W.close();
  const n = v => v === -Infinity || v < -99 ? '—' : v.toFixed(1).replace('-', '−'); await dlg(`<h3>響度檢查</h3><dl class="lu"><div><dt>整體響度</dt><dd><b data-notx>${n(r.lufs)}</b> LUFS</dd></div><div><dt>真實峰值</dt><dd><b data-notx>${n(r.tp)}</b> dBTP</dd></div></dl><div class="lus">${loudSay(r).map(x => `<p>${x}</p>`).join('')}</div><p>Spotify 以 −14 LUFS 播放，建議真實峰值低於 −1 dBTP；比 −14 大聲時，建議低於 −2。其他串流平台的標準不一，大多也會自動調整音量。這裡只提供建議，不會改動您的作品。</p><div class="row"><button class="on" value="ok">關閉</button></div>`); return r;
}
async function doLoud({ a, b, sc, Q }) {
  eng.stop(); const W = busyDlg('響度檢查', '先把這個範圍的混音算出來。'); try { await loadSamples(); const buf = await renderBuf(Q, a, b, { scene: sc, sr: 44100, ab: W.ab, prog: p => W.say(`混音 ${Math.round(p * 100)}%`, p) }); if (W.ab.on) return; await W.close(); await loudDlg(buf); } catch (e) { if (e.message !== 'abort') { await W.close(); toast('無法量測響度'); } }
}
async function doExport() {
  let xq = { kbps: 192, sr3: 44100, srw: 44100, bits: 16, sf: kvTouch ? 'mp3' : 'wav', sx: true }; try { Object.assign(xq, JSON.parse(ls.get('exq') || '{}')); } catch { }
  const hasA = P.tracks.some(t => t.arr.length), scL = P.scenes.map((_, i) => Math.max(0, ...P.tracks.map(t => t.clips[i]?.len || 0))), hasS = scL.some(Boolean), nS = scL.filter(Boolean).length, sc0 = scL[U.slot] ? U.slot : scL.findIndex(Boolean), end = songEnd(), nb = Math.max(1, Math.ceil(barF(P, end) - EPS)), sel = arrSel().map(x => x[1]), selR = [Math.min(...sel.map(a => a.start)), Math.max(...sel.map(a => a.start + a.len))];
  const at = b => { const q = barAt(P, b); return `${q.n + 1}.${+(q.beat + 1).toFixed(2)}`; }, rng = (a, b) => [a, b].map(x => barF(P, x)).every(x => Math.abs(x - Math.round(x)) < .001) ? `第 ${Math.round(barF(P, a)) + 1} 到 ${Math.round(barF(P, b))} 小節` : `${at(a)} 到 ${at(b)}`;
  const F = [['json', '專案檔（含匯入的音檔）'], ['mp3', 'MP3（檔案小，適合分享）'], ['wav', 'WAV（無損，適合再加工）'], ['stem', '分軌（每一軌一個檔案，包成 ZIP）'], ['mid', 'MIDI（原始音符，不含 MIDI 效果）'], ['musicxml', '樂譜 MusicXML（可用 MuseScore 開啟）']], f0 = !hasA && !hasS ? 'json' : F.some(x => x[0] === ls.get('exf')) ? ls.get('exf') : 'mp3', r0 = hasA ? 'all' : 'scene';
  const row = (v, n, ok, sub = '', more = '') => `<div class="xr"><label class="o"><input type="radio" name="r" value="${v}" ${ok ? v === r0 ? 'checked' : '' : 'disabled'}><span>${n}</span></label>${sub ? `<small>${sub}</small>` : ''}${more}</div>`;
  const pr = dlg(`<h3>匯出</h3><div class="xb"><fieldset><legend>格式</legend>${F.map(([v, n]) => `<label class="o"><input type="radio" name="f" value="${v}" ${v === f0 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
  <fieldset id="xR"><legend>範圍</legend>${row('all', '整首編曲', hasA, hasA ? rng(0, barT(P, nb)) : '')}${sel.length ? row('sel', '選取的編曲片段', true, rng(...selR)) : ''}${row('loop', '編曲循環範圍', hasA, rng(P.loop.start, P.loop.end))}${row('bars', '自訂小節', hasA, '', `<span class="xn"><input id="xA" name="ba" type="number" min="1" max="${nb}" value="1" aria-label="開始小節" ${hasA ? '' : 'disabled'}> – <input id="xZ" name="bz" type="number" min="1" max="${nb}" value="${nb}" aria-label="結束小節" ${hasA ? '' : 'disabled'}> 小節</span>`)}
  ${row('scene', '單一場景', hasS, '', `<select id="xS" name="sc" aria-label="場景" ${hasS ? '' : 'disabled'}>${P.scenes.map((x, i) => `<option value="${i}" ${i === sc0 ? 'selected' : ''} ${scL[i] ? '' : 'disabled'}>${esc(x.name || String(i + 1))}${scL[i] ? '' : '（空）'}</option>`).join('')}</select>`)}${row('scenes', '全部場景依序', hasS, hasS ? `${nS} 個場景` : '')}
  ${hasA && hasS ? '' : `<p>${!hasA && !hasS ? '專案裡還沒有片段，目前只能匯出專案檔。' : hasA ? 'Session 裡還沒有片段，所以不能選場景。' : '編曲裡還沒有片段，所以只能選場景。把片段拖到編曲後，就能選編曲範圍。'}</p>`}</fieldset>
  <fieldset id="xT"><legend>分軌</legend><div class="sets"><label for="xqF">檔案格式</label><select id="xqF" name="sf">${opt([['wav', 'WAV'], ['mp3', 'MP3（檔案小）']], xq.sf)}</select></div><label class="o"><input type="checkbox" name="sx" ${xq.sx ? 'checked' : ''}><span>包含音軌效果</span></label><p id="xTn"></p><p>包含這一軌、所屬群組和傳送的效果，不含主控的效果。不勾選時只保留音量、聲像與自動化。已靜音的音軌不會匯出。</p></fieldset>
  <fieldset id="xQ"><legend>音質</legend><div class="sets"><label for="xqB" class="q3">位元率</label><select id="xqB" name="kbps" class="q3">${opt([[320, '320 kbps（最好）'], [256, '256 kbps'], [192, '192 kbps（標準）'], [160, '160 kbps'], [128, '128 kbps（檔案較小）'], [96, '96 kbps']], xq.kbps)}</select><label for="xqR3" class="q3">取樣率</label><select id="xqR3" name="sr3" class="q3">${opt([[48000, '48 kHz（影片常用）'], [44100, '44.1 kHz（標準）'], [32000, '32 kHz']], xq.sr3)}</select><label for="xqR" class="qw">取樣率</label><select id="xqR" name="srw" class="qw">${opt([[96000, '96 kHz'], [88200, '88.2 kHz'], [48000, '48 kHz（影片常用）'], [44100, '44.1 kHz（標準）']], xq.srw)}</select><label for="xqD" class="qw">位元深度</label><select id="xqD" name="bits" class="qw">${opt([[32, '32 位元浮點（保留最多細節）'], [24, '24 位元'], [16, '16 位元（標準）']], xq.bits)}</select></div>${window.claude?.use ? '<p class="qw">網頁版的平台不允許直接儲存 .wav，所以會包成 .zip，解壓縮後就是 WAV。用本機版匯出可以直接存成 .wav。</p>' : ''}</fieldset>
  <p id="xJ">專案檔會保存整個專案，不需要選範圍。</p><fieldset id="xmlO"><legend>樂譜選項</legend><div class="sets"><label for="xmlG">節奏對齊</label><select id="xmlG" name="grid">${opt([['auto', '自動（十六分與三連音）'], ['16', '十六分音符'], ['8', '八分音符']], 'auto')}</select><label for="xmlK">調號</label><select id="xmlK" name="key">${opt([['auto', '自動判斷'], ['0', 'C 大調／A 小調'], ['1', 'G 大調／E 小調'], ['2', 'D 大調／B 小調'], ['3', 'A 大調／F♯ 小調'], ['4', 'E 大調／C♯ 小調'], ['5', 'B 大調／G♯ 小調'], ['6', 'F♯ 大調／D♯ 小調'], ['-1', 'F 大調／D 小調'], ['-2', 'B♭ 大調／G 小調'], ['-3', 'E♭ 大調／C 小調'], ['-4', 'A♭ 大調／F 小調'], ['-5', 'D♭ 大調／B♭ 小調']], 'auto')}</select></div><p>包含沒有靜音的 MIDI 音軌。音訊軌無法變成樂譜，琶音器等 MIDI 效果要先「寫回片段」才會列入。</p></fieldset></div><div class="row"><output id="xL"></output><button value="lufs" id="xU">檢查響度</button><button type="button" data-a="dclose">取消</button><button class="on" value="ok">匯出</button></div>`);
  /* 依表單算出 { a, b, sc, Q }：Q 是要匯出的專案 */
  const fm = $('#dlg form'), pick = () => { const d = new FormData(fm), g = d.get('r'), c = v => clamp(Math.round(+v) || 1, 1, nb); if (!g) return null; if (g === 'all') return { a: 0, b: end, sc: null, Q: P }; if (g === 'sel') return { a: selR[0], b: selR[1], sc: null, Q: P }; if (g === 'loop') return { a: P.loop.start, b: P.loop.end, sc: null, Q: P }; if (g === 'bars') { const x = c(d.get('ba')), z = c(d.get('bz')); return { a: barT(P, Math.min(x, z) - 1), b: barT(P, Math.max(x, z)), sc: null, Q: P }; } if (g === 'scene') return { a: 0, b: scL[+d.get('sc')], sc: +d.get('sc'), Q: P }; const { Q, end: z } = sceneSong(); return { a: 0, b: z, sc: null, Q }; };
  const show = e => { const own = { xA: 'bars', xZ: 'bars', xS: 'scene' }[e?.target.id]; if (own) fm.querySelector(`[name=r][value=${own}]`).checked = true; const j = fm.querySelector('[name=f]:checked').value === 'json', x = !j && pick(), s = x ? Math.round(x.sc == null ? secAt(x.Q, x.b) - secAt(x.Q, x.a) : (x.b - x.a) * 60 / P.bpm) : 0; const f1 = fm.querySelector('[name=f]:checked').value, st = f1 === 'stem', fv = st ? $('#xqF').value : f1, sn = st && x ? stemT(x).length : 0, V = k => +fm.querySelector(`[name=${k}]`).value, mb = (st ? sn : 1) * (fv === 'mp3' ? V('kbps') * 125 * (s + 2.5) : fv === 'wav' ? V('srw') * V('bits') / 4 * (s + 2.5) : 0); fm.dataset.aq = /^(mp3|wav)$/.test(fv) ? fv : ''; if (st) $('#xTn').textContent = sn ? `會匯出 ${sn} 軌${mb > 3e8 && fv === 'wav' ? '。檔案很大，手機建議改用 MP3' : ''}` : '這個範圍沒有可以匯出的音軌'; $('#xU').disabled = !pick(); $('#xL').textContent = x ? `長度約 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${mb ? `，約 ${(mb / 1048576).toFixed(1)} MB` : ''}` : ''; fm.querySelector('.row .on').disabled = !j && !x || st && !sn; };
  fm.addEventListener('input', show); fm.addEventListener('focusin', e => /^x[AZS]$/.test(e.target.id) && show(e)); show();
  const r = await pr; if (!r) return; const f = r.f.get('f'), name = tx(P.name).replace(/[\\/:*?"<>|]/g, '_'); for (const k in xq) if (k === 'sx') xq.sx = !!r.f.get('sx'); else if (k === 'sf') xq.sf = r.f.get('sf') || xq.sf; else xq[k] = +r.f.get(k) || xq[k]; ls.set('exq', JSON.stringify(xq)); if (r.v === 'lufs') { const R = pick(); return R && doLoud(R); } ls.set('exf', f);
  if (f === 'json') { await loadSamples(); const n = lostN(), o = await saveFile(name + (window.claude?.use ? '.json' : '.loomtone'), await packP(P)); if (n) toast(`有 ${n} 段錄音或音檔找不到聲音，沒有包進專案檔`, 7000); return o; }
  const R = pick(); if (!R) return; const { a, b, sc, Q } = R;
  if (f === 'stem') return doStems(R, { f: xq.sf, fx: xq.sx, xq, name });
  if (f === 'mid') { const m = renderMidi(Q, a, b, sc); return m ? saveFile(name + '.mid', m) : toast('這個範圍沒有 MIDI 音符'); }
  if (f === 'musicxml') { const r2 = renderXml(Q, { a, b, sc, grid: r.f.get('grid'), key: r.f.get('key') }); return r2.parts ? saveFile(name + '.musicxml', new Blob([r2.xml], { type: 'application/vnd.recordare.musicxml+xml' })) : toast('這個範圍沒有可以寫成樂譜的 MIDI 音符'); }
  eng.stop(); const W = busyDlg('正在算混音…', '依歌曲長度需要數秒到數十秒，請保持此頁開啟。'), k1 = f === 'mp3' ? .5 : 1;
  try { await loadSamples(); const buf = await renderBuf(Q, a, b, { scene: sc, sr: f === 'mp3' ? xq.sr3 : xq.srw, ab: W.ab, prog: p => W.say(`混音 ${Math.round(p * 100)}%`, p * k1) }), blob = f === 'wav' ? new Blob([encodeWav([buf.getChannelData(0), buf.getChannelData(1)], buf.sampleRate, xq.bits)], { type: 'audio/wav' }) : await toMp3(buf, xq.kbps, p => W.say(`編碼 MP3：${Math.round(p * 100)}%`, .5 + p / 2), W.ab); if (W.ab.on) return; await W.close(); const src = URL.createObjectURL(blob);
    for (;;) { const go = await dlg(`<h3>混音完成</h3><div class="wt">${Ori.html('done', 'pan')}<div><p style="margin:0">${esc(name)}.${f}，${(blob.size / 1048576).toFixed(1)} MB</p><p>${f === 'mp3' ? `${xq.kbps} kbps・${xq.sr3 / 1000} kHz` : `${xq.srw / 1000} kHz・${xq.bits} 位元`}</p></div></div><audio controls style="width:100%" src="${src}"></audio><div class="row"><button value="lufs">檢查響度</button><button type="button" data-a="dclose">關閉</button><button class="on" value="ok">下載</button></div>`); if (go?.v === 'lufs') { await loudDlg(buf); continue; } if (go) await saveFile(name + '.' + f, blob); break; }
    setTimeout(() => URL.revokeObjectURL(src), 3e4);
  } catch (e) { if (e.message !== 'abort') { await W.close(); toast('匯出失敗：' + e.message); } }
}

/* ───── 專案 ───── */
/* 記住剛開啟或剛儲存時的樣子，沒有改過就不用問要不要儲存 */
const mark = () => { const s = JSON.stringify(P); let h = 5381; for (let i = 0; i < s.length; i++) h = h * 33 + s.charCodeAt(i) | 0; return s.length + '.' + h; }, setClean = () => ls.set('clean', mark());
const DEMOS = [['night', '午夜環島', '電子舞曲，每分鐘 118 拍，D 小調'], ['rock', '黎明前的月台', '日式搖滾，每分鐘 184 拍，D 大調'], ['symph', '群山與長風', '交響樂，每分鐘 72 到 134 拍，C 小調轉 C 大調'], ['ballad', '雨停以後', '抒情慢歌，每分鐘 72 拍，F 大調']], DEMOF = { rock: rockProject, symph: symphonyProject, ballad: balladProject };
/* 目前內容裡，還沒有存進專案的錄音與音檔 */
async function unsaved() {
  let S = new Set(); try { const k = ls.get('pkey'), j = k && await db('projects', 'readonly', s => s.get(k)); if (j) S = usedSamples(JSON.parse(j)); } catch { } const O = new Map();
  for (const t of P.tracks) for (const c of [...t.clips, ...t.arr.map(a => a.clip), ...(t.takes || []).map(k => k.clip)]) if (c?.sample && !isBuilt(c.sample) && !S.has(c.sample) && !O.has(c.sample)) O.set(c.sample, { t: t.name, n: c.name, s: SAMPLES.get(c.sample)?.buf?.duration || 0 }); return [...O.values()];
}
const uRow = L => L.length ? `<p>還沒有儲存的錄音與音檔：</p><ul class="uls" data-notx>${L.slice(0, 5).map(x => `<li><span>${esc(tx(x.t))}${x.n && x.n !== x.t ? `：${esc(tx(x.n))}` : ''}</span><small>${Math.floor(x.s / 60)}:${String(Math.round(x.s % 60)).padStart(2, '0')}</small></li>`).join('')}</ul>${L.length > 5 ? `<p>另外還有 ${L.length - 5} 段</p>` : ''}` : '';
/* 沒有儲存的內容先留一份，之後可以救回。留不下來就再確認一次 */
const stash = async () => { await flush(true); if (await Keep.stash({ name: P.name, key: ls.get('pkey') || '', p: JSON.stringify(P), n: (await unsaved()).length })) { lsProj(); return true; } return sure('沒有辦法留下備份', '這台裝置的空間不足。繼續之後，還沒有儲存的內容會不見。', '仍然繼續'); };
const leave = async () => {
  if (recOn()) eng.stop(); if (ls.get('clean') === mark()) return true;
  const r = await dlg(`<h3>要先儲存目前的專案嗎？</h3><p>「${esc(tx(P.name))}」有還沒儲存的變更，開啟別的專案後會被取代。</p>${uRow(await unsaved())}<p>選「不儲存」時，目前的內容會先留在「可以救回的版本」。</p><div class="row"><button type="button" data-a="dclose">取消</button><button value="no">不儲存</button><button class="on" value="save">儲存後繼續</button></div>`);
  return !!r && (r.v === 'save' ? !!await A.saveas() : await stash());
};
/* 首頁與編曲頁：網址 #studio 是編曲頁，其他是首頁，瀏覽器的上一頁也能切換 */
const go = h => { const v = h ? '#home' : '#studio'; if (location.hash === v) showHome(h); else { location.hash = v; showHome(h); } };
/* 開始編曲的過場：編曲頁先在底下畫好，首頁再從中間分開滑出。過場中就能操作編曲頁 */
let outA = [];
const outEnd = () => { outA.forEach(a => a.cancel()); outA = []; const e = $('#home'); e.classList.remove('out'); e.inert = false; };
function openStage() {
  const e = $('#home'); if (!U.home || DAPP || matchMedia('(prefers-reduced-motion: reduce)').matches) return go(false); outEnd(); const y = e.scrollTop; e.classList.add('out'); e.inert = true; go(false); e.scrollTop = y;
  const v = innerWidth <= 760, mv = (q, to) => { const a = e.querySelector(q).animate([{ transform: 'none' }, { transform: to }], { duration: 520, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'both' }); a.pause(); return a; };
  const A1 = outA = [mv('.hl', v ? 'translateY(100vh)' : 'translateX(-101%)'), mv('.art', v ? 'translateY(-101%)' : 'translateX(101%)'), mv('.ftw', 'translateY(100vh)')];
  /* 等編曲頁畫完再起步，第一格才不會頓 */
  requestAnimationFrame(() => requestAnimationFrame(() => { if (outA !== A1) return; A1.forEach(a => a.play()); Promise.all(A1.map(a => a.finished)).then(() => outA === A1 && outEnd(), () => { }); }));
}
function showHome(h) {
  Get.show(h && location.hash === '#download');
  if (h) outEnd();
  if (U.home === h) { if (h) { rHome(); $('#home').inert = Get.on; $('#get').inert = !Get.on; Weave.run(!Get.on); } return; } U.home = h; if (h) { Tour.end(); if (eng.playing) eng.stop(); if (MON.size) { MON.clear(); micSync(); renderAll(); } pvStop(); endAud(); closeMenu(); closeProj(); for (const id in FPS) fpShut(id); [...held.keys()].forEach(off); flush(); } document.documentElement.toggleAttribute('data-studio', !h);
  for (const e of document.body.children) if (!/^(home|toast|dlg)$/.test(e.id) && !e.matches('script,input')) e.inert = h; if (Get.on) $('#home').inert = true; $('#get').inert = !Get.on; Weave.run(h && !Get.on); if (h) { rHome(); lsProj(); } else drawAll();
}
let homeP = [];
/* 可收合的說明，展開與否記在瀏覽器裡 */
const fold = (k, t, body) => `<details data-fold="${k}" ${ls.get('fold.' + k) === '1' ? 'open' : ''}><summary>${t}</summary>${body}</details>`;
document.addEventListener('toggle', e => { const k = e.target.dataset?.fold; if (k) ls.set('fold.' + k, e.target.open ? '1' : '0'); }, true);
let advK = clamp(+ls.get('advc') || 0, 0, ADV.length - 1); const advO = new Set();
document.addEventListener('toggle', e => { const i = e.target.dataset?.adv; if (i != null) advO[e.target.open ? 'add' : 'delete'](advK + '/' + i); }, true);
/* 教學切到某一步前，先打開對應的畫面。只改變選取與顯示，不動作品內容 */
const tourTr = k => { const T1 = P.tracks, has = t => t.clips.some(Boolean) || t.arr.length, m = t => t.type === 'midi' && t.inst.type !== 'drum'; return { any: () => T1.find(t => t.id === U.tr) || T1.find(m) || T1[0], mid: () => T1.find(t => t.id === U.tr && m(t)) || T1.find(t => m(t) && has(t)) || T1.find(m), syn: () => T1.find(t => t.inst?.type === 'synth'), drum: () => T1.find(t => t.inst?.type === 'drum'), audio: () => T1.find(t => t.type === 'audio' && has(t)) || T1.find(t => t.type === 'audio'), ret: () => P.returns[0], master: () => P.master }[k](); };
const tourQ = (q, n) => { const e = $('#q'); if (!e || (U.q || '') === q) return; e.value = q; U.q = q; rBrowser(); $('#list').scrollTop = 0; const x = q && [...document.querySelectorAll('#list .it')].find(x => x.querySelector('span').textContent === q || x.querySelector('span').textContent === n); if (x) { x.dataset.tq = ''; x.scrollIntoView({ block: 'nearest' }); } };
const tourApi = { clr() { if (this.q) { this.q = 0; tourQ(''); } }, shut() { if (this.b && U.br) A.br(); this.b = 0; }, end() { this.clr(); this.shut(); moreShut(); }, set(o) {
  if (o.view && (U.view !== o.view || isPh() && !o.det)) A.view({ dataset: { v: o.view } }); else if (isPh() && !o.det && !o.cat && !o.q && (U.br || !U.min)) { U.min = true; if (U.br) A.br(); rDetail(); } root.classList.toggle('bo', !!o.more && CBQ.matches); if (!o.q) this.clr(); if (!o.q && !o.cat) { if (U.br && innerWidth <= 820) this.b = 1; this.shut(); } const t = o.tr && tourTr(o.tr);
  if (t && o.clip) { const i = t.clips.findIndex(Boolean); U.min = false; if (i >= 0) selSlot(t, i, true); else { U.tr = t.id; U.det = 'clip'; } rDetail(); } else if (t && U.tr !== t.id) { U.tr = t.id; U.ref = null; rSession(); rArr(); rDetail(); rKeys(); }
  if (o.cat || o.q) { if (!U.br) { A.br(); this.b = 1; } if (o.cat) { A.cat({ dataset: { v: o.cat } }); $('#list').scrollTop = 0; } else { this.q = 1; tourQ(tx(o.q), o.q); } } if (o.auto && t && !aoOf(t).length) A.autot({ dataset: { t: t.id } }); if (o.kb && !U.kb) A.kb(); if (o.det) { U.min = false; A.det({ dataset: { v: o.det } }); }
} };
function rHome() {
  if (DAPP) return Start.draw(SH);   // 軟體版與加到主畫面的首頁在 start.js
  const b = $('#home .hl'), y = $('#home').scrollTop; Foot.home(); if (!Weave.el) { Weave.mount($('#home .art')); $('#home .art').insertAdjacentHTML('beforeend', Ori.html('idle', 'onweb nap tap')); Weave.run(true); }
  b.innerHTML = `<div class="ht">${LOGO}<h1>${!/^(zh|hans)$/.test(LANG) ? 'Loomtone' : '織音<span>Loomtone</span>'}</h1></div><p class="lead">把節奏、旋律和錄音，一軌一軌織成一首歌。</p>
  <div><div class="gor"><button class="go" data-a="enter"><span>開始編曲</span>${ic('play')}</button>${INAPP ? '' : `<button class="gdl" data-a="dlp"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11"/></svg><span>下載軟體與 App</span></button>`}</div><label class="pl" for="hname">目前專案<input id="hname" class="pn" type="text" maxlength="80" value="${esc(tx(P.name))}" autocomplete="off" spellcheck="false" aria-label="專案名稱"></label><div class="acts"><button data-a="newp">新增空白專案</button><button data-a="openf">開啟舊檔…</button><button data-a="demo" aria-haspopup="dialog">開啟示範曲…</button></div></div>
  <div><h2>已存的專案</h2>${homeP.length ? `<ul>${homeP.map(([n, p]) => `<li><button data-a="popen" data-n="${esc(n)}">${homeMini(p)}<b>${esc(n)}</b><small>${p.tracks.length} 軌，${+p.bpm} BPM</small></button><button data-a="pren" data-n="${esc(n)}" aria-label="重新命名 ${esc(n)}">改名</button></li>`).join('')}</ul>` : '<p class="none">這個瀏覽器還沒有存過專案。在編曲頁上方的「專案」可以儲存。</p>'}${verH('h2')}${iosH()}</div>
  ${window.CLOUD?.home() || ''}${window.DESK?.home?.() || ''}
  <div class="dl nb"><h2>新手操作教學</h2><p>跟著 ${TOUR.length} 個步驟，在編曲頁實際操作一次。您在過程中的編輯會留在目前的專案，建議先開啟示範曲來練習。</p><button data-a="tour">開始教學</button>${fold('tut', '先看文字說明', `<ol>${TOUR.map(x => `<li><b>${x.t}</b><span>${x.b}</span></li>`).join('')}</ol>`)}</div>
  ${advHome(advK, advO)}`; $('#home').scrollTop = y;
}
const openP = async (p, key = '') => { ls.set('pkey', key); p.tracks.forEach(markNamed); eng.stop(); eng.backToArr(); undo = []; redo = []; U.ref = null; U.ac.clear(); if (isPh()) { U.br = false; U.min = true; } U.tr = p.tracks[0].id; U.slot = 0; U.ins = 0; eng.sp = 0; U.ax = 0; U.ao = {}; setP(p); go(false); if (p.tracks.some(t => t.arr?.length) && U.view !== 'arr') A.view({ dataset: { v: 'arr' } }); await loadSamples(); fitArr(); setClean(); };
/* 先處理目前的內容，再讀要開啟的專案；順序反過來的話，剛存好的內容會被舊的蓋掉 */
const openProj = async n => {
  if (n === ls.get('pkey')) {
    if (recOn()) eng.stop();
    if (ls.get('clean') !== mark()) {
      const a = +ls.get('lastat') || 0, b = atAll()[n] || 0, w = t => t ? `<small data-notx>${Start.when(t)}</small>` : '', r = await dlg(`<h3>要接續上次的內容嗎？</h3><p>「${esc(tx(n))}」上次編輯到一半，還沒有儲存。</p>${uRow(await unsaved())}<div class="mdo"><button class="on" value="cur" autofocus><b>接續上次的內容</b>${w(a)}</button><button value="old"><b>開啟存檔的版本</b>${w(b)}</button></div><p>開啟存檔的版本時，還沒有儲存的內容會先留在「可以救回的版本」。</p><div class="row"><button type="button" data-a="dclose">取消</button></div>`);
      if (!r) return; if (r.v === 'cur') { go(false); await loadSamples(); return; } if (!await stash()) return;
    }
  } else if (!await leave()) return;
  const p = await db('projects', 'readonly', s => s.get(n)); if (p) await openP(JSON.parse(p), n); else { toast('讀不到這個專案，請再試一次'); lsProj(); }
};
/* 每個專案最近編輯的時間。專案內容的格式不變，舊專案沒有記錄 */
const atAll = () => { try { return JSON.parse(ls.get('ats')) || {}; } catch { return {}; } }, atSet = (n, v = Date.now()) => { const a = atAll(); if (v) a[n] = v; else delete a[n]; ls.set('ats', JSON.stringify(a)); };
const freeN = async n => { const K = new Set(await db('projects', 'readonly', s => s.getAllKeys()) || []); if (!K.has(n)) return n; for (let i = 2; ; i++) if (!K.has(`${n} ${i}`)) return `${n} ${i}`; };
/* 改名：內容裡的名稱與正在編輯的專案一起改 */
async function renP(o, n) { if (await db('projects', 'readonly', s => s.get(n))) return toast(`已經有「${n}」，請換一個名稱`); const p = JSON.parse(await db('projects', 'readonly', s => s.get(o))); p.name = n; if (await db('projects', 'readwrite', s => s.put(JSON.stringify(p), n)) == null) return toast('瀏覽器不允許保存，請改用匯出專案檔'); await db('projects', 'readwrite', s => s.delete(o)); atSet(n, atAll()[o] || 0); atSet(o, 0); if (ls.get('pkey') === o) { const c = ls.get('clean') === mark(); ls.set('pkey', n); if (P.name === o) P.name = n; if (c) setClean(); flush(); renderAll(); } lsProj(); }
/* 給軟體版首頁用的資料與動作 */
const SH = { P: () => P, MO, midi: () => midi, list: () => homeP, at: n => Math.max(atAll()[n] || 0, ls.get('pkey') === n && !P.demo ? +ls.get('lastat') || 0 : 0), lastAt: () => +ls.get('lastat') || 0, home: () => U.home && !Get.on, demos: DEMOS, demo: k => (DEMOF[k] || demoProject)(), adv: () => advHome(advK, advO), ren: renP, vers: () => verH('h2') + iosH() };
/* 以名稱 n 存進瀏覽器；會蓋掉別的同名專案時先問 */
async function storeP(n) { if (n !== ls.get('pkey') && await db('projects', 'readonly', s => s.get(n)) && !await sure(`取代「${n}」？`, '已經有同名的專案，儲存後會取代它。', '取代')) return; P.name = n; ls.set('pkey', n); for (const x of $$('.pn')) x.value = tx(n); if (await db('projects', 'readwrite', s => s.put(JSON.stringify(P), n)) == null) return toast('瀏覽器不允許保存，請改用匯出專案檔'); flush(); setClean(); atSet(n); toast(`已儲存「${n}」`); lsProj(); return true; }
/* 可以救回的版本：專案面板與首頁共用 */
let vers = []; const verH = h => vers.length ? `<${h}>可以救回的版本</${h}><p>沒有儲存就離開的內容會留在這裡，最多 ${Keep.MAX} 個。</p><ul class="ppl vers">${vers.map(v => `<li><button data-a="vopen" data-n="${v.at}"><b data-notx>${esc(tx(v.name))}</b><small data-notx>${Start.when(v.at)}${v.n ? tx('，') + tx(`${v.n} 段錄音或音檔`) : ''}</small></button><button data-a="vdel" data-n="${v.at}" aria-label="刪除可以救回的版本 ${esc(tx(v.name))}">刪除</button></li>`).join('')}</ul>` : '';
const lsProj = async () => { vers = (await Keep.vers()).map(({ p, ...v }) => v); projs = await db('projects', 'readonly', s => s.getAllKeys()) || []; rProj(); if (U.home) { const L = []; for (const n of projs) try { const p = JSON.parse(await db('projects', 'readonly', s => s.get(n))); if (p?.tracks?.length) L.push([n, p]); } catch { } homeP = L; if (U.home) rHome(); } };
/* 專案檔現在用 .loomtone，才能有自己的圖示；舊的 .json 照樣能開 */
const isProj = n => /\.(loomtone|json)$/i.test(n);
/* 匯入 MIDI 檔：先讀完、確認沒問題，再問要放哪裡，所以讀取失敗不會動到目前的專案 */
async function openMidi(f, at = {}) {
  if (eng.rec || P.tracks.some(t => RT(t.id).rec)) return toast('錄音中，請先停止'); let M; const nm = f.name.replace(/\.[^.]*$/, '').slice(0, 80) || 'MIDI';
  try { if (f.size > MIDMAX.mb * 1048576) throw new MidiErr(`檔案太大，最多可以匯入 ${MIDMAX.mb} MB 的 MIDI 檔`); M = parseMidi(await f.arrayBuffer()); } catch (e) { await dlg(`<h3>無法匯入這個檔案</h3><div class="wt">${Ori.html('lost', 'pan')}<div><p style="margin:0"><b data-notx>${esc(f.name)}</b></p><p>${e instanceof MidiErr ? e.message : '這不是 MIDI 檔，或檔案已經損壞'}。</p><p>目前的專案沒有改變。</p></div></div><div class="row"><button class="on" value="ok">關閉</button></div>`); return; }
  const len = Math.round(secAt({ bpm: M.bpm, marks: M.map }, M.end)), dif = Math.abs(M.bpm - P.bpm) >= .05 || M.map.some(m => m.bpm), sd = M.beat !== P.sig || M.map.some(m => m.sig);
  const r = await dlg(`<h3>匯入 MIDI 檔</h3><div class="xb"><p style="margin:0"><b data-notx>${esc(f.name)}</b></p><p>${M.tracks.length} 軌，${M.notes} 個音符，長度 ${Math.floor(len / 60)}:${String(len % 60).padStart(2, '0')}</p><p>${M.bpm} BPM，${M.beat}/4 拍${M.map.some(m => m.bpm) ? '，中途會改變速度' : ''}</p>${M.note.map(x => `<p class="bad">${x}。</p>`).join('')}<div class="mdo"><button class="on" value="new"><b>建立新專案</b><small>使用檔案的速度和拍號</small></button><button value="add"><b>加到目前專案</b><small>「${esc(tx(P.name))}」${dif || sd ? `維持 ${P.bpm} BPM、${P.sig}/4 拍，不會改變` : '的速度和拍號不變'}</small></button></div></div><div class="row"><button type="button" data-a="dclose">取消</button></div>`); if (!r) return;
  if (r.v === 'new') {
    if (!await leave()) return; const p = mkProject(); p.name = nm; p.bpm = M.bpm; p.sig = M.beat; p.marks = M.map.map(m => ({ id: uid(), ...m })); p.tracks = midiTracks(M, p); for (const t of p.tracks) t.clips = p.scenes.map(() => null); await openP(p); ls.set('clean', ''); if (U.view !== 'arr') A.view({ dataset: { v: 'arr' } }); fitArr(); toast(`已匯入 ${M.tracks.length} 軌`); return;
  }
  const s = at.beat != null ? barAt(P, at.beat).t : 0; if (eng.playing) eng.stop(); edit(() => { const T1 = midiTracks(M, P, s, P.tracks.length); for (const t of T1) { t.clips = P.scenes.map(() => null); P.tracks.push(t); } U.tr = T1[0].id; U.ref = null; });
  if (U.home) go(false); if (U.view !== 'arr') A.view({ dataset: { v: 'arr' } }); fitArr(); toast(`已加入 ${M.tracks.length} 軌，按一次復原就能全部移除`, 5000);
}
let fileAt = {}; async function openFiles(fs, at = {}) {
  for (const f of fs) {
    if (isMid(f.name) || /midi/.test(f.type)) { await openMidi(f, at); continue; }
    if (isProj(f.name)) { try { const j = JSON.parse(await f.text()); if (j.app !== 'webdaw' || !j.project?.tracks?.length) throw 0; if (!await leave()) continue; for (const id in j.samples) { const s = j.samples[id], bytes = Uint8Array.from(atob(s.b64), c => c.charCodeAt(0)).buffer; SAMPLES.set(id, { name: s.name, bytes, buf: await ctx.decodeAudioData(bytes.slice(0)) }); LOST.delete(id); await putS(id, { name: s.name, bytes }); } await openP(j.project); toast('已開啟專案'); } catch { toast('這不是本工作站的專案檔'); } continue; }
    const c = await importAudio(f); if (c) { await loadItem({ kind: 'audio', id: c.sample, n: c.name, beats: c.sb, clip: c }, { ...at }); if (at.pad != null) at.pad = Math.min(15, at.pad + 1); rBrowser(); }
  }
}
const fitArr = () => { U.ax = 0; U.az = clamp(($('#lanes').clientWidth || 800) / (songEnd() * 1.04), .8, AZ1); drawArr(); };

/* ───── 動作 ───── */
const chainOf = e => { const t = T(U.tr); return e.dataset.m ? t.mfx : t.fx; };
const flip = k => el => { const t = T(el.dataset.t); edit(() => t[k] = !t[k], () => { rSession(); rArr(); }); }; let taps = [];
const setListen = m => { eng.setListen(m); rBar(); rSession(); drawArr(); }, hintArr = () => { if (eng.listen === 'arr' && !eng.rec) toast('目前只聽編曲，片段不會出聲。要聽片段，請在控制列改成「混合播放」'); };
const launchScene = i => { hintArr(); ctx.resume(); if (!eng.playing && !P.tracks.some(t => t.clips[i])) return; const was = eng.playing; for (const t of P.tracks) { const c = t.clips[i], r = RT(t.id); if (!was) { r.q = { slot: c ? i : -1, at: eng.sp }; } else if (c || r.cur || !r.over) eng.launch(t.id, c ? i : -1); } if (!was) play(); };
const bars = () => eng.playing ? 0 : countIn[0] === 'b' ? (eng.listen === 'ses' ? P.sig : barAt(P, eng.sp).s) * +countIn[1] : +countIn;
const play = async (n = 0) => { await ctx.resume(); if (eng.listen === 'ses' && !P.tracks.some(t => RT(t.id).cur || RT(t.id).q?.slot >= 0)) toast('目前只聽 Session，還沒有啟動任何片段'); eng.sync(); eng.play(U.ins, n); $('#bPlay').classList.add('on'); };
const A = {
  dropfix() { if (MO.buf !== 'auto') { MO.buf = MO.buf === 'safe' ? 'max' : 'safe'; saveMO(); } flush(); location.reload(); },
  padfull() { const t = T(U.tr), v = t.inst.pads[U.pad].full || 'auto'; edit(() => { for (const p of t.inst.pads) p.full = v; }, rDetail); toast('整組鼓都已套用這個收音方式'); },
  srcreset() { const t = T(U.tr); edit(() => { if (t.type === 'audio') t.src = qDef(SRCQ); else if (t.inst.type === 'drum') { const p = t.inst.pads[U.pad]; Object.assign(p, padOrig(p)); } else t.inst.p = { ...t.inst.o }; }, () => { rDetail(); drawAll(); }); toast('已恢復成原本的聲音'); },
  info() { U.info = !U.info; ls.set('info', U.info ? '1' : '0'); rBar(); rDetail(); drawAll(); }, padimp() { fileAt = { tr: U.tr, pad: U.pad }; $('#fileIn').click(); },
  fold1(e) { const c = e.dataset.v; U.shut.has(c) ? U.shut.delete(c) : U.shut.add(c); ls.set('shut', [...U.shut].join('|')); const y = $('#list').scrollTop; rBrowser(); $('#list').scrollTop = y; $$('#list :is(h4,h5) button').find(b => b.dataset.v === c)?.focus({ preventScroll: true }); }, foldall() { const cs = [...new Set(items.map(i => i.cat))], all = cs.every(c => U.shut.has(c)); cs.push(...new Set(items.filter(i => i.sub).map(i => `${i.cat}/${i.sub}`))); cs.forEach(c => all ? U.shut.delete(c) : U.shut.add(c)); ls.set('shut', [...U.shut].join('|')); rBrowser(); },
  micoff() { if (P.tracks.some(t => RT(t.id).rec || RT(t.id).aa)) return toast('錄音中，請先停止'); MON.clear(); edit(() => audioArm().forEach(t => t.arm = false)); },
  fav(e) {
    const r = e.closest('.it'), it = items[r.dataset.n], k = favKey(it), on = !FAV.has(k), L = $('#list'), y = L.scrollTop, top = r.getBoundingClientRect().top, own = it.cat === '我的最愛'; on ? FAV.add(k) : FAV.delete(k); ls.set('fav', JSON.stringify([...FAV]));
    rBrowser(); L.scrollTop = y; const n = $$('#list .it').find(x => { const i = items[x.dataset.n]; return favKey(i) === k && (i.cat === '我的最愛') === own; }); if (n) { L.scrollTop += n.getBoundingClientRect().top - top; n.querySelector('.fv').focus({ preventScroll: true }); } if (pv.it) $$('#list .it').forEach(x => { if (pvSame(items[x.dataset.n], pv.it)) x.classList.add('pv'); });
    toast(tx(on ? '已加入我的最愛' : '已移出我的最愛'), 1600);
  },
  br() { U.br = !U.br; rBar(); rBrowser(); drawAll(); }, cat(e) { U.cat = e.dataset.v; U.q = ''; $('#q').value = ''; rBrowser(); }, import() { fileAt = {}; $('#fileIn').click(); },
  item(e, ev) { $$('.it.sel').forEach(x => x.classList.remove('sel')); e.classList.add('sel'); const it = items[e.dataset.n]; if (twice(ev)) loadItem(it); else preview(it, e); }, load(e) { loadItem(items[e.closest('.it').dataset.n]); if (innerWidth <= 820) { U.br = false; rBar(); rBrowser(); } },
  async delp(e) { const n = e.dataset.n; if (await sure(`刪除「${n}」？`, '這個動作無法復原。', '刪除')) { await db('projects', 'readwrite', s => s.delete(n)); atSet(n, 0); lsProj(); } },
  stv(e) { Start.view = e.dataset.v; Start.menu = Start.edit = ''; Start.draw(); $(`#home nav [data-v="${Start.view}"]`)?.focus({ preventScroll: true }); },
  async stnew(e) { if (!await leave()) return; const k = e.dataset.v, p = tplProject(k); p.name = await freeN(tx('新專案')); if (k === 'beat') U.cat = 'lp'; if (k === 'blank' || k === 'piano') U.cat = 'inst'; await openP(p); edAt = Date.now(); flush(); },
  stmore(e) { const n = e.dataset.n; Start.menu = Start.menu === n ? '' : n; Start.edit = ''; Start.draw(); if (Start.menu) $('#home [role=menu] button')?.focus({ preventScroll: true }); }, stren(e) { Start.menu = ''; Start.edit = e.dataset.n; Start.draw(); const i = $('#stE'); i?.focus(); i?.select(); },
  async stcopy(e) { const o = e.dataset.n; Start.menu = ''; const j = await db('projects', 'readonly', s => s.get(o)); if (!j) return lsProj(); const p = JSON.parse(j); p.name = await freeN(`${tx(o)} ${tx('副本')}`); if (await db('projects', 'readwrite', s => s.put(JSON.stringify(p), p.name)) == null) return toast('瀏覽器不允許保存，請改用匯出專案檔'); atSet(p.name, atAll()[o] || 0); await lsProj(); toast(`已複製「${tx(o)}」`); },
  /* 刪除後還能復原：先留著內容，按復原就原樣放回去 */
  async stdel(e) { const n = e.dataset.n; Start.menu = ''; const j = await db('projects', 'readonly', s => s.get(n)), t = atAll()[n]; if (!j) return lsProj(); await db('projects', 'readwrite', s => s.delete(n)); atSet(n, 0); homeP = homeP.filter(x => x[0] !== n); Start.say(tx(`已刪除「${tx(n)}」`), async () => { const m = await db('projects', 'readonly', s => s.get(n)) ? await freeN(n) : n, q = JSON.parse(j); if (m !== n) q.name = m; await db('projects', 'readwrite', s => s.put(m === n ? j : JSON.stringify(q), m)); if (t) atSet(m, t); await lsProj(); }); },
  async stundo() { const f = Start.undo?.f; Start.undo = null; clearTimeout(Start.tm); if (f) await f(); rHome(); }, stupd() { window.DESK?.check?.(); },
  async saveas() { const n = await ask('專案名稱', P.name); return n ? storeP(n) : undefined; }, psave() { return storeP(tx(P.name)); },
  async newp() { closeProj(); if (!await leave()) return; const p = emptyProject(), n = await ask('專案名稱', p.name); if (!n) return; p.name = n; openP(p); }, async demo(e) {
    closeProj(); let v = e?.dataset?.v; if (!v) { const r = await dlg(`<h3>選擇示範曲</h3><div class="dmo">${DEMOS.map(([k, n, m]) => `<button value="${k}"><b>${n}</b><small>${m}</small></button>`).join('')}</div><div class="row"><button type="button" data-a="dclose">取消</button></div>`); if (!r) return; v = r.v; }
    if (await leave()) openP((DEMOF[v] || demoProject)()); },
  tour() { go(false); Tour.start(tourApi); }, advc(e) { advK = +e.dataset.n; ls.set('advc', advK); rHome(); $(`#adv [data-a=advc][data-n="${advK}"]`).focus({ preventScroll: true }); }, advgo(e) { go(false); Tour.start(tourApi, advSteps(advK, +e.dataset.n)); },
  proj() { if (projEl) return closeProj(); closeMenu(); projEl = document.createElement('div'); projEl.id = 'projP'; projEl.setAttribute('role', 'dialog'); projEl.setAttribute('aria-label', '專案'); document.body.append(projEl); $('#bProj').setAttribute('aria-expanded', 'true'); rProj(); lsProj(); if (!kvTouch) $('#ppn').focus(); }, key() { keyDlg(); }, tomidi() { toMidi(); }, tochord() { toChords(); }, toslice() { toSlices(); }, slplay() { slPlay?.(); }, strow(e, ev) { stRowMenu(e, ev); }, stpg(e) { U.stp = +e.dataset.n; stDraw(); }, sthead(e) { const p = +e.dataset.p; ctx.resume(); U.pad = p - 36; eng.noteOn(T(U.ref.tr), p, U.stv)?.off(); },
  async svtry() { for (const [id, r] of [...FAIL]) await putS(id, r); if (autoBad) { lastS = null; await flush(true); } if (FAIL.size || autoBad) return toast('還是存不進去，請先匯出專案檔', 5000); for (const s of [...Keep.left]) await Keep.clear(s); toast('已經存好了'); },
  svoff() { $('#svB')?.remove(); }, async svexp() { await saveFile(tx(P.name).replace(/[\\/:*?"<>|]/g, '_') + (window.claude?.use ? '.json' : '.loomtone'), await packP(P)); },
  async vopen(e) { closeProj(); const v = await Keep.ver(+e.dataset.n); if (!v) return lsProj(); if (!await leave()) return; const k = v.key && projs.includes(v.key) ? v.key : ''; await openP(JSON.parse(v.p), k); ls.set('clean', ''); flush(true); toast('已開啟救回的版本，記得按「儲存」', 5000); },
  async vdel(e) { if (!await sure('刪除這個可以救回的版本？', '這個動作無法復原。', '刪除')) return; await Keep.verDel(+e.dataset.n); lsProj(); },
  home() { go(true); $('#home .go')?.focus(); }, enter() { openStage(); }, popen(e) { closeProj(); openProj(e.dataset.n); },
  async pren(e) { const o = e.dataset.n, n = await ask('專案名稱', o); if (!n || n === o) return; await renP(o, n); }, openf() { closeProj(); const i = document.createElement('input'); i.type = 'file'; if (!matchMedia('(pointer: coarse)').matches) i.accept = '.loomtone,.json,.mid,.midi,application/json,audio/midi'; i.onchange = () => openFiles([...i.files]); i.click(); },
  dlp() { location.hash = '#download'; showHome(true); $('#get h1').focus(); }, dlx() { go(true); $('#home [data-a=dlp]')?.focus(); },
  async getlocal() { if (Get.packing) return; const say = t => { Get.packing = t; const b = $('#get [data-a=getlocal]'); if (b) { b.disabled = !!t; b.textContent = t || '下載離線網頁版'; } }; say('準備中…'); try { const z = await packLocal(k => say(`準備中 ${Math.round(k * 100)}%`)); await saveFile('Loomtone.zip', z); } catch (e) { toast('無法準備離線網頁版，請檢查網路後再試一次', 5000); } finally { say(''); } },
  tap() { const n = performance.now(); taps = taps.filter(t => n - t < 2500).concat(n).slice(-6); if (taps.length > 2) { const b = clamp(Math.round(6e4 * (taps.length - 1) / (n - taps[0])), 40, 240); zone('bpm').bpm = b; eng.sync(); save(); $('#bpm').value = b; } }, metro() { eng.metro = !eng.metro; rBar(); },
  play() { if (eng.playing) { eng.stop(); } if (U.view === 'arr' && eng.listen !== 'ses' && !P.tracks.some(t => RT(t.id).cur || RT(t.id).q)) eng.backToArr(); play(); }, quiet() { quietDlg(); }, noise() { noiseDlg(); }, unsolo() { edit(noSolo); quietChk(); toast('已取消獨奏，所有音軌恢復出聲'); }, stop() { if (eng.playing) eng.stop(); else { U.ins = 0; eng.sp = 0; U.ax = 0; drawArr(); } }, back() { if (eng.listen === 'ses') setListen('mix'); eng.backToArr(); drawArr(); },
  async rec() { if (eng.rec) { eng.endRec(); save(); renderAll(); } else { if (audioArm().length && !await micOpen()) return; snap(); armSel(); if (eng.listen === 'arr') { eng.backToArr(); setListen('mix'); } eng.rec = true; if (!eng.playing) await play(bars()); else eng.beginRec(); rBar(); } }, dub() { eng.over = !eng.over; eng.dubN = 0; if (eng.over) armSel(); rBar(); }, recstop(e) { const k = e.dataset.k; if (k === 'a') { if (ctx.currentTime < eng.t0 - .03) return eng.stop(); return A.rec(); } if (k === 't') return eng.stop(); if (k === 'd') return A.dub(); for (const t of P.tracks) { const r = RT(t.id); if (k === 'q' && r.q?.rec) r.q = null; if (k === 's' && r.rec) eng.launch(t.id, r.rec.slot, { fin: true }); } }, loop() { edit(() => P.loop.on = !P.loop.on, () => { rBar(); drawArr(); }); },
  kb() { U.kb = !U.kb; ls.set('kb', U.kb ? '1' : '0'); rBar(); rKeys(); drawAll(); }, oct(e) { U.oct = clamp(U.oct + +e.dataset.v, 0, 7); rKeys(); }, vel(e) { U.vel = clamp(U.vel + +e.dataset.v, 10, 127); rKeys(); }, undo() { travel(undo, redo); }, redo() { travel(redo, undo); }, export: doExport,
  nav(e) { const v = e.dataset.v; moreShut(); if (v === 'kb') return A.kb(); if (v === 'br') { U.br = true; return rBar(), rBrowser(); } if (v === 'clip' || v === 'dev') { const b = U.br; U.br = false; if (b) rBrowser(); return A.det({ dataset: { v } }); } A.view({ dataset: { v } }); },
  more() { const o = root.classList.toggle('bo'); $('#bMore').setAttribute('aria-expanded', o); }, trn(e) { const L = [...P.tracks, ...P.returns, P.master], i = L.findIndex(t => t.id === U.tr), t = L[clamp(i + +e.dataset.v, 0, L.length - 1)]; if (t.id === U.tr) return; U.tr = t.id; U.ref = null; rSession(); rArr(); rDetail(); rKeys(); },
  view(e) { phMain(); U.view = e.dataset.v; $('#session').hidden = U.view !== 'session'; $('#arr').hidden = U.view !== 'arr'; rBar(); rSession(); rArr(); ls.set('view', U.view); quietChk(); if (U.view === 'arr' && !U.fitted) { U.fitted = 1; fitArr(); } },
  settings() {
    dlg(`<h3>設定</h3><div class="setw"><p style="margin:0 0 14px"><button type="button" data-a="quiet">檢查沒有聲音的音軌</button> <button type="button" data-a="noise">雜音檢查</button></p><div class="sets"><label for="lang">語言／Language</label><select id="lang" data-c="lang">${LANGL.map(([v, n, c]) => `<option value="${v}" lang="${c}" ${LANG === v ? 'selected' : ''}>${n}</option>`).join('')}</select><label for="mode">外觀</label><select id="mode" data-c="mode">${opt([['', '跟隨系統'], ['light', '淺色'], ['dark', '深色']], ls.get('mode') || '')}</select><span id="acL">強調色</span><div role="radiogroup" aria-labelledby="acL" class="sws">${ACCENTS.map(([v, n]) => `<label class="sw"><input type="radio" name="accent" data-c="accent" value="${v}" ${(ls.get('accent') || '') === v ? 'checked' : ''}><i data-accent="${v || 'blue'}"></i>${n}</label>`).join('')}<label class="sw"><input type="radio" name="accent" data-c="accent" value="custom" ${ls.get('accent') === 'custom' ? 'checked' : ''}><span>自訂</span><input type="color" id="accC" data-c="accentc" value="${ls.get('accentc') || '#c2410c'}" aria-label="自訂強調色"></label></div><label for="setOri">Ori 的動作</label><select id="setOri" data-c="ori">${opt([['full', '完整'], ['calm', '安靜：幾乎不動'], ['off', '不顯示']], Ori.mode)}</select><label for="setInfo">說明欄</label><span><input id="setInfo" type="checkbox" data-c="infoc" ${U.info ? 'checked' : ''}><small>左下角的說明與頻譜，快捷鍵 I</small></span></div><div id="setDev"></div></div><p>變更會立即套用，並記在這個瀏覽器。</p><div class="row"><button class="on" value="ok">完成</button></div>`).then(() => { clearInterval(devT); micTest = false; micSync(); });
    rDevs(); clearInterval(devT); devT = setInterval(() => { const l = $('#setL'), m = $('#midiL'); if (l) l.style.clipPath = `inset(0 ${100 - Math.min(100, Math.sqrt(mic.on ? mic.level : 0) * 100)}% 0 0)`; if (m && midi.last) { const s = `最近收到：${nn(midi.last.p)}，力度 ${midi.last.v}`; if (m.dataset.s !== s) { m.dataset.s = s; m.textContent = s; } } }, 60);
  },
  async devtest() { if (micTest) { micTest = false; micSync(); } else if (await micOpen()) micTest = true; rDevs(); },
  async midion() { devMsg.midi = ''; if (window.BTX) MO.wm = true; try { await midi.open(); if (MO.mi === 'off') MO.mi = 'all'; midi.bind(); saveMO(); } catch (e) { devMsg.midi = /Security/.test(e.name) || policyBlocks('midi') ? MIDIBLOCK : e.name === 'NotAllowedError' ? '沒有取得 MIDI 權限。請在瀏覽器的網站設定允許 MIDI 裝置後再試一次' : '無法開啟 MIDI 裝置：' + e.message; } rDevs(); },
  credits() { dlg(`<h3>音源與授權</h3><div class="xb crd">${SNDCR.replace(/^<h3>音源<.h3>/, '')}<h3>字型與程式庫</h3><p>英數字型：<a href="https://github.com/IBM/plex" target="_blank" rel="noopener">IBM Plex Sans Condensed</a><span>，© 2017 IBM Corp.，以 SIL Open Font License 1.1 授權。</span></p><p>MP3 編碼：<a href="https://github.com/zhuker/lamejs" target="_blank" rel="noopener">lamejs 1.2.1</a><span>，以 LGPL 授權，沒有修改。</span></p></div><div class="row"><button class="on" value="ok">關閉</button></div>`); },
  help() { const k = [['空白鍵', '播放／停止'], ['Shift + 空白鍵', '從目前位置繼續'], ['Tab', '切換 Session／編曲'], ['Alt + 上下拖曳音符', '調整力度'], ['←／→', '編曲：移動選取的片段，加 Shift 改長度'], ['Ctrl／⌘ + Alt + F', '編曲：加上或移除淡入淡出'], ['M', '電腦鍵盤彈奏開關'], ['A S D F G H J K', '白鍵 C 到高八度的 C'], ['W E T Y U', '黑鍵'], ['Z／X', '升八度／降八度'], ['C／V', '力度減／加'], ['Shift + C', '找回剛才的彈奏'], ['按住片段 + Tab', '帶著片段切到編曲放置'], ['Shift + 點片段', 'Session：複選片段，可一起拖曳'], ['Ctrl／⌘ + U', '量化'], ['Enter', '啟動選取的片段'], ['方向鍵', '在格子間移動，或移動選取的音符'], ['Ctrl／⌘ + Z', '復原，加 Shift 重做'], ['Ctrl／⌘ + C／V／D', '拷貝、貼上、就地複製'], ['Ctrl／⌘ + E', '分割編曲片段'], ['Ctrl／⌘ + J', '編曲：結合選取的片段'], ['R', '編曲：倒轉選取的片段'], ['0', '編曲：停用或啟用片段'], ['Ctrl／⌘ + L', '編曲：把選取的範圍設為循環'], ['H／W', '編曲：顯示全部音軌／整首歌（電腦鍵盤彈奏關閉時）'], ['雙擊標記列', '編曲：新增段落標記'], ['Ctrl／⌘ + G', '編曲：把音軌編成群組'], ['Ctrl／⌘ + A', '全選音符或編曲片段'], ['在編曲空白處拖曳', '框選片段，加 Shift 追加選取'], ['Ctrl／⌘ + X／C／V', '剪下、拷貝、貼上選取的音符或編曲片段'], ['Shift + ←／→', '改變選取音符的長度'], ['Ctrl／⌘ + 拖曳', '拖曳時複製'], ['Alt + 拖曳', '暫時不貼齊格線'], ['B', '畫筆模式'], ['I', '開關說明欄'], ['Delete', '刪除'], ['F10', '回到編曲']]; dlg(`<h3>快捷鍵</h3><p>${manLink('開啟使用手冊')}</p><div class="sc"><table>${k.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div>${SNDCR}<div class="row"><button class="on" value="">關閉</button></div>`); },
  dclose() { $('#dlg').close(''); }, seltr(e) { U.tr = e.dataset.t; U.ref = null; U.ac.clear(); U.det = 'dev'; rSession(); rArr(); rDetail(); rKeys(); }, mute: flip('mute'), solo(e) { flip('solo')(e); quietChk(); }, /* 監聽和預備錄音各自獨立：沒有預備錄音也能聽，預備錄音時也可以不聽 */
  async mon(e) { const t = trk(e.dataset.t); if (MON.has(t.id)) { MON.delete(t.id); MO.mon = false; } else { MON.add(t.id); if (!mic.on && !await micOpen()) return; if (MON.has(t.id)) { MO.mon = true; toast('監聽已開啟，請戴耳機以免產生尖叫聲'); } } saveMO(); micSync(); renderAll(); },
  async arm(e, ev) { const t = trk(e.dataset.t); if (P.tracks.some(x => RT(x.id).rec || RT(x.id).aa)) return toast('錄音中，請先停止'); if (t.type === 'audio' && (!t.arm || !mic.on)) { if (!await micOpen()) return; if (t.arm) { micSync(); return renderAll(); } } const was = audioArm(); edit(() => { const v = !t.arm; if (!ev.ctrlKey && !ev.metaKey) P.tracks.forEach(x => x.arm = false); t.arm = v; for (const x of was) if (!x.arm) MON.delete(x.id); if (v && t.type === 'audio' && MO.mon) MON.add(t.id); if (v && t.type === 'midi' && U.tr !== t.id) { U.tr = t.id; U.ref = null; U.ns.clear(); } }, () => { rSession(); rArr(); rDetail(); rKeys(); }); micSync(); },
  slot(e, ev) { const t = trk(e.dataset.t), i = +e.dataset.s; if (ev?.shiftKey) { if (t.clips[i]) ssToggle(t, i); return; } if (twice(ev) && !t.clips[i]) return t.type === 'midi' ? mkSlot(t, i) : toast('可拖入音檔，或按預備錄音後用麥克風錄製'); if (twice(ev) && pvTouch) U.min = false; selSlot(t, i, true); },
  async launch(e, ev) { const s = e.closest('.slot'); if (ev?.shiftKey && s.matches('.has')) return A.slot(s, ev); const t = trk(s.dataset.t), i = +s.dataset.s, r = RT(t.id); await ctx.resume(); if (t.clips[i] && eng.playing && eng.listen !== 'arr' && !r.rec && r.cur?.slot === i) { if (U.view === 'session') selSlot(t, i, U.det === 'clip'); return eng.endLoop(t.id); } if (t.clips[i]) hintArr(); else if (t.arm && eng.listen === 'arr') setListen('mix'); if (r.rec) { return eng.launch(t.id, r.rec.slot, r.rec.slot === i ? { fin: true } : {}); } if (t.clips[i]) { if (U.view === 'session') selSlot(t, i, U.det === 'clip'); if (!eng.playing) { r.q = { slot: i, at: 0 }; play(); } else eng.launch(t.id, i); } else if (t.arm) { const au = t.type === 'audio'; if (au && !await micOpen()) return; snap(); document.activeElement?.blur?.(); if (!U.kb && !au) A.kb(); if (!eng.playing) { r.q = { slot: i, at: 0, rec: true }; play(bars()); } else eng.launch(t.id, i, { rec: true }); toast('錄完後再按一次格子，就會結束並開始循環'); } else eng.stopTrack(t.id); },
  scene(e) { U.slot = +e.dataset.s; U.ref = null; rSession(); }, launchsc(e) { U.slot = +e.closest('.slot').dataset.s; launchScene(U.slot); }, stoptr(e) { eng.stopTrack(e.dataset.t); }, stopall() { P.tracks.forEach(t => eng.stopTrack(t.id)); }, addsc() { edit(addScene); }, addmidi() { edit(() => { addTrack('midi'); U.det = 'dev'; }); }, addaudio() { edit(() => addTrack('audio')); }, mixt() { U.mix = !U.mix; rSession(); }, launchgrp(e) { hintArr(); ctx.resume(); const i = +e.dataset.s, M = P.tracks.filter(t => t.grp === e.dataset.t), was = eng.playing; for (const t of M) { const c = t.clips[i], r = RT(t.id); if (!was) r.q = { slot: c ? i : -1, at: eng.sp }; else if (c || r.cur || !r.over) eng.launch(t.id, c ? i : -1); } if (!was) play(); }, stopgrp(e) { P.tracks.forEach(t => t.grp === e.dataset.t && eng.stopTrack(t.id)); }, addmenu(e) { const r = e.getBoundingClientRect(); menu(r.left, r.bottom, [['MIDI 軌', A.addmidi], ['音訊軌', A.addaudio], '-', ...(U.view === 'arr' ? [[P.ct?.on ? '收起和弦軌' : '顯示和弦軌', A.ctgl]] : []), ['文字產生和弦與旋律…', A.gen]]); }, ctgl() { ctShow(!P.ct?.on); }, ctmenu(e) { const r = e.getBoundingClientRect(); menu(r.left, r.bottom, ctList()); }, gen() { genOpen(); }, fit: fitArr,
  autot(e) { const t = T(e.dataset.t); if (aoOf(t).length) U.ao[t.id] = []; else { const L = Object.keys(t.auto).filter(k => t.auto[k].length && autoRef(t, k)); U.ao[t.id] = L.length ? L : ['vol']; } rArr(); }, autoclr(e) { const t = T(e.dataset.t), k = aoOf(t)[e.dataset.n]; edit(() => delete t.auto[k], () => { rArr(); rDetail(); }); },
  autohide(e) { const t = T(e.dataset.t), L = aoOf(t); L.splice(e.dataset.n, 1); U.ao[t.id] = L; rArr(); }, apick(e) { pickAuto(e, T(e.dataset.t), +e.dataset.n); }, cvw(e) { caView(e.dataset.v); }, cpick(e) { const c = clipOf(), t = T(U.ref.tr); pickAuto(e, t, 0, c.auto || {}, k => { U.cak[c.id] = k; caShow(); }); }, cfit() { const c = clipOf(); if (!c) return; if (isAll(c)) { const y = U.ry; rollFit(c); U.ry = y; } else rollWhole(c); drawRoll(); }, ckey(e) { U.cak[clipOf().id] = e.dataset.ck; caShow(); }, cclr() { caClr(); }, cclra() { caClr(true); }, autoadd(e) { pickAuto(e, T(e.dataset.t), -1); },
  ncopy() { copyN() || toast('請先選取音符'); }, npaste() { pasteN(); }, nfast() { scaleN(.5); }, nslow() { scaleN(2); },
  zin() { zoomArr(1.5, $('#lanes').clientWidth / 2); }, zout() { zoomArr(1 / 1.5, $('#lanes').clientWidth / 2); }, fadein() { fadeQ('fi'); }, fadeout() { fadeQ('fo'); }, split() { split(); }, edjoin: () => edJoin(), edflip: () => edFlip(), edrep: () => edRepeat(), edbnc: () => edBounce(), edmore(e) { const r = e.getBoundingClientRect(); edMenu(r.left, r.bottom + 3); },
  det(e) { U.det = e.dataset.v; U.min = false; rDetail(); }, min() { U.min = !U.min; rDetail(); drawAll(); }, draw() { U.draw = !U.draw; rDetail(); }, fold() { U.fold = !U.fold; fitRoll(); rDetail(); },
  qz() { const c = clipOf(), g = qzStep(), N = U.ns.size ? [...U.ns] : c?.notes || [], near = qzNear(N), sw = U.qz.sw > 50, a = U.qz.amt / 100; if (!c?.notes?.length) return; edit(() => N.forEach(n => { if (sw) n.sw = false; else delete n.sw;   /* 已經排好搖擺，不再疊加整首的搖擺 */ const e = n.s + n.d, s0 = n.s, to = near(n.s);
    if (to < c.len - EPS) n.s += (to - n.s) * a; else if (a === 1) n.s = c.multi ? Math.max(0, to - g) : 0;   /* 貼到循環結尾就等於下一輪開頭 */ if (U.qz.end) { const t = near(e, s0), ne = e + (t - e) * a; n.d = Math.max(.03, ne - n.s); } }), drawAll); toast(`已量化${U.ns.size ? `選取的 ${U.ns.size} 個音符` : `全部 ${c.notes.length} 個音符`}${sw ? `，Swing ${U.qz.sw}%` : ''}`); }, hum() { const c = clipOf(), k = U.vr; if (!c?.notes.length) return; edit(() => (U.ns.size ? velSel(c) : c.notes).forEach(n => n.v = clamp(n.v + Math.round((Math.random() * 2 - 1) * k), 1, 127)), drawAll); },
  ramp() { const c = clipOf(), S = (U.ns.size ? velSel(c) : c?.notes || []).slice().sort(bySt); if (!S.length) return; const ts = [...new Set(S.map(n => n.s))], N = Math.max(1, ts.length - 1); edit(() => S.forEach(n => n.v = Math.round(U.vra + (U.vrb - U.vra) * ts.indexOf(n.s) / N)), drawAll); }, up() { tpose(12); }, dn() { tpose(-12); }, dup2() { const c = clipOf(); edit(() => { c.notes.push(...c.notes.filter(n => n.s < c.len).map(n => ({ ...n, s: n.s + c.len }))); Object.assign(c, joinA(T(U.ref.tr), [{ clip: c, start: 0, off: 0, len: c.len * 2 }], autoDef)); c.len *= 2; if (U.ref.k === 'a') { const a = trk(U.ref.tr).arr.find(a => a.id === U.ref.id); a.len = Math.max(a.len, c.len); placeClip(trk(U.ref.tr), a); } fitRoll(); }); },
  rknr(e) { const f = T(U.tr).fx[e.dataset.n], w = !!e.closest('#rkw'); edit(() => { f.p.nr = f.p.nr === 'off' ? 'on' : 'off'; }, rDetail); $(`${w ? '#rkw' : '#dbody'} [data-a=rknr][data-n="${e.dataset.n}"]`)?.focus({ preventScroll: true }); },
  addfx(e) { const r = e.getBoundingClientRect(); menu(r.left, r.top, Object.entries(FXG).flatMap(([g, L]) => [{ h: g }, ...L.map(k => [FX[k].n, () => loadItem({ kind: 'fx', type: k })])])); }, fxon(e) { const f = chainOf(e)[e.dataset.n]; edit(() => f.on = !f.on, rDetail); }, rkset(e) { const f = rkU(T(U.tr), e.dataset.n), { q, v } = e.dataset, w = !!e.closest('#rkw'); edit(() => f.p[q] = v, rDetail); arPoke(T(U.tr), f.inst ? q === 'cut' ? 'cut' : 'in:' + q : `fx:${f.id}:${q}`); $(`${w ? '#rkw' : '#dbody'} .rkp[data-f="${f.id}"] [data-q="${q}"]${e.classList.contains('rkt') ? '' : `:is(.rkb *)[data-v="${v}"],${w ? '#rkw' : '#dbody'} .rkp[data-f="${f.id}"] :is(.rksw,.rkwb)[data-q="${q}"]`}`)?.focus({ preventScroll: true }); },
  rkbig(e) { const id = rkU(T(U.tr), e.dataset.n).id; U.rkw = U.rkw === id ? null : id; rkWin(); eqPaint(); if (U.rkw) $('#rkw header [data-a=rkbig]').focus(); }, fxl(e) { const x = chainOf(e), i = +e.dataset.n; edit(() => x.splice(i - 1, 0, x.splice(i, 1)[0]), rDetail); }, fxr(e) { const x = chainOf(e), i = +e.dataset.n; edit(() => x.splice(i + 1, 0, x.splice(i, 1)[0]), rDetail); }, fxdel(e) { edit(() => chainOf(e).splice(e.dataset.n, 1), rDetail); },
  eqsel(e) { U.eqb[eqOf(e).id] = +e.dataset.v; rDetail(); }, eqon(e) { const f = eqOf(e), b = f.p.b[U.eqb[f.id] || 0]; edit(() => b.on = !b.on, rDetail); },
  bake, addmfx(e) { const r = e.getBoundingClientRect(); menu(r.left, r.top, [...Object.keys(MFX).map(k => [MFX[k].n, () => loadItem({ kind: 'mfx', type: k })]), '-', ...MPRE.map(([n, type, o]) => [n, () => loadItem({ kind: 'mfx', type, o })])]); },
  smp(e) { const t = T(U.tr), r = e.getBoundingClientRect(), L = [...[...SAMPLES].filter(([i]) => !isBuilt(i)).map(([id, s]) => [s.name, id]), ...AUDIO.map(a => [a.n, a.id])]; menu(r.left, r.bottom, [['匯入音檔…', A.import], '-', ...L.map(([n, id]) => [n, async () => { if (isBuilt(id)) await needLib([HIT[id]?.f], id); edit(() => t.inst.sample = id, rDetail); }])]); },
};
const tpose = d => { const c = clipOf(); edit(() => (U.ns.size ? [...U.ns] : c.notes).forEach(n => n.p = clamp(n.p + d, 0, 127)), drawAll); };
let suppress = false;
document.addEventListener('click', e => { if (suppress) { suppress = false; return; } if (menuEl && !menuEl.contains(e.target)) closeMenu(); const el = e.target.closest('[data-a]'); if (el && !el.disabled) { A[el.dataset.a]?.(el, e); if (e.detail && barHit !== 'out' && !/^(more|tap|metro|dub|loop|in|undo|redo)$/.test(barHit || 'in')) { moreShut(); barHit = 'in'; if (projEl) rProj(); } if (e.detail && el.closest('#bar')) el.blur(); } });
const C = {
  listen(e) { setListen(e.value); },
  mode(e) { pref('mode', e.value); }, accent(e) { if (e.value === 'custom') return accSet($('#accC').value); document.documentElement.style.removeProperty('--acc'); pref('accent', e.value); }, accentc(e) { const r = $('[name=accent][value=custom]'); if (r) r.checked = true; accSet(e.value); }, infoc() { A.info(); }, ori(e) { ls.set('ori', e.value); Ori.slow = false; Ori.set(e.value); Ori.key = ''; Ori.dock(); if (U.home) rHome(); },
  async lang(e) { if (!/^(zh|en)$/.test(e.value) && !LANGS[e.value]) toast('正在載入語言…'); if (!await setLang(e.value)) { e.value = LANG; return toast('語言檔載入失敗，請檢查網路後再選一次', 6000); } $('#toast').classList.remove('on'); infoK = null; if (U.home) rHome(); info({ target: e }); $('#q')?.value && rBrowser(); rDetail(); drawAll(); eqPaint(); },
  mmp(e) { ls.set('mmp', e.checked ? '1' : '0'); mmX.clear(); }, voh(e) { ls.set('voh', e.checked ? '1' : '0'); if (Voice.on) { voStop(); voGo(); } },
  countin(e) { countIn = e.value; ls.set('countin', countIn); },
  async sin(e) { MO.dev = e.value; saveMO(); await reMic(); }, async sch(e) { MO.ch = e.value; saveMO(); await reMic(); }, async spr(e) { MO.proc = e.checked; saveMO(); await reMic(); },
  sbuf(e) { MO.buf = e.value; if (e.value === 'auto') ls.set('bufL', 0); saveMO(); flush(); toast('重新載入網頁後，新的音訊緩衝就會生效', 5000); },
  async sout(e) { const v = e.value; try { await ctx.setSinkId(v); MO.out = v; saveMO(); devMsg.out = ''; } catch (x) { if (x.name === 'NotAllowedError' || x.name === 'SecurityError') devMsg.out = OUTBLOCK; else toast('無法切換到這個輸出裝置'); } rDevs(); },
  mi(e) { MO.mi = e.value; saveMO(); midi.bind(); }, mo(e) { midi.hush(); MO.mo = e.value; saveMO(); }, mt(e) { midi.hush(); MO.mt = e.value; saveMO(); },
  async micdev(e) { MO.dev = e.value; saveMO(); mic.close(); await micOpen(); rDetail(); }, micmon(e) { A.mon(e); }, async micproc(e) { MO.proc = e.checked; saveMO(); mic.close(); await micOpen(); rDetail(); },
  qzs(e) { const c = e.value === 'c'; U.qz.swc = c; if (!c) U.qz.sw = +e.value; else if (U.qz.sw <= 50) U.qz.sw = 60; C.qzg({ value: U.qz.g }); }, qzsn(e) { U.qz.sw = clamp(Math.round(+e.value) || 50, 50, 72); C.qzg({ value: U.qz.g }); }, qzsu(e) { U.qz.su = +e.value; saveQz(); },
  qzg(e) { U.qz.g = e.value; saveQz(); rDetail(); }, qzn(e) { U.qz.n = clamp(Math.round(+e.value) || 1, 1, 64); C.qzg({ value: 'custom' }); }, qzd(e) { U.qz.d = clamp(Math.round(+e.value) || 1, 1, 128); C.qzg({ value: 'custom' }); }, qza(e) { e.value = U.qz.amt = clamp(Math.round(+e.value) || 100, 1, 100); saveQz(); }, qze(e) { U.qz.end = e.checked; saveQz(); }, recq(e) { P.recq = +e.value; save(); },
  eqt(e) { snap(); T(U.tr).fx[e.dataset.n].p.b[U.eqb[e.dataset.f] || 0].t = e.value; eng.sync(); save(); rDetail(); },
  nv(e) { const c = clipOf(), v = clamp(Math.round(+e.value) || 1, 1, 127), S = velSel(c); if (!S.length) { toast('請先選取音符'); return drawRoll(); } edit(() => S.forEach(n => n.v = v), drawAll); }, vr(e) { e.value = U.vr = clamp(Math.round(+e.value) || 1, 1, 126); }, vra(e) { e.value = U.vra = clamp(Math.round(+e.value) || 1, 1, 127); }, vrb(e) { e.value = U.vrb = clamp(Math.round(+e.value) || 1, 1, 127); },
  rkpre(e) { const f = T(U.tr).fx[e.dataset.n], x = RKP[f.type][e.value]; if (!x) return; edit(() => { Object.assign(f.p, fxDef(f.type), x[1]); f.pre = x[0]; }, rDetail); rkpSync(f); toast(`已套用「${x[0]}」`); },
  fxsrc(e) { edit(() => { const f = T(U.tr).fx[e.dataset.n], o = P.tracks.find(x => x.id === e.value.split(':')[0]); if (e.value) f.p.src = e.value; else delete f.p.src; if (f.type === 'env' && o && !o.inst && f.p.trig === 'note') { f.p.trig = 'audio'; toast('音訊軌沒有音符，已改成由音量觸發'); } }, rDetail); },
  param(e) { const q = kq(e); snap(); q.set(e.value); arPoke(T(q.at || U.tr), q.ak); eng.sync(); save(); if (q.after) srcAfter(); if (q.re) rDetail(); }, sig(e) { const z = zone('sig'); edit(() => { z.sig = +e.value; }); zoneMsg(z); }, quant(e) { P.quant = e.value; save(); }, asnap(e) { U.asnap = e.value; ls.set('asnap', e.value); drawArr(); },
  apos(e) { const a = arrOf(); if (!a) return; const v = Math.max(0, barT(P, Math.max(1, Math.floor(+$('#abar').value) || 1) - 1) + Math.max(1, +$('#abeat').value || 1) - 1), t = trk(U.tr); edit(() => { a.start = v; placeClip(t, a); }, () => { rArr(); rDetail(); }); }, alen(e) { const a = arrOf(), t = trk(U.tr); if (!a) return; edit(() => { a.len = Math.max(LMIN, +e.value || LMIN); placeClip(t, a); }, () => { rArr(); rDetail(); }); },
  afade(e) { const a = arrOf(), k = e.dataset.f; if (!a) return; edit(() => a[k] = clamp(+e.value || 0, 0, a.len), () => { rArr(); rDetail(); }); }, grid(e) { const o = U.stp * stPer() * U.grid; U.grid = +e.value; U.stp = Math.floor(o / U.grid / stPer() + EPS); drawRoll(); stDraw(); }, root(e) { edit(() => P.scale.root = +e.value, () => { rBar(); drawAll(); }); }, scale(e) { edit(() => P.scale.type = e.value, () => { rBar(); drawAll(); }); },
  clen(e) { const c = clipOf(), v = clamp(Math.round(((+$('#cbar').value || 0) * P.sig + (+$('#cbeat').value || 0)) * 4) / 4, .25, 256 * P.sig), id = e.id; if (v === c.len) return rDetail(); fitRoll(); edit(() => c.len = v); drawAll(); $('#' + id)?.focus({ preventScroll: true }); }, fla(e) { const c = clipOf(); edit(() => { if (e.value) c.fl = { a: e.value, n: c.fl?.n || 1 }; else delete c.fl; }, () => { rSession(); rDetail(); }); }, fln(e) { const c = clipOf(), v = clamp(Math.round(+e.value) || 1, 1, 99); e.value = v; if (c.fl && v !== c.fl.n) edit(() => { c.fl.n = v; }, () => { }); }, stv(e) { U.stv = +e.value; }, cname(e) { const c = clipOf(); edit(() => c.name = e.value && e.value !== tx(c.name) ? e.value : c.name, () => { rSession(); drawArr(); }); }, warp(e) { const c = clipOf(); edit(() => c.warp = e.value, drawAll); }, sb(e) { const c = clipOf(), v = +e.value; if (v >= .25) edit(() => c.sb = v, drawAll); }, 
};
document.addEventListener('change', e => { const el = e.target; if (el.dataset.c) { C[el.dataset.c](el); if (el.tagName === 'SELECT' && el.isConnected) el.blur(); } else if (el.matches('.pn')) { const v = el.value.trim(); if (v && v !== tx(P.name)) edit(() => P.name = v, () => { }); for (const x of $$('.pn')) x.value = tx(P.name); } else if (el.id === 'bpm') { const v = clamp(+el.value || P.bpm, 40, 240); const z = zone('bpm'); edit(() => z.bpm = v, () => { el.value = v; drawAll(); }); zoneMsg(z); } else if (el.id === 'swing') { edit(() => P.swing = clamp(+el.value || 0, 0, 100) / 100, () => { }); } else if (el.id === 'fileIn') { openFiles([...el.files], fileAt); fileAt = {}; el.value = ''; } });
document.addEventListener('input', e => { if (e.target.id === 'q') { U.q = e.target.value.trim(); rBrowser(); } });

/* 右鍵／長按選單 */
document.addEventListener('contextmenu', e => {
  const el = e.target; if (el.closest('input,dialog')) return; e.preventDefault(); if (dragging) return; const kq0 = el.closest('.selp')?.querySelector('[data-k]') || el.closest('[data-k]'), q0 = kq0 && kq(kq0), kt = q0?.ak && T(q0.at || U.tr); if (kt && autoRef(kt, q0.ak)) return menu(e.clientX, e.clientY, [...mmMenu(kt, q0.ak), ['在編曲中自動化', () => { if (U.view !== 'arr') A.view({ dataset: { v: 'arr' } }); showAuto(kt, q0.ak); }], ...(caRef(kt) ? [['在片段中自動化', () => caOpen(q0.ak)]] : []), ...(kt.auto[q0.ak]?.length ? [['清除自動化', () => edit(() => delete kt.auto[q0.ak])]] : [])]); const x = e.clientX, y = e.clientY, sc = el.closest('.scene'), s = el.closest('.slot[data-t]'), h = el.closest('.chead,.hd'), mk = el.closest('.mk'); if (el.closest('#chs')) return ctCtx(x, y, e); if (mk) return markMenu(x, y, P.marks.find(m => m.id === mk.dataset.mk));
  if (sc) { const i = +sc.dataset.s; menu(x, y, [['重新命名', async () => { const n = await ask('場景名稱', P.scenes[i].name); if (n != null) edit(() => P.scenes[i].name = n); }], ['在下方插入場景', () => edit(() => { P.scenes.splice(i + 1, 0, { name: '' }); P.tracks.forEach(t => t.clips.splice(i + 1, 0, null)); fixRt(i + 1, 1); })], ['就地複製場景', () => edit(() => { P.scenes.splice(i + 1, 0, { ...P.scenes[i] }); P.tracks.forEach(t => t.clips.splice(i + 1, 0, t.clips[i] && { ...structuredClone(t.clips[i]), id: uid() })); fixRt(i + 1, 1); })], ['接到編曲末端', () => { const st = P.tracks.some(t => t.arr.length) ? songEnd() : 0, L = Math.max(0, ...P.tracks.map(t => t.clips[i]?.len || 0)); if (!L) return toast('這個場景沒有片段'); edit(() => P.tracks.forEach(t => t.clips[i] && placeClip(t, { id: uid(), start: st, len: L, off: 0, clip: structuredClone(t.clips[i]) }))); toast(`已放到編曲第 ${n3(barF(P, st) + 1)} 小節`); }], '-', ['刪除場景', () => { if (P.scenes.length < 2) return; edit(() => { P.scenes.splice(i, 1); P.tracks.forEach(t => t.clips.splice(i, 1)); fixRt(i, -1); U.ref = null; U.slot = 0; }); }]]); }
  else if (s) { const t = trk(s.dataset.t), i = +s.dataset.s, L = ssAll(); if (L.length > 1 && U.ss.has(skey(t, i))) return menu(x, y, [[`把 ${L.length} 個片段放進編曲（插入點）`, () => ssPlace(L, U.ins)], '-', ['刪除', del]]); selSlot(t, i, true); clipMenu(x, y, { k: 's', tr: t.id, slot: i }); } else if (h) trackMenu(x, y, T(h.dataset.t));
  else if (el.matches('#stg .st')) stMenu(e, el); else if (el.matches('.stn button')) stRowMenu(el, e);
  else if (el.id === 'roll') rollMenu(e);
  else if (el.id === 'lanes') { const { r, a } = laneHit(e.offsetX, e.offsetY); if (a) { if (!U.ac.has(a.id)) pickArr(r.t, a.id); drawArr(); rDetail(); clipMenu(x, y, { k: 'a', tr: r.t.id, id: a.id }); } else { const { b } = laneHit(e.offsetX, e.offsetY); U.ins = Math.max(0, snapA(b)); drawArr(); menu(x, y, [['貼上', paste], ['在這裡加標記', () => addMark(U.ins)], ['在這裡插入空白…', edInsert], ['更多編輯…', () => edMenu(x, y)], '-', ['新增 MIDI 軌', A.addmidi], ['新增音訊軌', A.addaudio]]); } }
});
const fixRt = (i, d) => { for (const t of P.tracks) { const r = RT(t.id); if (r.cur) { if (d < 0 && r.cur.slot === i) r.cur = null; else if (r.cur.slot >= i) r.cur.slot += d; } } };

/* 整組搬到別的格子：保持彼此的相對位置，超出場景就補新的場景 */
function ssMove(L, src, t, i, copy) {
  const di = i - src.i, dt = P.tracks.indexOf(t) - P.tracks.indexOf(src.t); if (!di && !dt) return; const D = L.map(x => ({ ...x, to: P.tracks[x.ti + dt], j: x.i + di }));
  if (D.some(x => !x.to || x.j < 0)) return toast('整組放不下，請換個位置'); if (D.some(x => x.to.type !== x.t.type)) return toast('MIDI 與音訊片段不能互換音軌');
  edit(() => { while (P.scenes.length <= Math.max(...D.map(x => x.j))) addScene(); if (!copy) for (const x of D) x.t.clips[x.i] = null; U.ss.clear(); for (const x of D) { x.to.clips[x.j] = copy ? { ...structuredClone(x.c), id: uid() } : x.c; U.ss.add(skey(x.to, x.j)); } U.tr = t.id; U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; });
}
/* 滑鼠拖放：瀏覽器項目與 Session 片段。按住時按 Tab 可切換視圖，帶著片段放進編曲 */
let dragging = null, grab = null;
const itLen = it => it.kind === 'loop' ? it.make().len : it.kind === 'audio' ? Math.max(1, Math.round(it.beats)) : 0;
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button) return; const it = e.target.closest('.it'), s = !it && e.target.closest('.slot.has'); if (!it && !s || it && e.target.closest('button')) return;
  const viaBtn = !!e.target.closest('button'), src = it ? { it: items[it.dataset.n] } : { t: trk(s.dataset.t), i: +s.dataset.s };
  const x0 = e.clientX, y0 = e.clientY, clip = src.t?.clips[src.i]; if (clip && e.shiftKey && !U.ss.has(skey(src.t, src.i))) { grab = null; const L = ssAll(); src.add = !L.length && U.ref?.k === 's' ? [U.ref.tr + '/' + U.ref.slot] : []; }
  /* 按住的片段在複選裡就整組一起拖；按著 Shift 拖還沒選的片段會先把它加進來 */
  const grp = () => { if (!clip) return null; if (src.add) { for (const k of src.add) U.ss.add(k); U.ss.add(skey(src.t, src.i)); src.add = null; } const L = ssAll(); return U.ss.has(skey(src.t, src.i)) && L.length > 1 ? L : null; }; let many = null;
  const len = clip ? clip.len : itLen(src.it); let name = src.it?.n || clip.name; let gh, hi, last = e;
  const drop = ev => { const el = document.elementFromPoint(ev.clientX, ev.clientY); return { el, sl: el?.closest('.slot[data-t]'), col: el?.closest('.col,.hd'), dev: el?.closest('#dwrap'), pad: el?.closest('[data-pad]'), ses: el?.closest('#session'), lane: el?.id === 'lanes' && el }; };
  /* 編曲中的落點：滑到同類型的音軌就放那一軌，否則放回原本的音軌 */
  const spot = ev => { const o = $('#lanes').getBoundingClientRect(), h = laneHit(ev.clientX - o.left, ev.clientY - o.top), start = Math.max(0, snapA(h.b, ev)), r = h.r?.t; return { start, t: src.t ? r?.type === src.t.type ? r : src.t : r && (src.it.kind === 'audio' ? r.type === 'audio' : r.type === 'midi' && (r.inst.type === 'drum') === src.it.drum) ? r : null }; };
  const show = ev => {
    gh.style.left = ev.clientX + 12 + 'px'; gh.style.top = ev.clientY + 10 + 'px'; const d = drop(ev); hi?.classList.remove('drop', 'dropz'); hi = src.it?.kind === 'pad' || d.pad && src.it?.kind === 'audio' ? d.pad : d.sl || (d.lane ? null : d.col) || (src.it && d.dev); hi?.classList.add(hi === d.dev ? 'dropz' : 'drop');
    const p = d.lane && len ? spot(ev) : null; U.dp = p && (many ? ssPlan(many).map(x => ({ start: p.start + x.off, t: x.t, len: x.c.len, name: x.c.name })) : [{ ...p, len, name }]); gh.textContent = p ? `${name}　第 ${barN(p.start)} 小節第 ${+(barAt(P, p.start).beat + 1).toFixed(2)} 拍` : name; if (U.view === 'arr') drawArr();
  };
  const begin = () => { if (gh) return; dragging = src; if (isPh() && src.it) { U.br = false; U.min = !/fx$|pad/.test(src.it.kind); if (!U.min) U.det = 'dev'; rBar(); rBrowser(); rDetail(); } many = grp(); if (many) { name = `${many.length} 個片段`; rSession(); } if (src.it?.kind === 'pad') { const t = [T(U.tr), ...P.tracks].find(t => t?.inst?.type === 'drum'); if (t) { U.tr = t.id; U.ref = null; U.det = 'dev'; U.min = false; rSession(); rArr(); rDetail(); } } gh = document.createElement('div'); gh.className = 'ghost'; document.body.append(gh); show(last); };
  const mv = ev => { last = ev; if (!gh) { if (viaBtn || Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; begin(); } show(ev); };
  const end = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', end); grab = null; dragging = null; U.dp = null; gh?.remove(); hi?.classList.remove('drop', 'dropz'); if (gh) drawArr(); };
  const up = ev => {
    const was = gh; end(); if (!was) return; suppress = true; setTimeout(() => suppress = false); const d = drop(ev);
    if (src.it?.kind === 'pad' || d.pad && src.it?.kind === 'audio') { if (d.pad) loadItem(src.it, { pad: +d.pad.dataset.pad }); else if (d.dev) loadItem(src.it); }
    else if (src.it) { const cl = src.it.kind === 'loop' || src.it.kind === 'audio'; if (d.lane) { const o = d.lane.getBoundingClientRect(), h = laneHit(ev.clientX - o.left, ev.clientY - o.top), beat = cl ? Math.max(0, snapA(h.b, ev)) : null; loadItem(src.it, h.r && !(h.r.bus && !/fx$/.test(src.it.kind)) ? { tr: h.r.t.id, beat } : { blank: true, beat }); } else if (d.sl) loadItem(src.it, { tr: d.sl.dataset.t, slot: +d.sl.dataset.s }); else if (d.col) loadItem(src.it, { tr: d.col.dataset.t }); else if (d.dev) loadItem(src.it, /fx$/.test(src.it.kind) ? { pos: $$(`#chain .dev[data-l="${src.it.kind === 'mfx' ? 'm' : ''}"]`).filter(x => { const r = x.getBoundingClientRect(); return (r.left + r.right) / 2 < ev.clientX; }).length } : {}); else if (d.ses) loadItem(src.it, src.it.kind === 'fx' || src.it.kind === 'mfx' ? {} : { blank: true }); }
    else if (many && d.lane) ssPlace(many, spot(ev).start);
    else if (many) { if (d.sl) ssMove(many, src, trk(d.sl.dataset.t), +d.sl.dataset.s, ev.ctrlKey || ev.metaKey); }
    else if (d.lane) { const { t, start } = spot(ev), c = src.t.clips[src.i]; if (!c || c.pend) return; edit(() => { const a = { id: uid(), start, len: c.len, off: 0, clip: { ...structuredClone(c), id: uid() } }; placeClip(t, a); pickArr(t, a.id); fitRoll(); }); toast(`已放到「${t.name}」第 ${barN(start)} 小節${RT(t.id).over ? '；按「回到編曲」就會播放' : ''}`); }
    else if (d.sl) { const t = trk(d.sl.dataset.t), i = +d.sl.dataset.s; if (t === src.t && i === src.i) return; if (t.type !== src.t.type) return toast('MIDI 與音訊片段不能互換音軌'); edit(() => { const c = src.t.clips[src.i]; t.clips[i] = ev.ctrlKey || ev.metaKey ? { ...structuredClone(c), id: uid() } : c; if (t.clips[i] === c) src.t.clips[src.i] = null; U.tr = t.id; U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; }); }
  };
  grab = { tab() { begin(); A.view({ dataset: { v: U.view === 'arr' ? 'session' : 'arr' } }); show(last); }, cancel: end, edge() { if (gh && U.view === 'session') { const s = $('#session'), q = s.getBoundingClientRect(), v = last.clientY < q.top || last.clientY > q.bottom ? 0 : last.clientX > q.right - 30 ? 7 : last.clientX < q.left + 30 ? -7 : 0; if (v) { s.scrollLeft += v; show(last); } return; } if (!gh || U.view !== 'arr') return; const o = $('#lanes').getBoundingClientRect(), x = last.clientX - o.left; if (last.clientY < o.top || last.clientY > innerHeight || !U.dp) return; const v = x > o.width - 36 ? 1 : x < 28 && U.ax > 0 ? -1 : 0; if (v && x > 0 && x < o.width) { U.ax = Math.max(0, U.ax + v * 7 / U.az); show(last); } } };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', end);
});
document.addEventListener('dragover', e => e.preventDefault()); document.addEventListener('drop', e => { e.preventDefault(); const s = e.target.closest?.('.slot[data-t]'), pd = e.target.closest?.('[data-pad]'), at = {}; if (pd) { at.tr = U.tr; at.pad = +pd.dataset.pad; } else if (s) { at.tr = s.dataset.t; at.slot = +s.dataset.s; } else if (e.target.id === 'lanes') { const h = laneHit(e.offsetX, e.offsetY); at.beat = Math.max(0, snapA(h.b)); if (h.r) at.tr = h.r.t.id; else at.blank = true; } openFiles([...e.dataTransfer.files].filter(f => !U.home || isProj(f.name) || isMid(f.name)), at); });

/* 拖曳排序：裝置標題列與音軌標題。els 是同一組可互換的項目，放開後以新位置呼叫 done */
function reorder(e, el, els, ax, box, done) {
  const i = els.indexOf(el), x0 = e.clientX, y0 = e.clientY; let bar, to = i, last = e, on = true;
  const show = () => {
    const v = ax ? last.clientY : last.clientX, r = els.map(x => x.getBoundingClientRect()), a = q => ax ? q.top : q.left, z = q => ax ? q.bottom : q.right, b = box.getBoundingClientRect();
    to = r.filter(q => (a(q) + z(q)) / 2 < v).length; const p = clamp(to < r.length ? a(r[to]) - 1 : z(r[r.length - 1]), a(b), z(b) - 3); bar.style.cssText = ax ? `left:${b.left}px;width:${b.width}px;top:${p - 1}px;height:3px` : `top:${Math.max(b.top, r[i].top)}px;height:${Math.min(b.bottom, r[i].bottom) - Math.max(b.top, r[i].top)}px;left:${p - 1}px;width:3px`;
  };
  const roll = () => { if (!on) return; if (bar) { const b = box.getBoundingClientRect(), v = ax ? last.clientY - b.top : last.clientX - b.left, L = ax ? b.height : b.width, d = v < 36 ? -9 : v > L - 36 ? 9 : 0; if (d) { box[ax ? 'scrollTop' : 'scrollLeft'] += d; show(); } } requestAnimationFrame(roll); };
  const mv = ev => { last = ev; if (!bar) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; bar = document.createElement('div'); bar.className = 'ins'; document.body.append(bar); el.classList.add('mv'); roll(); } show(); };
  const end = () => { on = false; document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', end); document.removeEventListener('keydown', esc, true); bar?.remove(); el.classList.remove('mv'); };
  const up = () => { const was = bar; end(); if (!was) return; suppress = true; setTimeout(() => suppress = false); const j = to > i ? to - 1 : to; if (j !== i) done(i, j); };
  const esc = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); end(); } };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', end); document.addEventListener('keydown', esc, true);
}
const mvItem = (a, i, j) => a.splice(j, 0, a.splice(i, 1)[0]);
document.addEventListener('pointerdown', e => {
  if (e.button) return; const h = e.target.closest('.dev[data-l] header'), t = T(U.tr);
  if (h && !(e.pointerType === 'touch') && !e.target.closest('button,select')) { const el = h.parentElement, m = el.dataset.l; return reorder(e, el, $$(`#chain .dev[data-l="${m}"]`), 0, $('#chain'), (i, j) => edit(() => mvItem(m ? t.mfx : t.fx, i, j), rDetail)); }
  if (e.pointerType === 'touch') return;   // 觸控要留給捲動與長按選單
  const c = e.target.closest('.chead,.hd .nm'); if (!c) return; const ses = c.matches('.chead'), grab1 = [...P.tracks, ...P.groups].find(x => x.id === c.dataset.t); if (!grab1) return; const V = grab1.isGrp ? trkRows().filter(x => x.isGrp || !x.grp) : trkRows().filter(x => !x.isGrp), els = V.map(x => $(ses ? `#session .col[data-t="${x.id}"]` : `#heads .hd[data-t="${x.id}"]`));
  reorder(e, c.parentElement, els, ses ? 0 : 1, ses ? $('#session .cols') || c.closest('.col').parentElement : $('#arrBody'), (i, j) => edit(() => {
    if (grab1.isGrp) { mvItem(V, i, j); const T1 = V.flatMap(x => x.isGrp ? P.tracks.filter(t => t.grp === x.id) : [x]); P.tracks.splice(0, P.tracks.length, ...T1); return; }
    mvItem(V, i, j); P.tracks.splice(P.tracks.indexOf(grab1), 1); const nx = V[j + 1], k = nx ? P.tracks.indexOf(nx) : P.tracks.length; P.tracks.splice(k, 0, grab1); dropGrp(P, grab1);
  }));
});

/* 下方面板高度 */
/* 左側兩個面板共用一個寬度；拖到很窄就收起，雙擊回到預設 */
const LW0 = 222, lwMax = () => Math.max(LW0, Math.min(520, innerWidth * .45)), lwNow = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--lw')) || LW0;
const setLw = (w, keep = true) => { w = Math.round(clamp(w, 160, lwMax())); document.documentElement.style.setProperty('--lw', w + 'px'); for (const v of $$('.vs')) { v.setAttribute('aria-valuenow', w); v.setAttribute('aria-valuemax', Math.round(lwMax())); } if (keep) ls.set('lw', w); };
for (const v of $$('.vs')) {
  const shut = () => { if (v.id === 'vsB') { A.br(); toast('音源欄已收起，按左上角的瀏覽器按鈕再打開'); } else { A.info(); toast('說明欄已收起，按 I 再打開'); } };
  v.addEventListener('pointerdown', e => { if (e.button) return; const w = lwNow(); let x = w; v.classList.add('on'); drag(v, e, dx => { x = w + dx; setLw(x, false); v.classList.toggle('shut', x < 110); }, () => { v.classList.remove('on', 'shut'); if (x < 110) { setLw(w); shut(); } else if (x !== w) setLw(x); }); });
  v.addEventListener('dblclick', () => setLw(LW0));
  v.addEventListener('keydown', e => { const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (d) setLw(lwNow() + d); else if (e.key === 'Home') setLw(LW0); else return; e.preventDefault(); e.stopPropagation(); });
}
setLw(+ls.get('lw') || LW0, false); addEventListener('resize', () => setLw(+ls.get('lw') || LW0, false));
$('#split').addEventListener('pointerdown', e => { const h = $('#detail').offsetHeight; U.min = false; drag(e.target, e, (dx, dy) => { document.documentElement.style.setProperty('--dh', clamp(h - dy, 140, innerHeight * .7) + 'px'); drawAll(); }, mv => { if (mv) ls.set('dh', $('#detail').offsetHeight); rDetail(); drawAll(); }); });
if (+ls.get('dh')) document.documentElement.style.setProperty('--dh', clamp(+ls.get('dh'), 140, innerHeight * .7) + 'px');
/* 說明欄 */
let infoK; const info = e => { const s = e.target.closest?.('[data-i]')?.dataset.i || '說明|把游標移到任何控制項上，這裡會說明它的用途。'; if (s === infoK) return; infoK = s; const [a, b] = s.split('|'); $('#infoT').textContent = a; $('#infoB').textContent = b || ''; }; document.addEventListener('pointerover', info); document.addEventListener('focusin', info);

/* ───── 鍵盤 ───── */
document.addEventListener('keydown', e => {
  const el = e.target, k = e.key, low = k.toLowerCase(), code = kcode(e), cmd = e.ctrlKey || e.metaKey; if ($('#dlg').open || U.home) return; if (grab && k === 'Tab') { e.preventDefault(); if (!e.repeat) grab.tab(); return; } if (k === 'Escape') { grab?.cancel(); pvStop(); endAud(); closeMenu(); U.ns.clear(); if (U.ss.size) { U.ss.clear(); rSession(); } drawRoll(); return; }
  if (menuEl) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); const b = [...menuEl.querySelectorAll('button')], i = b.indexOf(document.activeElement); b[(i + (k === 'ArrowDown' ? 1 : -1) + b.length) % b.length]?.focus(); } return; }
  const typing = el.matches('input,select,textarea'); if (typing) { if (k === 'Enter') el.blur(); return; } if (U.cts.size && ctKey(e, k, low, cmd)) return;
  if (el.matches('[role=slider][data-k]') && /^(Arrow|Home|End)/.test(k)) { e.preventDefault(); const q = kq(el), v = q.get(), d = k === 'ArrowUp' || k === 'ArrowRight' ? 1 : k === 'ArrowDown' || k === 'ArrowLeft' ? -1 : 0; if (!e.repeat) snap(); kset(el, q, k === 'Home' ? q.min : k === 'End' ? q.max : q.st ? clamp(v + d * q.st, q.min, q.max) : kv(q, clamp(kn(q, v) + d * (e.shiftKey ? .005 : .03), 0, 1))); return; }
  if (cmd) { const f = { z: () => e.shiftKey ? A.redo() : A.undo(), y: A.redo, d: dupl, j: () => { if (U.view === 'arr') edJoin(); }, l: () => { if (U.view === 'arr') edLoop(); }, g: () => { const t = T(U.tr); grpDlg(t?.isGrp ? t : grpOf(P, t) || t); }, u: () => { if (U.det === 'clip' && !caOn() && clipOf()?.notes) A.qz(); }, e: split, c: () => { if (copyN() || copyA()) return; const c = clipOf(); if (c) { clipbd = structuredClone(c); lastBd = 'c'; toast('已拷貝片段'); } }, x: () => { if (noteSel().length) cutN(); else if (copyA()) del(); }, v: () => lastBd === 'n' && U.det === 'clip' && !caOn() && clipOf()?.notes ? pasteN() : paste(), a: () => { if (U.view === 'arr' && U.foc) { U.ns.clear(); U.ac = new Set(P.tracks.flatMap(t => t.arr.map(a => a.id))); return drawArr(); } const c = clipOf(); if (c?.notes && U.det === 'clip' && !caOn()) { U.ns = new Set(c.notes); drawRoll(); } }, s: () => { flush(); toast('已保存在這個瀏覽器'); } }[low]; if (low === 'f' && e.altKey) { e.preventDefault(); fadeQ('fi'); fadeQ('fo'); return; } if (f) { e.preventDefault(); f(); } return; }
  if (k === ' ') { e.preventDefault(); if (e.repeat) return; if (eng.playing) eng.stop(); else if (e.shiftKey) ctx.resume().then(() => { eng.play(); $('#bPlay').classList.add('on'); }); else play(); return; }
  if (k === 'Tab' && !e.shiftKey && (el === document.body || el.closest('.slot'))) { e.preventDefault(); A.view({ dataset: { v: U.view === 'arr' ? 'session' : 'arr' } }); return; }
  if (e.altKey && (k === '1' || k === '2')) { e.preventDefault(); A.view({ dataset: { v: k === '1' ? 'session' : 'arr' } }); return; }
  if (k === 'F10') { e.preventDefault(); A.back(); return; }
  if (U.kb && !e.shiftKey && !e.altKey) { const i = KEYS.indexOf(code); if (i >= 0) { e.preventDefault(); if (!e.repeat) { const dr = target()[0]?.inst.type === 'drum'; if (!dr || i < 16) on('k' + code, (dr ? 36 : 12 * (U.oct + 2)) + i); } return; } if (/^[zxcv]$/.test(code)) { ({ z: () => A.oct({ dataset: { v: 1 } }), x: () => A.oct({ dataset: { v: -1 } }), c: () => A.vel({ dataset: { v: -10 } }), v: () => A.vel({ dataset: { v: 10 } }) })[code](); return; } }
  if (U.view === 'arr' && U.ac.size && !U.ns.size && !e.altKey && !e.repeat) { if (code === 'r') return edFlip(); if (k === '0') return edMute(); }
  if (U.view === 'arr' && !e.altKey && !e.repeat) { if (code === 'h') return A.fith(); if (code === 'w') return A.fitw(); }
  if (code === 'c' && e.shiftKey && !e.altKey && !e.repeat) return A.cap();
  if (code === 'm') return A.kb(); if (code === 'i') return A.info(); if (code === 'b') { U.draw = !U.draw; return rDetail(); } if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); return del(); }
  if (k === 'Enter') { if (el.matches('.it')) return loadItem(items[el.dataset.n]); if (el.matches('button')) return; if (U.view === 'session') { const b = $(`.slot[data-t="${U.tr}"][data-s="${U.slot}"] button`); if (b) A.launch(b); } return; }
  if (/^Arrow/.test(k)) { const dx = (k === 'ArrowRight') - (k === 'ArrowLeft'), dy = (k === 'ArrowDown') - (k === 'ArrowUp'), c = clipOf(); if (caPt()) { e.preventDefault(); caNudge(dx, -dy, e.shiftKey, e.repeat); } else if (U.det === 'clip' && U.ns.size && c?.notes) { e.preventDefault(); edit(() => U.ns.forEach(n => { if (dx) delete n.sw; if (dx && e.shiftKey) { n.d = Math.max(Math.min(U.grid, .125), n.d + dx * U.grid); return; } n.s = clamp(n.s + dx * U.grid, 0, c.len - .0625); n.p = clamp(n.p - dy * (e.shiftKey ? 12 : 1), 0, 127); }), drawAll); } else if (U.view === 'arr' && U.ac.size && dx) { e.preventDefault(); nudge(dx, e.shiftKey); } else if (U.view === 'session') { e.preventDefault(); const i = clamp(P.tracks.findIndex(t => t.id === U.tr) + dx, 0, P.tracks.length - 1); selSlot(P.tracks[i], clamp(U.slot + dy, 0, P.scenes.length - 1), true); $(`.slot[data-t="${U.tr}"][data-s="${U.slot}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
});
document.addEventListener('keyup', e => off('k' + kcode(e))); addEventListener('blur', () => [...held.keys()].forEach(off));

/* ───── 浮動面板 ─────
   立體空間與和弦助手共用：可以拖標題列移動，開著時照樣能播放、編輯 */
const FPS = {};
function fpOpen(id, name, btn) {
  if (FPS[id]) { fpShut(id); return null; } closeMenu(); closeProj(); const el = document.createElement('section'); el.id = id; el.className = 'fp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', name); el.innerHTML = `<header class="fph"><b>${name}</b><button data-a="fpx" data-v="${id}" aria-label="關閉">✕</button></header><div class="fpb"></div>`; document.body.append(el); FPS[id] = { el, btn }; fpPlace(id); for (const k in FPS) FPS[k].el.classList.toggle('top', k === id); $(btn)?.classList.add('on'); $(btn)?.setAttribute('aria-expanded', 'true'); return el.lastChild;
}
function fpShut(id) { const f = FPS[id]; if (!f) return; const had = f.el.contains(document.activeElement); f.el.remove(); delete FPS[id]; $(f.btn)?.classList.remove('on'); $(f.btn)?.setAttribute('aria-expanded', 'false'); if (id === 'chP') chHush(); if (id === 'voP') voStop(); if (id === 'mmP') mmL = null; if (had) $(f.btn)?.focus({ preventScroll: true }); }
/* 記住上次的位置；視窗變小時拉回看得見的地方。手機版固定貼齊底部，由樣式決定 */
function fpPlace(id, x, y) { const { el } = FPS[id]; if (x == null) [x, y] = (ls.get('fp.' + id) || '').split(',').map(Number); const w = el.offsetWidth, h = el.offsetHeight; if (!(x >= 0) || y == null) { x = innerWidth - w - 14; y = 54; } el.style.left = clamp(x, 0, Math.max(0, innerWidth - w)) + 'px'; el.style.top = clamp(y, 0, Math.max(0, innerHeight - Math.min(h, 60))) + 'px'; }
addEventListener('resize', () => { for (const id in FPS) fpPlace(id, FPS[id].el.offsetLeft, FPS[id].el.offsetTop); });
document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.('.fp'); for (const id in FPS) FPS[id].el.classList.toggle('top', FPS[id].el === el); if (!el || !e.target.closest('.fph') || e.target.closest('button') || innerWidth <= 820) return;
  const x = el.offsetLeft, y = el.offsetTop; drag(el.firstChild, e, (dx, dy) => fpPlace(el.id, x + dx, y + dy), mv => mv && ls.set('fp.' + el.id, el.offsetLeft + ',' + el.offsetTop));
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || $('#dlg').open) return; const el = e.target.closest?.('.fp') || !projEl && !menuEl && e.target === document.body && $('.fp.top'); if (el) { e.stopPropagation(); fpShut(el.id); } }, true);


/* ───── 找回剛才的彈奏 ───── */
function recall() {
  if (eng.rec || P.tracks.some(t => RT(t.id)?.rec)) return toast('錄音中，請先停止'); const z = RC.last(id => trk(id)?.type === 'midi'); if (!z) return toast(RC.L.length ? '剛才的彈奏已經錄進片段了' : '還沒有可以找回的彈奏。先彈一段，再按這裡', 3500);
  const now = ctx.currentTime, arr = U.view === 'arr', S = P.sig, by = N => z.trs.map(id => [trk(id), N.filter(n => n.tr === id)]), cl = ({ p, v, s, d }) => ({ p, v, s, d }); for (const n of z.L) if (z.run && n.gb1 == null) n.gb1 = rcGb(n); let at = 0;
  edit(() => {
    const sel = []; if (arr) {
      if (z.run) for (const [t, N] of by(rcSong(z.L, 0, P.recq))) { const was = new Set(t.arr); at = Math.min(...N.map(n => n.s)); eng.putNotes(t, N.map(cl), t.arr.filter(a => a.clip.notes)); const a = t.arr.find(a => !was.has(a)) || t.arr.find(a => at >= a.start - EPS && at < a.start + a.len); sel.push([t, a]); }
      else {
        at = barAt(P, U.ins).t; const B = by(rcFree(z.L, bpmAt(P, at), now)), all = B.flatMap(x => x[1]), L = a => Math.max(...all.map(n => Math.max(barAt(P, a + n.s).e, nextBar(P, a + n.s + n.d - .5)))) - a; at = rcSlot(B.flatMap(([t]) => t.arr), at, L(at), x => nextBar(P, x));
        for (const [t, N] of B) { const len = L(at), a = { id: uid(), start: at, len, off: 0, clip: { id: uid(), name: t.name, len, notes: N.map(cl) } }; placeClip(t, a); sel.push([t, a]); }
      }
      U.ac = new Set(sel.map(([, a]) => a.id)); const [t, a] = sel[0]; U.ref = { k: 'a', tr: t.id, id: a.id }; U.tr = t.id;
    } else {
      const B = by(z.run ? z.L.map(n => ({ ...n, s: P.recq ? Math.round(n.at.gb / P.recq) * P.recq : n.at.gb, d: Math.max(.125, n.gb1 - n.at.gb) })) : rcFree(z.L, P.bpm, now)), all = B.flatMap(x => x[1]), a = Math.floor((Math.min(...all.map(n => n.s)) + .125) / S) * S; for (const n of all) n.s = Math.max(0, n.s - a); const len = eng.recEnd(all);
      for (const [t, N] of B) { const i = firstFree(t); t.clips[i] = { id: uid(), name: t.name, len, notes: N.map(cl) }; U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; U.tr = t.id; }
    }
    U.ns.clear(); U.det = 'clip'; fitRoll();
  }); const k = z.L.length; RC.L = RC.L.filter(n => !z.L.includes(n)); rcBtn(); if (arr) goSee(at); toast(arr ? `已找回剛才的彈奏，放在第 ${barN(at)} 小節` : `已找回剛才的彈奏，共 ${k} 個音符`, 3500);
}

/* ───── MIDI 旋鈕對應 ─────
   P.mm：這個專案的旋鈕 [{ c 頻道, n CC 編號, t 音軌, k 參數 }]；MMA：所有專案共用的功能 { 名稱: [頻道, 編號] } */
const MMF = [['play', '播放／停止'], ['rec', '編曲錄音'], ['cap', '找回剛才的彈奏'], ['metro', '節拍器'], ['loop', '循環'], ['undo', '復原'], ['prev', '上一軌'], ['next', '下一軌'], ['vol', '選取音軌的音量'], ['pan', '選取音軌的聲像'], ['mvol', '主音量']];
let MMA = (() => { try { const o = JSON.parse(ls.get('mma')) || {}; return Object.fromEntries(Object.entries(o).filter(([k, v]) => MMF.some(f => f[0] === k) && Array.isArray(v))); } catch { return {}; } })(), mmL = null, mmLast = null, mmT = 0, mmAt = -1e9, mmD = 0; const mmX = new Map(), mmQ = new Map();
/* 不能用 edit：它會整理專案並換掉參數物件，畫面上的旋鈕就連不到了 */
const mmSave = f => { snap(); f(); save(); }, mmList = () => Array.isArray(P.mm) ? P.mm : [], mmOf = (t, k) => mmList().find(m => m.t === t.id && m.k === k), mmCC = (c, n) => `CC ${n}・${tx('頻道')} ${c + 1}`;
const mmMenu = (t, k) => { if (!Midi.supported && !window.BTX) return []; const m = mmOf(t, k); return [['對應到 MIDI 旋鈕…', () => mmLearn({ t: t.id, k })], ...(m ? [['取消 MIDI 對應', () => { mmSave(() => { P.mm = mmList().filter(x => x !== m); }); if (FPS.mmP) rMm(); toast('已取消對應'); }]] : []), '-']; };
async function mmLearn(x) {
  if (!FPS.mmP) fpOpen('mmP', 'MIDI 旋鈕對應', '#bMore'); mmL = x; rMm(); if (!midi.ins.length || MO.mi === 'off') { await A.midion(); if (FPS.mmP) rMm(); }
}
const mmSame = (m, c, n) => m.c === c && m.n === n, mmFree = (c, n) => { for (const k in MMA) if (MMA[k][0] === c && MMA[k][1] === n) delete MMA[k]; };
function mmGot(c, n, v) {
  if (U.home) return; kick(); mmLast = { c, n, v };
  if (mmL) {   /* 學習中：第一個收到的旋鈕就是要對應的。一個旋鈕只控制一樣東西 */
    const L = mmL; mmL = null; mmX.delete(c + '.' + n); mmFree(c, n); if (L.a) { mmSave(() => { P.mm = mmList().filter(m => !mmSame(m, c, n)); }); MMA[L.a] = [c, n]; } else mmSave(() => { P.mm = [...mmList().filter(m => !mmSame(m, c, n) && !(m.t === L.t && m.k === L.k)), { c, n, t: L.t, k: L.k }]; }); ls.set('mma', JSON.stringify(MMA)); rMm(); toast('已對應，轉動看看'); return;
  }
  const a = Object.keys(MMA).find(k => MMA[k][0] === c && MMA[k][1] === n), m = a ? null : mmList().find(m => mmSame(m, c, n)); if (!a && !m) return;
  if (a && !/^(vol|pan|mvol)$/.test(a)) { const i = c + '.' + n, was = mmX.get(i)?.x || 0; mmX.set(i, { x: v }); if (v >= 64 && was < 64) mmDo(a); return; }
  const t = a ? a === 'mvol' ? P.master : T(U.tr) : T(m.t), k = a ? a === 'mvol' ? 'vol' : a : m.k; if (!t || !autoRef(t, k)) return; mmQ.set(c + '.' + n, { t, k, x: v / 127 }); if (mmT) return; const w = 14 - (performance.now() - mmAt); if (w <= 0 || document.hidden) mmRun(); else mmT = setTimeout(mmRun, w);
}
const mmDo = a => { if (a === 'play') eng.playing ? eng.stop() : play(); else if (a === 'prev' || a === 'next') A.trn({ dataset: { v: a === 'next' ? 1 : -1 } }); else A[a](); };
/* 一次送來很多數值時合併成每 14 毫秒一次 */
function mmRun() {
  clearTimeout(mmT); mmT = 0; const now = performance.now(), D = []; for (const [i, { t, k, x }] of mmQ) {
    const cur = autoAll(t)[k], o = mmX.get(i), id = t.id + k, st = o?.id === id && Math.abs(o.set - cur) < .004; let ok = true;
    if (ls.get('mmp') === '1' && !st) { const p = o?.id === id ? o.x : null; ok = Math.abs(x - cur) < .025 || p != null && (p - cur) * (x - cur) <= 0; }   /* 轉到目前的位置才接手 */
    if (!ok) { mmX.set(i, { id, x, set: NaN }); continue; } if (now - mmAt > 900) snap(); mmAt = now; mmPut(t, k, x); mmX.set(i, { id, x, set: autoAll(t)[k] }); D.push([t, k]);
  } mmQ.clear(); if (!D.length) return; mmAt = now; eng.sync(); save(); for (const [t, k] of D) mmShow(t, k);
}
function mmPut(t, k, x) {
  if (k === 'vol') return void (t.vol = pos2db(x)); if (k === 'pan') return panQ(t).set(x * 2 - 1); if (k === 'sa' || k === 'sb') return void (t.sends[k === 'sb' ? 1 : 0] = x); if (SPAX[k]) return void (spOn(t)[SPAX[k]] = Math.abs(x - .5) < .01 ? 0 : x * 2 - 1);
  const r = autoRef(t, k), v = autoTo(r.q, x), [a, id, key] = k.split(':'); if (k === 'cut') t.inst.p.cut = v; else if (a === 'in') t.inst.p[id] = v; else if (r.band) r.f.p.b[r.band - 1][key.split('.')[1]] = v; else r.f.p[key] = v;
}
/* 畫面上的旋鈕跟著轉 */
function mmShow(t, k) {
  const r = autoRef(t, k); let n = 0; for (const e of $$('[data-k*=":"]')) { const q = kq(e); if (q?.ak !== k || (q.at || U.tr) !== t.id || e.onpointermove) continue; if (e.tagName === 'SELECT') { e.value = r.get(); continue; } const v = q.get(); e._a = null; e.firstChild.style.setProperty('--v', kn(q, v)); e.children[1].textContent = e._s = kf(q, v); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', kf(q, v)); if (!n++) q.after?.(); }
  if (t.id === U.tr && !r.mix && U.det === 'dev') { eqPaint(); if (r.q.o || r.band || !n) { clearTimeout(mmD); mmD = setTimeout(() => { if (!$('.knob:active,.fader:active')) rDetail(); }, 220); } }
}
function rMm() {
  const b = FPS.mmP?.el.lastChild; if (!b) return; const foc = focKeep(b), st = b.scrollTop, on = midi?.ins.length && MO.mi !== 'off', nm = x => x.a ? tx(MMF.find(f => f[0] === x.a)[1]) : (t => t ? `${tx(t.name)}：${autoName(t, x.k).split('：').map(tx).join('：')}` : '')(T(x.t)), row = (n, c, del, btn = '') => `<li><span>${n}</span>${c ? `<b data-notx>${c}</b><button type="button" ${del} aria-label="取消對應">✕</button>` : btn}</li>`;
  b.innerHTML = `<p class="mms ${mmL ? 'on' : ''}" role="status">${mmL ? `<b data-notx>${esc(nm(mmL))}</b><span>${on ? '轉動或按下 MIDI 裝置上要用的旋鈕或按鍵' : '先接上 MIDI 裝置'}</span>` : '<span>在任何旋鈕或推桿上按右鍵（手機長按），選「對應到 MIDI 旋鈕」，再轉動實體旋鈕。</span>'}${mmL ? '<button type="button" data-a="mmx">取消</button>' : ''}${on ? '' : '<button type="button" data-a="mmon">連接 MIDI 裝置</button>'}</p>${devMsg.midi ? `<p class="bad">${esc(devMsg.midi)}。</p>` : ''}
  <h4>這個專案的旋鈕</h4><ul class="mml">${mmList().map((m, i) => { const t = T(m.t), ok = t && autoRef(t, m.k); return row(ok ? `<span data-notx>${esc(nm(m))}</span>` : '找不到這個參數', mmCC(m.c, m.n), `data-a="mmdel" data-n="${i}"`); }).join('') || '<li><small>還沒有對應</small></li>'}</ul>
  <h4>常用功能</h4><p><small>所有專案共用。按鍵類的功能，請把控制器的按鍵設成「按下才送出」。</small></p><ul class="mml">${MMF.map(([k, n]) => row(n, MMA[k] && mmCC(...MMA[k]), `data-a="mmfx" data-v="${k}"`, `<button type="button" data-a="mmf" data-v="${k}" aria-label="設定：${n}">指定</button>`)).join('')}</ul>
  <label class="o"><input type="checkbox" data-c="mmp" ${ls.get('mmp') === '1' ? 'checked' : ''}><span>轉到目前的數值才開始控制</span></label><p><small>避免數值在剛轉動時突然跳動。</small></p>`; b.scrollTop = st; foc();
}

/* ───── 語音控制 ───── */
let voH = [], voS = '', voT = 0, voPart = '', voLv = 0, voHi = '', voHT = 0, voEng = ''; const voRecs = () => P.tracks.some(t => t.type === 'audio' && (RT(t.id)?.rec || RT(t.id)?.aa) || RT(t.id)?.q?.rec && t.type === 'audio') || eng.rec && audioArm().length > 0;
const voStop = () => { clearInterval(voT); voPart = ''; if (Voice.stop()) rVo(); }, voSay = (q, a, bad) => { voPart = ''; voH = [{ q, a, bad }, ...voH].slice(0, 4); rVoS(); };
const VOERR = { 'not-allowed': '沒有取得麥克風權限。請在瀏覽器或手機的設定允許使用麥克風', 'service-not-allowed': '這裡不能使用語音辨識。可以改用打字下指令', network: '語音辨識需要網路，請檢查連線後再試一次', 'audio-capture': '找不到麥克風，請確認已接上裝置', 'no-speech': '沒有聽到聲音，再試一次', 'language-not-supported': '語音辨識不支援目前的語言', nolang: '這台電腦還沒有安裝目前語言的語音辨識。請到 Windows 設定的「時間與語言」→「語音」新增語言', busy: '麥克風正在使用中，請先關閉收音', nolangzh: '這台電腦沒有可以用的中文語音辨識。請到 Windows 設定的「時間與語言」→「語言」新增「中文（簡體，中國）」，並勾選語音辨識。裝好後重新開機，就能用繁體中文的指令', winmic: '沒有取得麥克風權限。請到 Windows 設定的「隱私權」→「麥克風」，允許傳統型應用程式使用麥克風', vobusy: 'Windows 語音服務忙碌中。請過幾分鐘再試，或改用打字下指令', voslow: '語音辨識啟動太久，沒有準備好。請再試一次，或改用打字下指令', nocmd: '沒有這個指令', silent: '沒有收到聲音。請確認 Windows 的麥克風沒有靜音，也選對了輸入裝置', soft: '有聲音，但太小聲，聽不出內容。請靠近麥克風，或在 Windows 把麥克風音量調高', heard: '有聽到聲音，但認不出是哪個指令。請再說一次', hold: '播放中沒有執行，因為聽得不夠確定。請按一次「開始聽」只說一句，或先停止播放', none: '這台手機沒有語音辨識服務。可以改用打字下指令' };
const voDead = () => false;
function voGo() {
  if (Voice.on) { voStop(); return rVo(); } if (voRecs()) return toast('錄音中不能使用語音控制，免得說話聲被錄進去', 4000); voS = '';
  voLv = 0; voHint(''); voSig = voNames(); Voice.start(LANG, ls.get('voh') === '1', (k, v) => {
    if (k === 'lvl') return voLvl(v); if (k === 'hint') return voHint(v); if (k === 'eng') { voEng = v; return rVo(); } kick(); voHint(''); if (k === 'on') { voS = 'on'; rVoS(); } else if (k === 'part') { voPart = v; rVoS(); } else if (k === 'err') { if (v !== 'aborted' && !voDead(v)) voSay('', VOERR[v] || '語音辨識停止了，請再試一次', 1); } else if (k === 'low') voLow(v); else if (k === 'ask') voLow(v, 0, 1); else if (k === 'hold') { if (!voLow(v, 1)) voSay(v[0] || '', VOERR.hold, 1); } else if (k === 'end') { clearInterval(voT); voPart = ''; rVo(); }
    else if (k === 'text') { if (voRecs()) return; const loose = !Voice.hands && !eng.playing;   /* 播放中要整句相符，免得音樂或閒聊觸發 */ voGot(v, { voice: 1, strict: Voice.hands || eng.playing, loose }); }
  }); clearInterval(voT); voT = setInterval(() => { if (Voice.on && voRecs()) { voStop(); voSay('', '開始錄音了，語音控制先關閉', 1); rVo(); } }, 300); rVo();
}
/* 即時音量與聽的狀況。電腦版才有，只收到數字 */
function voLvl(v) { voLv = v; const e = $('#voL i'); if (e) e.style.transform = `scaleX(${v / 100})`; }
const VOHI = { quiet: '還沒有聽到聲音', silent: '麥克風沒有收到聲音。請確認沒有靜音，也選對了輸入裝置', soft: '有聲音，但太小聲。請靠近麥克風，或把麥克風音量調高', heard: '有聽到聲音，但不是可以用的指令' };
function voHint(k) { clearTimeout(voHT); if (voQ) k = ''; voHi = VOHI[k] || ''; const e = $('#voN'); if (e) e.textContent = tx(voHi); if (voHi) voHT = setTimeout(() => voHint(''), 6000); }
/* Windows 的辨識固定用系統預設的麥克風，和設定裡選的不同時提醒 */
async function voMic() {
  if (Voice.kind !== 'win' || !$('#voM')) return; const L = (await navigator.mediaDevices?.enumerateDevices?.().catch(() => []) || []).filter(d => d.kind === 'audioinput'), e = $('#voM'); if (!e) return;
  const nm = d => d.label.replace(/^[^-]{2,20} - /, ''), a = L.find(d => d.deviceId === 'default'), b = MO.dev && L.find(d => d.deviceId === MO.dev); if (!a?.label) return e.replaceChildren();
  const dif = b?.label && !/^(default|communications)$/.test(b.deviceId) && nm(b) !== nm(a); e.innerHTML = `<p><small>${esc(`使用的麥克風：${nm(a)}`)}</small></p>${dif ? `<p class="bad">${esc(`語音控制固定用 Windows 預設的麥克風，和織音設定裡選的「${nm(b)}」不同。`)}<br>要更換時，請在 Windows 的音效設定改預設輸入裝置。</p>` : ''}`;
}
navigator.mediaDevices?.addEventListener?.('devicechange', () => voMic());
/* 指令要比對的名稱。音色與效果每種語言只算一次，音軌每次都用目前的專案 */
const VX = {}, VTRK = { zh: '第{n}軌|音軌{n}', hans: '第{n}轨|音轨{n}', en: 'track {n}', ja: 'トラック{n}', ko: '트랙 {n}|{n}번 트랙', es: 'pista {n}' }, VCUR = { zh: '這一軌|這軌|目前的音軌', hans: '这一轨|这轨|当前音轨', en: 'this track', ja: 'このトラック', ko: '이 트랙', es: 'esta pista|la pista' };
function voX() {
  const c = VX[LANG] ||= { i: new VNames(PRESETS.map(p => ({ k: p, n: tx(p.n), g: [tx(p.cat), ...(p.sub ? [tx(p.sub)] : [])] })), LANG), f: new VNames([...Object.keys(FX).map(k => ['fx', k, FX[k].n]), ...Object.keys(MFX).map(k => ['mfx', k, MFX[k].n])].map(([kind, type, n]) => ({ k: { kind, type, n }, n: tx(n), s: kind === 'fx' ? VFXAL[LANG][type]?.split('|') : [] })), LANG) };
  /* 有音軌的名稱就叫鼓組時，說「鼓組」指那一軌；切片等其他鼓機音軌不再一起列出來問 */
  const dn = tx('鼓組'), hasD = P.tracks.some(t => tx(t.name).toLowerCase().includes(dn.toLowerCase()));
  return { ...c, t: new VNames([...P.tracks, P.master].map((t, i) => ({ k: t.id, n: tx(t.name), s: [...(P.tracks[i] ? VTRK[LANG].split('|').flatMap(s => [i + 1, ...vNum[LANG](i + 1)].map(n => s.replace('{n}', n))) : []), ...(t.id === U.tr ? VCUR[LANG].split('|') : [])], g: isDrum(t) && !hasD ? [dn] : [] })), LANG, [...c.i.words, ...new Set(PRESETS.map(p => tx(p.cat)))]) };
}
Voice.X = voX;
/* 要使用者選的時候：標題與選項。用按的，或說「第 2 個」 */
let voQ = null; const voAsk = (q, h, L, more) => { voQ = { q, h, L: L.slice(0, 6), more: more || L.length > 6 }; voPart = ''; rVoQ(); };
function rVoQ() { const e = $('#voQ'); if (!e) return; e.innerHTML = voQ ? `<p><b>${voQ.h}</b></p>${voQ.L.map((x, i) => `<button type="button" data-a="vopick" data-n="${i}"><i data-notx>${i + 1}</i><span data-notx>${esc(x.l)}</span></button>`).join('')}${voQ.more ? '<p><small>還有其他符合的項目，說出完整名稱就會直接使用。</small></p>' : ''}<button type="button" class="no" data-a="vopick" data-n="-1">都不是</button>` : ''; }
const voPick = i => { const x = voQ?.L[i], q = x?.q || voQ?.q; voQ = null; rVoQ(); if (x) voDo(q, x.r); };
function voGot(v, o) {
  const r = vHear(v, LANG, voX(), o); if (!r) { const m = o.voice && Voice.hands ? null : vNoTrk(v, LANG, voX()); return voSay(v[0] || '', o.voice && Voice.hands ? '' : m ? '沒有這個名稱的音軌' : '沒有這個指令', 1); }
  if (o.voice && !o.sure && Voice.kind === 'win' && vNearMidi(r, LANG)) { const m = vSay(VOC.flatMap(x => x[1]).find(c => c[0] === 'addm'), LANG).find(s => /MIDI/.test(s)); return voAsk(r.q, '你是說哪一個？', [{ l: m, q: m, r: { id: 'addm' } }, { l: r.say || r.q, r }]); }
  if (r.ask) return voAsk(r.q, r.ask.length > 1 ? '你是說哪一個？' : '你是說這個嗎？', r.ask.map(x => ({ l: x.say, q: x.say, r: x }))); voDo(r.say && o.voice ? `${r.q} → ${r.say}` : r.q, r); return true;
}
/* 聽到了，但把握很低（說得太快時常這樣）：不直接執行，停止播放時先問。連續聽時沒有把握就不理會 */
function voLow(v, hold, any) {
  if (voRecs() || voQ) return !hold; const r = vHear(v, LANG, voX(), { voice: 1, strict: 1 }); /* 播放中只問「停止」，這時最常說，按錯也沒有影響 */ if (r && !r.ask && (any || !eng.playing || r.id === 'stop' && !Voice.hands) && r.id !== 'pick' && r.id !== 'nopick') return voAsk(v[0], '沒聽清楚，是要這個嗎？', [{ l: r.say || v[0].replace(/(?<=[\u4e00-\u9fff]) | (?=[\u4e00-\u9fff])/g, ''), q: r.say || v[0], r }]), true;
  if (!hold && !Voice.hands) voSay('', '聽得不夠清楚，請再說一次', 1);
}
async function voDo(q, r) {
  if (r.id === 'pick' || r.id === 'nopick') { if (voQ && (r.id === 'nopick' || voQ.L[r.n - 1])) { voPick(r.id === 'pick' ? r.n - 1 : -1); } else voSay(q, '沒有可以選的項目', 1); return; }
  let a; voQ = null; rVoQ(); try { a = await (r.t || r.i || r.f ? voRun2(r) : voRun(r.id, r.n)); } catch (e) { a = { bad: '無法執行，請再試一次' }; } if (a?.ask) return voAsk(q, a.ask, a.L);
  if (FPS.voP || a?.bad) voSay(q, a?.bad || a || '好了', !!a?.bad); if (!FPS.voP) toast(a?.bad || a || '好了'); voAgain();
}
/* 電腦版連續聽的時候，音軌名稱有變動就用新的名稱重新開始 */
let voSig = ''; const voNames = () => [...P.tracks.map(t => t.name)].join('|'), voAgain = () => { if (Voice.on && Voice.hands && Voice.kind === 'win' && voNames() !== voSig) { voStop(); voGo(); } };
/* 效果的主要量：乾濕優先，沒有時用深度或驅動 */
const voMain = d => { const Q = (FX[d.type] || {}).params || []; for (const k of ['mix', 'amt', 'dep', 'dr']) { const q = Q.find(q => q.k === k && !q.o && q.max > q.min); if (q) return q; } return d.type === 'amp' ? Q.find(q => q.k === 'gain') : null; };
/* 帶名稱的指令。有好幾個符合時不猜，傳回 { ask, L } 讓使用者選 */
async function voRun2(r) {
  const one = (k, x) => ({ ...r, [k]: { L: [x], r: 0 } }), no = k => { const t = P.tracks.findIndex(t => t.id === k) + 1; return t ? VTRK[LANG].split('|')[0].replace('{n}', t) + ' ' : ''; };
  if (r.t?.L.length > 1) return { ask: '哪一條音軌？', L: r.t.L.map(x => ({ l: no(x.k) + x.n, r: one('t', x) })) };
  const t = T(r.t ? r.t.L[0].k : U.tr), nm = tx(t.name), say = (k, n) => `${nm}：${!n ? tx(k) : /zh|hans/.test(LANG) ? `${k === '已移除' ? tx('移除') : tx(k)} ${n}` : `${n} ${tx(k)}`}`, set = (k, v) => { edit(() => t[k] = v, () => { rSession(); rArr(); }); quietChk(); }, mas = t === P.master;
  if (r.i) {
    const L = r.i.L; if (L.length > 1) { const d = L.every(x => x.k.cat === '鼓組'), S = d ? L : [...L].sort((a, b) => (b.k.sub === a.k.sub ? 0 : r.i.H ? r.i.H.has(b) - r.i.H.has(a) : 0) || /^實錄/.test(b.k.n) - /^實錄/.test(a.k.n) || a.k.n.length - b.k.n.length || a.o - b.o); return { ask: '要用哪一個音色？', L: S.map(x => ({ l: S.some(y => y !== x && y.n === x.n) ? `${x.n}（${tx(x.k.sub || x.k.cat)}）` : x.n, r: one('i', x) })) }; }
    const p = L[0].k; if (r.id === 'seti' && t.type !== 'midi') return { bad: '這一軌不能換音色，請先選樂器音軌' };
    await loadItem(p, r.id === 'addi' ? { blank: true } : { tr: t.id }); return r.id === 'addi' ? `${tx('已新增音軌')}：${tx(p.n)}` : say('換成', tx(p.n));
  }
  if (r.f) {
    const F = r.f.L;
    if (r.id === 'fxadd') {
      if (F.length > 1) return { ask: '要加上哪一個效果？', L: F.map(x => ({ l: x.n, r: one('f', x) })) }; const k = F[0].k; if (k.kind === 'mfx' && t.type !== 'midi') return { bad: 'MIDI 效果只能放在 MIDI 軌' };
      await loadItem({ kind: k.kind, type: k.type, n: k.n }, { tr: t.id }); return say('加上', F[0].n);
    }
    const D = [...(t.mfx || []).map(d => ['mfx', d]), ...t.fx.map(d => ['fx', d])].map(([kind, d]) => ({ kind, d, x: F.find(x => x.k.kind === kind && x.k.type === d.type) })).filter(x => x.x && (!r.u || r.u === x.d.id)); if (!D.length) return { bad: `${nm}：${tx('沒有這個效果')}${/zh|hans|ja/.test(LANG) ? '（' : ' ('}${F.length > 1 ? r.fq : F[0].n}${/zh|hans|ja/.test(LANG) ? '）' : ')'}` };
    const pc = d => { const q = d && voMain(d); return q ? Math.round(kn(q, d.p[q.k]) * 100) : null; };
    if (D.length > 1) return { ask: '要調整哪一個效果？', L: D.map(({ d, x }) => ({ l: `${x.n}${pc(d) == null ? '' : ` ${pc(d)}%`}${d.on ? '' : `（${tx('已關閉')}）`}`, r: { ...r, u: d.id } })) };
    const { d, kind, x } = D[0], go = f => edit(f, rDetail);
    if (r.id === 'fxon' || r.id === 'fxoff') { const on = r.id === 'fxon'; if (d.on !== on) go(() => { d.on = on; }); return say(on ? '打開' : '關掉', x.n); }
    if (r.id === 'fxdel') { go(() => { const c = kind === 'mfx' ? t.mfx : t.fx; c.splice(c.indexOf(d), 1); }); return say('已移除', x.n); }
    const q = kind === 'fx' && voMain(d); if (!q) return { bad: '這個效果沒有單一的份量可以調，請用旋鈕' }; const v = r.id === 'fxset' ? r.n / 100 : clamp(kn(q, d.p[q.k]) + (r.id === 'fxup' ? .1 : -.1), 0, 1); if (v > 1) return { bad: '請說 0 到 100 之間的數字' };
    go(() => { d.p[q.k] = kv(q, v); }); arPoke(t, `fx:${d.id}:${q.k}`); return `${nm}：${x.n} ${pc(d)}%`;
  }
  switch (r.id) {
    case 'selt': spSel(t.id); return nm; case 'loudt': case 'softt': edit(() => { t.vol = clamp((t.vol <= -60 ? -40 : t.vol) + (r.id === 'loudt' ? 3 : -3), -60, 12); }, () => { rSession(); rArr(); }); return `${nm}：${fv(t.vol)} dB`;
    case 'mutet': case 'mutet0': case 'solot': case 'solot0': { if (mas) return { bad: '主軌不能靜音或獨奏' }; const k = r.id.startsWith('mute') ? 'mute' : 'solo', on = !r.id.endsWith('0'); set(k, on); return say(k === 'mute' ? on ? '靜音' : '取消靜音' : on ? '獨奏' : '取消獨奏'); }
  }
}
/* 做完傳回一句話；做不到時傳回 { bad } */
async function voRun(id, n) {
  const t = T(U.tr), set = (t, k, v) => { edit(() => t[k] = v, () => { rSession(); rArr(); }); quietChk(); return t.name; }, nth = () => P.tracks[n - 1], no = { bad: `沒有第 ${n} 軌` }, seek = x => { U.ins = x; if (eng.playing) { eng.stop(); eng.play(x); } else eng.sp = x; if (U.view === 'arr') { goSee(x); drawArr(); } }, tempo = b => { const z = zone('bpm'); edit(() => { z.bpm = b; }); return `速度 ${b}`; }, now = () => zone('bpm').bpm;
  switch (id) {
    case 'play': if (eng.playing) return '已經在播放'; await play(); return '播放';
    case 'stop': if (!eng.playing) return '已經停止'; eng.stop(); return '停止';
    case 'rec': if (recState() && recState().c !== 'warn') return '已經在錄音'; if (audioArm().length) voStop(); await A.rec(); return eng.rec ? '開始錄音' : { bad: '沒有開始錄音' };
    case 'recoff': { const s = recState()?.stop; if (!s) return '沒有在錄音'; A.recstop({ dataset: { k: s } }); return '停止錄音'; }
    case 'cap': { const k = RC.last(id => trk(id)?.type === 'midi'); recall(); return k ? '已找回剛才的彈奏' : { bad: '還沒有可以找回的彈奏' }; }
    case 'top': seek(0); return '回到開頭'; case 'bar': seek(barT(P, n - 1)); return `第 ${n} 小節`;
    case 'scene': if (!P.scenes[n - 1]) return { bad: `沒有第 ${n} 個場景` }; U.slot = n - 1; launchScene(n - 1); return `播放場景 ${n}`;
    case 'bpm': return n < 40 || n > 240 ? { bad: '速度要在 40 到 240 之間' } : tempo(n); case 'faster': return tempo(Math.min(240, now() + 5)); case 'slower': return tempo(Math.max(40, now() - 5));
    case 'met1': case 'met0': if (eng.metro !== (id === 'met1')) A.metro(); return id === 'met1' ? '節拍器已打開' : '節拍器已關閉'; case 'loop1': case 'loop0': if (P.loop.on !== (id === 'loop1')) A.loop(); return id === 'loop1' ? '循環已打開' : '循環已關閉';
    case 'next': case 'prev': mmDo(id); return tx(T(U.tr).name); case 'trk': if (!nth()) return no; spSel(nth().id); return tx(nth().name);
    case 'mute': case 'mute0': return `${tx(set(t, 'mute', id === 'mute'))}：${tx(id === 'mute' ? '靜音' : '取消靜音')}`; case 'solo': case 'solo0': return `${tx(set(t, 'solo', id === 'solo'))}：${tx(id === 'solo' ? '獨奏' : '取消獨奏')}`;
    case 'muten': if (!nth()) return no; return `${tx(set(nth(), 'mute', true))}：${tx('靜音')}`; case 'solon': if (!nth()) return no; return `${tx(set(nth(), 'solo', true))}：${tx('獨奏')}`;
    case 'louder': case 'softer': edit(() => { t.vol = clamp((t.vol <= -60 ? -40 : t.vol) + (id === 'louder' ? 3 : -3), -60, 12); }, () => { rSession(); rArr(); }); return `${tx(t.name)}：${fv(t.vol)} dB`;
    case 'addm': A.addmidi(); return '已新增音軌'; case 'adda': A.addaudio(); return '已新增音軌'; case 'undo': case 'redo': { const L = id === 'undo' ? undo : redo, k = L.length; A[id](); return L.length < k ? id === 'undo' ? '已復原' : '已重做' : { bad: '沒有可處理的步驟' }; }
    case 'mark': addMark(eng.playing ? snapA(eng.pos().sp) : U.ins); return '已加上標記'; case 'arr': case 'ses': A.view({ dataset: { v: id === 'arr' ? 'arr' : 'session' } }); return id === 'arr' ? '編曲' : 'Session'; case 'save': await A.psave(); return '好了'; case 'off': fpShut('voP'); voStop(); return '語音控制已關閉';
  }
}
/* 指令清單裡帶名稱的部分。範例用目前專案的音軌；按了放進輸入框，可以改成自己要的名稱 */
function voList() {
  const S = { t: tx((P.tracks.find(isDrum) || P.tracks[0]).name), i: tx('實錄平台鋼琴').replace(VSTRIP, ''), f: tx('殘響'), n: 30 }, ex = s => esc(s.replace(/\{(\w)\}/g, (_, k) => S[k])), names = a => `<p data-notx>${a.map(esc).join(LANG === 'zh' || LANG === 'hans' || LANG === 'ja' ? '、' : ', ')}</p>`;
  return VOX2.map(([g, L]) => `<h4>${g}</h4><div class="voc">${L.map(c => { const A = vSay(c, LANG), k = A.find(s => s.includes('{t}') && !s.startsWith(A[0])); return [A[0], ...(k && !A[0].includes('{t}') ? [k] : [])].map(s => `<button type="button" data-notx data-a="vofill">${ex(s)}</button>`).join(''); }).join('')}</div>`).join('') + `<h4>音色名稱</h4><p><small>音色庫裡的名稱都能說，「實錄」可以省略。也可以只說一部分，例如下面的分類，再從符合的音色裡選。</small></p>${names([...new Set(PRESETS.map(p => tx(p.sub || p.cat)))])}<h4>效果名稱</h4><p><small>沒有說音軌時，用目前選取的音軌。</small></p>${names([...Object.values(FX), ...Object.values(MFX)].map(f => tx(f.n)))}`;
}
function rVoS() { const e = $('#voS'); if (!e) return; e.innerHTML = Voice.on ? `<p class="vow" role="status"><i></i>${voPart ? `<span data-notx>${esc(voPart)}</span>` : `<span>${voS === 'on' ? '正在聽，請說指令' : Voice.kind === 'win' && LANG === 'ja' ? '準備中…第一次約需 10 秒' : '準備中…'}</span>`}</p>${Voice.kind === 'win' ? `<div class="vom" id="voL" aria-hidden="true"><small>麥克風音量</small><span><i></i></span></div><p class="von" id="voN" role="status">${voHi}</p>` : ''}` : ''; if (Voice.on) voLvl(voLv); const h = $('#voH'); h.innerHTML = voH.map(x => `<li class="${x.bad ? 'bad' : ''}">${x.q ? `<span data-notx>${esc(x.q)}</span>` : ''}${x.a ? `<b>${esc(x.a)}</b>` : ''}</li>`).join(''); }
function rVo() {
  const b = FPS.voP?.el.lastChild; $('#bVox')?.classList.toggle('live', Voice.on); if (!b) return; if (!b.firstChild) b.innerHTML = `<div id="voC"></div><div id="voS"></div><div id="voQ" role="group" aria-live="polite"></div><form id="voF"><input id="voI" type="text" maxlength="60" autocomplete="off" enterkeyhint="go" aria-label="打字下指令" placeholder="也可以打字，例如：速度 120"><button>執行</button></form><ul id="voH" aria-live="polite"></ul><details id="voD"><summary>可以說的指令</summary><div></div></details>`;
  const foc = focKeep($('#voC')), K = Voice.kind; $('#voC').innerHTML = Voice.wait ? '<p>準備中…</p>' : Voice.can ? `<button type="button" class="vog ${Voice.on ? 'on' : ''}" data-a="vogo" aria-pressed="${Voice.on}">${ic('vox')}<span>${Voice.on ? '停止聽' : '開始聽'}</span></button>${Voice.more ? `<label class="o"><input type="checkbox" data-c="voh" ${ls.get('voh') === '1' ? 'checked' : ''}><span>連續聽，不用每次按</span></label>` : ''}<p><small>${K === 'win' ? '只比對織音的指令清單，在這台電腦上辨識，聲音不會上傳，也不會保存。' : K === 'and' ? '由手機的語音服務辨識，聲音可能會傳給服務廠商。織音不會保存你的聲音。' : '由瀏覽器的語音服務辨識，聲音可能會傳給服務廠商。織音不會保存你的聲音。'}</small></p>` : `<p class="bad">這個瀏覽器沒有語音辨識，可以在下面打字下指令。</p>`; if (K === 'win' && LANG === 'ja') $('#voC').insertAdjacentHTML('beforeend', `<p><small>日文的語音只能用固定指令，例如播放、停止、靜音，以及第 1 到第 8 軌。包含其他數字、音色或效果名稱的指令，請用打字。</small></p>`); if (K === 'win' && voEng === 'slow') $('#voC').insertAdjacentHTML('beforeend', `<p class="bad">新版的語音辨識還在準備，這次先用舊版，比較不準。下次開始聽會再試新版。</p>`); if (K === 'win' && voEng === 'old') $('#voC').insertAdjacentHTML('beforeend', `<p class="bad">${/^(zh|hans)$/.test(LANG) ? '目前使用 Windows 舊版的語音辨識，比較不準。到 Windows 設定的「時間與語言」→「語言」新增「中文（簡體，中國）」並勾選語音辨識，重新開機後會自動改用新版。' : '目前使用 Windows 舊版的語音辨識，比較不準。到 Windows 設定的「時間與語言」→「語言」安裝目前語言的語音辨識，重新開機後會自動改用新版。'}</p>`); if (K === 'win') { const m = $('#voM')?.innerHTML || ''; $('#voC').insertAdjacentHTML('beforeend', `<div id="voM">${m}</div>`); voMic(); } foc();
  const l = b.dataset.l !== LANG; if (l) { b.dataset.l = LANG; $('#voD div').innerHTML = VOC.map(([g, L]) => `<h4>${g}</h4><div class="voc">${L.map(c => { const s = vSay(c, LANG)[0]; return `<button type="button" data-notx data-a="vosay" data-v="${esc(s)}">${esc(s.replace('{n}', { bpm: 120, bar: 5, trk: 2, scene: 1 }[c[0]] || 2))}</button>`; }).join('')}</div>`).join('') + voList(); } rVoS(); rVoQ();
}
document.addEventListener('submit', e => { if (e.target.id !== 'voF') return; e.preventDefault(); const i = $('#voI'), s = i.value.trim(); if (!s) return; if (voGot([s], { loose: true })) i.value = ''; });
document.addEventListener('visibilitychange', () => { if (document.hidden && Voice.on) { voStop(); rVo(); } });

/* ───── 立體空間 ───── */
const SV0 = { a: -.42, b: .5, z: 1 }; let spV = { ...SV0 }, spK = '', spG = null, spMode = 'xy', spLv = {}, spAt = 0;
const spPos = (t, i) => t.sp || { ...spDef(i, P.tracks.length), ...(t.pan ? { x: t.pan } : {}) }, spOn = t => { if (!t.sp?.on) t.sp = { ...spPos(t, P.tracks.indexOf(t)), on: true }; return t.sp; };
const spSel = id => { if (U.tr === id) return; U.tr = id; U.ref = null; U.ac.clear(); U.ns.clear(); rSession(); rArr(); rDetail(); rKeys(); };
const spQ = (t, k, n, i) => ({ ak: k, at: t.id, n, min: -1, max: 1, def: 0, get: () => spPos(t, P.tracks.indexOf(t))[SPAX[k]], set: v => spOn(t)[SPAX[k]] = Math.abs(v) < .02 ? 0 : v, f: v => spFmt(SPAX[k], v), i: `${n}|${i}`, after: spSync });
const spSync = () => { const t = trk(U.tr), c = $(`#spP [data-c=spon][data-t="${U.tr}"]`); if (t && c && c.checked !== !!t.sp?.on) c.checked = !!t.sp?.on; const k = $('#spP [data-c=kpon]'); if (t && k) k.checked = kitOn(t); };
function rSp() {
  const b = FPS.spP?.el.lastChild; if (!b) return; const kt = kitT(); if (!kt) spKit = null; const t = trk(U.tr), L = P.tracks, st = b.querySelector('.spl')?.scrollTop || 0, R = P.room; KN.sp = []; spK = spSig();
  if (!b.firstChild) { b.innerHTML = '<div class="spv"><canvas id="spC" tabindex="0" aria-label="立體空間圖。方向鍵移動選取的聲音，Page Up 與 Page Down 調整高低" data-i="立體空間圖|拖曳圓球移動聲音，按住 Shift 拖曳調整高低。拖曳空白處轉動視角，滾輪縮放，雙擊空白處回到原本的視角。"></canvas><div class="spm" role="group" aria-label="拖曳圓球時"></div></div><div class="spr"></div>'; }
  b.querySelector('.spm').innerHTML = [['xy', '移動前後左右'], ['z', '移動高低']].map(([k, n]) => `<button data-a="spmode" data-v="${k}" class="${spMode === k ? 'on' : ''}" aria-pressed="${spMode === k}">${n}</button>`).join('');
  const kn4 = t && !kt ? [knob('sp', spQ(t, 'sx', '左右位置', '聲音在你的左邊或右邊。')), knob('sp', spQ(t, 'sy', '前後位置', '聲音在你的前方或後方，離你越遠越小聲。')), knob('sp', spQ(t, 'sz', '高低位置', '聲音比耳朵高還是低。')), knob('sp', { n: '寬度', min: 0, max: 1, def: .3, u: '%', get: () => spPos(t, L.indexOf(t)).w, set: v => spOn(t).w = v, after: spSync, i: '寬度|左右聲道分開的角度。0% 時整個聲音集中在一個點。' })].join('') : '';
  b.querySelector('.spr').innerHTML = `${kt ? kitSide(kt) : `<div class="spl">${L.map(x => `<div class="spi ${x.id === U.tr ? 'sel' : ''}" style="--c:${x.color}"><button data-a="spsel" data-t="${x.id}" aria-pressed="${x.id === U.tr}"><i></i><span>${esc(x.name)}</span></button>${isDrum(x) ? `<button data-a="kpopen" data-t="${x.id}" class="kpo ${kitOn(x) ? 'on' : ''}" aria-label="${esc(x.name)}：展開鼓件" data-i="展開鼓件|分別調整大鼓、小鼓、銅鈸等每個鼓件在空間裡的位置。">鼓件 ›</button>` : ''}<input type="checkbox" data-c="spon" data-t="${x.id}" ${x.sp?.on ? 'checked' : ''} aria-label="${esc(x.name)}" data-i="放進立體空間|關閉時，這一軌照原本的聲像播放。"></div>`).join('')}</div>
  <div class="spb"><button data-a="spall">全部排開</button><button data-a="spoff">全部關閉</button></div>
  ${t ? `<h4>${esc(t.name)}</h4><div class="spk">${kn4}</div><div class="spb"><button data-a="spflip" data-i="左右對調|把聲音移到另一側的相同位置。">左右對調</button><button data-a="spzero" data-i="回到正前方|位置和寬度恢復成預設。">回到正前方</button></div>` : '<h4>請選取一條音軌</h4>'}`}
  <h4>房間</h4><div class="spk">${pknob('sp', pr('size', '大小', 2, 12, 4, { f: v => (v * 2).toFixed(1) + 'm', i: '房間大小|房間的寬度。越大，位置造成的距離差越明顯，反射聲也越長。' }), R)}${pknob('sp', pr('amt', '反射聲', 0, 1, .3, { u: '%', i: '反射聲|牆面反射的多寡，幫助耳朵分辨遠近。' }), R)}${pknob('sp', pr('dist', '距離感', 0, 2, 1, { u: '%', i: '距離感|越遠越小聲的程度。0% 時只有方向，不影響音量。' }), R)}</div>
  <label class="sps">聽的方式<select data-c="spmd">${opt([['hrtf', '耳機（最立體）'], ['spk', '喇叭']], R.md)}</select></label>${R.md === 'spk' ? '<p>兩支喇叭只能分辨左右和遠近，前後與高低會不明顯。</p>' : ''}`; b.querySelector('.spl').scrollTop = st; spDraw1();
}
const spSig = () => JSON.stringify([U.tr, P.room.md, P.tracks.map(t => [t.id, t.name, t.color, !!t.sp?.on, isDrum(t)]), spKit, kitT() && [U.pad, kitOn(kitT()), kitT().inst.pads.map(p => p.n), [...kitUsed(kitT())].join()]]);
/* ───── 鼓組展開：每個鼓件各自的位置 ───── */
let spKit = null; const kitT = () => { const t = trk(U.tr); return t && spKit === t.id && isDrum(t) ? t : null; };
const kitCol = i => COLORS[[0, 1, 1, 2, 1, 8, 4, 10, 8, 10, 5, 8, 10, 6, 10, 7][i]];
/* 剛開啟時整組放在正前方；之前擺過就用原本的位置 */
const kitBase = t => t.sp || { on: false, x: t.pan || 0, y: .5, z: 0, w: .3 };
const kitTurn = t => { t.sp = { ...kitBase(t), on: true }; t.ksp = { ...t.ksp, on: true, p: { ...t.ksp?.p } }; };
const kitPos = (t, i) => kitAt(t, i, spLive(t, 0, kitBase(t)));
const kitPut = (t, i, o) => { if (!kitOn(t)) kitTurn(t); const b = t.sp, q = { ...kitPad(t, i) }; for (const k of ['x', 'y', 'z']) if (k in o) q[k] = +(clamp(o[k], -1, 1) - b[k]).toFixed(3); if ('w' in o) q.w = o.w; t.ksp.p[i] = q; };
const kitUsed = t => { const S = new Set(); for (const c of [...t.clips, ...t.arr.map(a => a.clip)]) for (const n of c?.notes || []) if (n.p >= 36 && n.p < 52 && !n.m) S.add(n.p - 36); return S; };
const kitQ = (t, i, a, n, d) => ({ n, min: -1, max: 1, def: 0, get: () => kitAt(t, i, kitBase(t))[a], set: v => kitPut(t, i, { [a]: Math.abs(v) < .02 ? 0 : v }), f: v => spFmt(a, v), i: `${n}|${d}`, after: spSync });
/* 裝置裡鼓件的聲像也和位置同步 */
const padPan = (t, i) => { const p = t.inst.pads[i], q = pr('pan', '聲像', -1, 1, 0); if (!kitOn(t)) return pknob('dev', q, p); return knob('dev', { ...kitQ(t, i, 'x', '聲像', '左右位置。鼓件各自擺放時，會和立體空間裡的圓球一起移動。'), pn: t.id + '/' + i, after: () => rSpK() }); };
const kitSet = f => { const t = kitT(); if (!t) return; edit(() => { if (!kitOn(t)) kitTurn(t); for (let i = 0; i < 16; i++) t.ksp.p[i] = { w: kitPad(t, i).w ?? .1, ...f(i, t) }; }); };
const KVIEW = { lis: i => ({ x: KLAY[i][0], y: KLAY[i][1], z: KLAY[i][2] }), drm: i => ({ x: -KLAY[i][0] || 0, y: KLAY[i][1], z: KLAY[i][2] }), one: () => ({ x: 0, y: 0, z: 0 }),
  ring: (i, t) => { const S = kitUsed(t), L = [...Array(16).keys()].sort((a, b) => S.has(b) - S.has(a) || a - b), n = S.size || 16, k = L.indexOf(i), a = k % n / n * 2 * Math.PI, r = k < n ? .72 : .9; return { x: +(Math.sin(a) * r - t.sp.x).toFixed(3), y: +(Math.cos(a) * r - t.sp.y).toFixed(3), z: -t.sp.z || 0 }; } };
function kitSide(t) {
  const S = kitUsed(t), i = U.pad, on = kitOn(t), L = [...Array(16).keys()].sort((a, b) => S.has(b) - S.has(a) || a - b), N = t.inst.pads, d = kitQ;
  const kn = [d(t, i, 'x', '左右位置', '聲音在你的左邊或右邊。'), d(t, i, 'y', '前後位置', '聲音在你的前方或後方，離你越遠越小聲。'), d(t, i, 'z', '高低位置', '聲音比耳朵高還是低。'), { n: '寬度', min: 0, max: 1, def: .1, u: '%', get: () => kitPad(t, i).w ?? .1, set: v => kitPut(t, i, { w: v }), after: spSync, i: '寬度|左右聲道分開的角度。0% 時整個聲音集中在一個點。' }].map(q => knob('sp', q)).join('');
  return `<button data-a="kpback" class="kpb">‹ 全部音軌</button><label class="kpt"><input type="checkbox" data-c="kpon" ${on ? 'checked' : ''} data-i="鼓件各自擺放|關閉時，整組鼓從同一個位置發聲。擺好的位置會留著。"><span>鼓件各自擺放</span></label>
  <div class="spl kpl">${L.map(k => `<div class="spi ${k === i ? 'sel' : ''} ${S.has(k) ? '' : 'un'}" style="--c:${kitCol(k)}"><button data-a="kpsel" data-n="${k}" aria-pressed="${k === i}"><i></i><span>${esc(N[k].n)}</span>${S.has(k) ? '' : '<small>沒用到</small>'}</button></div>`).join('')}</div>
  <div class="spb kpv">${[['lis', '聽眾視角', '像坐在舞台前方，腳踏鈸在你的右邊。'], ['drm', '鼓手視角', '像坐在鼓椅上，左右和聽眾相反。'], ['ring', '環繞一圈', '有用到的鼓件平均圍在你的四周。'], ['one', '收在一起', '所有鼓件回到整組的位置。']].map(([k, n, x]) => `<button data-a="kpview" data-v="${k}" data-i="${n}|${x}">${n}</button>`).join('')}</div>
  <h4>${esc(N[i].n)}</h4><div class="spk">${kn}</div><div class="spb"><button data-a="kpflip" data-i="左右對調|把聲音移到另一側的相同位置。">左右對調</button><button data-a="kpzero" data-i="恢復位置|回到鼓組開始時的位置。">恢復位置</button></div>`;
}
const kitBalls = (t, dt) => { const s = eng.strips.get(t.id), S = kitUsed(t), on = kitOn(t), b = spLive(t, 0, kitBase(t)); return [...Array(16).keys()].map(i => { const p = s ? s.padPeak(i) : 0, d = p > 1e-4 ? clamp(1 + 20 * Math.log10(p) / 48, 0, 1) : 0, k = t.id + '/' + i, lv = spLv[k] = Math.max(d, (spLv[k] || 0) - dt * 1.6), q = kitAt(t, i, b); return { t, k: i, x: q.x, y: q.y, z: q.z, col: kitCol(i), n: t.inst.pads[i].n, lv, on, sel: i === U.pad, show: !S.size || S.has(i) || i === U.pad || lv > .02 }; }).filter(x => x.show).concat({ t, k: 'all', x: b.x, y: b.y, z: b.z, col: t.color, n: '整組', lv: 0, on: false }); };
const kitPick = i => { U.pad = i; if (U.det === 'dev' && !U.min) rDetail(); };
/* 播放中有位置自動化時，圓球跟著實際的位置走 */
const spLive = (t, i, q0) => { const q = q0 || spPos(t, i), A = t.sp?.on && autoLv(t)?.auto, s = A && ['pan', 'sx', 'sy', 'sz'].some(k => A[k]?.length) && eng.strips.get(t.id)?.spc; return s ? s.at : q; };
function spDraw1() {
  const c = $('#spC'); if (!c?.clientWidth) return; const now = performance.now(), dt = Math.min(.1, (now - spAt) / 1000); spAt = now;
  const kt = kitT(), L = kt ? kitBalls(kt, dt) : P.tracks.map((t, i) => { const s = eng.strips.get(t.id), p = s ? Math.max(s.peak(0), s.peak(1)) : 0, d = p > 1e-4 ? clamp(1 + 20 * Math.log10(p) / 48, 0, 1) : 0, v = spLv[t.id] = Math.max(d, (spLv[t.id] || 0) - dt * 1.6), q = spLive(t, i); return { t, x: q.x, y: q.y, z: q.z, col: t.color, n: t.name, lv: v, on: !!t.sp?.on, sel: t.id === U.tr }; });
  spG = spDraw(cv(c), L, spV, css, now / 1000, { spk: P.room.md === 'spk', still: matchMedia('(prefers-reduced-motion:reduce)').matches });
}
/* 混音器上的聲像旋鈕跟著圓球走，播放自動化時也一樣 */
/* 播放編曲時，讓旋鈕、推桿、選單與面板跟著自動化移動。只改畫面，不動存起來的數值；停止或改播 Session 就回到原本的位置 */
const autoOn = t => { const s = t?.auto && eng.playing && eng.strips.get(t.id); return !!s && eng.src(s.rt) === 'a'; };
/* 錄製自動化：編曲錄音時，任何參數的數值被改變（旋鈕、推桿、曲線圖、選單、開關）就寫進編曲的自動化線 */
const AR = { on: ls.get('arec') !== '0', v: null, x: 0, g: new Map(), poke: new Set(), done: new Set(), dn: false };
addEventListener('pointerdown', () => AR.dn = true, true); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => AR.dn = false, true);
const arGo = () => AR.on && eng.rec && eng.playing && ctx.currentTime >= eng.t0 - .03, arPoke = (t, k) => { if (t && k && arGo()) AR.poke.add(t.id + '|' + k); };
const arClose = (g, x) => {
  const L = g.t.auto[g.k] = autoWrite(g, Math.max(x, g.x0), true); AR.g.delete(g.id); const H = AHOLD.get(g.t.id); H?.delete(g.k); if (H && !H.size) AHOLD.delete(g.t.id); AR.done.add(g.id);
  const O = U.ao[g.t.id] ||= []; if (!O.includes(g.k) && O.length < 3) O.push(g.k); for (const e of $$('[data-k*=":"]')) { const q = kq(e); if (q?.ak === g.k && (q.at || U.tr) === g.t.id) (e.closest('.selp') || e).classList.add('au'); } return L;
};
const arFin = x => { if (!AR.g.size) return; for (const g of [...AR.g.values()]) arClose(g, x ?? AR.x); eng.sync(); save(); if (U.view === 'arr') rArr(); };
const arTick = () => {
  if (!arGo()) { arFin(); AR.v = null; AR.poke.clear(); return; }
  const x = eng.pos().sp, now = performance.now(), T = allT(P), V = new Map(T.map(t => [t, autoAll(t)])); if (!AR.v) { AR.v = V; AR.x = x; AR.done.clear(); return; }
  if (x < AR.x - .01) { const H = [...AR.g.values()]; for (const g of H) arClose(g, P.loop.on ? Math.max(AR.x, Math.min(P.loop.end, AR.x + .5)) - .003 : AR.x); AR.x = P.loop.on ? Math.min(x, P.loop.start) : x; if (AR.dn) for (const g of H) arOpen(g.t, g.k, g.pts.at(-1).v, now, 1); }   /* 循環跳回開頭：手還按著就從頭接著寫 */
  for (const t of T) {
    const a = V.get(t), b = AR.v.get(t); if (!b) continue; const ch = Object.keys(a).filter(k => k in b && Math.abs(a[k] - b[k]) > 1e-6 || AR.poke.has(t.id + '|' + k)); if (ch.length > 6) continue;   /* 一次變很多是換預設組合或音色，不是轉旋鈕 */
    for (const k of ch) { const g = AR.g.get(t.id + '|' + k) || arOpen(t, k, b[k], now); if (g.hold) g.pts.push({ t: x, v: a[k] }); else { if (x > g.pts.at(-1).t + 1e-4) g.pts.push({ t: x, v: a[k] }); else g.pts.push({ t: g.pts.at(-1).t + 1e-3, v: a[k] }); } g.at = now; }
  }
  AR.poke.clear(); AR.v = V; AR.x = x; let end = false; for (const g of [...AR.g.values()]) if (!AR.dn && now - g.at > (g.dn ? 40 : 350)) { arClose(g, x); end = true; } else g.t.auto[g.k] = autoWrite(g, Math.max(x, g.pts.at(-1).t));
  if (end) { eng.sync(); save(); if (U.view === 'arr') rArr(); }
};
const arOpen = (t, k, v0, now, keep) => {
  const orig = [...(t.auto[k] || [])], hold = !!autoRef(t, k)?.q?.o, g = { id: t.id + '|' + k, t, k, x0: AR.x, orig, hold, at: now, dn: AR.dn, pts: [{ t: AR.x, v: !keep && orig.length && autoOn(t) ? autoVal(orig, AR.x, hold) : v0 }] };
  AR.g.set(g.id, g); if (!AHOLD.has(t.id)) AHOLD.set(t.id, new Set()); AHOLD.get(t.id).add(k); eng.autoTake(t.id, k); return g;
};
/* 此刻在這一軌生效的自動化，包括正在播的片段；同一個時間點只算一次 */
let lvA = { x: -1, M: new Map() }; const autoLv = t => { const s = t?.auto && eng.playing && eng.strips.get(t.id); if (!s) return null; const p = eng.pos(), x = p.gb + p.sp * 1e6; if (lvA.x !== x) lvA = { x, M: new Map() }; if (!lvA.M.has(t)) lvA.M.set(t, eng.autoOf(t, s, p.sp, p.gb)); return lvA.M.get(t); };
let lvT = {}; const liveT = t => { const A = autoLv(t); if (!A) return t; const x = eng.pos().sp; if (lvT.A !== A || lvT.x !== x) lvT = { A, x, e: autoEff(A, x)?.tr || t }; return lvT.e; };
const autoNow = (t, q, x) => { const a = t.auto[q.ak]; if (AMIXN[q.ak]) return q.min + autoVal(a, x) * (q.max - q.min); const r = autoRef(t, q.ak); if (!r) return null; const v = autoTo(r.q, autoVal(a, x, !!r.q.o)); return r.q.o && !q.o ? r.q.o.findIndex(o => o[0] === v) : v; };
/* 拖曳正在自動化的參數時說明一次，20 秒內不重複 */
let tipAt = -1e9; const autoTip = (f, ks) => { const t = T(U.tr); if (f && !ks.some(k => autoLv(t)?.auto[`fx:${f.id}:${k}`]?.length) || arGo() || performance.now() - tipAt < 20000) return; tipAt = performance.now(); toast('這個參數正由自動化控制，放開後會回到自動化的數值', 4000); };
const autoPut = (e, q, v) => { if (e.tagName === 'SELECT') { e.value = v; return; } const s = kf(q, v); e.firstChild.style.setProperty('--v', kn(q, v)); if (e._s !== s || e._a == null) e.children[1].textContent = e._s = s; if (q.ak === 'vol') for (const d of $$(`[data-db="${q.at}"]`)) d.textContent = s.replace('dB', ''); };
let autoWas = false; function autoSync() {
  const any = eng.playing && allT(P).some(t => { const A = autoLv(t)?.auto; return A && Object.keys(A).some(k => A[k].length); }); if (!any && !autoWas) return; autoWas = any; const x = eng.pos().sp, on = new Map();
  for (const e of $$('[data-k*=":"]')) {
    const q = kq(e), S = e.tagName === 'SELECT'; if (!q?.ak) continue; const t = T(q.at || U.tr); if (!t) continue; const w = aHeld(t, q.ak); if (!!e._w !== w) { e._w = w; (e.closest('.selp') || e).classList.toggle('arw', w); } if (e.onpointermove) continue; if (!on.has(t)) on.set(t, autoLv(t));
    if (q.ak === 'pan' && t.sp?.on || S && document.activeElement === e) continue; const v = on.get(t)?.auto[q.ak]?.length && !w ? autoNow(on.get(t), q, x) : null;
    if (v == null) { if (e._a != null) { const b = S ? autoRef(t, q.ak)?.get() : q.get(); autoPut(e, q, b); e._a = null; if (!S) { e.setAttribute('aria-valuenow', b); e.setAttribute('aria-valuetext', kf(q, b)); } } continue; }
    if (e._a === v) continue; autoPut(e, q, v); e._a = v;
  }
  const t = T(U.tr), L = t && liveT(t); if (t) for (const el of $$('.rkp')) { const i = el.dataset.f, f = i.startsWith('inst-') ? rkInst(L) : L.fx?.find(f => f.id === i); if (!f || L === t && !el._l) continue; const s = JSON.stringify(f.p); if (L !== t && el._l === s) continue; el._l = L === t ? '' : s; rackShow(el, f.type, f.p); }
}
function panSync() { for (const e of $$('[data-pn]')) { const [id, pd] = e.dataset.pn.split('/'), t = trk(id); if (!t?.sp?.on || pd && !kitOn(t)) { e._v = null; continue; } const v = pd ? kitPos(t, +pd).x : spLive(t, P.tracks.indexOf(t)).x; if (e._v === v) continue; e._v = v; const q = kq(e); e.firstChild.style.setProperty('--v', kn(q, v)); e.children[1].textContent = kf(q, v); e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', kf(q, v)); } }
const spPut = (t, o, k) => { if (k != null && k !== 'all') { kitPut(t, k, o); eng.sync(); save(); rSpK(); return; } if (k === 'all' && !kitOn(t)) kitTurn(t); Object.assign(spOn(t), o); eng.sync(); save(); rSpK(); };
/* 只更新旋鈕數值，不重建面板 */
const rSpK = () => { if (FPS.spP) { knobRef(FPS.spP.el); spSync(); } };
document.addEventListener('pointerdown', e => {
  const c = e.target; if (c.id !== 'spC' || e.button) return; const r = c.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, h = spG?.hit.find(h => Math.hypot(h.x - X, h.y - Y) < Math.max(h.r + 5, e.pointerType === 'touch' ? 24 : 0)); c.focus({ preventScroll: true });
  if (!h) { const v0 = { ...spV }; c.style.cursor = 'grabbing'; drag(c, e, (dx, dy) => { spV.a = v0.a + dx * .008; spV.b = clamp(v0.b + dy * .006, .12, 1.45); spDraw1(); }, () => c.style.cursor = ''); return; }
  const t = h.b.t, k = h.b.k, i = P.tracks.indexOf(t), at = () => k == null ? spPos(t, i) : k === 'all' ? kitBase(t) : kitAt(t, k, kitBase(t)), q0 = { ...at() }; if (k == null) spSel(t.id); else if (k !== 'all') { kitPick(k); if (!eng.playing) { ctx.resume(); eng.noteOn(t, 36 + k, 100)?.off(); } } rSp(); let on = false, was = null, z = q0.z, base = null;
  drag(c, e, (dx, dy, ev) => {
    if (!on) { on = true; snap(); } const up = spMode === 'z' || ev.shiftKey; if (up !== was) { was = up; const q = at(); base = { dy, z: q.z, x: q.x, y: q.y, X: ev.clientX, Y: ev.clientY, g: spG.C.plane(h.x + dx, h.y + dy, q.z) }; }
    if (up) return spPut(t, { z: +clamp(base.z + spG.C.up(dy - base.dy, h.d), -1, 1).toFixed(3) }, k);
    const g = spG.C.plane(h.x + dx, h.y + dy, base.z); if (g && base.g) spPut(t, { x: +clamp(base.x + g[0] - base.g[0], -1, 1).toFixed(3), y: +clamp(base.y + g[1] - base.g[1], -1, 1).toFixed(3) }, k);
  }, mv => mv && rSp());
});
document.addEventListener('pointermove', e => { const c = e.target; if (c.id !== 'spC' || e.buttons) return; c.style.cursor = spG?.hit.some(h => Math.hypot(h.x - e.offsetX, h.y - e.offsetY) < h.r + 5) ? 'grab' : ''; });
document.addEventListener('dblclick', e => { if (e.target.id !== 'spC') return; if (!spG?.hit.some(h => Math.hypot(h.x - e.offsetX, h.y - e.offsetY) < h.r + 5)) { spV = { ...SV0 }; spDraw1(); } });
document.addEventListener('wheel', e => { if (e.target.id !== 'spC') return; e.preventDefault(); spV.z = clamp(spV.z * Math.exp(-e.deltaY * .0012), .6, 2.5); spDraw1(); }, { passive: false });
document.addEventListener('keydown', e => {
  if (e.target.id !== 'spC') return; const t = trk(U.tr), D = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', 1], ArrowDown: ['y', -1], PageUp: ['z', 1], PageDown: ['z', -1] }[e.key]; if (!t || !D || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); e.stopPropagation(); if (!e.repeat) snap(); const kt = kitT(), q = kt ? kitAt(t, U.pad, kitBase(t)) : spPos(t, P.tracks.indexOf(t)); spPut(t, { [D[0]]: +clamp(q[D[0]] + D[1] * (e.shiftKey ? .01 : .05), -1, 1).toFixed(3) }, kt ? U.pad : undefined);
}, true);
const spDone = () => { renderAll(); };

/* ───── 和弦助手 ───── */
U.ch = { r: 'C', q: 'maj', v: 0, o: 0 }; let chKey = null, chSeven = false, chHeld = null, chTmr = [], chSeq = null, chAsk = 0; U.cp = (() => { try { const a = JSON.parse(ls.get('cprog')); return Array.isArray(a) ? a.filter(c => CHQ[c?.q] && /^[A-G][♯♭]?$/.test(c.r) && c.b > 0) : []; } catch { return []; } })(); let chBeats = 0;
const chSave = () => ls.set('cprog', JSON.stringify(U.cp)), chTrk = () => { const t = trk(U.tr); return t?.type === 'midi' && !isDrum(t) ? t : null; };
const chKey0 = () => { const k = P.songKey || (/^(major|minor|harm)$/.test(P.scale.type) ? P.scale : null) || detectKey(P.tracks) || { root: 0, type: 'major' }; return { root: k.root, type: k.type === 'major' || k.type === 'mixo' ? 'major' : 'minor' }; };
const chHush = () => { chAsk++; chTmr.forEach(clearTimeout); chTmr = []; chSeq = null; chHeld?.(); chHeld = null; $$('#chP .cpi.now').forEach(x => x.classList.remove('now')); };
/* 用目前音軌的音色彈；選到鼓組或音訊軌時改用鋼琴。hold 是秒數，沒給就等放開 */
async function chPlay(c, hold) {
  chHeld?.(); chHeld = null; const no = ++chAsk; pvStop(); await ctx.resume(); let t = chTrk(); if (!t) { const it = { n: '和弦', kind: 'inst' }, inst = loopInst({ cat: '' }); if (await needLib(instLibs(inst)) === false || no !== chAsk) return; t = { ...pvTrack(it, inst), vol: -6, pan: 0, sends: [0, 0], fx: [], mfx: [], sp: null }; }
  if (no !== chAsk) return; const H = chNotes(c).map(n => playN(t, clamp(n.p, 0, 127), 92)), b = performance.now(); let k = 0; const off = () => { clearTimeout(k); if (chHeld === off) chHeld = null; H.forEach(h => h?.off()); }; chHeld = off; if (hold) k = setTimeout(off, hold * 1000); return () => { if (chHeld === off) k = setTimeout(off, Math.max(0, 900 - (performance.now() - b))); };
}
const chSelect = c => { U.ch = { ...U.ch, ...c, t: 1 }; U.ch.v = Math.min(U.ch.v, CHQ[U.ch.q].t.length - 1); rCh(); };
function rCh() {
  const b = FPS.chP?.el.lastChild; if (!b) return; const K = chKey ||= chKey0(), c = U.ch, Q = CHQ[c.q], L = chNotes(c), S = chSpell(c), d = chDeg(c, K), f = document.activeElement, fk = b.contains(f) && (f.dataset.cw ? `[data-cw="${f.dataset.cw}"]` : f.dataset.cq ? `[data-cq="${f.dataset.cq}"]` : f.id ? '#' + f.id : ''), sy = b.scrollTop;
  const lo = Math.floor(L[0].p / 12) * 12, wk = [0, 2, 4, 5, 7, 9, 11], hit = new Map(L.map(n => [n.p, n.i])); let W = '', B = ''; for (let o = 0; o < 3; o++) { wk.forEach((x, i) => { const p = lo + o * 12 + x, h = hit.get(p); W += `<button tabindex="-1" class="pw1${h != null ? ' on' : ''}" data-cn="${p}" aria-label="${nn(p)}">${h != null ? S[h] : x ? '' : nn(p)}</button>`; }); for (const [x, i] of [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6]]) { const p = lo + o * 12 + x, h = hit.get(p); B += `<button tabindex="-1" class="pb1${h != null ? ' on' : ''}" data-cn="${p}" style="left:${(o * 7 + i) / 21 * 100}%" aria-label="${nn(p)}">${h != null ? S[h] : ''}</button>`; } }
  const kn = CWM[keyPos(K)], kname = K.type === 'minor' ? CWN[keyPos(K)] : kn;
  b.innerHTML = `<div class="chw"><div class="chk"><label>調<select id="chR" data-c="chroot" aria-label="主音">${opt(NOTE.map((n, i) => [i, n]), K.root)}</select></label><select id="chT" data-c="chtype" aria-label="大調或小調">${opt([['major', '大調'], ['minor', '小調']], K.type)}</select><select id="chS" data-c="chseven" aria-label="圓盤上的和弦">${opt([['0', '三和弦'], ['1', '七和弦']], chSeven ? '1' : '0')}</select></div>
  <svg id="cw" viewBox="0 0 400 400" role="group" aria-label="和弦圓盤" data-i="和弦圓盤|外圈是大和弦，中圈是小和弦，內圈是減和弦。上色的是這個調裡的和弦，相鄰的和弦有共同音，接起來最順。按住會一直響。">${cwSvg(K, c, chSeven)}<text class="cc" x="200" y="196">${kname}</text><text class="cd" x="200" y="220">${K.type === 'minor' ? '小調' : '大調'}</text></svg>
  <ul class="chl">${CHFN.map((n, i) => `<li class="f${i}"><b>${n}</b><span>${CHFD[i]}</span></li>`).join('')}</ul></div>
  <div class="chi"><div class="chn"><button class="on" data-a="chplay" aria-label="再聽一次">${ic('play')}</button><h3 translate="no">${chName(c)}</h3><p>${Q.n}${d ? `<br><span>${kname} ${K.type === 'minor' ? '小調' : '大調'}</span> <b translate="no">${d.n}</b>` : '<br><span>不在這個調裡</span>'}</p></div>
  <ol class="cht">${L.map(n => `<li class="${n.i ? '' : 'r'}"><b translate="no">${S[n.i]}</b><span>${IVN[Q.t[n.i].join('.')]}</span></li>`).join('')}</ol><div class="chp" role="group" aria-label="鍵盤位置" translate="no">${W}${B}</div>
  <div class="cho"><label>轉位<select id="chV" data-c="chinv">${opt(['原位', '第一轉位', '第二轉位', '第三轉位', '第四轉位', '第五轉位'].slice(0, Q.t.length).map((n, i) => [i, n]), Math.min(c.v, Q.t.length - 1))}</select></label><label>八度<select id="chO" data-c="choct">${opt([[-2, '-2'], [-1, '-1'], [0, '0'], [1, '+1'], [2, '+2']], c.o)}</select></label></div>
  <h4>換個種類</h4><div class="chq">${Object.entries(CHQ).filter(([, x]) => x.f === Q.f).sort((x, y) => +(y[0] === 'maj') - +(x[0] === 'maj')).map(([k, x]) => `<button data-cq="${k}" class="${k === c.q ? 'on' : ''}" aria-pressed="${k === c.q}" aria-label="${x.n}" translate="no">${c.r + x.s}</button>`).join('')}</div>
  <h4>和弦進行</h4><div class="cpl">${U.cp.map((x, i) => `<span class="cpi${chSeq === i ? ' now' : ''}" data-ci="${i}"><button data-a="cpsel" data-n="${i}"><b translate="no">${chName(x)}</b><small>${x.b} 拍</small></button><button data-a="cpdel" data-n="${i}" aria-label="移除 ${chName(x)}">✕</button></span>`).join('') || '<p>選好和弦後按「加入進行」，把幾個和弦排在一起聽。</p>'}</div>
  <div class="cho"><button class="on" data-a="cpadd">加入進行</button><select id="chB" data-c="chbeat" aria-label="每個和弦的長度">${opt([[1, '1 拍'], [2, '2 拍'], [0, '1 小節'], [-2, '2 小節']], chBeats)}</select><button data-a="cpplay" ${U.cp.length ? '' : 'disabled'}>${chSeq == null ? '播放進行' : '停止'}</button><button data-a="cpclear" ${U.cp.length ? '' : 'disabled'}>清除</button></div><div class="cho"><button data-a="cpclip" data-i="變成 MIDI 片段|放進目前的音軌。在編曲畫面會放在插入點，在 Session 會放在空格子。">${U.cp.length ? '進行變成 MIDI 片段' : '和弦變成 MIDI 片段'}</button></div><div class="cho">${U.cp.length ? '<button data-a="cpct" data-i="放進和弦軌|把這組和弦進行放到編曲最上方的和弦軌，從插入點的小節開始。">進行放進和弦軌</button>' : ''}<button data-a="gen" data-i="文字產生和弦與旋律|寫下想要的感覺，產生可以再修改的音符。">文字產生…</button></div></div>`;
  b.scrollTop = sy; if (fk) b.querySelector(fk)?.focus({ preventScroll: true });
}
const chLen = () => chBeats > 0 ? chBeats : chBeats ? P.sig * 2 : P.sig;
function cpPlay() {
  if (chSeq != null) { chHush(); return rCh(); } chHush(); const go = i => { const c = U.cp[i]; if (!c || !FPS.chP) { chSeq = null; return rCh(); } chSeq = i; const s = c.b * 60 / P.bpm; U.ch = { r: c.r, q: c.q, v: c.v, o: c.o }; rCh(); chPlay(c, s * .96); chTmr = [setTimeout(() => go(i + 1), s * 1000)]; }; go(0);
}
document.addEventListener('pointerdown', e => {
  const g = e.target.closest?.('[data-cw]'), q = !g && e.target.closest?.('[data-cq]'), n = !g && !q && e.target.closest?.('[data-cn]'); if (!g && !q && !n || e.button) return; e.preventDefault(); if (chSeq != null) chHush(); let up;
  if (n) { const h = chTrk() && playN(chTrk(), +n.dataset.cn, 92); if (!h) return void chPlay({ ...U.ch }, .9); up = () => h.off(); } else { chPick(g || q); let done = false, r = null; chPlay(U.ch).then(f => { r = f; if (done) f?.(); }); up = () => { done = true; r?.(); }; }
  const end = () => { removeEventListener('pointerup', end); removeEventListener('pointercancel', end); up(); }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
const chPick = el => { if (el.dataset.cw) { const [i, k] = el.dataset.cw.split(',').map(Number); chSelect(cwChord(i, k, chKey, chSeven)); } else chSelect({ q: el.dataset.cq }); };
/* 鍵盤操作：Enter 彈一次 */
document.addEventListener('keydown', e => { const el = e.target.closest?.('[data-cw],[data-cq]'); if (!el || e.key !== 'Enter' || e.repeat) return; e.preventDefault(); e.stopPropagation(); if (chSeq != null) chHush(); chPick(el); chPlay(U.ch, 1.2); }, true);
Object.assign(A, {
  arec() { AR.on = !AR.on; ls.set('arec', AR.on ? '1' : '0'); if (!AR.on) arFin(); rArrBar(); toast(AR.on ? '編曲錄音時，轉動旋鈕會寫成自動化' : '編曲錄音時，轉動旋鈕不會寫成自動化'); },
  follow() { U.follow = !U.follow; ls.set('follow', U.follow ? '1' : '0'); rArrT(); }, alock() { edit(() => P.alock = P.alock === false, rArrBar); toast(P.alock === false ? '移動片段時，自動化會跟著走' : '自動化固定在原本的時間位置'); },
  amix() { U.amix = !U.amix; ls.set('amix', U.amix ? '1' : '0'); rArr(); },
  mkadd() { addMark(eng.playing ? snapA(eng.pos().sp) : U.ins); }, mkgo(e) { const m = P.marks.find(k => k.id === e.dataset.mk); if (m) goBeat(m.t); },
  mkprev() { const b = zoneAt(), m = P.marks.findLast(k => k.t < b - (eng.playing ? 1 : EPS)); goBeat(m ? m.t : 0); }, mknext() { const b = zoneAt(), m = P.marks.find(k => k.t > b + EPS); if (m) goBeat(m.t); else toast('後面沒有標記了'); },
  tfold(e) { const t = T(e.dataset.t), f = $$('.tri').indexOf(e); t.fold = !t.fold; arrOnly(); if (f >= 0) $$('.tri')[f]?.focus({ preventScroll: true }); },
  /* 全部音軌放進畫面：每軌平均分高度，放不下就全部收合 */
  fith() {
    if (U.hs) { for (const [id, f, a] of U.hs) { const t = T(id); if (t) { t.fold = f; t.ah = a; } } U.hs = null; return arrOnly(); }
    U.hs = [...P.tracks, ...P.groups].map(t => [t.id, t.fold, t.ah]); const H = $('#arrBody').clientHeight; for (const t of P.tracks) { t.fold = false; delete t.ah; } const R1 = rows(), n = R1.filter(r => !r.bus && !r.auto && !r.take).length, x = R1.reduce((s, r) => s + r.h, 0) - n * RH, h = Math.floor((H - x) / Math.max(1, n));
    for (const t of P.tracks) if (h >= RH) t.ah = Math.min(HMAX, h); else t.fold = true; $('#arrBody').scrollTop = 0; arrOnly();
  },
  fitw() { const f = U.ws, k = () => U.ax + '/' + U.az; if (f && f.k === k()) { U.ax = f.ax; U.az = f.az; U.ws = null; return drawArr(); } const p = { ax: U.ax, az: U.az }; fitArr(); U.ws = { ...p, k: k() }; },
  tkshow() { const t = trk(U.tr); if (!t?.takes?.length) return; t.tv = !t.tv; if (t.tv) t.fold = false; arrOnly(); }, tkall(e) { const t = trk(e.dataset.t), k = t.takes.find(k => k.id === e.dataset.id); U.tr = t.id; takeUse(t, k, k.start, k.start + k.len); },
  tkdel(e) { const t = trk(e.dataset.t); edit(() => { t.takes = t.takes.filter(k => k.id !== e.dataset.id); if (!t.takes.length) { delete t.takes; delete t.tv; } }); },
});
Object.assign(A, {
  cap() { recall(); }, vox() { if (fpOpen('voP', '語音控制', '#bVox')) rVo(); }, vogo() { voGo(); }, vopick(e) { voPick(+e.dataset.n); }, vofill(e) { const x = $('#voI'); x.value = e.textContent; x.focus(); }, vosay(e) { const s = e.dataset.v, i = s.indexOf('{n}'); if (i < 0) return voDo(s, vParse(s, LANG)); const x = $('#voI'); x.value = e.textContent; x.focus(); const k = x.value.search(/\d/); x.setSelectionRange(k, k + x.value.slice(k).match(/^\d+/)[0].length); },
  mmap() { $('#dlg').close(''); if (!FPS.mmP) fpOpen('mmP', 'MIDI 旋鈕對應', '#bMore'); rMm(); }, mmx() { mmL = null; rMm(); }, async mmon() { await A.midion(); rMm(); }, mmf(e) { mmLearn({ a: e.dataset.v }); }, mmfx(e) { delete MMA[e.dataset.v]; ls.set('mma', JSON.stringify(MMA)); rMm(); }, mmdel(e) { const n = +e.dataset.n; mmSave(() => { P.mm = mmList().filter((_, i) => i !== n); }); rMm(); },
  pkr(e) { PKS.delete(e.dataset.t); }, fpx(e) { fpShut(e.dataset.v); }, space() { if (fpOpen('spP', '立體空間', '#bSpace')) rSp(); }, chords() { if (fpOpen('chP', '和弦助手', '#bChord')) { if (!chKey) { chKey = chKey0(); const m = chKey.type === 'minor'; if (!U.ch.t) U.ch = { ...U.ch, ...cwChord(keyPos(chKey), m ? 1 : 0, chKey, false) }; } rCh(); } },
  kpopen(e) { const t = trk(e.dataset.t); spSel(t.id); spKit = t.id; if (!t.ksp) edit(() => kitTurn(t)); rSp(); $('#spP [data-a=kpback]')?.focus(); }, kpback() { spKit = null; rSp(); }, kpsel(e) { const i = +e.dataset.n; kitPick(i); ctx.resume(); eng.noteOn(trk(U.tr), 36 + i, 100)?.off(); rSp(); $(`#spP [data-a=kpsel][data-n="${i}"]`)?.focus({ preventScroll: true }); },
  kpview(e) { kitSet(KVIEW[e.dataset.v]); }, kpflip() { const t = kitT(); edit(() => kitPut(t, U.pad, { x: -kitAt(t, U.pad, kitBase(t)).x || 0 })); }, kpzero() { const t = kitT(); edit(() => { if (!kitOn(t)) kitTurn(t); delete t.ksp.p[U.pad]; }); },
  spmode(e) { spMode = e.dataset.v; rSp(); }, spsel(e) { spSel(e.dataset.t); rSp(); },
  spall() { edit(() => P.tracks.forEach((t, i) => { t.sp = { ...spDef(i, P.tracks.length), w: t.sp?.w ?? .3 }; })); }, spoff() { edit(() => P.tracks.forEach(t => { if (t.sp) t.sp.on = false; })); },
  spflip() { const t = trk(U.tr); edit(() => { const q = spOn(t); q.x = -q.x || 0; }); }, spzero() { const t = trk(U.tr); edit(() => Object.assign(spOn(t), { x: 0, y: .5, z: 0, w: .3 })); },
  chplay() { if (chSeq != null) chHush(); chPlay(U.ch, 1.4); }, cpadd() { U.cp.push({ r: U.ch.r, q: U.ch.q, v: U.ch.v, o: U.ch.o, b: chLen() }); chSave(); rCh(); }, cpdel(e) { chHush(); U.cp.splice(+e.dataset.n, 1); chSave(); rCh(); }, cpclear() { chHush(); U.cp = []; chSave(); rCh(); },
  cpsel(e) { const c = U.cp[e.dataset.n]; chHush(); chSelect({ r: c.r, q: c.q, v: c.v, o: c.o }); chPlay(c, 1.4); }, cpplay() { cpPlay(); },
  cpct() { chHush(); ctFromCp(); },
  cpclip() {
    chHush(); const L = U.cp.length ? U.cp : [{ ...U.ch, b: chLen() }], len = L.reduce((s, c) => s + c.b, 0), n = L.length > 4 ? '和弦進行' : L.map(chName).join(' '); const make = () => { let s = 0; const N = []; for (const c of L) { for (const x of chNotes(c)) N.push({ id: uid(), p: clamp(x.p, 0, 127), s, d: c.b * .98, v: 92 }); s += c.b; } return { id: uid(), name: n, len, notes: N }; };
    loadItem({ kind: 'loop', raw: true, n, drum: false, make }, U.view === 'arr' ? { beat: U.ins } : {}); toast(`已建立片段「${n}」`);
  },
});
Object.assign(C, {
  kpon(e) { const t = kitT(); edit(() => { if (e.checked) kitTurn(t); else t.ksp.on = false; }); }, spon(e) { const t = trk(e.dataset.t); edit(() => { if (e.checked) spOn(t); else if (t.sp) t.sp.on = false; }); }, spmd(e) { edit(() => P.room.md = e.value, rSp); },
  chroot(e) { chKey = { ...chKey, root: +e.value }; rCh(); }, chtype(e) { chKey = { ...chKey, type: e.value }; rCh(); }, chseven(e) { chSeven = e.value === '1'; rCh(); }, chinv(e) { chSelect({ v: +e.value }); chPlay(U.ch, 1.2); }, choct(e) { chSelect({ o: +e.value }); chPlay(U.ch, 1.2); }, chbeat(e) { chBeats = +e.value; },
});

/* ───── 每一幀的更新 ───── */
/* 峰值橫線停留 1.5 秒後慢慢落下；上方的數字只記最大值 */
function pkDraw(u, p, d) {
  const id = u.dataset.m, c = +u.dataset.ch, k = pkOf(id), w = performance.now(), e = u.nextElementSibling; if (d >= k.h[c]) { k.h[c] = d; k.t[c] = w; } else if (w - k.t[c] > 1500) k.h[c] = Math.max(d, k.h[c] - .012);
  e.style.bottom = mY(k.h[c]); e.style.opacity = k.h[c] > .002 ? 1 : 0; if (p > k.max) k.max = p; if (!c) return;
  const b = u.closest('.mix').querySelector('[data-pk]'), x = pkTxt(id); if (b.textContent !== x) { b.textContent = x; b.className = pkCls(id); b.setAttribute('aria-label', `峰值 ${x}，按下歸零`); }
}
let pState = '', lastSpec = 0; const mv = {};
/* 有播放、錄音、按住的音、還在動的量表，或剛剛有操作時才每一格都更新；其餘時候每秒看 5 次就夠。一有操作馬上恢復 */
let hotT = performance.now(), coldT = 0; const kick = () => { hotT = performance.now(); if (coldT) { clearTimeout(coldT); coldT = 0; requestAnimationFrame(frame); } };
const lively = now => now - hotT < 1500 || eng.playing || eng.rec || mic?.on || held.size || pv.it || grab || frame.mx > 0 || frame.sx > 0;
for (const t of ['pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'keydown', 'keyup', 'wheel', 'input', 'scroll', 'resize', 'hashchange', 'focus', 'visibilitychange']) addEventListener(t, kick, { passive: true, capture: true });
/* 播放時，播放線一秒移動不到 40 個像素就不必畫 60 次，每秒 30 次看起來一樣。有操作、拖曳、錄音或放大時照常 */
const slowF = now => now - hotT > 1500 && eng.playing && !eng.rec && !grab && !held.size && Math.max(U.view === 'arr' ? U.az : 0, frame.rv ? U.rz : 0) * eng.bpm / 60 < 40, dpx = x => Math.round(x * (devicePixelRatio || 1)) / (devicePixelRatio || 1), sty = (e, k, v) => { if (e['_' + k] !== v) e.style[k] = e['_' + k] = v; };
function frame() {
  const fnow = performance.now(); if (lively(fnow)) { if (slowF(fnow)) setTimeout(() => requestAnimationFrame(frame), 18); else requestAnimationFrame(frame); } else { coldT = setTimeout(() => { coldT = 0; requestAnimationFrame(frame); }, 200); }
  if (fnow - (frame.t || 0) < 12) return; if (!U.home && !coldT) Ori.lag(fnow - (frame.t || fnow)); frame.t = coldT ? 0 : fnow; if (fnow - (frame.o || 0) > 200) { frame.o = fnow; oriS(); if (eng.eco) Ori.calm(); } const mt = fnow - (frame.m || 0) > 30; if (mt) { frame.m = fnow; if (!U.home && eng.playing) Ori.tick(fnow); }   /* 高更新率螢幕不必每一格都算；量表每秒更新 30 次就夠 */
  panSync(); if (mt) { arTick(); autoSync(); } if (kbS !== (kbS = kbSig())) { rKeys(); } const { gb, sp } = eng.pos(), b = eng.playing ? sp : eng.sp, bq = eng.listen === 'ses' ? { n: Math.floor(b / P.sig), beat: b % P.sig } : barAt(P, b), tx = eng.playing && ctx.currentTime < eng.t0 - .03 ? `預備 ${Math.ceil((eng.t0 - ctx.currentTime) * eng.bpm / 60 - .02)}` : `${bq.n + 1}.${Math.floor(bq.beat) + 1}.${Math.floor(bq.beat % 1 * 4) + 1}`, pe = $('#pos'); if (pe.textContent !== tx) { pe.textContent = tx; zoneShow(); }
  rRec(sp, gb); lvSync(); if (U.det === 'clip' && !U.min) { lvDraw(); lvDub(); } if (eng.rec && U.view === 'arr' && performance.now() - (frame.r || 0) > 80) { frame.r = performance.now(); drawArr(); }
  const over = P.tracks.some(t => RT(t.id)?.over), st = JSON.stringify([eng.playing, eng.rec, over, P.tracks.map(t => { const r = RT(t.id); return [r.cur?.slot, r.q?.slot, r.rec?.slot, r.over]; })]);
  if (st !== pState) { pState = st; barOn(); for (const t of P.tracks) { const r = RT(t.id); $$(`.slot[data-t="${t.id}"]`).forEach((s, i) => { s.classList.toggle('play', eng.playing && r.cur?.slot === i && !r.rec); s.classList.toggle('rec', r.rec?.slot === i); s.classList.toggle('queue', eng.playing && r.q?.slot === i); s.classList.toggle('ending', eng.playing && !!r.q?.end && r.cur?.slot === i); }); $(`.stop[data-t="${t.id}"]`)?.classList.toggle('blink', eng.playing && r.q?.slot === -1); } drawArr(); }
  if (mt && U.view === 'session') for (const t of P.tracks) { const r = RT(t.id), c = r.cur && t.clips[r.cur.slot]; const i = $(`.slot[data-t="${t.id}"][data-s="${r.cur?.slot}"] i`); if (i) { const x = `scaleX(${(c && eng.playing ? Math.max(0, gb - r.cur.start) % c.len / c.len : 0).toFixed(3)})`; if (i._x !== x) i.style.transform = i._x = x; } }
  if (eng.playing && !frame.p) PKS.clear(); frame.p = eng.playing;
  const mq = 200; if (mt) frame.mx = 0; if (mt) for (const u of $$('[data-m]')) { const s = eng.strips.get(u.dataset.m); if (!s) continue; const mk = u.dataset.m + u.dataset.ch, p = s.peak(+u.dataset.ch), S = u.dataset.w, d = p > 0 ? clamp(db2pos(Math.max(-60, 20 * Math.log10(p))), 0, 1) : 0, v0 = mv[mk] = Math.max(d, (mv[mk] || 0) - .05), v = Math.round(v0 * mq) / mq; if (v0 > frame.mx) frame.mx = v0; if (u._v !== v || !u.style.clipPath) { u._v = v; u.style.clipPath = S ? `inset(calc(100% - ${mY(v)}) 0 0 0)` : `inset(${100 - v * 100}% 0 0 0)`; } if (S && (U.view === 'session') === !u.closest('#arrMix')) pkDraw(u, p, d); }
  if (FPS.spP && performance.now() - spAt > 30) { if (spK !== spSig()) rSp(); else spDraw1(); }
  if (mt && U.det === 'dev' && !U.min) { const pd = $$('[data-pm]'), s = pd.length && eng.strips.get(U.tr); if (s) for (const u of pd) { const i = +u.dataset.pm, k = U.tr + '/' + i, p = s.padPeak(i), d = p > 1e-4 ? clamp(1 + 20 * Math.log10(p) / 48, 0, 1) : 0, v = Math.max(d, (mv[k] || 0) - .06); if (v > frame.mx) frame.mx = v; if (v !== mv[k] || !u.style.clipPath) { mv[k] = v; u.style.clipPath = `inset(0 ${100 - v * 100}% 0 0)`; } } }
  if (U.view === 'arr') { const w = $('#lanes').clientWidth, x = (b - U.ax) * U.az, h = $('#aph'); const vk = U.ax + '/' + U.az, vis = x >= 0 && x <= w; if (!eng.playing || vk !== frame.vk) frame.vis = !eng.playing || vis; else if (U.follow && !vis && frame.vis) { U.ax = b; drawArr(); } else frame.vis = vis; frame.vk = U.ax + '/' + U.az; sty(h, 'transform', `translateX(${dpx(x)}px)`); sty(h, 'visibility', x < 0 || x > w ? 'hidden' : ''); }
  if (mic?.on) { const u = $('#micL'); if (u) u.style.clipPath = `inset(0 ${100 - clamp(db2pos(Math.max(-60, 20 * Math.log10(mic.level + 1e-6))), 0, 1) * 100}% 0 0)`; }
  grab?.edge(); if (U.cv === 's' && U.det === 'clip' && !U.min) stTick(gb, sp);
  if (eng.rec && U.view === 'arr' && performance.now() - (frame.r || 0) > 120) { frame.r = performance.now(); drawArr(); }
  const ph = $('#rph'); frame.rv = false; if (ph) { const c = clipOf(), R = U.ref, r = RT(R?.tr); let q = -1; if (c?.multi) { if (eng.playing && eng.src(r) === 'a' && sp >= MC.o && sp < MC.o + c.len) q = sp - MC.o; } else if (c && eng.playing) { if (R.k === 's') { if (r.cur?.slot === R.slot && eng.listen !== 'arr') q = (gb - r.cur.start) % c.len; } else if (eng.src(r) === 'a') { const a = trk(R.tr).arr.find(a => a.id === R.id); if (sp >= a.start && sp < a.start + a.len) q = (a.off + sp - a.start) % c.len; } } const kw = caOn() ? CAW : c?.sample ? 0 : drumT() ? 76 : 44, x = kw + (q - U.rx) * U.rz; frame.rv = q >= 0 && U.det === 'clip' && !U.min; sty(ph, 'visibility', q < 0 || x < kw ? 'hidden' : ''); sty(ph, 'transform', `translateX(${dpx(x)}px)`); }
  const now = performance.now(), sc = $('#spec'); if (now - (frame.e || 0) > 45) { frame.e = now; eqPaint(); } if (now - lastSpec > 50 && sc.clientWidth) { lastSpec = now; const an = eng.strips.get(P.master.id).an, d = frame.d ||= new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d); const { g, W, H } = cv(sc); g.fillStyle = css('acc'); const n = 36; frame.sx = 0; for (let i = 0; i < n; i++) { const a = Math.floor(Math.pow(d.length, i / n)), z = Math.max(a + 1, Math.floor(Math.pow(d.length, (i + 1) / n))); let m = 0; for (let j = a; j < z; j++) m = Math.max(m, d[j]); if (m > frame.sx) frame.sx = m; g.fillRect(i * W / n, H - m / 255 * H, W / n - 1, m / 255 * H); } }
}
/* 音訊引擎就算沒有聲音也一直在運算。切到背景 10 秒、停在首頁 20 秒，或編輯畫面 2 分鐘都沒有動作時先休息；滑鼠一動、一按或一回來就先叫醒。
   播放、錄音、開著麥克風、接著 MIDI、手上按著音，或還有餘音時都不休息 */
let napN = 0, napped = false; const wakeA = () => { napN = 0; if (napped) ctx.resume().then(() => { napped = false; }, () => { }); };
const napOK = () => { if (eng.playing || eng.rec || mic?.on || held.size || pv.it || aud || Ori.job > 0 || p2m || edBusy || midi?.ins.length || midi?.outs.length) return false; const s = eng.strips.get(P.master.id); return !s || Math.max(s.peak(0), s.peak(1)) < 1e-5; };
setInterval(() => { if (typeof eng === 'undefined' || !ctx) return; if (napped) { if (ctx.state === 'running') napped = false; return; } if (ctx.state !== 'running' || !napOK()) { napN = 0; return; } if (++napN >= (document.hidden ? 10 : U.home ? 20 : 120)) { napped = true; napN = 0; ctx.suspend().catch(() => { }); } }, 1000);
for (const t of ['pointerdown', 'pointerup', 'pointermove', 'click', 'keydown', 'pageshow', 'focus']) addEventListener(t, wakeA, { passive: true, capture: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeA(); });
/* 編曲播到最後一個片段之後，等尾音消失就停止。循環、錄音、Session 播放、手上還按著音，或一開始就從結尾後面播放時不管。
   用計時器而不是畫面更新，切到別的分頁也有效 */
let endOn = false, endAt = 0, endQ = 0; setInterval(() => {
  if (!eng?.playing) { endOn = false; endAt = 0; return; } const S = P.tracks.map(t => eng.strips.get(t.id)?.rt).filter(Boolean), L = P.tracks.flatMap(t => t.arr.filter(a => !a.mu).map(a => a.start + a.len)); if (!L.length) return;
  const x = eng.pos().sp, end = Math.max(...L), now = performance.now(); if (x < end) { endOn = true; endAt = 0; return; }
  if (!endOn || eng.rec || held.size || P.loop.on && x < P.loop.end || S.some(r => r.cur || r.q || r.rec || r.aa) || !S.some(r => eng.src(r) === 'a')) { endAt = 0; return; }
  if (!endAt) { endAt = endQ = now; return; } const s = eng.strips.get(P.master.id); if (s && Math.max(s.peak(0), s.peak(1)) > 1e-3) endQ = now; if (now - endQ > 500 || now - endAt > 8000) { endOn = false; endAt = 0; eng.stop(); }
}, 100);
function drawAll() { drawArr(); drawRoll(); stDraw(); }
function renderAll() { if (U.home) rHome(); rSp(); rCh(); rBar(); rBrowser(); rSession(); rArr(); rDetail(); rKeys(); }

/* ───── 接回上次的內容 ───── */
/* 開始錄音時請瀏覽器不要自動清掉資料；空間快滿時先提醒 */
let askd = false; async function keepAsk() {
  if (!askd) { askd = true; try { navigator.storage?.persist?.(); } catch { } }
  try { const { quota, usage } = await navigator.storage.estimate(), m = (quota - usage) / 1048576; if (m < 80) toast(`這台裝置的空間快滿了，大約還能錄 ${Math.max(0, Math.floor(m / 12))} 分鐘`, 8000); } catch { }
}
async function restore(ours) {
  if (ours) try {
    /* 資料庫那一份比較新：上次 localStorage 放不下，或還沒寫好就當掉 */
    const a = await Keep.auto(); if (a && a.at > (+ls.get('pat') || 0) && a.p !== JSON.stringify(P)) { const q = JSON.parse(a.p); if (q?.tracks?.length) { if (!P.demo) await Keep.stash({ name: P.name, key: ls.get('pkey') || '', p: JSON.stringify(P), n: 0 }); for (const t of q.tracks) { if (t.type === 'audio') t.arm = false; for (const c of t.clips) if (c) delete c.pend; } ls.set('pkey', a.key); ls.set('clean', a.clean); setP(q); if (U.home) rHome(); } }
    await recover();
  } catch (e) { console.error(e); }
  await loadSamples(); lsProj(); const n = lostN(); if (n) toast(`有 ${n} 段錄音或音檔找不到聲音，片段上已經標出來`, 8000); rSession();
}
/* 錄到一半關掉或當掉：用日誌把聲音接回來。片段已經在專案裡的補上聲音，不在的放回原本的位置 */
async function recover() {
  let N = 0; const NT = new Map(); for (const m of await Keep.unfinished()) {
    const C = await Keep.chunks(m.sid), sr = m.sr, last = C.length ? C[C.length - 1].t + C[C.length - 1].d.length / sr : 0, used = usedSamples(P), G = new Map(); let ok = true, n = 0;
    const clipIn = id => { for (const t of P.tracks) for (const c of [...t.clips, ...t.arr.map(a => a.clip)]) if (c?.sample === id) return c; };
    const track = h => { let t = trk(h.tr) || NT.get(h.tr); if (t) return t; t = mkTrack('audio', h.trn, COLORS[P.tracks.length % COLORS.length], null); t.named = true; NT.set(h.tr, t); t.clips = P.scenes.map(() => null); P.tracks.push(t); eng.sync(); return t; };
    for (const h of m.takes) {
      const lat = h.lat ?? m.lat ?? 0, secs = last - h.t0 - lat, open = h.t1 == null; let c = h.clip, id = h.id, len = c?.len, t1 = h.t1;
      if (open) {
        if (secs < .25) { if (h.k === 's') for (const t of P.tracks) t.clips.forEach((x, i) => { if (x?.sample === id) t.clips[i] = null; }); continue; }
        if (h.k === 's') { const S = P.sig; len = Math.max(S, Math.ceil(secs * h.bpm / 60 / S - .01) * S); t1 = h.t0 + len * 60 / h.bpm; c = clipIn(id) || c; c.len = c.sb = len; delete c.pend; }
        else { len = beatAt(P, secAt(P, h.start) + secs) - h.start; t1 = h.t0 + secs; c = audioClip(id = uid(), h.trn, len); c.len = len; if (bpmAt(P, h.start) !== bpmAt(P, h.start + len - STEP)) c.warp = 'raw'; }
      }
      const has = await db('samples', 'readonly', s => s.get(id)); if (!has) { if (!C.some(x => x.t < t1 + lat && x.t + x.d.length / sr > h.t0 + lat)) continue; if (!await putS(id, { name: c.name, bytes: encodeWav([recCut(C, sr, h.t0, t1, h.end, lat)], sr) })) { ok = false; SAMPLES.set(id, { name: c.name, bytes: FAIL.get(id).bytes, buf: await ctx.decodeAudioData(FAIL.get(id).bytes.slice(0)) }); } n++; }
      if (used.has(id)) continue; if (has) n++; used.add(id); const t = track(h);
      if (h.k === 's') { const i = t.clips[h.slot] ? t.clips.findIndex(x => !x) : h.slot; if (i >= 0) { t.clips[i] = c; continue; } }
      if (!G.has(t)) G.set(t, []); G.get(t).push({ id: uid(), start: h.start ?? Math.max(0, ...t.arr.map(a => a.start + a.len)), len, off: 0, clip: c });
    }
    eng.sync(); for (const [t, L] of G) { const s = eng.strips.get(t.id); s.rt.ps = L.slice(0, -1); eng.keepPass(t, s, L[L.length - 1]); }
    if (n) { P.demo = false; edAt = Date.now(); N += n; } const fl = await flush(true); if (ok && fl) await Keep.clear(m.sid); else Keep.left.add(m.sid);
  }
  if (N) { eng.sync(); renderAll(); if (U.home) rHome(); toast(`已救回上次沒有錄完或沒有存好的錄音，共 ${N} 段`, 9000); }
}
/* ───── 啟動 ───── */
function boot(d = {}) {
  if (langBoot) langBoot.then(f => { txStart(); f(); if (U.home) rHome(); drawAll(); eqPaint(); }); else txStart();
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: bufHint() }); let p; try { p = d.p || JSON.parse(ls.get('project')); if (!p?.tracks?.length) p = null; } catch { } P = p || demoProject(); normSrc(P, !!p); if (p && !d.p && ls.get('project') === JSON.stringify(P)) lastS = JSON.stringify(P); for (const t of P.tracks) { markNamed(t); if (t.type === 'audio') t.arm = false; for (const c of t.clips) if (c) delete c.pend; } eng = new Engine(ctx, P);
  mic = eng.mic = new Mic(eng, MO, async (id, r) => { const ok = await putS(id, r); flush(); rBrowser(); drawAll(); micSync(); window.BTX?.saved(); return ok; });
  mic.log = new Keep.Log(ctx.sampleRate, () => mic.lat, () => flush(true), keepAsk); mic.onend = () => { MON.clear(); audioArm().forEach(t => t.arm = false); toast('麥克風已中斷'); renderAll(); };
  midiInit();
  eng.wake = kick; eng.on = (k, t) => { if (k !== 'note') kick(); if (k === 'rec' && t) recDone(t); if (k === 'rec' || k === 'launch') { if (k === 'rec' && mic.log.c) queueMicrotask(() => flush(true)); else save(); rSession(); if (k === 'rec') { rArr(); rDetail(); } } else if (k === 'note') { save(); if (U.ref?.tr === t.id) drawRoll(); } else if (k === 'stop') { save(); if (U.view === 'arr') eng.sp = U.ins; rSession(); rArr(); } };
  const t = P.demo ? P.tracks[5] : P.tracks[0]; U.tr = t.id; const i = t.clips.findIndex(Boolean); if (i >= 0) { U.slot = i; U.ref = { k: 's', tr: t.id, slot: i }; } fitRoll(); if (kvTouch) U.min = true; if (isPh()) { U.min = true; U.br = false; } if (CBQ.matches) U.mix = false; renderAll(); if (ls.get('view') === 'arr') A.view({ dataset: { v: 'arr' } });
  addEventListener('hashchange', () => showHome(location.hash !== '#studio')); const from = location.hash.match(/^#(?:(tour)|adv-(\d))$/); if (from?.[2] && ADV[from[2]]) advK = +from[2];   /* 從使用手冊連過來 */ if (d.p) go(!!d.h); else showHome(location.hash !== '#studio');
  if (from && !d.p) { if (from[1]) A.tour(); else requestAnimationFrame(() => $('#adv')?.scrollIntoView()); }
  info({ target: document.body }); if (!p) setClean(); restore(!d.p); lsProj(); const ro = new ResizeObserver(drawAll); ro.observe($('#center')); ro.observe($('#dbody')); rkFit(); new ResizeObserver(rkFit).observe($('#dbody')); frame(); document.fonts?.ready.then(drawAll);
  document.addEventListener('visibilitychange', () => { eng.look = document.hidden ? 1.6 : 0; eng.tick(); if (document.hidden) flush(true); }); addEventListener('pagehide', () => flush(true));
  window.DESK?.onOpen?.((n, d) => openFiles([new File([d], n)]));   // 在電腦上雙擊專案檔
  window.CLOUD?.start({ dlg, sure, toast, esc, packP, keepP, flush, open: (t, n) => openFiles([new File([t], n + '.json')]), cur: () => ({ n: tx(P.name), p: P }), saved: () => homeP, draw: () => { if (U.home) rHome(); }, reload: lsProj });
  window.claude?.use?.('downloads').then(x => DL = x, () => { }); window.claude?.hot?.snapshot?.(() => ({ p: P, h: U.home })); window.__back = () => { if (U.home && DAPP) return Start.back(); if (menuEl) closeMenu(); else if (projEl) closeProj(); else if (Tour.i >= 0) Tour.end(); else if (U.rkw) { U.rkw = null; rkWin(); } else if (Object.keys(FPS).length) fpShut(Object.keys(FPS).pop()); else if (root.classList.contains('bo')) moreShut(); else return false; return true; }; window.__daw = { zone, addMark, grpDlg, trkRows, rowH, get spG() { return spG; }, kitPut, renderAll, panQ, edSel, geo, vY, rows, aoOf, fadeDots, scaleN, get P() { return P; }, eng, mic, midi, MO, U, A, ctx };
}
const hot = window.claude?.hot; hot?.ready ? hot.ready(boot) : boot(hot?.data || {});
}
