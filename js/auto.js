'use strict';
/* 自動化：把音軌、樂器、每個效果的參數對應到 0–1 的包絡線。
   鍵值：vol pan sa sb 是混音器，sx sy sz 是立體空間的位置，cut 是樂器截止頻率，in:參數、fx:效果id:參數、mf:MIDI效果id:參數；等化的各段寫成 b編號.欄位 */
const AMIX = ['vol', 'pan', 'sa', 'sb', 'sx', 'sy', 'sz'], AMIXN = { vol: '音量', pan: '聲像', sa: '傳送 A', sb: '傳送 B', sx: '空間左右', sy: '空間前後', sz: '空間高低' };
const BANDQ = { f: pr('f', '頻率', 20, 20000, 1000, { u: 'Hz', log: 1 }), g: pr('g', '增益', -24, 24, 0, { u: 'dB' }), q: pr('q', 'Q', .1, 18, .71, { log: 1 }), th: pr('th', '臨界值', -70, 0, -30, { u: 'dB' }), rg: pr('rg', '動態量', -24, 24, 0, { u: 'dB' }) };
/* 選單裡以粗體標示的常用參數 */
const ACOM = {
  mix: ['vol', 'pan'], inst: ['cut', 'res', 'gain', 'a', 'r', 'st', 'en', 'ix', 'bri', 'la'],
  eq: ['lo', 'mid', 'hi'], eq8: ['b1.g', 'b4.g', 'b6.g', 'b0.f', 'b7.f'], deq: ['b2.th', 'b2.rg', 'out'], env: ['amt', 'cut'], filter: ['cut', 'res'], comp: ['th', 'mk'], sat: ['dr', 'mix'], dist: ['dr', 'tone', 'mix'], crush: ['bits', 'mix'], chorus: ['mix', 'dep'], pan: ['amt', 'rate'], delay: ['mix', 'fb'], reverb: ['mix', 'dec'], duck: ['amt'],
  lim: ['gain', 'ce'], gate: ['th'], trans: ['at', 'su'], phaser: ['mix', 'rate', 'f'], flanger: ['mix', 'rate'], vib: ['dep', 'rate'], tape: ['mix', 'fb', 'time'], vinyl: ['no', 'wob', 'age'], cab: ['mic'], util: ['gain', 'wid'], rep: ['ch', 'grid'], shift: ['f', 'mix'], reso: ['mix', 'note'],
  arp: ['rate', 'gate'], chord: ['strum'], random: ['ch'], velo: ['add'], pitch: ['semi'], harm: ['h1', 'h2'], human: ['tm', 've'], prob: ['ch'], roll: ['rate', 'dyn'], nudge: ['ms'],
};
/* 找出參數定義與目前數值；音軌上已沒有這個參數時傳回 null */
function autoRef(t, k) {
  if (AMIXN[k]) return /^s[ab]$/.test(k) && !t.sends || /^s[xyz]$/.test(k) && !t.sp?.on ? null : { mix: 1, q: { n: AMIXN[k] } }; const [a, id, key] = k === 'cut' ? ['in', 'cut'] : k.split(':');
  if (a === 'in') { const q = t.inst && INST[t.inst.type].params.find(q => q.k === id); return q ? { q, get: () => t.inst.p[id], put: (e, v) => e.inst = { ...e.inst, p: { ...e.inst.p, [id]: v } } } : null; }
  const L = a === 'mf' ? 'mfx' : 'fx', D = a === 'mf' ? MFX : FX, f = t[L]?.find(f => f.id === id); if (!f) return null; const m = /^b(\d+)\.(\w+)$/.exec(key), on = (e, p) => e[L] = e[L].map(x => x.id === id ? { ...x, p: p(x.p) } : x);
  if (m) { const q = BANDQ[m[2]], n = +m[1]; return q && f.p.b?.[n] ? { q, band: n + 1, f, get: () => f.p.b[n][m[2]], put: (e, v) => on(e, p => ({ ...p, b: p.b.map((b, i) => i === n ? { ...b, [m[2]]: v } : b) })) } : null; }
  const q = D[f.type].params.find(q => q.k === key); return q ? { q, f, get: () => f.p[key], put: (e, v) => on(e, p => ({ ...p, [key]: v })) } : null;
}
const autoTo = (q, x) => q.o ? q.o[Math.round(clamp(x, 0, 1) * (q.o.length - 1))][0] : kv(q, q.aq ? Math.round(x * q.aq) / q.aq : x), autoFrom = (q, v) => q.o ? Math.max(0, q.o.findIndex(o => o[0] === v)) / Math.max(1, q.o.length - 1) : clamp(kn(q, v), 0, 1);
/* 錄製自動化時，正被手動控制的參數（音軌 id → 鍵值）：這段時間聽旋鈕，不聽原本的自動化 */
const AHOLD = new Map(), aHeld = (t, k) => !!AHOLD.get(t.id)?.has(k);
/* 某一拍時，套上自動化之後的音軌；沒有裝置參數的自動化時傳回 null */
function autoEff(t, x) {
  let e = null, sig = ''; for (const k in t.auto) { const a = t.auto[k]; if (!a.length || AMIXN[k]) continue; const r = autoRef(t, k); if (!r) continue; const v = aHeld(t, k) ? r.get() : autoTo(r.q, autoVal(a, x, !!r.q.o)); e ||= { ...t }; r.put(e, v); sig += k + (typeof v === 'number' ? v.toPrecision(5) : v) + ';'; } return e && { tr: e, sig };
}
/* 一條音軌所有可自動化參數目前的 0–1 數值，錄製時用來找出哪些被動過 */
function autoAll(t) {
  const o = { vol: db2pos(t.vol) }; if (t.sp?.on) { o.sx = (t.sp.x + 1) / 2; o.sy = (t.sp.y + 1) / 2; o.sz = (t.sp.z + 1) / 2; } else o.pan = (t.pan + 1) / 2; (t.sends || []).forEach((v, i) => o[i ? 'sb' : 'sa'] = v);
  if (t.inst) for (const q of INST[t.inst.type].params) o[q.k === 'cut' ? 'cut' : 'in:' + q.k] = autoFrom(q, t.inst.p[q.k]);
  for (const [L, F, a] of [[t.mfx, MFX, 'mf'], [t.fx, FX, 'fx']]) for (const f of L || []) { const h = `${a}:${f.id}:`; for (const q of F[f.type].params) o[h + q.k] = autoFrom(q, f.p[q.k]); f.p.b?.forEach((b, i) => { for (const c in BANDQ) if (b[c] != null) o[`${h}b${i}.${c}`] = autoFrom(BANDQ[c], b[c]); }); }
  return o;
}
/* 拿掉不影響形狀的節點 */
function autoThin(p, tol = .003) {
  if (p.length < 3) return p; const keep = new Set([0, p.length - 1]), S = [[0, p.length - 1]];
  while (S.length) { const [a, b] = S.pop(); let m = tol, k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs(p[i].v - (p[a].v + (p[b].v - p[a].v) * (p[i].t - p[a].t) / Math.max(1e-9, p[b].t - p[a].t))); if (d > m) { m = d; k = i; } } if (k > 0) { keep.add(k); S.push([a, k], [k, b]); } }
  return p.filter((_, i) => keep.has(i));
}
/* 把一次手動操作寫進自動化線。g：{ x0 起點, orig 原本的線, pts 錄到的點, hold 階梯式 }；x 是目前位置。
   原本有線的話，放開後回到原本的線；原本沒有就停在最後的數值 */
function autoWrite(g, x, thin) {
  const o = g.orig, pre = o.filter(p => p.t < g.x0 - EPS), last = g.pts.at(-1).v, r = v => Math.round(v * 1e4) / 1e4; let pts = g.pts.filter(p => p.t <= x + EPS);
  if (g.hold) { const post = o.filter(p => p.t > x + EPS); pts = pts.filter((p, i) => !i || p.v !== pts[i - 1].v); return [...pre, ...pts, ...post].map(p => ({ t: r(p.t), v: p.v })); }
  if (x > pts.at(-1).t + EPS) pts = [...pts, { t: x, v: last }]; if (thin) pts = autoThin(pts);
  return [...pre, ...pts, ...(o.length ? [{ t: x + .002, v: autoVal(o, x + .002) }, ...o.filter(p => p.t > x + .002 + EPS)] : [])].map(p => ({ t: r(p.t), v: r(p.v) }));
}
/* 選單內容：依裝置分組，常用的排在前面 */
function autoGroups(t) {
  const mk = (n, com, ps) => ({ n, items: ps.map(p => ({ ...p, com: com.includes(p.c) })).sort((a, b) => b.com - a.com) }), out = [mk('混音器', ACOM.mix, AMIX.filter(k => autoRef(t, k)).map(k => ({ k, c: k, n: AMIXN[k] })))], cnt = {};
  if (t.inst && INST[t.inst.type].params.length) out.push(mk(INST[t.inst.type].n, ACOM.inst, INST[t.inst.type].params.map(q => ({ k: q.k === 'cut' ? 'cut' : 'in:' + q.k, c: q.k, n: q.n }))));
  for (const [L, D, a] of [['mfx', MFX, 'mf'], ['fx', FX, 'fx']]) for (const f of t[L] || []) {
    const d = D[f.type], n = cnt[a + f.type] = (cnt[a + f.type] || 0) + 1, ps = d.params.map(q => ({ k: `${a}:${f.id}:${q.k}`, c: q.k, n: q.n }));
    (f.p.b || []).forEach((b, i) => { for (const c of f.type === 'deq' ? ['f', 'g', 'q', 'th', 'rg'] : ['f', 'g', 'q']) ps.push({ k: `${a}:${f.id}:b${i}.${c}`, c: `b${i}.${c}`, n: `${i + 1} 段 ${BANDQ[c].n}` }); }); out.push(mk(d.n + (n > 1 ? ' ' + n : ''), ACOM[f.type] || [], ps));
  }
  return out;
}

/* ───── 片段自己的自動化 ─────
   clip.auto 的格式和音軌相同，時間從片段開頭算（拍），跟著片段一起循環。片段播放時優先於音軌的自動化與旋鈕 */
const clipAu = c => { if (c?.auto) for (const k in c.auto) if (c.auto[k].length) return c.auto; return null; };
/* 這一刻在播哪個片段、播到哪裡。end 取「剛要到」這一刻的值，循環跳回前才會走到最後。
   編曲中片段播完、下一個還沒開始時停在最後的數值（hold），尾音才不會突然變大聲或變亮 */
function clipAt(t, r, arr, sp, gb, end) {
  const e = end ? -1e-5 : 1e-5, md = (x, l) => Math.max(0, ((x + e) % l + l) % l - e);
  if (!arr) { const c = r.cur && t.clips[r.cur.slot]; return c ? { clip: c, pos: md(Math.max(0, gb - r.cur.start), c.len) } : null; }
  if (r.aa) return null; let a = null; for (const x of t.arr) if (!x.mu && x.start <= sp + e && (!a || x.start > a.start)) a = x; if (!a) return null;
  const y = sp - a.start, hold = y + e >= a.len, x = a.off + Math.min(y, a.len), l = a.clip.len; return { clip: a.clip, id: a.id, hold, pos: hold ? ((x - 1e-5) % l + l) % l + 1e-5 : md(x, l) };
}
/* 這一刻實際生效的自動化：片段有的參數用片段的，其餘用音軌的。沒有任何自動化在作用時傳回 null */
function autoAt(t, r, arr, sp, gb, end) {
  const g = t.arr ? clipAt(t, r, arr, sp, gb, end) : null, A = g && clipAu(g.clip); if (!A) return arr ? t : null;
  const au = arr ? { ...t.auto } : {}; for (const k in A) { const L = A[k], q = L.length && !(g.hold && au[k]?.length) && autoRef(t, k); if (!q) continue; au[k] = [{ t: 0, v: autoVal(L, g.pos, !!q.q.o) }]; if (k === 'pan' && !A.sx?.length) delete au.sx; }
  return { ...t, auto: au, cg: g };
}
const stepA = (t, k) => !!autoRef(t, k)?.q.o;
/* 把編曲片段的一條線攤平成不循環的，時間從片段開頭算起 */
function flatA(a, L, st) {
  const c = a.clip, o = []; for (let s = -(a.off % c.len); s < a.len - 1e-6; s += c.len) { const p0 = Math.max(0, -s), p1 = Math.min(c.len, a.len - s); o.push({ t: s + p0, v: autoVal(L, p0, st) }, ...L.filter(p => p.t > p0 + 1e-6 && p.t < p1 - 1e-6).map(p => ({ t: p.t + s, v: p.v }))); if (!st) o.push({ t: s + p1, v: autoVal(L, p1 - 1e-6) }); }
  return o.filter((p, i) => !i || Math.abs(p.t - o[i - 1].t) > 1e-6 || Math.abs(p.v - o[i - 1].v) > 1e-4 || st);
}
/* 幾個片段合成一條；沒有這個參數的片段用旋鈕的數值 def(t, k)。沒有任何自動化時傳回 {} */
function joinA(t, L, def, keep = () => true) {
  L = [...L].sort((x, y) => x.start - y.start); const s0 = L[0].start, out = {}; for (const k of new Set(L.flatMap(a => Object.keys(clipAu(a.clip) || {})))) {
    if (!keep(k) || !autoRef(t, k) || !L.some(a => a.clip.auto?.[k]?.length)) continue; const st = stepA(t, k), o = [];
    for (const a of L) { const A = a.clip.auto?.[k], d = a.start - s0, F = A?.length ? flatA(a, A, st) : [{ t: 0, v: def(t, k) }, ...(st ? [] : [{ t: a.len, v: def(t, k) }])]; if (!st && o.length && d > o.at(-1).t + 1e-6) o.push({ t: d, v: o.at(-1).v }); o.push(...F.map(p => ({ t: p.t + d, v: p.v }))); } out[k] = o;
  } return Object.keys(out).length ? { auto: out } : {};
}
/* 倒轉 */
function flipA(t, A, len) {
  const out = {}; for (const k in A) { const L = A[k]; if (!stepA(t, k)) { out[k] = L.map(p => ({ t: Math.max(0, len - p.t), v: p.v })).reverse(); continue; } out[k] = L.map((p, i) => ({ t: Math.max(0, len - (L[i + 1]?.t ?? len)), v: p.v })).reverse(); } return out;
}
const scaleA = (c, f) => { for (const k in c.auto || {}) c.auto[k].forEach(p => p.t *= f); };
/* 音軌被複製：效果換新的編號，音軌與片段的自動化跟著改 */
function autoIds(t) { const M = {}; for (const f of [...t.fx, ...(t.mfx || [])]) { const o = f.id; M[o] = f.id = uid(); } for (const h of [t, ...clipsOf(t)]) if (h.auto) h.auto = keyMap(h.auto, M); }
const keyMap = (A, M) => Object.fromEntries(Object.entries(A).map(([k, v]) => { const p = k.split(':'); if (p.length > 2 && M[p[1]]) p[1] = M[p[1]]; return [p.join(':'), v]; }));
