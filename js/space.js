'use strict';
/* 立體空間：把每一軌放在聽者周圍的某個位置。x 左右、y 前後、z 高低，都是 -1 到 1。
   上半是聲音（方向、距離、房間反射），下半是立體圖的換算與繪製，畫面控制在 app.js */
const SPAX = { sx: 'x', sy: 'y', sz: 'z' }, ROOM0 = { size: 4, amt: .3, dist: 1, md: 'hrtf' };
const SPW = { x: ['中', '左', '右'], y: ['中', '後', '前'], z: ['耳朵高度', '低', '高'] };
const spFmt = (a, v) => { const n = Math.round(Math.abs(v) * 100); return n < 2 ? SPW[a][0] : SPW[a][v < 0 ? 1 : 2] + ' ' + n; };
/* 還沒擺過位置的音軌，沿著聽者前方的弧線排開 */
const spDef = (i, n) => { const a = (n > 1 ? i / (n - 1) * 2 - 1 : 0) * 1.25; return { on: true, x: +(Math.sin(a) * .7).toFixed(3), y: +(Math.cos(a) * .7).toFixed(3), z: 0, w: .3 }; };
const SPH = .6;   // 天花板高度相對於房間半寬

/* 房間反射：先是六面牆與地板天花板的早期反射，接著是短短的擴散尾音。內容固定，匯出每次都一樣 */
const rmCache = new Map();
function roomIR(ctx, size) {
  const k = ctx.sampleRate + '/' + size; let b = rmCache.get(k); if (b) return b;
  const sr = ctx.sampleRate, rt = .18 + size * .11, n = Math.ceil(sr * (rt + .05)); b = ctx.createBuffer(2, n, sr); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 1073741823.5 - 1;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c), t0 = size * 1.2 / 343; let lp = 0;
    for (let i = Math.floor(t0 * sr); i < n; i++) { const t = i / sr - t0; lp += (rnd() - lp) * (.55 - .35 * Math.min(1, t / rt)); d[i] = lp * Math.exp(-6.9 * t / rt) * Math.min(1, t / .012) * .5; }
    for (const [x, g, p] of [[1, .8, -.8], [1.13, .8, .8], [1.31, .65, .2], [1.52, .55, -.3], [1.86, .5, .6], [2.2, .45, -.6], [2.7, .35, .35], [3.3, .28, -.1]]) { const i = Math.floor(x * size * 1.4 / 343 * sr) + c * 7; if (i + 2 < n) { const a = g * Math.sqrt((1 + (c ? p : -p)) / 2); d[i] += a; d[i + 1] += a * .5; } }
  }
  let e = 0; for (let c = 0; c < 2; c++) for (const v of b.getChannelData(c)) e += v * v; const g = 1 / Math.sqrt(e / 2); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= g; }
  if (rmCache.size > 5) rmCache.clear(); rmCache.set(k, b); return b;
}
/* 所有開啟立體空間的音軌共用一個房間，接到主軌 */
function roomSync(e) {
  if (!e.rmIn) return; const c = e.ctx, q = { ...ROOM0, ...e.P.room }, dst = e.strips.get(e.P.master.id)?.in, on = e.P.tracks.some(t => t.sp?.on) && dst, sz = Math.round(q.size * 2) / 2; let r = e.rm;
  if (!on) { if (r) { e.rmIn.disconnect(); r.o.disconnect(); e.rm = null; } return; }
  if (!r || r.sz !== sz || r.dst !== dst) { if (r) { e.rmIn.disconnect(); r.o.disconnect(); } const v = c.createConvolver(); v.normalize = false; v.buffer = roomIR(c, sz); r = e.rm = { v, o: G(c, q.amt * q.amt * 2), dst, sz }; e.rmIn.connect(v); v.connect(r.o); r.o.connect(dst); }
  soft(r.o.gain, q.amt * q.amt * 2, c);
}
const roomKill = e => { e.rmIn?.disconnect(); e.rm?.o.disconnect(); e.rm = e.rmIn = null; };

/* 一軌的空間定位：左右聲道各一個定位點，間距由「寬度」決定；遠的聲音較小聲也較悶 */
function mkSpace(eng, out, room = true) {
  const c = eng.ctx, i = G(c), air = biq(c, 'lowpass', 20000, .5), s = c.createChannelSplitter(2), o = G(c), rv = G(c, .5); eng.rmIn ||= G(c); i.channelCount = 2; i.channelCountMode = 'explicit';
  const N = [0, 1].map(k => { const p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1; p.maxDistance = 1000; s.connect(p, k); p.connect(o); return p; });
  rv.channelCount = 1; rv.channelCountMode = 'explicit'; chainN(i, air, s); if (room) i.connect(rv).connect(eng.rmIn); o.connect(out);
  let fresh = true, R = ROOM0, w = .3; const at = { x: 0, y: 0, z: 0 };
  const place = (t, tc) => {
    const S = R.size, set = (p, v) => { if (fresh || INIT) p.value = v; else p.setTargetAtTime(v, t, tc); }, d = Math.hypot(at.x, at.y, at.z * SPH) * S, rear = R.md === 'spk' ? Math.max(0, -at.y) : 0;
    N.forEach((p, k) => {
      const a = (k ? 1 : -1) * w * .9, x = (at.x * Math.cos(a) + at.y * Math.sin(a)) * S, y = (at.y * Math.cos(a) - at.x * Math.sin(a)) * S, z = at.z * SPH * S;
      if (p.positionX) { set(p.positionX, x); set(p.positionY, z); set(p.positionZ, -y || -.001); } else p.setPosition(x, z, -y || -.001);
    });
    set(air.frequency, clamp(20000 / (1 + .16 * Math.max(0, d - 2) + rear * 1.6), 1500, 20000));
  };
  return {
    in: i, at,
    set(q, au, room) {
      R = { ...ROOM0, ...room }; w = q.w ?? .3; for (const k in SPAX) if (!au(k)) at[SPAX[k]] = clamp(+q[SPAX[k]] || 0, -1, 1);
      const m = R.md === 'spk' ? 'equalpower' : 'HRTF'; for (const p of N) { if (p.panningModel !== m) p.panningModel = m; p.rolloffFactor = R.dist; }
      /* 放在前方中間偏近的位置時，音量和關閉時差不多 */
      soft(o.gain, (1 + R.dist * Math.max(0, R.size * .5 - 1)) * (R.md === 'spk' ? .62 : .8), c); place(c.currentTime, .025); fresh = false;
    },
    auto(a, v, t, tc) { v = clamp(v, -1, 1); if (Math.abs(at[a] - v) < 1e-4) return; at[a] = v; place(t, tc); },
    kill() { i.disconnect(); air.disconnect(); s.disconnect(); rv.disconnect(); o.disconnect(); }
  };
}

/* ───── 鼓組的每個鼓件 ─────
   t.ksp = { on, p: { 格子: { x, y, z, w } } }，x y z 是相對於整組位置（t.sp）的距離，所以移動整組時鼓件會一起走 */
const KLAY = [[0, 0, -.5], [.14, -.04, -.12], [.18, -.1, -.15], [-.18, .1, .05], [.26, -.14, -.12], [-.48, -.08, -.22], [.46, -.1, .1], [-.68, -.12, .05], [-.16, .08, .14], [.32, .2, .2], [.56, -.02, .16], [.12, .08, .16], [-.36, .24, .14], [.4, .22, .55], [.72, -.16, .02], [-.42, .16, .5]];
const kitPad = (t, i) => { const q = t.ksp?.p?.[i]; if (q) return q; const [x, y, z] = KLAY[i]; return { x, y, z, w: .1 }; };
const kitOn = t => !!(t.sp?.on && t.ksp?.on && t.inst?.type === 'drum');
const kitAt = (t, i, b) => { const q = kitPad(t, i), f = a => clamp((b[a] || 0) + q[a], -1, 1); return { x: f('x'), y: f('y'), z: f('z'), w: q.w ?? .1 }; };
/* 介面和 mkSpace 相同，差別是定位在鼓件發聲時就做好，之後才進效果器。房間反射取整組混合後的聲音 */
function mkKit(eng, strip) {
  const i = G(eng.ctx), rv = G(eng.ctx, .5), at = { x: 0, y: 0, z: 0 }, B = new Map(); eng.rmIn ||= G(eng.ctx); rv.channelCount = 1; rv.channelCountMode = 'explicit'; i.connect(strip.post); i.connect(rv).connect(eng.rmIn); let T0 = null, R = null;
  const put = (n, s) => s.set(kitAt(T0, n, at), () => false, R), drop = b => { for (const s of B.get(b)?.values() || []) s.kill(); B.delete(b); };
  return {
    in: i, at, kit: true,
    set(q, au, room, t) { T0 = t; R = room; for (const k in SPAX) if (!au(k)) at[SPAX[k]] = clamp(+q[SPAX[k]] || 0, -1, 1); for (const M of B.values()) for (const [n, s] of M) put(n, s); },
    auto(a, v, t, tc) { v = clamp(v, -1, 1); if (Math.abs(at[a] - v) < 1e-4) return; at[a] = v; for (const M of B.values()) for (const [n, s] of M) s.auto(a, kitAt(T0, n, at)[a], t, tc); },
    /* 每條匯流排的每個鼓件第一次敲到才建立。淡入淡出的片段各有匯流排，太舊的收掉 */
    pad(n, bus) { let M = B.get(bus); if (!M) { B.set(bus, M = new Map()); if (!eng.offline) for (const b of [...B.keys()].filter(b => b !== strip.vb).slice(0, -4)) drop(b); } let s = M.get(n); if (!s) { M.set(n, s = mkSpace(eng, bus, false)); put(n, s); } return s.in; },
    drop, kill() { for (const b of [...B.keys()]) drop(b); i.disconnect(); rv.disconnect(); }
  };
}

/* ───── 立體圖 ───── */
/* 鏡頭：a 水平轉角、b 俯角、z 遠近。房間的八個角都縮放到畫面內 */
function spCam(W, H, v) {
  const ca = Math.cos(v.a), sa = Math.sin(v.a), cb = Math.cos(v.b), sb = Math.sin(v.b), D = 3.7, raw = (x, y, z) => { z *= SPH; const x1 = x * ca - y * sa, y1 = x * sa + y * ca, d = Math.max(.2, y1 * cb - z * sb + D); return [x1 / d, (y1 * sb + z * cb) / d, d]; };
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const p = raw(x, y, z); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const f = Math.min((W - 24) / (x1 - x0), (H - 24) / (y1 - y0)) * v.z, cx = W / 2 - f * (x0 + x1) / 2, cy = H / 2 + f * (y0 + y1) / 2;
  return {
    f, eye: [-D * cb * sa, -D * cb * ca, D * sb], p(x, y, z) { const q = raw(x, y, z); return [cx + q[0] * f, cy - q[1] * f, q[2]]; },
    /* 螢幕上的點落在高度 z 的平面上的哪裡 */
    plane(X, Y, z) { z *= SPH; const u = (X - cx) / f, w = (cy - Y) / f, k = sb - w * cb; if (k < .04) return null; const y1 = (w * (D - z * sb) - z * cb) / k, d = y1 * cb - z * sb + D, x1 = u * d; return [x1 * ca + y1 * sa, y1 * ca - x1 * sa]; },
    up(dy, d) { return -dy * d / (f * cb * SPH); }
  };
}
/* L：[{ x, y, z, col, n, lv, on, sel }]；t 是秒數，用來推動漣漪 */
function spDraw({ g, W, H }, L, v, css, t, o = {}) {
  const C = spCam(W, H, v), P = (x, y, z) => C.p(x, y, z), poly = (q, fill) => { g.beginPath(); q.forEach((a, i) => { const p = P(...a); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); };
  const grad = (a, b, c1, c2) => { const p = P(...a), q = P(...b), r = g.createLinearGradient(p[0], p[1], q[0], q[1]); r.addColorStop(0, css(c1)); r.addColorStop(1, css(c2)); return r; };
  g.fillStyle = css('rmO'); g.fillRect(0, 0, W, H);
  /* 只畫朝向鏡頭的那幾面 */
  for (const [ax, s] of [[1, 1], [1, -1], [0, -1], [0, 1]]) { if (C.eye[ax] * s >= 1) continue; const q = ax ? [[-1, s, -1], [1, s, -1], [1, s, 1], [-1, s, 1]] : [[s, -1, -1], [s, 1, -1], [s, 1, 1], [s, -1, 1]]; poly(q, ax ? grad([0, s, 1], [0, s, -1], 'rmB', 'rmF') : grad([s, 0, 1], [s, 0, -1], 'rmS', 'rmT'));
    g.strokeStyle = css('rmG'); g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 4; i++) { const h = i / 2 - 1, a = P(...(ax ? [-1, s, h] : [s, -1, h])), b = P(...(ax ? [1, s, h] : [s, 1, h])); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke(); }
  poly([[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], grad([0, 1, -1], [0, -1, -1], 'rmF', 'rmN'));
  /* 地板像一張膜：聲音越大，下方隆起越高 */
  const hot = L.filter(b => b.on && b.lv > .02), hgt = (x, y) => { let h = 0; for (const b of hot) { const r = (x - b.x) ** 2 + (y - b.y) ** 2; if (r < .5) h += b.lv * Math.exp(-r * 14); } return -1 + Math.min(.62, h * .42); };
  g.strokeStyle = css('rmL'); g.lineWidth = 1; g.beginPath(); const n = 16, m = hot.length ? 40 : 1; for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1; for (const k of [0, 1]) for (let j = 0; j <= m; j++) { const b = j / m * 2 - 1, x = k ? a : b, y = k ? b : a, p = P(x, y, hgt(x, y)); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } } g.stroke();
  const ring = (b, r) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 2 * Math.PI, x = clamp(b.x + Math.cos(a) * r, -1, 1), y = clamp(b.y + Math.sin(a) * r, -1, 1), p = P(x, y, -1); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } };
  for (const b of L) { if (!b.on) continue; ring(b, .05); g.fillStyle = b.col; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; if (o.still) continue; for (let i = 0; i < 2; i++) { const k = (t * .9 + i / 2) % 1; ring(b, .05 + k * .34); g.strokeStyle = b.col; g.lineWidth = 2; g.globalAlpha = (1 - k) * Math.min(.9, b.lv * 1.1); g.stroke(); g.globalAlpha = 1; } }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = css('rmI'); g.font = '600 14px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif';
  for (const [s, x, y] of [['前', 0, .9], ['後', 0, -.9], ['左', -.9, 0], ['右', .9, 0]]) { const p = P(x, y, -1); g.fillText(s, p[0], p[1]); }
  const O = L.map(b => ({ b, d: P(b.x, b.y, b.z)[2] })); O.push({ d: P(0, 0, 0)[2], f: head }); if (o.spk) for (const s of [-1, 1]) O.push({ d: P(s * .62, .88, 0)[2], f: () => box(s * .62, .88, 0) });
  function box(x, y, z) { const w = .06, h = .16, q = (a, b, c) => [x + a * w, y + b * w, z + c * h]; for (const f of [[[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]) { poly(f.map(a => q(...a)), css('rmK')); g.strokeStyle = css('rmG'); g.stroke(); } }
  function head() {
    const p = P(0, 0, 0), r = .1 * C.f / p[2], q = P(0, .17, 0), fl = P(0, 0, -1); g.strokeStyle = css('rmI'); g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(fl[0], fl[1]); g.stroke(); g.setLineDash([]);
    const ear = s => { const e = P(s * .105, 0, 0); g.beginPath(); g.ellipse(e[0], e[1], r * .3, r * .38, 0, 0, 7); g.fillStyle = css('rmK'); g.fill(); }, nose = () => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]); g.beginPath(); g.moveTo(p[0] + Math.cos(a) * r * 1.5, p[1] + Math.sin(a) * r * 1.5); g.lineTo(p[0] + Math.cos(a + .55) * r * .9, p[1] + Math.sin(a + .55) * r * .9); g.lineTo(p[0] + Math.cos(a - .55) * r * .9, p[1] + Math.sin(a - .55) * r * .9); g.fillStyle = css('rmH'); g.fill(); };
    const back = q[2] > p[2]; ear(P(-.1, 0, 0)[2] > P(.1, 0, 0)[2] ? -1 : 1); if (back) nose(); const c = g.createRadialGradient(p[0] - r * .35, p[1] - r * .4, r * .1, p[0], p[1], r); c.addColorStop(0, css('rmH')); c.addColorStop(1, css('rmK')); g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fillStyle = c; g.fill(); ear(P(-.1, 0, 0)[2] > P(.1, 0, 0)[2] ? 1 : -1); if (!back) nose();
  }
  const hit = [];
  for (const u of O.sort((a, b) => b.d - a.d)) {
    if (u.f) { u.f(); continue; } const b = u.b, p = P(b.x, b.y, b.z), f = P(b.x, b.y, -1), r = Math.max(8, .07 * C.f / p[2]) * (1 + (b.on ? b.lv * .35 : 0)); hit.push({ b, x: p[0], y: p[1], r, d: p[2] });
    g.globalAlpha = b.on ? .9 : .4; g.strokeStyle = b.on ? b.col : css('rmI'); g.lineWidth = b.sel ? 2.5 : 1.5; if (!b.on) g.setLineDash([3, 4]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(f[0], f[1]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    if (!b.on) { g.beginPath(); g.arc(p[0], p[1], r * .8, 0, 7); g.fillStyle = css('rmO'); g.globalAlpha = .5; g.fill(); g.globalAlpha = 1; g.strokeStyle = b.col; g.lineWidth = 2; g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]); }
    else { if (b.lv > .03) { g.beginPath(); g.arc(p[0], p[1], r * (1.25 + b.lv * .7), 0, 7); g.fillStyle = b.col; g.globalAlpha = .1 + b.lv * .25; g.fill(); g.globalAlpha = 1; } g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fillStyle = b.col; g.fill(); const c = g.createRadialGradient(p[0] - r * .4, p[1] - r * .45, r * .05, p[0], p[1], r); c.addColorStop(0, 'rgba(255,255,255,.75)'); c.addColorStop(.45, 'rgba(255,255,255,.05)'); c.addColorStop(1, 'rgba(0,0,0,.32)'); g.fillStyle = c; g.fill(); }
    if (b.sel) { g.beginPath(); g.arc(p[0], p[1], r + 4, 0, 7); g.strokeStyle = css('rmI'); g.lineWidth = 2.5; g.stroke(); }
  }
  /* 名稱：選取的優先，會疊到別的名稱就省略 */
  const used = []; g.font = '13px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif';
  for (const h of [...hit].sort((a, b) => !!b.b.sel - !!a.b.sel || a.d - b.d)) { const s = h.b.n, w = Math.min(130, g.measureText(tx(s)).width + 10), x = clamp(h.x, w / 2 + 2, W - w / 2 - 2), y = h.y - h.r - 14 < 10 ? h.y + h.r + 14 : h.y - h.r - 14; if (used.some(u => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 19)) continue; used.push([x, y, w]); g.fillStyle = css('rmP'); g.globalAlpha = h.b.on ? .88 : .6; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, y - 10, w, 20, 4) : g.rect(x - w / 2, y - 10, w, 20); g.fill(); g.globalAlpha = 1; g.fillStyle = css('rmQ'); g.fillText(s, x, y + .5, 122); }
  return { C, hit: hit.reverse() };
}
