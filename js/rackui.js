'use strict';
/* 經典硬體的面板。底圖、旋鈕與開關是預先算好的 3D 圖（img/），旋鈕每顆 49 個角度，隨數值換格。
   座標是面板上的像素：[參數, 樣式, x, y, 直徑]。面板一律高 216 */
const RKH = 216, RKUI = {
  fet: { w: 650, k: [['in', 'blk', 70, 100, 76], ['out', 'blk', 172, 100, 76], ['at', 'alu', 262, 62, 46], ['re', 'alu', 262, 156, 46], ['ra', 'btn', 344, 40, 31], ['mix', 'alu', 610, 120, 46]], m: [['gr', 470, 90, 176, 112]] },
  opto: { w: 640, dk: 1, k: [['gain', 'blk', 78, 104, 86], ['pk', 'blk', 562, 104, 86], ['mix', 'alu', 172, 100, 40], ['hf', 'alu', 470, 62, 40], ['md', 'tog', 470, 146, 46]], m: [['gr', 320, 86, 200, 124]] },
  mu: { w: 740, k: [['in', 'blk', 66, 98, 72], ['th', 'blk', 170, 98, 72], ['tc', 'chk', 496, 98, 72], ['sc', 'slv', 594, 56, 42], ['mix', 'slv', 594, 146, 42], ['out', 'blk', 676, 98, 72]], m: [['gr', 338, 84, 216, 130]] },
  tubeq: { w: 720, k: [['lb', 'blk', 66, 62, 54], ['la', 'blk', 166, 62, 54], ['lf', 'chk', 116, 156, 56], ['bw', 'blk', 276, 62, 54], ['hb', 'blk', 376, 62, 54], ['hf', 'chk', 326, 156, 56], ['ha', 'blk', 486, 62, 54], ['af', 'chk', 486, 156, 56], ['dr', 'slv', 586, 62, 54], ['out', 'slv', 660, 62, 54]] },
  strip: { w: 780, k: [['hp', 'sk', 50, 54, 44], ['lp', 'sk', 50, 150, 44], ['hf', 'sr', 130, 54, 44], ['hg', 'sr', 130, 150, 44], ['mf', 'sg', 210, 54, 44], ['mg', 'sg', 210, 150, 44], ['mq', 'sg', 290, 54, 44], ['nq', 'sb', 290, 150, 44], ['nf', 'sb', 370, 54, 44], ['ng', 'sb', 370, 150, 44], ['lf', 'sk', 450, 54, 44], ['lg', 'sk', 450, 150, 44], ['th', 'sw', 556, 54, 44], ['ra', 'sw', 556, 150, 44], ['re', 'sw', 636, 54, 44], ['gt', 'sw', 636, 150, 44], ['out', 'sr', 722, 54, 44]], led: [700, 108, 44, 82] },
  vox: { w: 830, k: [['gain', 'blk', 56, 56, 56], ['dr', 'slv', 56, 152, 44], ['lc', 'chk', 138, 56, 44], ['lo', 'slv', 150, 152, 44], ['re', 'slv', 478, 152, 44], ['at', 'chk', 514, 56, 44], ['th', 'blk', 596, 56, 44], ['mid', 'slv', 596, 152, 44], ['df', 'slv', 680, 56, 44], ['ds', 'slv', 680, 152, 44], ['pre', 'slv', 764, 56, 44], ['air', 'slv', 764, 152, 44]], m: [['gr', 320, 66, 176, 106]] },
  tune: { w: 660, scr: [20, 18, 390, 140], k: [['type', 'dd', 20, 172, 150], ['root', 'dd', 214, 172, 80], ['sp', 'flat', 484, 72, 76], ['hu', 'flat', 596, 58, 46], ['tr', 'flat', 484, 168, 38], ['mix', 'flat', 596, 150, 46]] },
  amp: { w: 770, k: [['gain', 'slv', 392, 58, 50], ['ba', 'slv', 472, 58, 50], ['mi', 'slv', 552, 58, 50], ['tr', 'slv', 632, 58, 50], ['pr', 'slv', 392, 154, 50], ['rv', 'slv', 472, 154, 50], ['out', 'slv', 552, 154, 50], ['md', 'chk', 642, 154, 56]] },
  echo: { w: 730, dk: 1, k: [['md', 'chk', 320, 106, 84, 'l'], ['rate', 'blk', 454, 64, 46], ['fb', 'blk', 454, 156, 46], ['ba', 'alu', 532, 64, 46], ['tr', 'alu', 532, 156, 46], ['ev', 'blk', 610, 64, 46], ['rv', 'blk', 610, 156, 46], ['wow', 'alu', 680, 60, 38], ['sy', 'tog', 680, 148, 44]], m: [['vu', 124, 156, 150, 84]] },
  rotary: { w: 690, k: [['sp', 'chk', 376, 112, 72], ['dr', 'blk', 470, 60, 46], ['ac', 'blk', 470, 152, 46], ['bal', 'slv', 550, 60, 46], ['mic', 'slv', 550, 152, 46], ['wid', 'slv', 632, 60, 46], ['mix', 'slv', 632, 152, 46]] },
  chamber: { w: 700, dk: 1, k: [['mic', 'room', 24, 20, 320], ['dec', 'blk', 404, 62, 46], ['pd', 'blk', 404, 156, 46], ['lc', 'slv', 482, 62, 46], ['hc', 'slv', 482, 156, 46], ['wid', 'slv', 560, 62, 46], ['mix', 'blk', 560, 156, 46], ['rm', 'chk', 642, 132, 58]] },
  reel: { w: 750, dk: 1, k: [['sp', 'chk', 414, 60, 60], ['out', 'blk', 696, 60, 48], ['in', 'alu', 394, 156, 44, 'l'], ['bias', 'alu', 474, 156, 44, 'l'], ['bump', 'alu', 554, 156, 44, 'l'], ['wow', 'alu', 634, 156, 44, 'l'], ['no', 'alu', 706, 156, 44, 'l']], m: [['vu', 566, 62, 166, 100]] },
  vco: { w: 1150, v: [1056, 53], t: [['振盪器', 158, 3], ['混音', 358, 3], ['濾波器', 508, 3], ['濾波包絡', 718, 2], ['音量包絡', 718, 100], ['LFO', 872, 3], ['輸出', 998, 3]], sh: { lva: 'A', lvb: 'B', fa: '起音', fd: '衰減', fs: '延持', fr: '釋放', lr: '速率', lp: '到音高', la: '到濾波', ib: 'B 音程', vs: '力度' },
    k: [['wa', 'chk', 60, 58, 42], ['oa', 'chk', 60, 154, 42], ['wb', 'chk', 122, 58, 42], ['ib', 'slv', 122, 154, 42], ['pw', 'slv', 186, 58, 42], ['pwm', 'slv', 186, 154, 42], ['det', 'slv', 252, 58, 42], ['gld', 'slv', 252, 154, 42], ['lva', 'slv', 326, 58, 42], ['lvb', 'slv', 326, 154, 42], ['sub', 'slv', 388, 58, 42], ['noi', 'slv', 388, 154, 42], ['cut', 'blk', 472, 62, 66], ['res', 'slv', 472, 158, 42], ['fe', 'slv', 544, 58, 42], ['kt', 'slv', 544, 154, 42], ['drv', 'slv', 600, 58, 36], ['dft', 'slv', 600, 154, 36],
      ...['fa', 'fd', 'fs', 'fr'].map((k, i) => [k, 'fad', 652 + i * 44, 49, 28]), ...['a', 'd', 's', 'r'].map((k, i) => [k, 'fad', 652 + i * 44, 147, 28]), ['lr', 'slv', 846, 58, 42], ['lw', 'chk', 846, 154, 42], ['lp', 'slv', 904, 58, 38], ['la', 'slv', 904, 154, 38], ['ch', 'chk', 968, 58, 42], ['uni', 'chk', 968, 154, 42], ['fine', 'slv', 1028, 58, 38], ['vs', 'slv', 1028, 154, 38], ['gain', 'blk', 1082, 150, 50], ['full', 'chk', 1088, 78, 32]] },
  board: { w: 1040, sh: { cs: '延音', cv: '音量', od: '驅動', ot: '音色', ov: '音量', fd: '延音', ft: '音色', fv: '音量', pr: '速率', pd: '深度', hr: '速率', hd: '深度', dt: '時間', df: '重複', dm: '混合', rt: '長度', rm: '混合', wp: '位置' }, ped: { wah: [['w1', 'wb', 37, 191], ['wm', 'wb', 91, 191], ['wp', 'wah', 0, 0]],
    comp: ['c1', 'cs', 'cv'], od: ['o1', 'od', 'ot', 'ov'], fuzz: ['f1', 'fd', 'ft', 'fv'], phase: ['p1', 'pr', 'pd'], chor: ['h1', 'hr', 'hd'], dly: ['d1', 'dt', 'df', 'dm'], verb: ['r1', 'rt', 'rm'] } },
};
for (const k in RKUI.board.ped) { const L = RKUI.board.ped[k]; if (k !== 'wah') RKUI.board.ped[k] = L.map((q, i) => i ? [q, 'blk', L.length > 3 ? 29 + (i - 1) * 35 : 40 + (i - 1) * 48, 56, L.length > 3 ? 26 : 36] : [q, 'sw', 64, 178]); }
const PEDN = { wah: '哇音踏板', comp: '延音踏板', od: '過載踏板', fuzz: '法茲踏板', phase: '相位踏板', chor: '合唱踏板', dly: '延遲踏板', verb: '殘響踏板' };
/* 選項型的參數也用旋鈕轉：數值是第幾個選項 */
const rkIdx = (q, o) => ({ n: q.n, i: q.n + '|上下拖曳切換選項，雙擊回到預設值。右鍵可在編曲中自動化。', min: 0, max: q.o.length - 1, st: 1, def: Math.max(0, q.o.findIndex(x => x[0] === q.def)), ak: akRk(o, q.k), f: v => (RKPX[q.n] || '') + q.o[clamp(Math.round(v), 0, q.o.length - 1)][1], get: () => Math.max(0, q.o.findIndex(x => x[0] === o[q.k])), set: v => { o[q.k] = q.o[clamp(Math.round(v), 0, q.o.length - 1)][0]; } });
const RKPX = { 'A 波形': 'A ', 'B 波形': 'B ', 'A 八度': 'A ' };   // 兩個振盪器的選項前面標出是哪一個
let akRk = () => undefined;   // app.js 載入後換成查自動化鍵值的函式
/* D 是 app.js 提供的 { knob, akOf }；scope 分辨裝置列與放大視窗，兩邊的旋鈕各自登記 */
function rackHtml(f, i, scope, D) {
  const U = RKUI[f.type], F = FX[f.type] || INST[f.type], p = f.p; akRk = D.akOf; const Q = k => { const q = F.params.find(q => q.k === k), s = U.sh?.[k]; return f.o || s ? { ...q, s, ...(f.o && { def: f.o[k] ?? q.def }) } : q; }, after = () => D.after(f), at = (x, y, s = '') => `style="left:${x}px;top:${y}px;${s}"`;
  const el = ([k, st, x, y, d, c]) => {
    const q = Q(k), n = `data-n="${i}"`, set = v => `data-a="rkset" ${n} data-q="${k}" data-v="${v}"`;
    if (st === 'btn') return `<div class="rkb" role="group" aria-label="${q.n}" ${at(x, y - 15)}>${q.o.map(([v, t]) => `<button ${set(v)} aria-pressed="${p[k] === v}" data-i="${q.n}|點選一個。「全按」是四個比率同時按下。">${t}</button>`).join('')}<span>${q.n}</span></div>`;
    if (st === 'tog') { const j = q.o.findIndex(o => o[0] === p[k]); return `<button class="rkt ${j ? 'up' : ''}" ${set(q.o[1 - j][0])} aria-label="${q.n}" aria-pressed="${!!j}" data-i="${q.n}|點一下切換。" ${at(x, y, `--d:${d}px`)}><i></i><b>${q.o[1][1]}</b><span>${q.o[0][1]}</span></button>`; }
    if (st === 'dd') return `<label class="rkd" ${at(x, y, `width:${d}px`)}>${q.n}<select data-c="param" data-q="${k}" data-k="${scope}:${D.reg({ ...q, set: v => { p[k] = v; } })}">${q.o.map(([v, t]) => `<option value="${v}" ${p[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    if (st === 'sw') return `<button class="rksw ${p[k] === 'on' ? 'on' : ''}" ${set(p[k] === 'on' ? 'off' : 'on')} aria-label="${q.n}" aria-pressed="${p[k] === 'on'}" data-i="${q.n}|踩一下開啟或關閉這顆踏板。燈亮代表開啟。" ${at(x, y)}><i></i></button>`;
    if (st === 'wb') { const j = q.o.findIndex(o => o[0] === p[k]); return `<button class="rkwb ${j ? 'on' : ''}" ${set(q.o[1 - j][0])} aria-label="${q.n}" aria-pressed="${!!j}" data-i="${k === 'w1' ? '哇音|踩一下開啟或關閉這顆踏板。燈亮代表開啟。' : '哇音模式|手動：上下拖曳踏板控制。自動：彈得越大聲，踏板踩得越深。'}" ${at(x, y)}>${q.o[j][1]}</button>`; }
    const o = q.o ? rkIdx(q, p) : { ...q, ak: D.akOf(p, k), get: () => p[k], set: v => { p[k] = v; } }; o.after = after;
    if (st === 'wah') return `<div class="rkwah">${D.knob(scope, { ...o, set: v => { p.wp = v; p.w1 = 'on'; }, i: '哇音位置|上下拖曳踏板，踩下去聲音變亮。關著的時候一拖就會自動打開。右鍵可在編曲中自動化。' }, 'rkk k-wah')}</div>`;
    if (st === 'room') return `<div class="rkroom ${p.rm}" ${at(x, y)}>${D.knob(scope, { ...o, i: '麥克風距離|在照片上左右拖曳，把麥克風拉近或拉遠。越遠，房間的聲音越多。' }, 'rkk k-room')}</div>`;
    return `<div class="rkc ${q.o ? 'opt' : ''} ${c === 'l' ? 'lite' : ''}" ${at(x, y, `--d:${d}px`)}>${D.knob(scope, o, 'rkk k-' + st)}</div>`;
  };
  if (U.ped) return `<div class="rkp rk-${f.type}" data-f="${f.id}" data-t="${f.type}" style="width:${U.w}px">${pedOrd(p).map((k, j) => `<div class="rkpd d-${k} ${p[U.ped[k][0][0]] === 'on' ? 'on' : ''}" data-pd="${k}" data-n="${i}" tabindex="0" role="group" aria-label="${PEDN[k]}" data-i="${PEDN[k]}|點一下踏板開啟或關閉。左右拖曳，或選取後按左右鍵，改變聲音經過的順序。" style="left:${8 + j * 128}px">${U.ped[k].map(el).join('')}</div>`).join('')}</div>`;
  const m = (U.m || []).map(([t, x, y, w, h]) => `<div class="rkm" data-m="${t}" role="img" aria-label="${t === 'gr' ? '壓縮量' : '電平'}錶" ${at(x - w / 2 + 7, y - h / 2 + 7, `width:${w - 14}px;height:${h - 14}px;--w:${w - 14}px`)}><u></u></div>`).join('');
  let x = (U.t || []).map(([t, x, y]) => `<b class="rkl" ${at(x, y)}>${t}</b>`).join('') + (U.v ? `<div class="rkv" role="img" aria-label="發聲數" data-i="發聲數|目前同時發聲的音。" ${at(U.v[0], U.v[1])}>${'<u></u>'.repeat(8)}</div>` : ''); if (f.type === 'amp') x = `<div class="rkamp ${p.md}">${D.knob(scope, { ...Q('mic'), ak: D.akOf(p, 'mic'), after, get: () => p.mic, set: v => { p.mic = v; }, i: '麥克風位置|左右拖曳麥克風。對準喇叭中心最亮，往外側較暗、較溫暖。' }, 'rkk k-mic')}</div>`;
  if (f.type === 'rotary') x = '<div class="rkrot"><i class="horn"></i><i class="drum"></i></div>'; if (f.type === 'reel') x = '<i class="rkreel" style="left:33px;top:20px"></i><i class="rkreel" style="left:171px;top:20px"></i>';
  if (f.type === 'echo') x = `<div class="rkheads">${[0, 1, 2].map(h => `<i class="${RKHEAD[p.md]?.includes(h + 1) ? 'on' : ''}"></i>`).join('')}</div>`;
  if (U.led) x += `<div class="rkled" role="img" aria-label="壓縮量" ${at(U.led[0], U.led[1], `width:${U.led[2]}px;height:${U.led[3]}px`)}>${'<u></u>'.repeat(9)}</div>`;
  if (U.scr) x += `<canvas class="rkscr" role="img" aria-label="音高" data-i="音高畫面|灰線是唱進來的音高，亮線是修正後的音高。下方琴鍵標出目前的音階。" ${at(U.scr[0], U.scr[1], `width:${U.scr[2]}px;height:${U.scr[3]}px`)}></canvas>`;
  return `<div class="rkp rk-${f.type} ${U.dk ? 'dark' : ''}" data-f="${f.id}" data-t="${f.type}" style="width:${U.w}px">${x}${m}${U.k.map(el).join('')}</div>`;
}
const RKHEAD = { 1: [1], 2: [2], 3: [3], 4: [2, 3], 5: [1], 6: [2], 7: [3], 8: [1, 2], 9: [2, 3], 10: [1, 3], 11: [1, 2, 3], 12: [] };
/* 數值改變時，讓同一台在裝置列與放大視窗的畫面一起更新 */
function rackSync(f, refresh) {
  for (const el of document.querySelectorAll(`.rkp[data-f="${f.id}"]`)) {
    refresh(el); const p = f.p; if (f.type === 'board') { const w = el.querySelector('.d-wah'), b = w.querySelector('[data-q=w1]'), on = p.w1 === 'on'; if (w.classList.contains('on') !== on) { w.classList.toggle('on', on); b.classList.toggle('on', on); b.dataset.v = on ? 'off' : 'on'; b.setAttribute('aria-pressed', on); b.textContent = on ? '開' : '關'; } } el.querySelectorAll('.rkheads i').forEach((x, h) => x.classList.toggle('on', RKHEAD[p.md].includes(h + 1))); const a = el.querySelector('.rkamp'); if (a) a.className = 'rkamp ' + p.md; const r = el.querySelector('.rkroom'); if (r) r.className = 'rkroom ' + p.rm;
    for (const s of el.querySelectorAll('select[data-c=param]')) if (s.dataset.q) s.value = p[s.dataset.q];
  }
}
/* 把面板上的按鍵、開關、燈號與選單畫成 p 的樣子，不改存起來的數值（自動化播放時用）*/
function rackShow(el, type, p) {
  const F = FX[type] || INST[type], tg = (e, c, on) => { if (e.classList.contains(c) !== on) e.classList.toggle(c, on); };
  for (const e of el.querySelectorAll('[data-a=rkset]')) { const k = e.dataset.q, q = F.params.find(q => q.k === k), j = q.o.findIndex(o => o[0] === p[k]); if (e.parentElement.matches('.rkb')) { e.setAttribute('aria-pressed', String(p[k]) === e.dataset.v); continue; } tg(e, e.matches('.rkt') ? 'up' : 'on', !!j); if (q.o.length === 2) e.dataset.v = q.o[1 - j][0]; e.setAttribute('aria-pressed', !!j); if (e.matches('.rkwb') && e._j !== j) { e._j = j; e.textContent = q.o[j][1]; } }
  if (type === 'board') for (const e of el.querySelectorAll('.rkpd')) tg(e, 'on', p[RKUI.board.ped[e.dataset.pd][0][0]] === 'on');
  if (type === 'echo') el.querySelectorAll('.rkheads i').forEach((x, h) => tg(x, 'on', !!RKHEAD[p.md]?.includes(h + 1))); const a = el.querySelector('.rkamp'), r = el.querySelector('.rkroom'); if (a) a.className = 'rkamp ' + p.md; if (r) r.className = 'rkroom ' + p.rm;
  for (const s of el.querySelectorAll('select[data-q]')) if (document.activeElement !== s) s.value = p[s.dataset.q];
}
/* 指針：刻度與錶面圖用同一條公式 */
const rkGr = g => clamp(1 - Math.pow(clamp(g, 0, 24) / 20, .6), -.04, 1), rkVu = d => clamp((Math.pow(10, d / 20) - .07) / (Math.pow(10, .15) - .07) * .96 + .02, 0, 1.04), rkTr = new Map();
function rackPaint(root, get, playing) {
  for (const el of root.querySelectorAll('.rkp')) {
    const id = el.dataset.f, { f, node } = get(id) || {}; if (!f) continue; const m = f.on ? node?.m : null, v = Array.isArray(m) ? m[0] : m;
    for (const e of el.querySelectorAll('.rkm')) { const q = e.dataset.m === 'gr' ? rkGr(typeof v === 'number' ? v : 0) : rkVu(typeof v === 'number' ? v + 14 : -99); e.firstChild.style.transform = `rotate(${(-46 + 92 * q).toFixed(1)}deg)`; }
    const vl = el.querySelector('.rkv'); if (vl) [...vl.children].forEach((u, k) => u.classList.toggle('on', v > k)); if (f.type === 'board') { const w = el.querySelector('.k-wah i'); const x = f.p.wm === 'auto' ? (f.p.w1 === 'on' && typeof v === 'number' ? v : 0).toFixed(2) : 'var(--v)'; if (w && w._w !== x) w.style.setProperty('--w', w._w = x); }
    const L = el.querySelector('.rkled'); if (L) [...L.children].forEach((u, k) => u.classList.toggle('on', typeof v === 'number' && v > [.5, 1.5, 3, 5, 7, 10, 13, 16, 20][k]));
    const c = el.querySelector('.rkscr'); if (c) rkTune(c, f, m, playing, node?.p?.mask || []); if (f.type === 'rotary' || f.type === 'reel') { el._m = m; el._p = f.p; el._on = f.on; rkSpin(playing); }
  }
}
/* 轉動的零件：喇叭依實際轉速，磁帶盤只在播放時轉 */
let rkRaf = 0, rkPlay = false, rkLast = 0; const rkPh = new Map(), rkStill = matchMedia('(prefers-reduced-motion:reduce)');
function rkSpin(playing) {
  rkPlay = playing; if (rkRaf || rkStill.matches) return; rkLast = performance.now(); const step = now => {
    const dt = Math.min(.1, (now - rkLast) / 1000); rkLast = now; let live = false; const done = new Set();
    for (const el of document.querySelectorAll('.rk-rotary,.rk-reel')) {
      const id = el.dataset.f, h = rkPh.get(id) || [0, 0], rot = el.dataset.t === 'rotary'; if (!el._p) continue; const R = !el._on ? [0, 0] : rot ? el._m?.slice?.(2) || [0, 0] : rkPlay ? [{ 7: .45, 15: .9, 30: 1.8 }[el._p.sp] / 3, 0] : [0, 0];
      if (R[0] > .01 || R[1] > .01) live = true; if (!done.has(id)) { done.add(id); h[0] = (h[0] + R[0] * dt * (rot ? 1 : 3)) % 1; h[1] = (h[1] + R[1] * dt) % 1; rkPh.set(id, h); }
      const pos = (e, x, n) => { if (e) e.style.backgroundPositionY = Math.floor(x * n) % n / (n - 1) * 100 + '%'; }; if (rot) { pos(el.querySelector('.horn'), h[0], 24); pos(el.querySelector('.drum'), h[1], 24); } else for (const e of el.querySelectorAll('.rkreel')) pos(e, h[0], 20);
    }
    rkRaf = live ? requestAnimationFrame(step) : 0;
  }; rkRaf = requestAnimationFrame(step);
}
function rkTune(c, f, m, playing, mask) {
  const id = f.id, dpr = Math.min(3, (devicePixelRatio || 1) * (c.getBoundingClientRect().width / c.clientWidth || 1)), W = c.clientWidth, H = c.clientHeight; if (!W) return; if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const T = rkTr.get(id) || rkTr.set(id, []).get(id); if (playing || m) { T.push(Array.isArray(m) ? m : null); if (T.length > 130) T.shift(); } const last = [...T].reverse().find(Boolean);
  const KB = 34, h = H - KB, mid = c._c = (c._c ?? 60) + ((last ? last[1] : 60) - (c._c ?? 60)) * .12, y = n => h / 2 - (n - mid) * h / 11; g.fillStyle = '#0a1210'; g.fillRect(0, 0, W, H); g.font = '12px "IBM Plex Sans Condensed","Noto Sans TC",sans-serif'; g.textBaseline = 'middle';
  let ly = 1e9; for (let n = Math.ceil(mid - 5.2); n <= mid + 5.2; n++) { const on = mask[(n % 12 + 12) % 12]; g.fillStyle = on ? '#1d3a30' : '#111c18'; g.fillRect(34, y(n) - .5, W - 34, 1); if (on && ly - y(n) >= 14 && y(n) < h - 6) { ly = y(n); g.fillStyle = '#8fb5a3'; g.fillText(NOTE[(n % 12 + 12) % 12] + (Math.floor(n / 12) - 1), 6, y(n)); } }
  const ln = (k, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let on = false; T.forEach((p, i) => { if (!p) { on = false; return; } const x = 36 + (W - 44) * i / 130, q = y(p[k]); on ? g.lineTo(x, q) : g.moveTo(x, q); on = true; }); g.stroke(); }; g.save(); g.beginPath(); g.rect(34, 0, W, h); g.clip(); ln(0, '#8d9a94', 1.5); ln(2, '#5cf0ad', 2.5); g.restore();
  const a = 36, wn = 28, kw = W / wn, wk = [0, 2, 4, 5, 7, 9, 11], cur = Array.isArray(m) ? m[1] : -1; for (let i = 0; i < wn; i++) { const n = a + 12 * Math.floor(i / 7) + wk[i % 7]; g.fillStyle = n === cur ? '#5cf0ad' : mask[n % 12] ? '#e6e4dc' : '#8f918c'; g.fillRect(i * kw + .5, h + 2, kw - 1, KB - 2); }
  for (let i = 0; i < wn; i++) if (![2, 6].includes(i % 7)) { const n = a + 12 * Math.floor(i / 7) + wk[i % 7] + 1; g.fillStyle = n === cur ? '#5cf0ad' : mask[n % 12] ? '#3c4a45' : '#0d0f0e'; g.fillRect((i + .68) * kw, h + 2, kw * .64, KB * .58); }
}
Object.assign(ACOM, { fet: ['in', 'out', 'mix'], opto: ['pk', 'gain'], mu: ['th', 'in', 'out'], tubeq: ['lb', 'hb'], strip: ['hp', 'lp', 'th'], vox: ['th', 'gain', 'air'], tune: ['sp', 'mix'], amp: ['gain', 'out'], echo: ['ev', 'fb', 'rate'], rotary: ['sp', 'dr'], chamber: ['mix', 'mic', 'dec'], reel: ['in', 'wow'], board: ['wp', 'od', 'dm', 'w1', 'o1', 'f1', 'd1'] });
