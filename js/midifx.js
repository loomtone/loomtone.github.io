'use strict';
/* MIDI 效果：在音符進入樂器之前改寫它們。
   事件格式 {p 音高, v 力度, s 起點（全域拍）, d 長度（拍，現場按住的音為 Infinity）, sw 是否搖擺}
   map(ev, p, P) 回傳一個事件的結果陣列；琶音器有狀態，走 arpRun。 */
const RATES = [['0.125', '1/32'], [String(1 / 6), '1/16 三連'], ['0.25', '1/16'], [String(1 / 3), '1/8 三連'], ['0.5', '1/8'], ['0.75', '1/8 附點'], ['1', '1/4'], ['2', '1/2']];
const STYLES = [['up', '上行'], ['down', '下行'], ['updown', '上下來回'], ['downup', '下上來回'], ['conv', '外往內收'], ['order', '彈奏順序'], ['rand', '隨機'], ['chord', '和弦同奏']];
const SCALE_O = () => [['proj', '跟隨專案'], ...Object.entries(SCALES).filter(([k]) => k !== 'chromatic').map(([k, v]) => [k, v[0]])];
const scaleOf = (p, P) => p.type === 'proj' ? [P.scale.root, SCALES[P.scale.type][1]] : [+p.root, SCALES[p.type][1]];
const vel = v => clamp(Math.round(v), 1, 127);
const MFX = {
  arp: { n: '琶音器', hint: '把按住的和弦拆成一個接一個的音。', params: [pr('style', '樣式', 0, 0, 'up', { o: STYLES }), pr('rate', '速率', 0, 0, '0.25', { o: RATES }), pr('gate', '音長', .05, 2, .6, { u: '%' }), pr('steps', '移調次數', 0, 6, 1, { st: 1 }), pr('dist', '每次移調', -24, 24, 12, { st: 1, u: 'st' }), pr('dec', '力度變化', -1, 1, 0, { u: '%' })] },
  chord: { n: '和弦', hint: '一個音變成一組和弦。設為 0 的音不會加入。', params: [1, 2, 3, 4, 5, 6].map(i => pr('n' + i, '音 ' + i, -36, 36, [4, 7, 0, 0, 0, 0][i - 1], { st: 1, u: 'st' })).concat([pr('strum', '刷弦', 0, .25, 0, { u: '拍', f: v => v.toFixed(2) + '拍' }), pr('vel', '力度', .1, 1, .9, { u: '%' })]),
    map(e, p) { const S = [0, ...new Set([1, 2, 3, 4, 5, 6].map(i => p['n' + i]).filter(Boolean))].sort((a, b) => a - b); return S.map((n, i) => ({ ...e, p: e.p + n, s: e.s + i * p.strum, d: Math.max(.03, e.d - i * p.strum), v: n ? vel(e.v * p.vel) : e.v })); } },
  scale: { n: '音階', hint: '把不在音階內的音移到最近的音階內音。選「跟隨專案」時使用片段面板的調性，這裡的根音不作用。', params: [pr('type', '音階', 0, 0, 'proj', { get o() { return SCALE_O(); } }), pr('root', '根音', 0, 0, '0', { get o() { return NOTE.map((n, i) => [String(i), n]); } }), pr('tr', '移調', -24, 24, 0, { st: 1, u: 'st' })],
    map(e, p, P) { const [r, S] = scaleOf(p, P), ok = x => S.includes(((x - r) % 12 + 12) % 12); let q = e.p; for (const d of [0, -1, 1, -2, 2]) if (ok(e.p + d)) { q = e.p + d; break; } return [{ ...e, p: q + p.tr }]; } },
  pitch: { n: '移調', hint: '整體升高或降低音高。', params: [pr('semi', '半音', -48, 48, 0, { st: 1, u: 'st' })], map: (e, p) => [{ ...e, p: e.p + p.semi }] },
  random: { n: '隨機音高', hint: '依機率把音移到別的音高。', params: [pr('ch', '機率', 0, 1, .4, { u: '%' }), pr('num', '選項數', 1, 24, 3, { st: 1 }), pr('int', '間距', 1, 12, 12, { st: 1, u: 'st' }), pr('md', '方向', 0, 0, 'up', { o: [['up', '往上'], ['down', '往下'], ['bi', '雙向']] })],
    map(e, p) { if (Math.random() >= p.ch) return [e]; const k = (1 + Math.floor(Math.random() * p.num)) * p.int, s = p.md === 'up' ? 1 : p.md === 'down' ? -1 : Math.random() < .5 ? -1 : 1; return [{ ...e, p: e.p + k * s }]; } },
  velo: { n: '力度', hint: '壓縮、擴張或隨機化彈奏的力度。', params: [pr('comp', '壓縮', -1, 1, 0, { u: '%' }), pr('add', '增減', -64, 64, 0, { st: 1 }), pr('rnd', '隨機', 0, 64, 0, { st: 1 }), pr('lo', '下限', 1, 127, 1, { st: 1 }), pr('hi', '上限', 1, 127, 127, { st: 1 })],
    map(e, p) { const v = 80 + (e.v - 80) * (1 - p.comp) + p.add + (Math.random() * 2 - 1) * p.rnd, a = Math.min(p.lo, p.hi), b = Math.max(p.lo, p.hi); return [{ ...e, v: vel(clamp(v, a, b)) }]; } },
  len: { n: '音符長度', hint: '不管按多久，都改成固定長度。', params: [pr('len', '長度', 0, 0, '0.25', { o: RATES }), pr('gate', '比例', .05, 2, 1, { u: '%' })], map: (e, p) => [{ ...e, d: +p.len * p.gate }] },
  echo: { n: '音符回聲', hint: '每個音之後重複彈奏，逐次變弱，還能逐次移調。', params: [pr('time', '間隔', 0, 0, '0.75', { o: RATES }), pr('rep', '次數', 1, 8, 3, { st: 1 }), pr('dec', '衰減', 0, .95, .35, { u: '%' }), pr('tr', '每次移調', -12, 12, 0, { st: 1, u: 'st' })],
    map(e, p) { const o = [e], t = +p.time; for (let i = 1; i <= p.rep; i++) { const v = e.v * Math.pow(1 - p.dec, i); if (v < 3) break; o.push({ ...e, s: e.s + i * t, d: Math.min(e.d, t * .8), v: vel(v), p: e.p + i * p.tr, sw: false }); } return o; } },
};
const mfxDef = type => { const p = {}; for (const q of MFX[type].params) p[q.k] = q.def; return p; };
const mkMfx = (type, o) => ({ id: uid(), type, on: true, p: { ...mfxDef(type), ...o } });
const MPRE = [['琶音：八分三連', 'arp', { rate: String(1 / 3), style: 'updown' }], ['琶音：跳躍兩個八度', 'arp', { style: 'conv', steps: 2, gate: .35 }], ['和弦：小七和弦', 'chord', { n1: 3, n2: 7, n3: 10 }], ['和弦：開放五度', 'chord', { n1: 7, n2: 12, n3: 19, strum: .03 }], ['回聲：五度上升', 'echo', { time: '0.5', rep: 4, tr: 7, dec: .3 }]];

/* 琶音音序：依樣式排好，再依移調次數往外延伸 */
function arpSeq(held, p) {
  const by = [...held].sort((a, b) => a.p - b.p); let base = p.style === 'order' ? [...held] : by;
  if (p.style === 'conv') { base = []; for (let a = 0, b = by.length - 1; a <= b; a++, b--) { base.push(by[a]); if (a < b) base.push(by[b]); } }
  let all = []; for (let k = 0; k <= p.steps; k++) for (const n of base) all.push({ p: n.p + k * p.dist, v: n.v });
  if (p.style === 'down' || p.style === 'downup') all.reverse();
  if ((p.style === 'updown' || p.style === 'downup') && all.length > 2) all = all.concat(all.slice(1, -1).reverse());
  return all;
}
function arpRun(st, input, p, gb) {
  for (const e of input) if (!st.held.some(h => !h.live && h.p === e.p && Math.abs(h.s - e.s) < EPS)) st.held.push({ ...e, e: e.s + e.d });
  const out = [], r = +p.rate;
  for (let k = Math.ceil((gb - EPS) / r); k * r < gb + STEP - EPS; k++) {
    const t = k * r; st.held = st.held.filter(h => h.live ? !(h.rel && h.seen) : h.e > t + EPS);
    const seen = new Set(), now = st.held.filter(h => (h.live || h.s <= t + EPS) && !seen.has(h.p) && seen.add(h.p)); if (!now.length) { st.i = 0; continue; }
    now.forEach(h => h.seen = true); const i = st.i++, sw = Math.abs(r - .25) < EPS && k % 2 === 1, mk = (n, j) => ({ p: n.p, v: vel(n.v * (1 + p.dec * (p.dec > 0 ? 1 : .9) * (j - .5))), s: t, d: r * p.gate, sw });
    if (p.style === 'chord') { const o = (i % (p.steps + 1)) * p.dist; for (const n of now) out.push(mk({ ...n, p: n.p + o }, .5)); }
    else { const q = arpSeq(now, p), j = p.style === 'rand' ? Math.floor(Math.random() * q.length) : i % q.length; out.push(mk(q[j], q.length > 1 ? j / (q.length - 1) : .5)); }
  }
  return out;
}
Object.assign(Engine.prototype, {
  arpSt(s, id) { return (s.arps ||= new Map()).get(id) || (s.arps.set(id, { held: [], i: 0 }), s.arps.get(id)); },
  /* 停止或切換片段時，清掉片段留在琶音器裡的音；現場按住的音保留 */
  arpCut(s) { if (s.arps) for (const a of s.arps.values()) { a.held = a.held.filter(h => h.live); if (a.cur?.e < Infinity) a.cur = null; } },
  arpLive(s) { return !!s.arps && [...s.arps.values()].some(a => a.held.some(h => h.live)); },
  /* 讓事件依序通過效果鏈。live 時遇到琶音器就把音按進去，不再往下走 */
  midiFx(tr, s, evs, gb, live) {
    for (const f of tr.mfx || []) {
      if (!f.on) continue;
      if (f.type === 'arp') { const st = this.arpSt(s, f.id); if (live) { const hs = evs.map(e => ({ ...e, live: true })); st.held.push(...hs); live.push(...hs); return []; } evs = arpRun(st, evs, f.p, gb); }
      /* 連打：片段的音直接切開；現場按住的音像琶音器一樣跟著拍子一直打 */
      else if (f.type === 'roll') { const st = this.arpSt(s, f.id); if (live) { const hs = evs.map(e => ({ ...e, live: true })); st.held.push(...hs); live.push(...hs); return []; } evs = evs.flatMap(e => MFX.roll.map(e, f.p)); if (st.held.length) evs.push(...arpRun(st, [], { style: 'chord', rate: f.p.rate, gate: f.p.gate, steps: 0, dist: 0, dec: 0 }, gb)); }
      else if (MFX[f.type].run) evs = MFX[f.type].run(this.arpSt(s, f.id), evs, f.p, !!live);
      else evs = evs.flatMap(e => MFX[f.type].map(e, f.p, this.bpm === this.P.bpm ? this.P : { ...this.P, bpm: this.bpm }));
    }
    return evs.filter(e => e.p >= 0 && e.p <= 127);
  },
  emit(tr, s, evs, gb, t, spb) { for (const e of this.midiFx(tr, s, evs, gb)) { const at = Math.max(this.ctx.currentTime + (this.offline ? 0 : .004), t + (e.s - gb + (e.sw ? this.P.swing / 12 : 0)) * spb); this.play1(tr, s, e, at, at + Math.max(.02, e.d * spb - .003)); } },
  /* 發一個音；帶有單音標記時，先放開同一軌還在響的其他單音 */
  play1(tr, s, e, at, off) { if (!e.mo) return s.note(tr, e.p, e.v, at, off); s.mh = (s.mh || []).filter(m => { if (m.mo === e.mo) return true; if (m.off > at) m.h?.release(at); return false; }); const h = s.note(tr, e.p, e.v, at, off); s.mh.push({ mo: e.mo, h, off: off ?? Infinity }); return h; },
  /* 現場彈奏：回傳可放開的把手 */
  liveNote(tr, s, p, v) { this.eng?.wake?.(); this.wake?.();
    /* 音訊端常比這裡快一小段，排得太近會「遲到」，起音被切掉一角而有喀聲，所以留一點提前量 */
    const now = this.ctx.currentTime + clamp((this.ctx.baseLatency || .006) * .6, .004, .012), spb = 60 / this.bpm, held = [], evs = this.midiFx(tr, s, [{ p, v, s: 0, d: Infinity }], 0, held);
    const hs = evs.map(e => { const at = now + e.s * spb, h = this.play1(tr, s, e, at, e.d < Infinity ? at + Math.max(.02, e.d * spb) : null); return e.d < Infinity ? null : h; });
    if (held.length && !this.playing) this.tick();
    return { release: t => { hs.forEach(h => h?.release(t)); held.forEach(h => h.rel = true); evs.forEach(e => { if (e.mo) e.mo.e = -1; }); } };
  },
  /* 停止播放時，琶音器仍依專案速度自己走 */
  freeTick() {
    const L = this.P.tracks.map(t => [t, this.strips.get(t.id)]).filter(([, s]) => s && this.arpLive(s)); if (!L.length) { this.free = null; return; }
    const now = this.ctx.currentTime, f = this.free ||= { gb: 0, nt: now + .005 }, spb = 60 / this.bpm; if (f.nt < now - .3) f.nt = now + .02;
    while (f.nt < now + .06) { for (const [t, s] of L) this.emit(t, s, [], f.gb, f.nt, spb); f.gb += STEP; f.nt += STEP * spb; }
  },
});

/* 寫回：把片段跑過效果鏈，得到固定的音符。loops 為展開幾輪；wrap 時超出結尾的回聲繞回開頭 */
function bakeClip(eng, tr, clip, loops, wrap) {
  const tot = clip.len * loops, s = {}, out = new Map(), all = [];
  for (let gb = 0; gb < tot - EPS; gb += STEP) {
    const base = Math.floor((gb + EPS) / clip.len) * clip.len, pos = gb - base;
    const evs = clip.notes.filter(n => n.s >= pos - EPS && n.s < pos + STEP - EPS && n.s < clip.len && !n.m).map(n => ({ p: n.p, v: n.v, s: base + n.s, d: n.d, sw: swung(n) }));
    all.push(...eng.midiFx(tr, s, evs, gb));
  }
  /* 單音：被後面的音切斷的，直接縮短 */
  const M = all.filter(e => e.mo).sort((a, b) => a.s - b.s); M.forEach((e, i) => { const n = M.slice(i + 1).find(x => x.mo !== e.mo); if (n) e.d = Math.min(e.d, Math.max(.03, n.s - e.s)); });
  {
    for (const e of all) {
      let at = Math.max(0, e.s); if (at >= tot - EPS) { if (!wrap) continue; at = Math.max(0, at % tot); if (tot - at < EPS) at = 0; }
      const n = { p: e.p, s: at, d: Math.max(.03, Math.min(e.d, tot)), v: e.v }; if (!!e.sw !== swung(n)) n.sw = !!e.sw;
      const k = n.p + '@' + at.toFixed(4), o = out.get(k); if (!o || o.v < n.v) out.set(k, n);
    }
  }
  return { ...clip, id: uid(), ...(loops > 1 ? joinA(tr, [{ clip, start: 0, off: 0, len: tot }], () => .5) : {}), len: tot, notes: [...out.values()].sort((a, b) => a.s - b.s || a.p - b.p) };
}
