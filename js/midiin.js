'use strict';
/* 匯入 MIDI 檔：讀出音符、力度、長度、軌名、速度與拍號，並依 GM 音色編號挑相近的內建樂器。
   只負責讀和轉換；問使用者要放哪裡、放進專案在 app.js */
const MIDMAX = { mb: 8, notes: 40000, tracks: 64, beats: 20000 };
/* GM 音色 0–127 → 內建音色名稱 */
const GMN = `實錄平台鋼琴|實錄直立鋼琴 明亮|七零舞台鋼琴|酒吧鋼琴|電鋼琴|數位電鋼琴|實錄大鍵琴|放克電古鋼琴|實錄鋼片琴|玻璃鐘|實錄鋼片琴 柔和|實錄顫音琴|實錄馬林巴|實錄木琴|實錄管鐘|實錄泰國揚琴
管風琴|敲擊管風琴|搖滾管風琴|教堂管風琴|實錄簧風琴|實錄手風琴|實錄口琴|實錄手風琴|實錄尼龍弦吉他|實錄鋼弦木吉他|實錄電吉他 爵士|實錄電吉他 清音|悶音清音|實錄電吉他 微破音|實錄電吉他 重破音|主奏破音
實錄低音提琴撥奏|實錄電貝斯 指彈|實錄電貝斯 撥片|無琴衍合成貝斯|實錄拍擊勾弦貝斯|實錄拍擊勾弦貝斯|深沉合成貝斯|酸性貝斯|實錄小提琴獨奏|實錄中提琴群|實錄大提琴獨奏|實錄低音提琴拉奏|實錄小提琴顫弓|實錄弦樂撥奏|實錄豎琴|實錄定音鼓
弦樂合奏|慢板弦樂|弦樂機|柔和合成弦樂|合唱團 啊|合唱團 嗚|合成人聲 啊|短弓弦樂|實錄小號|實錄長號|實錄低音號|實錄弱音小號|實錄法國號|厚合成銅管 一|合成銅管|類比合成銅管
實錄高音薩克斯風|實錄中音薩克斯風|實錄次中音薩克斯風|實錄低音薩克斯風 飽滿|實錄雙簧管|合成英國管|實錄低音管|實錄單簧管|實錄短笛|實錄長笛|實錄高音直笛|實錄排笛|實錄吹瓶子|實錄竹笛|合成木笛主奏|實錄陶笛
方波主奏|明亮鋸齒主奏|蒸汽笛主奏|兇狠主奏|主奏破音|人聲共振主奏|五度主奏|經典類比主奏|新世紀鋪底|溫暖鋪底|復古多音|空氣合唱|玻璃弓弦鋪底|玻璃鋪陳|天際鋪底|掃頻日出鋪底
水晶合成|電影配樂鋪底|水晶鋼琴|氛圍鋪底 一|日光鋪底|地精夢境|回憶鋪底|科幻聲響|實錄西塔琴|實錄斑鳩琴|實錄三弦民謠琴|實錄古箏|實錄卡林巴|實錄風笛|實錄小提琴獨奏|實錄二胡
玻璃鐘|實錄鐵琴|實錄鋼鼓|實錄木琴 硬槌|實錄定音鼓|實錄定音鼓 緊實|實錄定音鼓 緊實|海風雜訊|海風雜訊|海風雜訊|海風雜訊|海風雜訊|海風雜訊|太空雜訊風|太空雜訊風|太空雜訊風`.split(/[|\n]/);
const GMK = { 8: '原音鼓組', 16: '搖滾鼓組', 24: '經典電子鼓', 25: '實錄 808 鼓機', 26: '實錄 909 鼓機', 32: '實錄爵士鼓組', 40: '爵士刷鼓', 48: '實錄管弦打擊組' }, GMK0 = '原音鼓組';
/* GM 鼓音 → 16 個格子的位置（順序同 SLOTN）。格子裡有名稱更接近的鼓件時改用那一格 */
const GMD = { 35: 0, 36: 0, 37: 1, 38: 2, 39: 3, 40: 4, 41: 5, 42: 6, 43: 5, 44: 6, 45: 8, 46: 10, 47: 8, 48: 11, 49: 13, 50: 11, 51: 15, 52: 13, 53: 15, 54: 14, 55: 13, 56: 9, 57: 13, 58: 9, 59: 15, 60: 11, 61: 8, 62: 11, 63: 8, 64: 5, 65: 11, 66: 8, 67: 9, 68: 9, 69: 7, 70: 7, 71: 14, 72: 14, 73: 7, 74: 7, 75: 12, 76: 12, 77: 12, 78: 14, 79: 14, 80: 14, 81: 14, 82: 7, 83: 14, 84: 14, 85: 12, 86: 0, 87: 0 };
const isMid = n => /\.(midi?|kar)$/i.test(n);
class MidiErr extends Error { }
function parseMidi(buf) {
  const u = new Uint8Array(buf), v = new DataView(u.buffer, u.byteOffset, u.length), bad = m => { throw new MidiErr(m); }, id = o => String.fromCharCode(u[o], u[o + 1], u[o + 2], u[o + 3]);
  if (u.length > MIDMAX.mb * 1048576) bad(`檔案太大，最多可以匯入 ${MIDMAX.mb} MB 的 MIDI 檔`); if (u.length < 14 || id(0) !== 'MThd') bad('這不是 MIDI 檔，或檔案已經損壞');
  const hl = v.getUint32(4), fmt = v.getUint16(8), dv = v.getUint16(12); if (hl < 6 || hl > u.length || !dv) bad('這不是 MIDI 檔，或檔案已經損壞'); if (fmt > 1) bad('這是格式 2 的 MIDI 檔，目前只支援格式 0 和 1');
  /* 用影格計時的檔案沒有拍子：當成每分鐘 120 拍，位置就和原本的秒數相同 */
  const smp = dv & 0x8000, div = smp ? (256 - (dv >> 8)) * (dv & 255) / 2 : dv; if (!(div > 0)) bad('這不是 MIDI 檔，或檔案已經損壞');
  const enc = { zh: 'big5', hans: 'gbk', ja: 'shift_jis', ko: 'euc-kr' }[typeof LANG === 'string' ? LANG : ''] || 'windows-1252', dec = a => { let s; try { s = new TextDecoder('utf-8', { fatal: true }).decode(a); } catch { s = new TextDecoder(enc).decode(a); } return s.replace(/[\x00-\x1f\x7f]+/g, ' ').trim().slice(0, 80); };
  const M = { fmt, own: false, tracks: [], tempo: [], sig: [], marks: [], drop: new Set(), cut: false, notes: 0, end: 0 }; let p = 8 + hl, nt = 0;
  while (p + 8 <= u.length) {
    const L = v.getUint32(p + 4), is = id(p) === 'MTrk'; let q = p + 8, e = q + L; if (e > u.length) { if (is) M.cut = true; e = u.length; } p = e; if (!is) continue; nt++;
    let t = 0, st = 0, name = ''; const ch = new Map(), open = new Map(), pg = new Array(16).fill(0), C = c => ch.get(c) || ch.set(c, { ch: c, prog: null, notes: [] }).get(c);
    const vl = () => { let x = 0; for (let i = 0; i < 4; i++) { if (q >= e) return -1; const b = u[q++]; x = x << 7 | b & 127; if (b < 128) return x; } return -1; };
    const off = (c, k, at) => { const A = open.get(c << 7 | k), n = A?.shift(); if (n) n.d = Math.max(1 / 96, at / div - n.s); };
    while (q < e) {
      const dt = vl(); if (dt < 0 || q >= e) { M.cut = true; break; } t += dt; let b = u[q]; if (b & 128) q++; else { if (!st) { M.cut = true; break; } b = st; }
      if (b === 255) {
        const ty = u[q++], n = vl(); if (n < 0 || q + n > e) { M.cut = true; break; } const a = u.subarray(q, q + n), x = t / div; q += n; if (ty === 47) break;
        if (ty === 3 && !name) name = dec(a); else if (ty === 1 && !M.own && dec(a) === 'Loomtone') M.own = true; else if (ty === 6) M.marks.push({ t: x, n: dec(a).slice(0, 40) });
        else if (ty === 81 && n === 3 && !smp) { const us = a[0] << 16 | a[1] << 8 | a[2]; if (us) M.tempo.push({ t: x, b: 6e7 / us }); } else if (ty === 88 && n >= 2 && a[0] && a[1] < 7) M.sig.push({ t: x, n: a[0], d: 1 << a[1] });
      } else if (b === 240 || b === 247) { const n = vl(); if (n < 0 || q + n > e) { M.cut = true; break; } q += n; st = 0; }
      else if (b > 240) { M.cut = true; break; }
      else {
        st = b; const k = b >> 4, c = b & 15, one = k === 12 || k === 13, x = u[q], y = one ? 0 : u[q + 1]; q += one ? 1 : 2; if (q > e || x > 127 || y > 127) { M.cut = true; break; }
        if (k === 9 && y) { const o = C(c), n = { p: x, s: t / div, d: 0, v: y }; o.prog ??= pg[c]; o.notes.push(n); (open.get(c << 7 | x) || open.set(c << 7 | x, []).get(c << 7 | x)).push(n); if (++M.notes > MIDMAX.notes) bad(`音符太多，最多可以匯入 ${MIDMAX.notes.toLocaleString('en')} 個音符`); }
        else if (k === 8 || k === 9) off(c, x, t); else if (k === 12) pg[c] = x; else if (k === 14) M.drop.add('彎音'); else if (k === 11 && x === 64 && y > 63) M.drop.add('踏板延音'); else if (k === 11 && (x === 7 || x === 10 || x === 11)) M.drop.add('音量與聲像');
      }
    }
    for (const A of open.values()) for (const n of A) n.d = Math.max(1 / 96, t / div - n.s);
    const own = [...ch.values()].filter(o => o.notes.length).sort((a, b) => a.ch - b.ch); for (const o of own) { M.tracks.push({ ...o, name: own.length === 1 ? name : '' }); for (const n of o.notes) M.end = Math.max(M.end, n.s + n.d); }
    if (fmt === 0 && name) M.title = name;
  }
  if (!nt) bad('這不是 MIDI 檔，或檔案已經損壞'); if (!M.notes) bad(M.cut ? '檔案已經損壞，讀不到任何音符' : '這個 MIDI 檔裡沒有音符'); if (M.tracks.length > MIDMAX.tracks) bad(`音軌太多，最多可以匯入 ${MIDMAX.tracks} 軌`); if (M.end > MIDMAX.beats) bad('這個 MIDI 檔太長，無法匯入');
  /* 織音的速度是 40–240，拍號是每小節 3–7 個四分音符；換算不了的說清楚，音符的位置不變 */
  M.note = []; const lim = b => { const r = Math.round(b * 100) / 100, c = Math.max(40, Math.min(240, r)); if (c !== r) M.note[0] = `檔案的速度 ${r} BPM 超出範圍，已改成 ${c} BPM`; return c; };
  const at0 = (L, f) => { const o = new Map(); for (const x of L.sort((a, b) => a.t - b.t)) o.set(Math.round(x.t), f(x)); return o; }, T = at0(M.tempo, x => lim(x.b)), S = at0(M.sig, x => { const q = x.n * 4 / x.d; if (Number.isInteger(q) && q >= 3 && q <= 7) return q; if (q !== 2) M.note[1] = `織音沒有 ${x.n}/${x.d} 拍，小節線改用 4/4，音符的位置不變`; return 4; });
  M.bpm = T.get(0) || 120; M.beat = S.get(0) || 4; let b = M.bpm, s = M.beat; const K = new Map(), mk = t => K.get(t) || K.set(t, { t, n: '' }).get(t);
  for (const [t, x] of T) if (t && Math.abs(x - b) >= .05) mk(t).bpm = b = x; for (const [t, x] of S) if (t && x !== s) mk(t).sig = s = x; for (const m of M.marks) if (m.n) { const r = Math.round(m.t); if (Math.abs(r - m.t) < 1e-3 && !K.get(r)?.n) mk(r).n = m.n; else K.set(m.t + Math.random() * 1e-6, { t: m.t, n: m.n }); }
  M.map = [...K.values()].sort((a, b) => a.t - b.t); M.note = M.note.filter(Boolean); if (M.cut) M.note.push('檔案有一部分已經損壞，只匯入讀得到的音符');
  if (M.drop.size) M.note.push(`檔案裡的${[...M.drop].join('、')}不會匯入`); return M;
}
/* 名稱剛好是內建音色就直接用；其他依音色編號挑 */
const midPreset = o => { const P1 = PRESETS.filter(p => (p.cat === '鼓組') === (o.ch === 9)), own = o.name && P1.find(p => p.n === o.name || typeof tx === 'function' && tx(p.n) === o.name); return own || P1.find(p => p.n === (o.ch === 9 ? GMK[o.prog] || GMK0 : GMN[o.prog || 0])) || P1.find(p => p.n === '電鋼琴') || P1[0]; };
/* 換成專案的音軌。P0 提供小節位置，at 是要放的位置（拍） */
function midiTracks(M, P0, at = 0, c0 = 0) {
  const vol = -6 - Math.min(6, Math.max(0, M.tracks.length - 6) * .75);
  return M.tracks.map((o, i) => {
    const pr = midPreset(o), dr = o.ch === 9, t = mkTrack('midi', o.name || pr.n, COLORS[(c0 + i) * 5 % 12], pr.make()); t.vol = Math.round(vol * 10) / 10; if (o.name && o.name !== pr.n) t.named = true;
    let N = o.notes; if (dr) {
      /* 織音自己匯出的檔案，音高就是格子的位置 */
      const pads = t.inst.pads, own = M.own && N.every(n => n.p >= 36 && n.p < 52), hit = g => { const k = GMD[g] ?? 9; const j = pads.findIndex((p, i) => p && p.n !== SLOTN[i] && SDRUM.find(r => r[0].test(p.n))?.[1][0] === g); return j >= 0 ? j : k; };
      if (!own) { const K = new Map(), U1 = new Map(); for (const n of N) { const p = 36 + (K.get(n.p) ?? K.set(n.p, hit(n.p)).get(n.p)), k = p + '/' + n.s.toFixed(3), h = U1.get(k); if (h) { h.v = Math.max(h.v, n.v); continue; } U1.set(k, { ...n, p }); } N = [...U1.values()]; }
    }
    const a = Math.min(...N.map(n => n.s)) + at, z = N.reduce((m, n) => Math.max(m, n.s + n.d), 0) + at, st = barAt(P0, a).t, en = nextBar(P0, z - 1e-3), len = Math.max(1, en - st);
    t.arr = [{ id: uid(), start: st, len, off: 0, clip: { id: uid(), name: t.name, len, notes: N.map(n => ({ id: uid(), p: n.p, s: n.s + at - st, d: n.d, v: n.v })).sort((x, y) => x.s - y.s) } }]; return t;
  });
}
