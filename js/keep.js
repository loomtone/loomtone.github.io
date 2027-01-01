'use strict';
/* 保存：錄音邊錄邊存、作品的第二份備份、可以救回的版本。
   用獨立的資料庫（webdaw-keep），原本放專案與音檔的資料庫（webdaw）格式不變，舊版也照樣能開 */
const Keep = (() => {
  /* 連線中斷時自動重連（iPhone 從背景回來時可能會斷）；寫入要等整筆完成才算數 */
  const open = (name, stores) => {
    let p = null; const conn = () => p ||= Promise.race([new Promise(res => { try { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => { for (const s of stores) r.result.createObjectStore(s); }; r.onsuccess = () => { const d = r.result; d.onclose = () => { p = null; }; res(d); }; r.onerror = () => res(null); } catch { res(null); } }), new Promise(r => setTimeout(r, 8000, null))]);
    const once = async (store, mode, f, x) => { const d = await conn(); if (!d) return null; return new Promise(res => { try { const t = d.transaction(store, mode, x ? { durability: 'strict' } : {}), q = f(t.objectStore(store)); let v; q.onsuccess = () => { v = [q.result]; if (mode === 'readonly') res(v); }; q.onerror = () => { err = q.error?.name || ''; }; t.oncomplete = () => res(v || null); t.onabort = () => { err = t.error?.name || err; res(null); }; if (mode !== 'readonly') t.commit?.(); } catch (e) { err = e.name; res(null); } }); };
    let err = ''; return async (store, mode, f, strict) => { err = ''; let r = await once(store, mode, f, strict); if (!r && err !== 'QuotaExceededError') { p = null; await new Promise(z => setTimeout(z, 200)); r = await once(store, mode, f, strict); } return r ? r[0] : null; };
  };
  const db = open('webdaw', ['samples', 'projects']), kd = open('webdaw-keep', ['rec', 'ver', 'auto']);
  const L = { get(k) { try { return localStorage.getItem('webdaw.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('webdaw.' + k, v); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem('webdaw.' + k); } catch { } } };
  const range = (a, b = a + '\uffff') => IDBKeyRange.bound(a, b), js = s => { try { return JSON.parse(s); } catch { return null; } };
  const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, un64 = s => new Int16Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);

  /* 錄音日誌：每半秒把新收到的聲音寫進資料庫，離開頁面時把最後一小段放進 localStorage（它會立刻寫好） */
  class Log {
    constructor(sr, lat, idle, begin) { Object.assign(this, { sr, lat, idle, begin, c: null }); addEventListener('pagehide', () => this.tail()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.seg(); this.tail(); } }); }
    open(h) {
      if (!this.c) { const sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), c = this.c = { sid, n: 0, T: [], b: [], len: 0, fly: new Map(), takes: [] }; navigator.locks?.request('loomtone-rec-' + sid, () => new Promise(r => { c.free = r; })).catch(() => { }); this.begin?.(); }
      this.c.takes.push(h); this.meta(); return h;
    }
    push(t, d) { const c = this.c; if (!c) return; const a = new Int16Array(d.length); for (let i = 0; i < d.length; i++) a[i] = Math.max(-1, Math.min(1, d[i])) * 32767; c.T.push([t, d.length]); c.b.push(a); c.len += d.length; if (c.len >= this.sr / 2) this.seg(); }
    join() { const c = this.c, d = new Int16Array(c.len); let o = 0; for (const a of c.b) { d.set(a, o); o += a.length; } return { T: c.T, d, lat: this.lat() }; }
    seg() { const c = this.c; if (!c?.len) return; const s = this.join(), n = c.n++; c.T = []; c.b = []; c.len = 0; c.fly.set(n, s); kd('rec', 'readwrite', o => o.put(s, `s:${c.sid}:${String(n).padStart(6, '0')}`)).then(r => { if (r != null) c.fly.delete(n); }); }
    tail() { const c = this.c; if (!c) return; const A = [...c.fly.values()].slice(-12); if (c.len) A.push(this.join()); L.set('rectail.' + c.sid, JSON.stringify(A.map(s => ({ T: s.T, lat: s.lat, b: b64(s.d) })))); this.meta(); }
    meta() { const c = this.c; if (!c) return; const m = { sid: c.sid, sr: this.sr, lat: this.lat(), u: c.u = (c.u || 0) + 1, takes: c.takes }; L.set('rec.' + c.sid, JSON.stringify(m)); kd('rec', 'readwrite', o => o.put(JSON.parse(JSON.stringify(m)), 'm:' + c.sid)); }
    done(h, x) { if (!h) return; Object.assign(h, x, { end: Number.isFinite(x.end) ? x.end : null, lat: this.lat() }); this.seg(); this.meta(); }
    drop(h) { const c = this.c; if (!h || !c) return; c.takes = c.takes.filter(x => x !== h); this.meta(); this.chk(); }
    saved(h, ok) { if (!h) return; h.ok = ok; this.meta(); this.chk(); }
    /* 停止時還沒交代的（例如錄到一半刪掉音軌）就放掉 */
    sweep() { const c = this.c; if (!c) return; c.takes = c.takes.filter(h => h.t1 != null); this.chk(); }
    /* 全部存好了才清掉日誌；有存不進去的就留著，下次開啟時再試 */
    async chk() { const c = this.c; if (!c || c.takes.some(h => h.ok == null)) return; this.meta(); this.c = null; const ok = await this.idle(c.takes.length) && c.takes.every(h => h.ok); if (ok) await clear(c.sid); else left.add(c.sid); c.free?.(); }
  }
  const left = new Set(), clear = async sid => { await kd('rec', 'readwrite', o => o.delete(range(`s:${sid}:`))); await kd('rec', 'readwrite', o => o.delete('m:' + sid)); L.del('rec.' + sid); L.del('rectail.' + sid); left.delete(sid); };
  /* 上次沒有收尾的錄音。別的分頁正在錄的不碰：用鎖判斷，當掉或關閉時鎖會自動放開 */
  async function unfinished() {
    const ids = new Set(); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('webdaw.rec.')) ids.add(k.slice(11)); } } catch { } for (const k of await kd('rec', 'readonly', o => o.getAllKeys(range('m:'))) || []) ids.add(k.slice(2)); const out = [];
    for (const sid of ids) { const a = js(L.get('rec.' + sid)), b = await kd('rec', 'readonly', o => o.get('m:' + sid)), m = !b || a?.u > b.u ? a : b; if (m?.takes && await free(sid)) out.push(m); } return out;
  }
  const free = async sid => { if (!navigator.locks) return true; for (let i = 0; i < 6; i++) { if (await navigator.locks.request('loomtone-rec-' + sid, { ifAvailable: true }, async l => !!l).catch(() => true)) return true; await new Promise(r => setTimeout(r, 400)); } return false; };
  async function chunks(sid) {
    const S = await kd('rec', 'readonly', o => o.getAll(range(`s:${sid}:`))) || [], A = js(L.get('rectail.' + sid)) || []; for (const x of A) try { S.push({ T: x.T, lat: x.lat, d: un64(x.b) }); } catch { }
    const C = []; for (const s of S) { let o = 0; for (const [t, n] of s.T) { C.push({ t, d: Float32Array.from(s.d.subarray(o, o + n), v => v / 32767) }); o += n; } } return C.sort((a, b) => a.t - b.t);
  }
  /* 可以救回的版本：沒有儲存就離開的內容，留最近 MAX 個 */
  const MAX = 10; async function stash(v) { const V = await vers(); if (V.some(x => x.p === v.p)) return true; const at = Math.max(Date.now(), (V[0]?.at || 0) + 1); if (await kd('ver', 'readwrite', o => o.put({ ...v, at }, at), true) == null) return false; for (const x of V.slice(MAX - 1)) await kd('ver', 'readwrite', o => o.delete(x.at)); return true; }
  const vers = async () => (await kd('ver', 'readonly', o => o.getAll()) || []).sort((a, b) => b.at - a.at);
  return { db, Log, MAX, unfinished, chunks, clear, left, stash, vers, ver: at => kd('ver', 'readonly', o => o.get(at)), verDel: at => kd('ver', 'readwrite', o => o.delete(at)), auto: () => kd('auto', 'readonly', o => o.get('p')), setAuto: async v => await kd('auto', 'readwrite', o => o.put(v, 'p')) != null };
})();
/* 依時間把一塊塊聲音接起來：t0 到 t1 是排程時間，聲音晚 lat 秒到，end 之後不收。頭尾各淡化 3 毫秒 */
function recCut(chunks, sr, t0, t1, end, lat) {
  const n = Math.max(1, Math.round((t1 - t0) * sr)), o = new Float32Array(n), a = t0 + lat, lim = Math.min(n, Math.round(((end ?? Infinity) - t0) * sr));
  for (const c of chunks) { const p = Math.round((c.t - a) * sr); if (p >= lim || p + c.d.length <= 0) continue; const s = Math.max(0, -p), e = Math.min(c.d.length, lim - p); o.set(c.d.subarray(s, e), p + s); }
  const f = Math.min(n >> 1, sr * .003 | 0); for (let i = 0; i < f; i++) { o[i] *= i / f; o[n - 1 - i] *= i / f; } return o;
}
