'use strict';
/* 編曲片段的編輯：攤平、結合、倒轉、切開、改速度、時間的插入與刪除、算成音訊。
   這裡只處理資料與算圖，不碰畫面；選取、對話框與復原在 app.js */

/* 片段實際聽到的音訊設定。nq：這段聲音已經含有音軌的音源調整，不再套用一次 */
const srcOf = (t, c) => c?.nq ? {} : t?.src || {};
const srcFlat = t => !t.src || !srcChanged(t.src, qDef(SRCQ));

/* 把片段攤成一串不循環的音符，時間從片段開頭算起。h 是開頭就已經在響的音 */
function flatNotes(t, a) {
  const c = a.clip, out = []; for (const m of c.notes) {
    if (m.s >= c.len) continue; const e = m.s + m.d - a.off; if (m.s < a.off - EPS && e > EPS) out.push({ ...m, id: uid(), s: 0, d: Math.min(e, a.len), h: 1 });
    for (let s = m.s - a.off; s < a.len - EPS; s += c.len) if (s > -EPS) out.push({ ...m, id: uid(), s: Math.max(0, s), d: arrDur(t, a, Math.max(0, s), m.p, m.d), sw: swung(m) });
  } return out.sort((x, y) => x.s - y.s);
}
/* 同一軌的幾個片段攤在同一條時間軸上編輯。這裡的音符是副本，改完由 multiPut 寫回各自的片段。
   沒有循環的片段保留原本的長度與藏在後面的音；有循環的，改到時才攤平 */
function multiGet(P, t, L) {
  L = [...L].sort((x, y) => x.start - y.start); const o = barAt(P, L[0].start).t, notes = [], its = L.map(a => {
    const c = a.clip, simple = a.off < EPS && a.len <= c.len + EPS, N = simple ? c.notes.filter(n => n.s < a.len - EPS).map(n => ({ ...n })) : flatNotes(t, a).map(n => { delete n.h; return n; }), hid = simple ? c.notes.filter(n => n.s >= a.len - EPS) : [];
    const it = { a, clip: c, start: a.start, len: a.len, off: a.off, simple, hid, base: multiSig(N) }; for (const n of N) { n.s += a.start - o; notes.push(n); } return it;
  });
  return { P, t, o, its, clip: { multi: L.length, name: `${L.length} 個片段`, color: L[0].clip.color, len: spanOf(L)[1] - o, notes } };
}
const multiSig = N => JSON.stringify(N.map(({ id, ...n }) => [Math.round(n.s * 1e5), Math.round(n.d * 1e5), n.p, n.v, { ...n, s: 0, d: 0 }]).sort((a, b) => a[0] - b[0] || a[2] - b[2] || a[1] - b[1]));
/* 目前的選取和片段還和 m 一致嗎；不一致就要重新攤開 */
const multiOk = (m, P, L) => m && m.P === P && m.its.length === L.length && m.its.every(i => L.includes(i.a) && i.a.clip === i.clip && i.a.start === i.start && i.a.len === i.len && i.a.off === i.off);
/* 寫回。音符落在兩個片段之間的空檔時，前一個片段會加長到蓋住它；碰到別的片段就停在邊界前 */
function multiPut(m) {
  const { its, o, t, P } = m, G = its.map(() => []), first = its[0].start - o; let ch = false;
  for (const n of m.clip.notes) {
    if (n.s < first) n.s = first; let k = its.length - 1; while (k > 0 && its[k].start - o > n.s + EPS) k--; const i = its[k], st = i.start - o; if (n.s >= st + i.len - EPS) { const lim = Math.min(Infinity, ...t.arr.filter(a => a !== i.a && a.start >= i.start + i.len - EPS).map(a => a.start)) - o, end = Math.min(lim, barAt(P, o + n.s + EPS).e - o); if (n.s < lim - 1 / 64) { i.len = end - st; ch = true; } else n.s = Math.max(st, st + i.len - Math.min(n.d, .25)); }
    G[k].push(n);
  }
  its.forEach((i, k) => {
    const st = i.start - o, N = G[k].map(n => ({ ...n, s: Math.max(0, n.s - st) })).sort((x, y) => x.s - y.s), sig = multiSig(N); if (sig === i.base && i.len === i.a.len) return; ch = true; const c = i.a.clip, hid = i.hid.filter(n => n.s >= i.len - EPS);
    const au = i.simple ? {} : joinA(t, [i.a], () => .5);
    i.a.clip = i.clip = { ...c, id: uid(), ...au, len: i.simple ? Math.max(c.len, i.len) : i.len, notes: [...N, ...hid] }; i.a.len = i.len; if (!i.simple) { i.a.off = i.off = 0; i.simple = true; } i.hid = hid; i.base = sig;
  });
  if (ch) m.clip.len = Math.max(...its.map(i => i.start + i.len)) - o; return ch;
}
const spanOf = L => [Math.min(...L.map(a => a.start)), Math.max(...L.map(a => a.start + a.len))];
/* 同一軌的幾個 MIDI 片段合成一個，中間的空檔保留 */
function joinNotes(t, L, def) {
  const [s0, e0] = spanOf(L), N = []; for (const a of [...L].sort((x, y) => x.start - y.start)) for (const n of flatNotes(t, a)) { n.s += a.start - s0; const h = n.h; delete n.h; if (h && N.some(m => m.p === n.p && m.s < n.s - EPS && m.s + m.d > n.s + EPS)) continue; N.push(n); }
  const f = L.reduce((x, y) => x.start <= y.start ? x : y), l = L.reduce((x, y) => x.start >= y.start ? x : y);
  return { id: uid(), start: s0, len: e0 - s0, off: 0, clip: { ...structuredClone(f.clip), id: uid(), len: e0 - s0, notes: N, auto: undefined, ...joinA(t, L, def) }, fi: f.fi, ic: f.ic, fo: l.fo, oc: l.oc };
}
function flipNotes(t, a) { const N = flatNotes(t, a).map(n => { const d = Math.min(n.d, a.len - n.s), m = { ...n, d, s: Math.max(0, a.len - n.s - d) }; delete m.h; delete m.sw; return m; }); a.clip = { ...a.clip, id: uid(), len: a.len, notes: N.sort((x, y) => x.s - y.s), auto: flipA(t, joinA(t, [a], () => .5).auto, a.len) }; a.off = 0; }
/* 在 at 拍切開，傳回後半段；at 不在片段內就不動 */
function cutClip(t, a, at) {
  if (at <= a.start + EPS || at >= a.start + a.len - EPS) return null; const n = at - a.start, b = { ...structuredClone(a), id: uid(), start: at, len: a.len - n, off: (a.off + n) % a.clip.len, fi: 0, ic: 0 }; b.clip.id = uid();
  a.len = n; a.fo = 0; t.arr.push(b); t.arr.sort((x, y) => x.start - y.start); return b;
}
/* 變成 f 倍長：2 是慢一半，.5 是快一倍 */
function scaleClip(a, f, beats) {
  const c = a.clip = { ...structuredClone(a.clip), id: uid() }; if (c.notes) c.notes.forEach(n => { n.s *= f; n.d *= f; delete n.sw; }); if (c.chs) c.chs = c.chs.map(h => ({ ...h, s: h.s * f, d: h.d * f })); if (!c.notes) { if (c.warp === 'raw') { c.sb = beats; c.warp = 'beats'; } c.sb *= f; }
  scaleA(c, f); c.len *= f; a.len *= f; a.off *= f; for (const k of ['fi', 'fo']) if (a[k]) a[k] *= f;
}

/* ───── 整段時間 ───── */
const allT = P => [...P.tracks, ...(P.groups || []), ...P.returns, P.master];
/* 標記與錄音版本跟著時間一起移動 */
const mvMarks = (P, f) => { for (const m of P.marks || []) m.t = f(m.t); for (const t of P.tracks) for (const k of t.takes || []) k.start = f(k.start); };
const autoL = (P, hold, f) => { for (const t of allT(P)) for (const k in t.auto || {}) if (t.auto[k].length) t.auto[k] = f(t.auto[k], x => autoVal(t.auto[k], x, hold(t, k)), t, k).sort((a, b) => a.t - b.t); };
const TJ = 1e-3;   // 數值瞬間跳開時，兩個節點的間隔
function insTime(P, at, w, hold) {
  ctIns(P, at, w);
  for (const t of P.tracks) { for (const a of [...t.arr]) cutClip(t, a, at); for (const a of t.arr) if (a.start >= at - EPS) a.start += w; }
  mvMarks(P, x => x >= at - EPS && (x > EPS || at < EPS) ? x + w : x);
  autoL(P, hold, (L, v) => L.some(p => p.t < at) && L.some(p => p.t >= at) ? [...L.filter(p => p.t < at), { t: at, v: v(at) }, ...(L.some(p => Math.abs(p.t - at) < EPS) ? [] : [{ t: at + w, v: v(at) }]), ...L.filter(p => p.t >= at).map(p => ({ ...p, t: p.t + w }))] : L.map(p => p.t >= at ? { ...p, t: p.t + w } : p));
  const l = P.loop; if (l.start >= at - EPS) { l.start += w; l.end += w; } else if (l.end > at + EPS) l.end += w;
}
function delTime(P, a, b, hold) {
  const w = b - a, m = x => x <= a ? x : x >= b ? x - w : a;
  /* 刪掉的範圍裡如果改過速度或拍號，後面的內容要維持原本的速度與拍號 */
  { const I = (P.marks || []).filter(k => k.t > a - EPS && k.t < b - EPS), z = {}; for (const k of I) { if (k.bpm) z.bpm = k.bpm; if (k.sig) z.sig = k.sig; } if (I.length) { P.marks = P.marks.filter(k => !I.includes(k)); const n = P.marks.find(k => Math.abs(k.t - b) < EPS); if (n) { n.bpm ||= z.bpm; n.sig ||= z.sig; } else if (z.bpm || z.sig) { P.marks.push({ id: uid(), t: b, n: '', ...z }); P.marks.sort((x, y) => x.t - y.t); } } }
  ctDel(P, a, b); for (const t of P.tracks) if (t.takes) t.takes = t.takes.filter(k => !(k.start < b - EPS && k.start + k.len > a + EPS)); mvMarks(P, m);
  for (const t of P.tracks) { clearRange(t, a, b); for (const c of t.arr) if (c.start >= b - EPS) c.start -= w; }
  autoL(P, hold, (L, v) => { const I = L.some(p => p.t > a - EPS && p.t < b + EPS) || L.some(p => p.t < a) && L.some(p => p.t > b); if (!I) return L.map(p => ({ ...p, t: m(p.t) })); const x = v(a), y = v(b); return [...L.filter(p => p.t < a - EPS), { t: a, v: x }, ...(Math.abs(x - y) > 1e-4 ? [{ t: a + TJ, v: y }] : []), ...L.filter(p => p.t > b + EPS).map(p => ({ ...p, t: Math.max(a + TJ, p.t - w) }))]; });
  const l = P.loop, s = m(l.start), e = m(l.end); if (e - s > .24) { l.start = s; l.end = e; }
}
function dupTime(P, a, b, hold) {
  const w = b - a, H = ctCut(P.ct?.L, a, b), C = P.tracks.map(t => { const q = { arr: structuredClone(t.arr) }; clearRange(q, 0, a); clearRange(q, b, 1e9); return q.arr; }), A = new Map(), M = structuredClone((P.marks || []).filter(m => m.t > a - EPS && m.t < b - EPS)), z0 = { bpm: bpmAt(P, a), sig: barAt(P, a).s }, z1 = { bpm: bpmAt(P, b), sig: barAt(P, b).s };
  autoL(P, hold, (L, v, t, k) => { A.set(t.id + '/' + k, [{ t: a, v: v(a) }, ...L.filter(p => p.t > a + TJ && p.t < b - TJ), { t: b - TJ, v: v(b - TJ) }]); return L; });
  insTime(P, b, w, hold); if (H.length) ctPut(P.ct.L, H.map(x => ({ ...x, s: x.s + w }))); P.tracks.forEach((t, i) => C[i].forEach(c => { c.id = uid(); c.clip.id = uid(); c.start += w; placeClip(t, c); }));
  /* 複製出來的那段沿用原本的速度與拍號，後面的也維持不變 */
  if (M.length) { P.marks.push(...M.map(m => ({ ...m, id: uid(), t: m.t + w }))); const pin = (t, z) => { let m = P.marks.find(m => Math.abs(m.t - t) < EPS); for (const k of ['bpm', 'sig']) if (M.some(x => x[k]) && !m?.[k]) { if (!m) P.marks.push(m = { id: uid(), t, n: '' }); m[k] = z[k]; } }; pin(b, z0); pin(b + w, z1); P.marks.sort((x, y) => x.t - y.t); }
  autoL(P, hold, (L, v, t, k) => { const x = A.get(t.id + '/' + k); if (!L.some(p => p.t > a + EPS && p.t < b + w + EPS)) return L; const y = v(b + w); return [...L.filter(p => p.t < b - TJ - EPS), { ...x[x.length - 1] }, ...x.map(p => ({ ...p, t: p.t + w })), ...(L.some(p => Math.abs(p.t - b - w) < EPS) ? [] : [{ t: b + w, v: y }]), ...L.filter(p => p.t > b + w - EPS)]; });
}

/* ───── 算成音訊 ─────
   只算一條音軌的指定片段。音量、聲像、傳送、立體空間都不算進去，留在音軌上繼續調；
   fx 為 false 時也不含音訊效果。tail 是片段結束後最多多留幾秒的餘音 */
async function renderClips(P, t, L, { fx = true, tail = 0, prog } = {}) {
  const [s0, e0] = spanOf(L), S = (x, y) => secAt(P, y) - secAt(P, x), raw = bpmAt(P, s0) !== bpmAt(P, e0 - 1e-3), spb = 60 / bpmAt(P, e0), from = Math.floor(s0 / STEP + EPS) * STEP, c = structuredClone({ ...t, arr: [], clips: [], takes: [], auto: {} }); delete c.grp;
  Object.assign(c, { mute: false, solo: false, arm: false, vol: 0, pan: 0, sends: [], sp: null, arr: structuredClone(L).map(a => ({ ...a, mu: false })).sort((x, y) => x.start - y.start) }); if (!fx) c.fx = [];
  /* 鼓件各自擺放時，位置要直接做進聲音裡 */
  const kt = kitOn(t); if (kt) { c.sp = structuredClone(t.sp); for (const k of ['pan', 'sx', 'sy', 'sz']) if (t.auto?.[k]?.length) c.auto[k] = structuredClone(t.auto[k]); }
  for (const k in t.auto || {}) if (!AMIX.includes(k) && (fx || !k.startsWith('fx:'))) c.auto[k] = structuredClone(t.auto[k]);
  /* 片段自己的自動化也一樣：混音參數不算進去 */
  for (const a of c.arr) if (a.clip.auto) a.clip.auto = Object.fromEntries(Object.entries(a.clip.auto).filter(([k]) => AMIX.includes(k) ? kt && /^(pan|s[xyz])$/.test(k) : fx || !k.startsWith('fx:')));
  const lk = new Set(); for (const w of [c]) for (const f of w.fx) { const L = f.on && lkOf(P, t, f); if (L && L.id !== t.id) lk.add(L.id); }
  /* 由其他音軌觸發的效果，來源也要一起算，只是不出聲 */
  const Q = { ...P, tracks: [c, ...P.tracks.filter(x => lk.has(x.id)).map(x => { const y = structuredClone({ ...x, clips: [], takes: [], mute: true, solo: false, sends: [] }); delete y.grp; return y; })], returns: [], groups: [], master: { ...P.master, vol: 0, pan: 0, mute: false, fx: [], auto: {} } }, b = await renderBuf(Q, from, e0, { dry: true, tail: tail + .1, prog });
  const sr = b.sampleRate, i0 = Math.round((.05 + S(from, s0)) * sr), X = [0, 1].map(h => b.getChannelData(h)), end = i0 + Math.round(S(s0, e0) * sr); let last = end;
  if (tail) for (let i = Math.min(b.length, end + Math.round(tail * sr)) - 1; i > end; i--) if (Math.abs(X[0][i]) > 1e-3 || Math.abs(X[1][i]) > 1e-3) { last = i; break; }
  /* 有餘音才加長，補到整拍 */
  const len = last - end > .03 * sr ? Math.ceil(e0 - s0 + (last - end) / sr / spb - EPS) : e0 - s0, n = Math.max(1, Math.round(S(s0, s0 + len) * sr)); let pk = 0, mono = true; for (let i = i0; i < Math.min(b.length, i0 + n); i++) { const l = X[0][i], r = X[1][i]; pk = Math.max(pk, Math.abs(l), Math.abs(r)); if (Math.abs(l - r) > 2e-5) mono = false; }
  /* 左右相同就存成單聲道，之後調聲像才會和原本一樣。太大或太小聲的先調整再存，差額記在片段增益 */
  const m = mono ? Math.SQRT2 : 1, z = pk * m, db = z > .98 || z > 1e-4 && z < .5 ? clamp(20 * Math.log10(z / .9), -60, 24) : 0, k = m / Math.pow(10, db / 20), f = Math.round(.03 * sr), D = X.slice(0, mono ? 1 : 2).map(x => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (x[i0 + i] || 0) * k; if (n > end - i0) for (let i = 0; i < f; i++) o[n - 1 - i] *= i / f; return o; });
  const buf = new AudioBuffer({ numberOfChannels: D.length, length: n, sampleRate: sr }); D.forEach((d, i) => buf.copyToChannel(d, i)); return { buf, bytes: encodeWav(D, sr), len, gain: db, peak: 20 * Math.log10(Math.max(z, 1e-6)), start: s0, raw };
}
/* 找出有聲音的段落，單位是秒。th 是門檻 dB，gap 是至少安靜多久才切開 */
function loudParts(buf, th, gap) {
  const sr = buf.sampleRate, H = Math.round(sr * .005), v = Math.pow(10, th / 20), D = buf.duration, R = [], C = Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
  for (let i = 0; i < buf.length; i += H) { let m = 0; for (const d of C) for (let j = i; j < Math.min(buf.length, i + H); j++) m = Math.max(m, Math.abs(d[j])); if (m < v) continue; const s = Math.max(0, i / sr - .01), e = Math.min(D, (i + H) / sr + .06), l = R[R.length - 1]; if (l && s - l[1] < gap - .07) l[1] = e; else R.push([s, e]); }
  return R;
}

/* 讓自動化跟著片段移動。M：[{ t 原本的音軌, s, len, to 新的音軌, d 位移 }]；copy 時原處保留。
   換到別的音軌時只帶混音參數，裝置參數兩軌不一定相同 */
function moveAuto(P, M, copy, hold, def) {
  const J = []; for (const m of M) { if (!m.d && m.t === m.to) continue; const e = m.s + m.len; for (const k in m.t.auto) { const L = m.t.auto[k], h = hold(m.t, k); if (!L.length || m.t !== m.to && !AMIX.includes(k) || !L.some(p => p.t > m.s - EPS && p.t < e + EPS)) continue; const v = x => autoVal(L, x, h); J.push({ m, k, h, e, X: [{ t: m.s, v: v(m.s) }, ...L.filter(p => p.t > m.s + EPS && p.t < e - EPS).map(p => ({ ...p })), { t: e - TJ, v: v(e - TJ) }] }); } }
  const cut = (t, k, a, b, h, X) => { const L = t.auto[k] ||= [], has = L.length, v0 = has ? autoVal(L, a, h) : def(t, k), v1 = has ? autoVal(L, b, h) : v0; t.auto[k] = [...L.filter(p => p.t < a - TJ - EPS), ...(a > TJ ? [{ t: a - TJ, v: v0 }] : []), ...X, { t: b, v: v1 }, ...L.filter(p => p.t > b + EPS)]; };
  if (!copy) for (const j of J) { const L = j.m.t.auto[j.k], z = autoVal(L, j.e, j.h); j.m.t.auto[j.k] = [...L.filter(p => p.t < j.m.s - EPS), { t: j.m.s, v: j.X[0].v }, ...(Math.abs(z - j.X[0].v) > 1e-4 ? [{ t: j.e, v: z }] : []), ...L.filter(p => p.t > j.e + EPS)]; }
  for (const j of J) cut(j.m.to, j.k, j.m.s + j.m.d, j.e + j.m.d, j.h, j.X.map(p => ({ ...p, t: p.t + j.m.d })));
}
