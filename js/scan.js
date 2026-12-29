'use strict';
/* 雜音檢查：用專案目前正在播的片段離線重算幾秒，逐軌、逐台量出哪裡多了失真或雜訊。
   做法是把同一段用正常音量和很小的音量各跑一次：乾淨的處理只差音量，多出來的部分就是破音或雜訊 */
const scSeed = f => { const r = Math.random; let s = 97; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = r; } };
const scDb = v => 20 * Math.log10(v + 1e-9), scPk = d => { let m = 0; for (const v of d) { const a = Math.abs(v); if (a > m) m = a; } return m; };
/* a 是正常音量，b 是小音量放大回來的結果。每 20 毫秒扣掉單純的音量變化，傳回剩下的比例（dB） */
function scRes(a, b, sr) { const B = sr * .02 | 0; let E = 0, D = 0; for (let k = 0; k + B <= a.length; k += B) { let xx = 0, xy = 0, yy = 0, sx = 0, tx = 0, ux = 0; for (let i = 0; i < B; i++) { const x = b[k + i], w = x * (i / B - .5), y = a[k + i]; xx += x * x; xy += x * y; yy += y * y; sx += w * w; tx += w * x; ux += w * y; } if (yy < 1e-7 * B) continue; const d = xx * sx - tx * tx; let r = yy; if (d > 1e-20) { const g = (xy * sx - ux * tx) / d, h = (ux * xx - xy * tx) / d; r = Math.max(0, yy - g * xy - h * ux); } E += r; D += yy; } return D ? 10 * Math.log10(E / D + 1e-12) : -120; }
/* 跑一次。id 是要量的音軌（量它的輸入與每台效果之後），不給就量主軌限幅的前後。low 是縮小的倍數 */
async function scRun(P, o, id, low = 1) {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, all = [...P.tracks, ...P.returns, ...(P.groups || []), P.master], nf = id ? all.find(t => t.id === id).fx.filter(f => f.on).length : 0, n = id ? Math.min(32, nf + 1) : 2, c = new Off(n, Math.ceil(o.sec * o.sr), o.sr);
  if (all.some(t => t.fx.some(f => f.on && FX[f.type].wk))) await fxMod(c).job; c.destination.channelInterpretation = 'discrete';
  const e = scSeed(() => { const e = new Engine(c, P, true); e.noLoop = true; e.playing = true; e.listen = o.listen; e.gb = e.sp = o.sp; e.nt = .05; for (const t of e.all()) { const r = e.strips.get(t.id).rt, i = o.cur[t.id]; r.over = !!o.over[t.id]; if (i != null && t.clips?.[i]) r.cur = { slot: i, start: o.sp }; } return e; });
  const m = c.createChannelMerger(n), tap = (x, k) => { const g = G(c); g.channelCount = 1; g.channelCountMode = 'explicit'; x.connect(g).connect(m, 0, k); }, an = e.strips.get(P.master.id).an; e.limOut.disconnect(); an.disconnect(); m.connect(c.destination);
  if (id) { const s = e.strips.get(id); s.in.gain.value = low; tap(s.in, 0); s.fx.slice(0, n - 1).forEach((f, k) => tap(f.out, k + 1)); s.an.connect(G(c, 0)).connect(c.destination); } else { const g = G(c, low); an.connect(g).connect(e.lim); tap(g, 0); tap(e.limOut, 1); }
  scSeed(() => { while (e.nt < o.sec) e.chunk(); }); const t = performance.now(), b = await c.startRendering(), d = Array.from({ length: n }, (_, k) => b.getChannelData(k)); if (low !== 1) for (const x of d) for (let k = 0; k < x.length; k++) x[k] /= low; return { d, load: (performance.now() - t) / o.sec / 10 };
}
/* 這些效果本來就會破音或加雜訊，不是故障 */
const SCBY = { dist: 1, crush: 1, sat: 1, vinyl: 1, tape: 1, amp: 1, board: 1, reel: 1, shift: 1, echo: 1 };
/* o：{ sr, sec, sp, listen, cur: { 軌: 格 }, over }。傳回 { pk, dist, load, L: [{ t, k, id, f, r, add, pk }] } */
async function scanNoise(P0, o, say) {
  const Q = structuredClone(P0); for (const t of [...Q.tracks, ...Q.returns, ...(Q.groups || []), Q.master]) for (const f of t.fx) { if (f.type === 'gate') f.on = false; if (f.type === 'strip') f.p.gt = -80; if ('nr' in f.p) f.p.nr = CLN[f.type] ? 'off' : 0; }   /* 小音量那次會讓閘門和降噪動作，造成誤判 */
  const out = { L: [], bad: [] }, A = [...Q.tracks, ...(Q.groups || []), ...Q.returns, Q.master], w = A.filter(t => t.fx.some(f => f.on)); let k = 0, N = w.length + 1; say?.(0);
  const x = await scRun(Q, o), y = await scRun(Q, o, null, .03); out.pk = scDb(scPk(x.d[0])); out.dist = scRes(x.d[1], y.d[1], o.sr); out.load = x.load; say?.(++k / N);
  for (const t of w) {
    const solo = Q.tracks.includes(t), P = solo ? { ...Q, tracks: [{ ...t, grp: null, mute: false, solo: false }], returns: [], groups: [], master: { ...Q.master, fx: [], auto: {}, mute: false } } : Q;
    try { const a = await scRun(P, o, t.id), b = await scRun(P, o, t.id, .03); let p = -120; const on = t.fx.filter(f => f.on); a.d.forEach((d, i) => { const r = scPk(d) < 1e-4 ? -120 : scRes(d, b.d[i], o.sr), pk = scDb(scPk(d)); if (i) out.L.push({ t: t.id, id: on[i - 1].id, type: on[i - 1].type, r, add: r > -26 && (r > p + 4 || /^(vinyl|crush|dist)$/.test(on[i - 1].type)), pk, pk0: scDb(scPk(a.d[i - 1])) }); p = Math.max(p, r); }); }
    catch (e) { out.bad.push(String(e?.message || e).slice(0, 100)); } say?.(++k / N); await new Promise(q => setTimeout(q, 10));
  } return out;
}
