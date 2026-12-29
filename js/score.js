'use strict';
/* 樂譜匯出：把 MIDI 音符整理成 MusicXML 4.0。
   步驟：攤平片段 → 對齊格線（每拍自動判斷十六分或三連）→ 分聲部與譜表 → 切成標準時值並加連結線 → 寫出 XML。
   時間單位 Q：四分音符 = 12 */
const Q = 12;
/* 依音色名稱判斷樂器：[比對, 英文名, GM 音色編號（從 1 起）, MusicXML 聲音代號, 譜表：8 表示低八度記譜, 'g' 大譜表, 縮寫] */
const SINST = [
  [/玻璃鐘|鐘聲|手搖鐘|玻璃杯/, 'Glockenspiel', 10, 'pitched-percussion.glockenspiel', 't', 'Glk.'], [/卡林巴/, 'Kalimba', 109, 'pitched-percussion.kalimba', 't', 'Kal.'], [/口琴/, 'Harmonica', 23, 'wind.reed.harmonica', 't', 'Harm.'], [/合成木笛|柔和笛音/, 'Synth Lead', 81, 'synth.tone.square', 't', 'Syn.'],
  [/低音提琴|直立貝斯/, 'Double Bass', 33, 'strings.contrabass', 'b8', 'Db.'], [/貝斯|次低音|bass/i, 'Electric Bass', 34, 'pluck.bass.electric', 'b8', 'Bass'],
  [/破音/, 'Electric Guitar', 31, 'pluck.guitar.electric', 't8', 'E.Gtr.'], [/木吉他|古典吉他|尼龍/, 'Acoustic Guitar', 25, 'pluck.guitar.acoustic', 't8', 'Gtr.'], [/吉他|guitar/i, 'Electric Guitar', 28, 'pluck.guitar.electric', 't8', 'E.Gtr.'],
  [/教堂|管風琴|風琴|organ/i, 'Organ', 20, 'keyboard.organ', 'g', 'Org.'], [/大鍵琴|古鋼琴/, 'Harpsichord', 7, 'keyboard.harpsichord', 'g', 'Hch.'], [/鋼片琴/, 'Celesta', 9, 'keyboard.celesta', 'g', 'Cel.'], [/電鋼琴/, 'Electric Piano', 5, 'keyboard.piano.electric', 'g', 'E.Pno.'], [/鋼琴|鍵盤|^和弦|piano/i, 'Piano', 1, 'keyboard.piano.grand', 'g', 'Pno.'],
  [/豎琴/, 'Harp', 47, 'pluck.harp', 'g', 'Hp.'], [/小提琴/, 'Violin', 41, 'strings.violin', 't', 'Vln.'], [/中提琴/, 'Viola', 42, 'strings.viola', 'a', 'Vla.'], [/大提琴/, 'Cello', 43, 'strings.cello', '', 'Vc.'], [/弦樂撥奏|撥奏弦樂/, 'Pizzicato Strings', 46, 'strings.group', '', 'Str.'], [/弦樂|弓/, 'Strings', 49, 'strings.group', '', 'Str.'],
  [/短笛/, 'Piccolo', 73, 'wind.flutes.flute.piccolo', 't', 'Picc.'], [/長笛/, 'Flute', 74, 'wind.flutes.flute', 't', 'Fl.'], [/雙簧/, 'Oboe', 69, 'wind.reed.oboe', 't', 'Ob.'], [/單簧|黑管/, 'Clarinet', 72, 'wind.reed.clarinet', '', 'Cl.'], [/低音管|巴松/, 'Bassoon', 71, 'wind.reed.bassoon', '', 'Bsn.'], [/薩克斯/, 'Saxophone', 66, 'wind.reed.saxophone', '', 'Sax.'], [/直笛|陶笛|笛音/, 'Recorder', 75, 'wind.flutes.recorder', 't', 'Rec.'],
  [/法國號|圓號/, 'Horn', 61, 'brass.french-horn', '', 'Hn.'], [/小號/, 'Trumpet', 57, 'brass.trumpet', 't', 'Tpt.'], [/長號/, 'Trombone', 58, 'brass.trombone', '', 'Tbn.'], [/低音號/, 'Tuba', 59, 'brass.tuba', '', 'Tba.'], [/銅管/, 'Brass', 62, 'brass.group', '', 'Br.'],
  [/定音鼓/, 'Timpani', 48, 'drum.timpani', '', 'Timp.'], [/馬林巴/, 'Marimba', 13, 'pitched-percussion.marimba', 'g', 'Mrm.'], [/顫音琴|鐵琴/, 'Vibraphone', 12, 'pitched-percussion.vibraphone', 't', 'Vib.'], [/木琴/, 'Xylophone', 14, 'pitched-percussion.xylophone', 't', 'Xyl.'], [/鐘琴|音樂盒/, 'Glockenspiel', 10, 'pitched-percussion.glockenspiel', 't', 'Glk.'], [/管鐘/, 'Tubular Bells', 15, 'pitched-percussion.tubular-bells', 't', 'T.B.'],
  [/合唱|人聲/, 'Choir', 53, 'voice.aa', 'g', 'Ch.'], [/鋪底|pad/i, 'Synth Pad', 90, 'synth.pad', 'g', 'Pad'], [/撥弦|琶音/, 'Synth Pluck', 82, 'synth.tone.sawtooth', '', 'Syn.'], [/./, 'Synthesizer', 82, 'synth.tone.sawtooth', '', 'Syn.'],
];
const scoreInst = t => { const i = t.inst, own = i.type === 'multi' ? LIB[i.lib]?.n + ' ' + LIB[i.lib]?.cat : PRESETS.filter(p => p.n === t.name).map(p => p.n + ' ' + p.cat)[0] || (i.type === 'bow' ? '弦樂' : t.name); return SINST.find(r => r[0].test(own)); };
/* 鼓件：依格子名稱決定 [比對, 可用的 GM 鼓音（前面的先用）, 符頭, 譜上可用的位置]。同一組裡不會有兩個鼓件寫法完全一樣 */
const SDRUM = [
  [/踩鈸踏板/, [44], 'x', 'D4'], [/半開鈸|開鈸/, [46], 'circle-x', 'G5'], [/閉鈸/, [42], 'x', 'G5'], [/指鈸/, [81], 'x', 'B5 C6'], [/中國鈸/, [52], 'x', 'B5 C6'], [/疊音鈸|鉚釘/, [51, 59], 'x', 'F5'], [/碎音鈸|吊鈸|對鈸/, [49, 57], 'x', 'A5 B5'], [/鑼/, [52, 57], 'cross', 'C6 B5'],
  [/鼓邊|框擊/, [37], 'x', 'C5'], [/拍手|彈指/, [39], 'x', 'D5 E5'], [/太鼓/, [41, 43, 45, 47, 48, 50], '', 'A4 B4 D5 E5 F5'], [/行進大鼓|定音鼓|筒鼓|框鼓/, [41, 43, 45, 47, 48, 50], '', 'A4 B4 D5 E5 F5'],
  [/大鼓|低音$|八位元鼓/, [36, 35], '', 'F4 E4 G4'], [/小鼓|鼓刷|響弦|木箱鼓高/, [38, 40], '', 'C5 B4 D5'], [/康加|達布卡|手鼓/, [64, 63, 62, 66, 65], '', 'A4 B4 D5 E5'], [/邦哥/, [60, 61], '', 'E5 F5'],
  [/三角鐵/, [81, 80], 'triangle', 'B5 C6'], [/鈴鼓|手搖鈴|雪橇/, [54], 'x', 'B5 C6'], [/沙鈴|卡巴薩/, [70, 82, 69], 'x', 'B4 A4 G4'], [/牛鈴|雙鈴|鐵砧|煞車鼓|金屬/, [56, 67, 68], 'triangle', 'E5 D5 F5'], [/響棒|響板/, [75], 'x', 'E5 D5'], [/木魚|木鼓/, [76, 77], 'diamond', 'D5 E5 B4'], [/刮瓜|棘輪/, [74, 73], 'diamond', 'A5 G5'], [/顫音器|彈音器/, [58], 'diamond', 'C6 B5'], [/哨/, [72, 71], 'diamond', 'C6 B5'],
];
const SLOTN = ['大鼓', '鼓邊', '小鼓', '拍手', '小鼓', '低筒鼓', '閉鈸', '沙鈴', '中筒鼓', '牛鈴', '開鈸', '高筒鼓', '木魚', '碎音鈸', '手搖鈴', '疊音鈸'];
function scoreDrums(ps, pads) {
  const o = {}, U = new Set(), K = new Set(), pos = 'F4 A4 C5 E5 G5 B4 D5 F5 A5 G4 B5 E4 C6 D4'.split(' ');
  for (const p of ps) { const nm = pads[p - 36]?.n || '', R = SDRUM.find(r => r[0].test(nm)) || SDRUM.find(r => r[0].test(SLOTN[p - 36] || '')) || SDRUM[13]; const at = [...R[3].split(' '), ...pos].find(q => !U.has(q + R[2])) || 'B4', gm = R[1].find(g => !K.has(g)) ?? R[1][0]; U.add(at + R[2]); K.add(gm); o[p] = { at, hd: R[2], gm, nm: nm || 'Drum' }; } return o;
}

/* 範圍 a–b（拍）裡聽得到的音符；sc 不為 null 時改取該場景的 Session 片段 */
function scoreNotes(t, a, b, sc) {
  const o = [], add = (s, d, n) => { const e = Math.min(b, s + d); if (s < a - EPS) { d = e - a; s = a; } if (s < b - EPS && e - s > EPS && d > EPS) o.push({ s: s - a, e: e - a, p: n.p, v: n.v }); };
  if (sc != null) { const c = t.clips[sc]; if (c?.notes && c.len > 0) for (let k = 0; k < b - EPS; k += c.len) for (const n of c.notes) if (!n.m && n.s < c.len) add(k + n.s, n.d, n); return o; }
  for (const x of t.arr) if (!x.mu) for (const n of x.clip.notes || []) if (!n.m && n.s < x.clip.len) for (let s = x.start - x.off + n.s; s < x.start + x.len - EPS; s += x.clip.len) if (s >= x.start - EPS) add(s, arrDur(t, x, s - x.start, n.p, n.d), n); else if (s + n.d > x.start + EPS && s + x.clip.len > x.start) add(x.start, s + n.d - x.start, n);
  return o;
}
/* 對齊格線。grid：auto 逐拍比較十六分與八分三連，哪個比較接近就用哪個；8、16 是固定 */
function scoreQuant(L, grid) {
  const trip = new Set(); if (grid === 'auto') { const B = new Map(); for (const n of L) { const k = Math.floor(n.s + .06), f = Math.max(0, n.s - k); (B.get(k) || B.set(k, []).get(k)).push(f); } const err = (F, g) => F.reduce((s, f) => s + Math.abs(f - Math.round(f / g) * g), 0) / F.length; for (const [k, F] of B) if (F.some(f => f > .2 && f < .8) && err(F, 1 / 3) < err(F, .25) * .6 && err(F, 1 / 3) < .05) trip.add(k); }
  const snap = x => { const k = Math.floor(x + 1e-6), u = trip.has(k) ? 4 : grid === '8' ? 6 : 3; return k * Q + Math.round((x - k) * Q / u) * u; }, seen = new Map(), o = [];
  for (const n of L.sort((x, y) => x.s - y.s || x.p - y.p)) { const s = snap(n.s), k = Math.floor(s / Q), u = trip.has(k) ? 4 : grid === '8' ? 6 : 3; let e = Math.max(s + u, snap(n.e)); const m = { s, e, p: n.p, v: n.v }, id = s + '.' + n.p, h = seen.get(id); if (h) h.e = Math.max(h.e, e); else { seen.set(id, m); o.push(m); } }
  /* 同一個音重複時，前一個收在後一個之前 */
  const last = new Map(); for (const n of o) { const l = last.get(n.p); if (l && l.e > n.s) l.e = n.s; last.set(n.p, n); } return { L: o, trip };
}
/* 分聲部：同時開始、同時結束的組成和弦；彈奏時稍微疊到下一個音的，收到下一個音為止 */
function scoreVoices(L, max) {
  const G = [], at = new Map(); for (const n of L) (at.get(n.s) || at.set(n.s, []).get(n.s)).push(n); const S = [...at.keys()].sort((a, b) => a - b);
  S.forEach((s, i) => { const nx = S[i + 1] ?? Infinity, N = at.get(s); for (const n of N) if (n.e > nx && n.e - nx <= 3 && n.e - n.s > n.e - nx) n.e = nx; const E = new Map(), top = Math.max(...N.map(n => n.e)); for (const n of N) { let e = n.e; if (top - e <= 3) e = top; (E.get(e) || E.set(e, []).get(e)).push(n); } for (const [e, C] of E) G.push({ s, e, N: C }); });
  const V = []; for (const g of G.sort((a, b) => a.s - b.s || Math.max(...b.N.map(n => n.p)) - Math.max(...a.N.map(n => n.p)))) {
    let v = V.find(v => v[v.length - 1].e <= g.s); if (!v && V.length < max) V.push(v = []);
    if (!v) { v = V.reduce((a, b) => a[a.length - 1].e <= b[b.length - 1].e ? a : b); const l = v[v.length - 1]; if (l.s === g.s) { l.N.push(...g.N); continue; } l.e = g.s; }
    v.push(g);
  }
  /* 只差一個十六分就接上下一個音或下一拍的，補滿，避免滿是零碎休止符 */
  for (const v of V) v.forEach((g, i) => { const nx = v[i + 1]?.s ?? Infinity; if (g.e - g.s >= 9 && nx - g.e > 0) { if (nx - g.e <= 3) g.e = nx; else if (g.e % Q === 9) g.e += 3; } });
  return V;
}
/* 調號：Krumhansl 音級輪廓比對，傳回升降記號數（負的是降）與是否小調 */
function scoreKey(L) {
  const h = Array(12).fill(0); for (const n of L) h[n.p % 12] += n.e - n.s; const M = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], m = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  const cor = (P, r) => { const a = P.reduce((x, y) => x + y) / 12, b = h.reduce((x, y) => x + y) / 12; let s = 0, u = 0, w = 0; for (let i = 0; i < 12; i++) { const x = P[i] - a, y = h[(i + r) % 12] - b; s += x * y; u += x * x; w += y * y; } return s / Math.sqrt(u * w || 1); };
  let best = { c: -2, f: 0, minor: false }; for (let r = 0; r < 12; r++) for (const minor of [false, true]) { const c = cor(minor ? m : M, r), f = ((r + (minor ? 3 : 0)) * 7 + 5) % 12 - 5; if (c > best.c + 1e-9) best = { c, f: f === 6 ? 6 : f, minor }; } return best;
}
/* 依調號決定寫升還是寫降：在五度圈上取離調性最近的寫法 */
const spell = (p, f) => { let k = (p % 12 * 7 + 1) % 12 - 1; while (k < f - 3) k += 12; while (k > f + 8) k -= 12; const i = k + 1, st = 'FCGDAEB'[(i % 7 + 7) % 7], al = Math.floor(i / 7); return { st, al, oc: Math.round((p - al - { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[st]) / 12) - 1 }; };
const NTYPE = { 48: ['whole'], 36: ['half', 1], 24: ['half'], 18: ['quarter', 1], 12: ['quarter'], 9: ['eighth', 1], 6: ['eighth'], 3: ['16th'], 8: ['quarter', 0, 1], 4: ['eighth', 0, 1] };
/* 把一段時間切成看得懂的時值：先走到拍點，再用拍點上最長的時值；三連音的拍子自成一格 */
function cutTime(a, b, bar, sig, trip) {
  const o = []; let x = a; while (x < b) {
    const r = x - bar, k = Math.floor(x / Q), f = x - k * Q, full = f === 0 && b >= x + Q; let d;
    if (trip.has(k) && !full) d = Math.min(b, (k + 1) * Q) - x; else if (f) { const m = Math.min(b, (k + 1) * Q) - x; d = m; }
    else { d = 3; for (const v of [48, 36, 24, 18, 12, 9, 6, 3]) { if (v > b - x) continue; if (sig === 4 && v > 12 && v < 48 && r < 24 && r + v > 24 && r) continue; if (v % Q && trip.has(Math.floor((x + v - 1) / Q))) continue; d = v; break; } }
    if (d === 12 || NTYPE[d]) { o.push([x, d]); x += d; } else { o.push([x, 6]); x += 6; }
  } return o;
}

/* 傳回 { xml, key, parts }。opt：a、b 範圍（拍）、sc 場景、grid、key（'auto' 或升降數） */
function renderXml(P, opt) {
  const S0 = P.sig, vs = opt.sc == null && varS(P), BT = []; if (vs) for (let y = opt.a; y < opt.b - EPS;) { const b = barAt(P, y); BT.push([(y - opt.a) * Q, Math.round(b.e - y) || 1, y]); y = Math.max(b.e, y + .25); } else for (let i = 0, n = Math.max(1, Math.ceil((opt.b - opt.a) / S0 - EPS)); i < n; i++) BT.push([i * S0 * Q, S0, opt.a + i * S0]);
  const bars = BT.length, end = BT[bars - 1][0] + BT[bars - 1][1] * Q, bp = y => opt.sc == null ? bpmAt(P, y) : P.bpm, x = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
  const T = P.tracks.filter(t => t.type === 'midi' && !t.mute).map(t => ({ t, dr: t.inst.type === 'drum', ...scoreQuant(scoreNotes(t, opt.a, opt.b, opt.sc), opt.grid) })).filter(t => t.L.length); for (const u of T) for (const n of u.L) n.e = Math.min(n.e, end); for (const u of T) u.L = u.L.filter(n => n.e > n.s);
  const key = opt.key === 'auto' ? scoreKey(T.filter(u => !u.dr).flatMap(u => u.L)) : { f: +opt.key }, list = [], parts = [];
  T.forEach((u, pi) => {
    const id = 'P' + (pi + 1), I = u.dr ? null : scoreInst(u.t), P0 = u.L.map(n => n.p).sort((a, b) => a - b), mid = P0[P0.length >> 1], lo = P0[Math.floor(P0.length * .12)], hi = P0[Math.floor(P0.length * .88)], ck = I?.[4], two = !u.dr && lo < 55 && hi > 64 && !/8/.test(ck);
    /* 譜號：[記號, 線, 八度] */
    const C = u.dr ? [['percussion']] : two ? [['G', 2], ['F', 4]] : ck === 'b8' ? [['F', 4, -1]] : ck === 't8' ? [['G', 2, -1]] : ck === 'a' ? [['C', 3]] : ck === 't' && mid > 55 ? [['G', 2]] : [mid >= 59 ? ['G', 2] : ['F', 4]];
    let staves; if (u.dr) {
      const V = [u.L.filter(n => n.p > 36), u.L.filter(n => n.p <= 36)].filter(v => v.length); staves = [V.map(L => { const K = [...new Set(L.map(n => n.s))]; for (const n of L) { const nx = K[K.indexOf(n.s) + 1] ?? Infinity; n.e = Math.min(nx, (Math.floor(n.s / Q) + 1) * Q); } return scoreVoices(L, 1)[0]; })];
    } else staves = two ? [scoreVoices(u.L.filter(n => n.p >= 60), 2), scoreVoices(u.L.filter(n => n.p < 60), 2)] : [scoreVoices(u.L, 3)];
    const dn = u.dr ? [...new Set(P0)] : [], DM = u.dr ? scoreDrums(dn, u.t.inst.pads) : null, nm = x(tx(u.t.name));
    list.push(`<score-part id="${id}"><part-name>${nm}</part-name>${I ? `<part-abbreviation>${I[5]}</part-abbreviation>` : '<part-abbreviation>Dr.</part-abbreviation>'}` + (u.dr ? dn.map(p => `<score-instrument id="${id}-I${p + 1}"><instrument-name>${x(tx(DM[p].nm))}</instrument-name></score-instrument>`).join('') + dn.map(p => `<midi-instrument id="${id}-I${p + 1}"><midi-channel>10</midi-channel><midi-program>1</midi-program><midi-unpitched>${DM[p].gm + 1}</midi-unpitched></midi-instrument>`).join('') : `<score-instrument id="${id}-I1"><instrument-name>${I[1]}</instrument-name><instrument-sound>${I[3]}</instrument-sound></score-instrument><midi-instrument id="${id}-I1"><midi-channel>${pi % 15 + 1 + (pi % 15 > 8)}</midi-channel><midi-program>${I[2]}</midi-program></midi-instrument>`) + '</score-part>');
    const M = [], VN = staves.map((V, si) => V.map((_, vi) => si * 4 + vi + 1));
    for (let b = 0; b < bars; b++) {
      const [a0, S, y0] = BT[b], W = S * Q, a1 = a0 + W, S1 = BT[b - 1]?.[1], tm0 = bp(y0), mt = b && pi || b && tm0 === bp(BT[b - 1][2]) ? '' : `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${+tm0.toFixed(2)}</per-minute></metronome></direction-type><sound tempo="${+tm0.toFixed(2)}"/></direction>`; let h = b ? (S !== S1 ? `<attributes><time><beats>${S}</beats><beat-type>4</beat-type></time></attributes>` : '') + mt : ''; if (!b) h += `<attributes><divisions>${Q}</divisions><key><fifths>${u.dr ? 0 : key.f}</fifths>${key.minor != null && !u.dr ? `<mode>${key.minor ? 'minor' : 'major'}</mode>` : ''}</key><time><beats>${S}</beats><beat-type>4</beat-type></time>${two ? '<staves>2</staves>' : ''}${C.map((c, i) => `<clef${two ? ` number="${i + 1}"` : ''}><sign>${c[0]}</sign>${c[1] ? `<line>${c[1]}</line>` : ''}${c[2] ? `<clef-octave-change>${c[2]}</clef-octave-change>` : ''}</clef>`).join('')}</attributes>` + (pi ? '' : mt);
      let first = true; staves.forEach((V, si) => {
        const acc = {}, seq = V.length ? V : [[]]; seq.forEach((v, vi) => {
          const E = v.filter(g => g.s < a1 && g.e > a0); if (vi && !E.length) return; if (!first) h += `<backup><duration>${W}</duration></backup>`; first = false; const vn = VN[si][vi] ?? si * 4 + 1, stf = two ? `<staff>${si + 1}</staff>` : '';
          if (!E.length) { h += `<note><rest measure="yes"/><duration>${W}</duration><voice>${vn}</voice>${stf}</note>`; return; }
          const seg = []; let c = a0; for (const g of E) { const s = Math.max(a0, g.s), e = Math.min(a1, g.e); if (s > c) for (const y of cutTime(c, s, a0, S, u.trip)) seg.push([...y, null]); for (const y of cutTime(s, e, a0, S, u.trip)) seg.push([...y, g]); c = e; } if (c < a1) for (const y of cutTime(c, a1, a0, S, u.trip)) seg.push([...y, null]);
          seg.forEach(([s, d, g], i) => {
            const y = NTYPE[d], tr = !!y[2], k = Math.floor(s / Q), pv = seg[i - 1], nx = seg[i + 1], t0 = tr && !(pv && NTYPE[pv[1]][2] && Math.floor(pv[0] / Q) === k), t1 = tr && !(nx && NTYPE[nx[1]][2] && Math.floor(nx[0] / Q) === k), tail = `<voice>${vn}</voice><type>${y[0]}</type>${y[1] ? '<dot/>' : ''}`, tm = tr ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>' : '', tu = (t0 ? '<tuplet type="start" bracket="yes"/>' : '') + (t1 ? '<tuplet type="stop"/>' : ''), stem = u.dr && V.length > 1 ? `<stem>${vi ? 'down' : 'up'}</stem>` : '';
            if (!g) { h += `<note><rest/><duration>${d}</duration>${tail}${tm}${stf}${tu ? `<notations>${tu}</notations>` : ''}</note>`; return; }
            g.N.slice().sort((p, q) => p.p - q.p).forEach((n, j) => {
              const st = s > g.s, en = s + d < g.e, tie = (st ? '<tie type="stop"/>' : '') + (en ? '<tie type="start"/>' : ''), nt = (st ? '<tied type="stop"/>' : '') + (en ? '<tied type="start"/>' : '') + (j ? '' : tu), dy = ` dynamics="${(n.v / 90 * 100).toFixed(1)}"`, end = nt ? `<notations>${nt}</notations>` : '';
              if (u.dr) { const D = DM[n.p]; h += `<note${dy}>${j ? '<chord/>' : ''}<unpitched><display-step>${D.at[0]}</display-step><display-octave>${D.at[1]}</display-octave></unpitched><duration>${d}</duration>${tie}<instrument id="${id}-I${n.p + 1}"/>${tail}${tm}${stem}${D.hd ? `<notehead>${D.hd}</notehead>` : ''}${end}</note>`; return; }
              const q = spell(n.p, key.f), ky = q.st + q.oc, sig = key.f > 0 && 'FCGDAEB'.indexOf(q.st) < key.f ? 1 : key.f < 0 && 'BEADGCF'.indexOf(q.st) < -key.f ? -1 : 0, cur = acc[ky] ?? sig, show = q.al !== cur && !st; if (show) acc[ky] = q.al;
              h += `<note${dy}>${j ? '<chord/>' : ''}<pitch><step>${q.st}</step>${q.al ? `<alter>${q.al}</alter>` : ''}<octave>${q.oc}</octave></pitch><duration>${d}</duration>${tie}${tail.replace('</voice>', '</voice>')}${show ? `<accidental>${{ '-2': 'flat-flat', '-1': 'flat', 0: 'natural', 1: 'sharp', 2: 'double-sharp' }[q.al]}</accidental>` : ''}${tm}${stf}${end}</note>`;
            });
          });
        });
      }); if (b === bars - 1) h += '<barline location="right"><bar-style>light-heavy</bar-style></barline>'; M.push(`<measure number="${b + 1}">${h}</measure>`);
    }
    parts.push(`<part id="${id}">\n${M.join('\n')}\n</part>`);
  });
  return { key, parts: T.length, xml: `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="4.0"><work><work-title>${x(tx(P.name))}</work-title></work><identification><encoding><software>Loomtone</software></encoding></identification><part-list>${list.join('')}</part-list>\n${parts.join('\n')}\n</score-partwise>\n` };
}
