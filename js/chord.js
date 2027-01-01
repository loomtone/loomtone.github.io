'use strict';
/* 和弦助手的樂理資料：五度圈、和弦種類、音名拼寫、級數。畫面與發聲在 app.js */
const CWM = ['C', 'G', 'D', 'A', 'E', 'B', 'G♭', 'D♭', 'A♭', 'E♭', 'B♭', 'F'], CWN = ['A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'E♭', 'B♭', 'F', 'C', 'G', 'D'], CWD = ['B', 'F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'F', 'C', 'G', 'D', 'A', 'E'];
/* 每個音寫成 [半音數, 第幾度] */
const R1 = [0, 1], T3 = [4, 3], t3 = [3, 3], F5 = [7, 5];
const CHQ = {
  maj: { f: 0, s: '', n: '大三和弦', t: [R1, T3, F5] }, 6: { f: 0, s: '6', n: '大六和弦', t: [R1, T3, F5, [9, 6]] }, maj7: { f: 0, s: 'maj7', n: '大七和弦', t: [R1, T3, F5, [11, 7]] }, 7: { f: 0, s: '7', n: '屬七和弦', t: [R1, T3, F5, [10, 7]] },
  add9: { f: 0, s: 'add9', n: '加九和弦', t: [R1, T3, F5, [14, 9]] }, maj9: { f: 0, s: 'maj9', n: '大九和弦', t: [R1, T3, F5, [11, 7], [14, 9]] }, 9: { f: 0, s: '9', n: '屬九和弦', t: [R1, T3, F5, [10, 7], [14, 9]] }, 13: { f: 0, s: '13', n: '屬十三和弦', t: [R1, T3, F5, [10, 7], [14, 9], [21, 13]] },
  sus2: { f: 0, s: 'sus2', n: '掛二和弦', t: [R1, [2, 2], F5] }, sus4: { f: 0, s: 'sus4', n: '掛四和弦', t: [R1, [5, 4], F5] }, '7sus4': { f: 0, s: '7sus4', n: '屬七掛四和弦', t: [R1, [5, 4], F5, [10, 7]] }, aug: { f: 0, s: 'aug', n: '增三和弦', t: [R1, T3, [8, 5]] },
  m: { f: 1, s: 'm', n: '小三和弦', t: [R1, t3, F5] }, m6: { f: 1, s: 'm6', n: '小六和弦', t: [R1, t3, F5, [9, 6]] }, m7: { f: 1, s: 'm7', n: '小七和弦', t: [R1, t3, F5, [10, 7]] }, mM7: { f: 1, s: 'm(maj7)', n: '小大七和弦', t: [R1, t3, F5, [11, 7]] }, madd9: { f: 1, s: 'm(add9)', n: '小加九和弦', t: [R1, t3, F5, [14, 9]] }, m9: { f: 1, s: 'm9', n: '小九和弦', t: [R1, t3, F5, [10, 7], [14, 9]] }, m11: { f: 1, s: 'm11', n: '小十一和弦', t: [R1, t3, F5, [10, 7], [14, 9], [17, 11]] },
  dim: { f: 2, s: 'dim', n: '減三和弦', t: [R1, t3, [6, 5]] }, m7b5: { f: 2, s: 'm7♭5', n: '半減七和弦', t: [R1, t3, [6, 5], [10, 7]] }, dim7: { f: 2, s: 'dim7', n: '減七和弦', t: [R1, t3, [6, 5], [9, 7]] },
};
const IVN = { '0.1': '根音', '2.2': '大二度', '3.3': '小三度', '4.3': '大三度', '5.4': '完全四度', '6.5': '減五度', '7.5': '完全五度', '8.5': '增五度', '9.6': '大六度', '9.7': '減七度', '10.7': '小七度', '11.7': '大七度', '14.9': '大九度', '17.11': '完全十一度', '21.13': '大十三度' };
const LETP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LETS = 'CDEFGAB';
const notePc = n => ((LETP[n[0]] + [...n.slice(1)].reduce((s, c) => s + (c === '♯' ? 1 : c === '♭' ? -1 : 0), 0)) % 12 + 12) % 12;
/* 依度數決定用哪個字母，再補升降記號，例如 E♭m 是 E♭ G♭ B♭ 而不是 D♯ F♯ A♯ */
const chNote = (root, [st, dg]) => { const l = LETS[(LETS.indexOf(root[0]) + dg - 1) % 7], d = ((notePc(root) + st - LETP[l]) % 12 + 18) % 12 - 6; return l + (d < 0 ? '♭'.repeat(-d) : '♯'.repeat(d)); };
const chName = c => c.r + CHQ[c.q].s, chSpell = c => CHQ[c.q].t.map(x => chNote(c.r, x));
/* 實際彈的音高：根音落在中央 C 附近。轉位時由第 v 個音當最低音，比它低的往上移八度 */
function chNotes(c) { const pc = notePc(c.r), b = (pc >= 7 ? 48 : 60) + pc + 12 * (c.o || 0), T = CHQ[c.q].t, v = Math.min(c.v || 0, T.length - 1), lo = b + T[v][0] % 12; return T.map(([s], i) => { let p = i === v ? lo : b + s; while (v && i !== v && p <= lo) p += 12; return { p, i }; }).sort((x, y) => x.p - y.p); }
/* 圓盤第 i 格、第 k 圈（0 大、1 小、2 減）的根音。升記號調用 F♯，降記號調用 G♭ */
const keyPos = K => CWM.findIndex(n => notePc(n) === (K.root + (K.type === 'minor' ? 3 : 0)) % 12);
function cwRoot(i, k, K) { const p = K ? keyPos(K) : 0; if (i === 6 && p >= 1 && p <= 5) return ['F♯', 'D♯', 'E♯'][k]; if (i === 5 && p === 6) return ['C♭', 'A♭', 'B♭'][k]; if (k === 2 && i === 4 && p >= 7) return 'E♭'; return [CWM, CWN, CWD][k][i]; }
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/* 這個和弦在調裡是第幾級、有什麼作用；不屬於這個調就是 null。小調的 V 也算進來（和聲小調的屬和弦） */
function chDeg(c, K) {
  const S = K.type === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], r = (notePc(c.r) - K.root + 12) % 12, i = S.indexOf(r); if (i < 0) return null; const Q = CHQ[c.q], ok = Q.t.every(([s]) => { const x = (r + s) % 12; return S.includes(x) || K.type === 'minor' && i === 4 && x === 11; }); if (!ok) return null;
  const n = Q.f ? ROMAN[i].toLowerCase() : ROMAN[i]; return { i, n: n + (Q.f === 2 ? c.q === 'm7b5' ? 'ø' : '°' : c.q === 'aug' ? '+' : ''), fn: K.type === 'minor' ? [0, 1, 0, 1, 2, 1, 2][i] : [0, 1, 0, 1, 2, 0, 2][i] };
}
const CHFN = ['主和弦群', '下屬和弦群', '屬和弦群'], CHFD = ['穩定，像回到家', '離開主和弦，帶出推進感', '緊張，想回到主和弦'];
/* 圓盤：最外圈大和弦、中圈小和弦、內圈減和弦，相鄰的和弦有最多共同音 */
const CWR = [[196, 142], [140, 94], [92, 60]];
function cwSvg(K, sel, seven) {
  const at = (r, a) => { a = a * Math.PI / 180; return `${(200 + r * Math.sin(a)).toFixed(1)} ${(200 - r * Math.cos(a)).toFixed(1)}`; }; let h = '';
  for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) {
    const [a, b] = CWR[k], x = i * 30 - 14.4, y = i * 30 + 14.4, c = cwChord(i, k, K, seven), d = chDeg(c, K), on = sel && notePc(sel.r) === notePc(c.r) && CHQ[sel.q].f === k, m = (a + b) / 2, [tx0, y0] = at(m, i * 30).split(' '), ty0 = d ? y0 - 6 : y0, ty1 = +y0 + 12, up = k === 2 ? 14 : k ? 17 : 21;
    h += `<g role="button" tabindex="0" data-cw="${i},${k}" class="${d ? 'f' + d.fn : ''}${on ? ' on' : ''}" aria-pressed="${!!on}" aria-label="${chName(c)}"><path d="M${at(a, x)}A${a} ${a} 0 0 1 ${at(a, y)}L${at(b, y)}A${b} ${b} 0 0 0 ${at(b, x)}Z"/><text x="${tx0}" y="${ty0}" font-size="${up}">${cwLbl(c, k)}</text>${d ? `<text class="rn" x="${tx0}" y="${ty1}">${d.n}</text>` : ''}</g>`;
  }
  return h;
}
const cwLbl = (c, k) => k === 2 ? c.r + '°' : c.r + (k ? 'm' : '');
/* 圓盤上某一格代表的和弦。七和弦模式時選調內的那一種 */
function cwChord(i, k, K, seven) { const r = cwRoot(i, k, K); if (!seven) return { r, q: ['maj', 'm', 'dim'][k] }; if (k) return { r, q: k === 2 ? 'm7b5' : 'm7' }; return { r, q: chDeg({ r, q: 'maj7' }, K) ? 'maj7' : '7' }; }
/* ───── 音名與和弦音符：辨識和弦、和弦軌與文字產生共用 ───── */
const CRS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], CRSH = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], CRSF = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
/* 依調性決定寫升記號或降記號，例如 F 大調寫 B♭ 而不是 A♯ */
function crRoot(pc, K) { if (!K) return CRS[pc]; const p = keyPos(K), sc = K.type === 'minor' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], i = sc.indexOf((pc - K.root + 12) % 12), n = i >= 0 ? chNote((K.type === 'minor' ? CWN : CWM)[p], [sc[i], i + 1]) : ''; return /^[A-G][♯♭]?$/.test(n) && !/^(E♯|B♯|C♭|F♭)$/.test(n) ? n : (p >= 6 ? CRSF : p >= 2 ? CRSH : CRS)[pc]; }
const crName = x => x.r == null ? '無和弦' : chName(x) + (x.v ? '/' + chNote(x.r, CHQ[x.q].t[x.v]) : '');
/* 和弦換成音符：上面是助手的柱式排列，low 另外加一個低音（轉位時是最低的那個音） */
function crNotes(L, { low, beat }) { const N = []; for (const x of L) { if (x.r == null) continue; const T = chNotes({ r: x.r, q: x.q, v: x.v }).map(n => n.p); if (low) T.unshift(36 + (notePc(x.r) + CHQ[x.q].t[x.v][0]) % 12); const S = beat ? x.g.map((s, i) => [s, (x.g[i + 1] ?? x.s + x.d) - s]) : [[x.s, x.d]]; for (const [s, d] of S) for (const p of T) N.push({ id: uid(), p, s, d: d * .98, v: 92 }); } return N; }
