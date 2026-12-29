'use strict';
/* 包絡與動態等化的主執行緒端：參數、觸發、圖形。運算在 fxproc.js */
let fxFix = '';   // 瀏覽器快取到舊的處理檔時，改用重新下載的這一份
const fxMods = new WeakMap();   // AudioContext → { ok, job }
function fxMod(ctx) {
  let m = fxMods.get(ctx); if (!m) { fxMods.set(ctx, m = { ok: false }); m.job = (ctx.audioWorklet ? fxFix ? ctx.audioWorklet.addModule(fxFix) : ctx.audioWorklet.addModule('js/fxproc.js') : Promise.reject()).then(() => m.ok = true).catch(() => { m.bad = true; return false; }); } return m;
}
/* 處理檔裡沒有這個效果，代表瀏覽器留著舊檔。跳過快取重新下載一次，補上缺少的處理器 */
const fxAgain = (ctx, m) => m.again ||= (async () => {
  const u = 'js/fxproc.js', add = x => ctx.audioWorklet.addModule(x).then(() => { fxFix = x; }); try { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw 0; await add(URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' }))); } catch { await add(u + '?r=' + Date.now()).catch(() => { }); }
})();
/* 處理器還沒載入前先讓聲音直接通過，載入後自動接上 */
const workFx = (name, more) => ctx => {
  const i = G(ctx), o = G(ctx), live = typeof ctx.suspend === 'function' && ctx === window.__daw?.ctx || !(ctx instanceof (window.OfflineAudioContext || window.webkitOfflineAudioContext)); i.connect(o); let last, dead;
  const x = { in: i, out: o, tail: o, set(p, bpm) {
    x.p = p; x.bpm = bpm; const m = fxMod(ctx), s = JSON.stringify(p), at = SOFT ? SOFT.t : 0; if (dead) return; if (!m.ok) { if (!m.bad && !x.wait) x.wait = m.job.then(() => m.ok && x.set(x.p, x.bpm)); return; }
    if (!x.n) {
      try { x.n = new AudioWorkletNode(ctx, name, { channelCount: 2, channelCountMode: 'clamped-max', processorOptions: { p: JSON.parse(s), live } }); } catch { if (x.re) { if (x.re === 2) return; x.re = 2; if (live) dispatchEvent(new CustomEvent('fxfail')); return; } if (!x.wt) x.wt = fxAgain(ctx, m).then(() => { x.re = 1; x.set(x.p, x.bpm); }); return; }
      x.n.port.onmessage = e => { if (e.data === 'ack') x.ack?.(); else x.m = e.data; }; i.disconnect(o); i.connect(x.n).connect(o); } else if (s !== last) { x.n.port.postMessage({ p: JSON.parse(s), at }); x.dirty = true; } last = s;
  }, kill() { dead = true; i.disconnect(); if (x.n) { x.n.port.postMessage('end'); x.n.port.onmessage = null; x.n.disconnect(); } } };
  return more ? more(x, ctx) : x;
};

/* 匯出時等處理器收到參數再繼續算 */
const fxAck = e => Promise.all([...e.strips.values()].flatMap(s => s.fx).filter(f => f.dirty && f.n).map(f => { f.dirty = false; return Promise.race([new Promise(r => { f.ack = r; f.n.port.postMessage('ping'); }), new Promise(r => setTimeout(r, 300))]); }));

FX.env = { n: '包絡', env: 1, params: [
  pr('trig', '觸發', 0, 0, 'note', { o: [['note', '音符'], ['beat', '節拍'], ['audio', '音量']], re: 1 }), pr('tgt', '目標', 0, 0, 'vol', { o: [['vol', '音量'], ['lp', '低通'], ['hp', '高通']], re: 1 }),
  pr('rate', '週期', 0, 0, '1', { o: [['0.25', '1/16'], ['0.5', '1/8'], ['1', '1/4'], ['2', '1/2'], ['4', '4 拍']], if: p => p.trig === 'beat' }), pr('len', '開啟比例', .05, 1, .5, { u: '%', if: p => p.trig === 'beat' }), pr('th', '臨界值', -60, 0, -30, { u: 'dB', if: p => p.trig === 'audio' }),
  pr('a', '起音', .001, 4, .01, { u: 's', log: 1 }), pr('d', '衰減', .01, 5, .3, { u: 's', log: 1 }), pr('s', '延持', 0, 1, .4, { u: '%' }), pr('r', '釋放', .01, 6, .25, { u: 's', log: 1 }), pr('amt', '深度', 0, 1, 1, { u: '%' }),
  pr('cut', '起始頻率', 40, 8000, 200, { u: 'Hz', log: 1, if: p => p.tgt !== 'vol' }), pr('res', '共振', 0, 20, 4, { if: p => p.tgt !== 'vol' })],
  make: workFx('fx-env', (x, ctx) => {
    let cnt = 0, until = 0, held = 0, gen = 0; const P = k => x.n.parameters.get(k);
    /* m 是觸發來源；off 為 null 表示按住中，回傳放開時要呼叫的函式 */
    x.note = (t, off, m = 'note') => {
      if (!x.n || x.p.trig !== m) return; P('trig').setValueAtTime(++cnt, t); if (off == null) { const g = gen; held++; P('until').setValueAtTime(1e6, t); return e => { if (g !== gen) return; held--; until = Math.max(until, e); if (!held) P('until').setValueAtTime(until, e); }; }
      until = Math.max(until, off); if (!held) P('until').setValueAtTime(until, t);
    };
    x.tick = (t, gb) => { const r = +x.p.rate; if (x.p.trig === 'beat' && gb % r < EPS) x.note(t, t + r * 60 / x.bpm * x.p.len, 'beat'); };
    x.reset = () => { gen++; held = cnt = until = 0; if (x.n) for (const k of ['trig', 'until']) { P(k).cancelScheduledValues(0); P(k).setValueAtTime(0, ctx.currentTime); } };
    return x;
  }) };

const deqInit = () => [['lowshelf', 120, 0], ['peaking', 350, 0], ['peaking', 3000, -6], ['highshelf', 8000, 0]].map(([t, f, rg]) => ({ t, f, g: 0, q: 1, on: true, th: -30, rg }));
FX.deq = { n: '動態等化', eq: 1, init: p => { p.b = deqInit(); }, params: [pr('ra', '比率', 1.2, 20, 3, { u: ':1' }), pr('at', '起始', .001, .2, .01, { u: 's', log: 1 }), pr('re', '釋放', .02, 1, .15, { u: 's', log: 1 }), volP('out', '輸出', 0)], make: workFx('fx-deq') };
const deqDyn = (node, i) => node?.m?.[i]?.[0] || 0;
{ const e = Object.entries(FX), take = k => e.splice(e.findIndex(x => x[0] === k), 1)[0], d = take('deq'), v = take('env'); e.splice(2, 0, d, v); for (const k in FX) delete FX[k]; Object.assign(FX, Object.fromEntries(e)); }

/* 包絡圖：三個控制點分別調起音、衰減與延持、釋放。時間用對數刻度，各佔固定的最大寬度 */
const envQ = k => FX.env.params.find(q => q.k === k), envN = (k, v) => { const q = envQ(k); return Math.log(v / q.min) / Math.log(q.max / q.min); }, envV = (k, n) => { const q = envQ(k); return q.min * Math.pow(q.max / q.min, clamp(n, 0, 1)); };
function envPts(p, W, H) { const w = (W - 24) * .29, t = 10, b = H - 10, y = v => b - v * (b - t), x0 = 12, x1 = x0 + envN('a', p.a) * w, x2 = x1 + 8 + envN('d', p.d) * w, x3 = x2 + (W - 24) * .11, x4 = x3 + envN('r', p.r) * w; return { w, y, x0, x1, x2, x3, x4, sy: y(p.s) }; }
function envDraw({ g, W, H }, f, node, css) {
  const p = f.p, e = envPts(p, W, H), path = () => { g.beginPath(); g.moveTo(e.x0, e.y(0)); g.lineTo(e.x1, e.y(1)); g.bezierCurveTo(e.x1 + (e.x2 - e.x1) * .25, e.sy, e.x1 + (e.x2 - e.x1) * .5, e.sy, e.x2, e.sy); g.lineTo(e.x3, e.sy); g.bezierCurveTo(e.x3 + (e.x4 - e.x3) * .25, e.y(0), e.x3 + (e.x4 - e.x3) * .5, e.y(0), e.x4, e.y(0)); };
  g.fillStyle = css('field'); g.fillRect(0, 0, W, H); g.fillStyle = css('grid'); g.globalAlpha = .6; for (const v of [0, .5, 1]) g.fillRect(0, Math.round(e.y(v)), W, 1); g.globalAlpha = 1;
  path(); g.fillStyle = css('acc'); g.globalAlpha = .16; g.fill(); g.globalAlpha = 1; path(); g.strokeStyle = css('acc'); g.lineWidth = 2.5; g.stroke();
  if (typeof node?.m === 'number') { g.fillStyle = css('warn'); g.fillRect(W - 6, e.y(node.m), 6, e.y(0) - e.y(node.m)); }
  for (const [x, y] of [[e.x1, e.y(1)], [e.x2, e.sy], [e.x4, e.y(0)]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = css('ink'); g.fill(); g.strokeStyle = css('field'); g.lineWidth = 1.5; g.stroke(); }
}
