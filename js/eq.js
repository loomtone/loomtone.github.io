'use strict';
/* 圖形化等化：曲線、頻譜與可拖曳的控制點。三段與八段共用 */
const EQT = [['highpass', '低切'], ['lowshelf', '低架'], ['peaking', '鐘形'], ['notch', '陷波'], ['highshelf', '高架'], ['lowpass', '高切']];
const EQG = t => t === 'peaking' || t === 'lowshelf' || t === 'highshelf';          // 有增益的類型
const EQQ = t => t !== 'lowshelf' && t !== 'highshelf';                             // Q 有作用的類型
const eqInit = () => [['highpass', 40, 0], ['lowshelf', 90, 1], ['peaking', 220, 1], ['peaking', 550, 1], ['peaking', 1300, 1], ['peaking', 3000, 1], ['highshelf', 7500, 1], ['lowpass', 15000, 0]].map(([t, f, on]) => ({ t, f, g: 0, q: .71, on: !!on }));
const EQR = 24, eqX = (f, W) => Math.log(f / 20) / Math.log(1000) * W, eqF = (x, W) => clamp(20 * Math.pow(1000, x / W), 20, 20000), eqY = (g, H) => H / 2 - g / EQR * (H / 2 - 8), eqGn = (y, H) => clamp((H / 2 - y) / (H / 2 - 8) * EQR, -EQR, EQR);
/* 低切與高切的 Q 在 Web Audio 以分貝表示 */
const eqQ = (t, q) => t === 'highpass' || t === 'lowpass' ? 20 * Math.log10(q) : q;
const eqOff = c => !!c.startRendering;
FX.eq8 = { n: '八段等化', eq: 1, init: p => { p.b = eqInit(); }, params: [volP('out', '輸出', 0)],
  /* 只有真的在作用的頻段才建立濾波器。開關頻段或改類型時另外接好一串，再用短淡化換過去：直接改運作中的濾波器類型會爆音 */
  make(ctx) {
    const I = G(ctx), S = G(ctx), o = G(ctx); S.connect(o); let cur, old = [], T;
    const act = (b, i) => b.on && (!EQG(b.t) || b.g !== 0 || cur?.n[i]?.type === b.t), put = (n, p) => p.b.forEach((b, i) => { const x = n[i]; if (!x) return; ps(x.frequency, b.f, ctx); ps(x.Q, eqQ(b.t, b.q), ctx); ps(x.gain, b.g, ctx); });
    const drop = () => { old = old.filter(c => { if (c.at > ctx.currentTime) return true; I.disconnect(c.h); c.v.disconnect(); return false; }); if (old.length) T = setTimeout(drop, 300); };
    return { in: I, out: o, tail: S, set(p) {
      const k = p.b.map((b, i) => act(b, i) ? b.t : '').join(); if (k !== cur?.k) {
        const n = p.b.map((b, i) => act(b, i) ? biq(ctx, b.t) : null), h = G(ctx), v = G(ctx, cur ? 0 : 1), z = INIT; INIT = true; put(n, p); INIT = z; I.connect(h); chainN(h, ...n.filter(Boolean), v, S);
        if (cur) { const t = SOFT ? SOFT.t : ctx.currentTime + .03; v.gain.setTargetAtTime(1, t, .006); cur.v.gain.setTargetAtTime(0, t, .006); cur.at = t + .15; old.push(cur); if (!eqOff(ctx)) { clearTimeout(T); T = setTimeout(drop, 300); } } cur = { k, n, h, v };
      } else put(cur.n, p); ps(o.gain, db2g(p.out), ctx);
    }, kill() { clearTimeout(T); I.disconnect(); } };
  } };
FX.eq.eq = 1;
{ const mk = FX.eq.make; FX.eq.make = c => { const x = mk(c); x.tail = x.out; return x; }; }
/* 八段排在效果清單的三段等化後面 */
{ const e = Object.entries(FX), i = e.findIndex(([k]) => k === 'eq8'), [x] = e.splice(i, 1); e.splice(1, 0, x); for (const k in FX) delete FX[k]; Object.assign(FX, Object.fromEntries(e)); }

/* 把兩種等化都看成一串控制點 */
function eqBands(f) {
  const p = f.p; if (p.b) return p.b.map((b, i) => ({ n: i + 1, t: b.t, f: b.f, g: b.g, q: b.q, on: b.on, rg: b.rg, set: o => Object.assign(b, o) }));
  return [{ n: '切', t: 'highpass', f: p.hp, g: 0, rq: .7, on: true, set: o => { if (o.f) p.hp = clamp(o.f, 20, 800); } }, { n: '低', t: 'lowshelf', f: 180, g: p.lo, on: true, set: o => { if (o.g != null) p.lo = clamp(o.g, -24, 12); } }, { n: '中', t: 'peaking', f: p.mf, g: p.mid, rq: .8, on: true, set: o => { if (o.g != null) p.mid = clamp(o.g, -24, 12); if (o.f) p.mf = clamp(o.f, 200, 5000); } }, { n: '高', t: 'highshelf', f: 4500, g: p.hi, on: true, set: o => { if (o.g != null) p.hi = clamp(o.g, -24, 12); } }];
}
let eqN; function eqCurve(ctx, bands, W) {
  const n = Math.max(2, W | 0), hz = new Float32Array(n), m = new Float32Array(n), ph = new Float32Array(n), db = new Float32Array(n); for (let i = 0; i < n; i++) hz[i] = eqF(i, W); eqN ||= new Map();
  for (const b of bands) if (b.on) { let x = eqN.get(b.t); if (!x) eqN.set(b.t, x = ctx.createBiquadFilter()); x.type = b.t; x.frequency.value = Math.min(b.f, ctx.sampleRate / 2 - 1); x.Q.value = b.rq ?? eqQ(b.t, b.q ?? 1); x.gain.value = b.g; x.getFrequencyResponse(hz, m, ph); for (let i = 0; i < n; i++) db[i] += 20 * Math.log10(Math.max(m[i], 1e-6)); }
  return db;
}
function eqDraw({ g, W, H }, ctx, f, node, sel, css) {
  const bands = eqBands(f), an = node?.tail && (node.an ||= (() => { const a = ctx.createAnalyser(); a.fftSize = 4096; a.smoothingTimeConstant = .82; node.tail.connect(a); return a; })());
  g.fillStyle = css('field'); g.fillRect(0, 0, W, H); g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif';
  if (an) { const d = node.sb ||= new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d); const hz = ctx.sampleRate / an.fftSize; g.fillStyle = css('grid'); g.globalAlpha = .75; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) { const a = Math.max(1, eqF(x, W) / hz), b = Math.max(a + 1, eqF(x + 2, W) / hz); let v = 0; if (b - a < 1.5) { const k = a | 0, r = a - k; v = d[k] * (1 - r) + (d[k + 1] || 0) * r; } else for (let k = a | 0; k < b; k++) v = Math.max(v, d[k] || 0); g.lineTo(x, H - v / 255 * H * .92); } g.lineTo(W, H); g.fill(); g.globalAlpha = 1; }
  for (const x of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) { g.fillStyle = css('grid'); g.globalAlpha = .55; g.fillRect(Math.round(eqX(x, W)), 0, 1, H); g.globalAlpha = 1; if ([100, 1000, 10000].includes(x)) { g.fillStyle = css('dim'); g.fillText(x >= 1000 ? x / 1000 + 'k' : x, eqX(x, W) + 3, H - 4); } }
  for (const d of [-12, 0, 12]) { g.fillStyle = css(d ? 'grid' : 'grid2'); g.fillRect(0, Math.round(eqY(d, H)), W, 1); g.fillStyle = css('dim'); g.fillText((d > 0 ? '+' : '') + d, 3, eqY(d, H) - 3); }
  const c = eqCurve(ctx, bands, W); g.beginPath(); c.forEach((v, i) => g.lineTo(i, clamp(eqY(v, H), -4, H + 4))); g.strokeStyle = css('acc'); g.lineWidth = 2.5; g.stroke(); g.lineTo(W, eqY(0, H)); g.lineTo(0, eqY(0, H)); g.globalAlpha = .16; g.fillStyle = css('acc'); g.fill(); g.globalAlpha = 1;
  if (f.type === 'deq') {   // 動態等化：橘線是此刻實際的曲線，直條是動態量可到的範圍
    const l = eqCurve(ctx, bands.map((b, i) => ({ ...b, g: b.g + deqDyn(node, i) })), W); g.beginPath(); l.forEach((v, i) => g.lineTo(i, clamp(eqY(v, H), -4, H + 4))); g.strokeStyle = css('warn'); g.lineWidth = 2; g.stroke();
    bands.forEach(b => { if (!b.on || !b.rg) return; const x = clamp(eqX(b.f, W), 10, W - 10), y = eqY(b.g, H), z = eqY(clamp(b.g + b.rg, -EQR, EQR), H); g.fillStyle = css('warn'); g.globalAlpha = .45; g.fillRect(x - 3, Math.min(y, z), 6, Math.abs(y - z)); g.globalAlpha = 1; });
    const m = node?.m?.[sel]; if (m) { g.fillStyle = css('ink'); g.textAlign = 'right'; g.fillText(`偵測 ${Math.max(-99, m[1]).toFixed(0)} dB，動態 ${m[0].toFixed(1)} dB`, W - 6, 14); g.textAlign = 'left'; }
  }
  bands.forEach((b, i) => { const x = clamp(eqX(b.f, W), 10, W - 10), y = eqY(EQG(b.t) ? b.g : 0, H), s = i === sel; g.beginPath(); g.arc(x, y, s ? 10 : 8.5, 0, 7); g.fillStyle = css(b.on ? s ? 'acc' : 'ink' : 'field'); g.fill(); g.lineWidth = 1.5; g.strokeStyle = css(b.on ? 'field' : 'dim'); g.stroke(); g.fillStyle = css(b.on ? s ? 'accink' : 'panel' : 'dim'); g.textAlign = 'center'; g.fillText(b.n, x, y + 4); g.textAlign = 'left'; });
}
const eqHit = (f, x, y, W, H) => { let k = -1, best = 18; eqBands(f).forEach((b, i) => { const d = Math.hypot(clamp(eqX(b.f, W), 10, W - 10) - x, eqY(EQG(b.t) ? b.g : 0, H) - y); if (d < best) { best = d; k = i; } }); return k; };
