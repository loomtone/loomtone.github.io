'use strict';
/* 找回剛才的彈奏：平常就把彈的音記在記憶體裡（不存檔、不上傳），需要時再變成片段 */
const RCGAP = 15, RCMAX = 4000;
class Recall {
  constructor() { this.L = []; }
  /* x：{ tr 音軌 id, p, v, at 引擎給的位置（沒在播放時不用）, run 這次播放的識別或 0 } */
  on(x, now) { const n = { ...x, t0: now, t1: null }; this.L.push(n); if (this.L.length > RCMAX) this.L.splice(0, this.L.length - RCMAX); return n; }
  off(n, now, gb) { if (n.t1 == null) { n.t1 = now; n.gb1 = gb; } }
  /* 已經被正常錄音寫進片段的不算 */
  get ready() { return this.L.some(n => !n.at?.rec); }
  clear() { this.L = []; }
  /* 最後彈的一段：同一次播放（或都沒在播放）、同一批音軌，中間沒有停超過 15 秒 */
  last(has) {
    const L = this.L.filter(n => !n.at?.rec && has(n.tr)); if (!L.length) return null; const z = L.at(-1), T = new Set(L.filter(n => n.run === z.run && Math.abs(n.t0 - z.t0) < .01).map(n => n.tr)), R = []; let t = z.t0;
    for (let i = L.length - 1; i >= 0; i--) { const n = L[i]; if (n.run !== z.run || !T.has(n.tr)) break; const same = L.slice(0, i).filter(m => m.run === z.run); if (t - Math.max(n.t1 ?? t, n.t0) > RCGAP && !same.some(m => T.has(m.tr) && (m.t1 ?? t) > t - RCGAP)) break; R.unshift(n); t = Math.min(t, n.t0); }
    return { run: z.run, trs: [...T], L: R };
  }
}
/* 沒在播放時彈的：用目前速度把秒數換成拍，第一個音在 0 */
function rcFree(L, bpm, now) { const t0 = Math.min(...L.map(n => n.t0)), k = bpm / 60; return L.map(n => ({ tr: n.tr, p: n.p, v: n.v, s: (n.t0 - t0) * k, d: Math.max(.0625, ((n.t1 ?? now) - n.t0) * k) })); }
/* 播放中彈的：照彈的時候的位置。編曲循環時分成一輪一輪，取最後一輪夠完整的 */
function rcSong(L, gbNow, q) {
  const r = x => q ? Math.round(x / q) * q : x, A = []; let p = -1; for (const n of L) { if (!A.length || n.at.sp < p - .25) A.push([]); p = n.at.sp; A.at(-1).push(n); } const mx = Math.max(...A.map(a => a.length)), B = A.findLast(a => a.length >= mx / 2);
  return B.map(n => ({ tr: n.tr, p: n.p, v: n.v, s: Math.max(0, r(n.at.sp)), g: Math.max(0, r(n.at.gb)), d: Math.max(.125, (n.gb1 ?? gbNow) - n.at.gb) }));
}
/* [lo, hi) 之間有片段時，往後找到第一個放得下的小節線 */
function rcSlot(arr, at, len, next) { for (let i = 0; i < 999; i++) { const h = arr.filter(a => a.start < at + len - 1e-6 && a.start + a.len > at + 1e-6); if (!h.length) return at; at = next(Math.max(...h.map(a => a.start + a.len))); } return at; }

/* ───── 語音指令 ─────
   每個指令在每種語言有幾種說法，第一個是顯示在清單裡的。{n} 是 1–999 的數字。
   比對時不看空格、標點與大小寫 */
const VOC = [
  ['播放與錄音', [
    ['play', '播放|開始播放|播放音樂', '播放|开始播放|播放音乐', 'play|start playing|playback', '再生|再生して|プレイ', '재생|재생해|플레이', 'reproducir|reproduce|dale play'],
    ['stop', '停止|停止播放|停下來|暫停', '停止|停止播放|停下来|暂停', 'stop|stop playing|pause', '停止|止めて|ストップ', '정지|멈춰|스톱', 'detener|para|alto|pausa'],
    ['rec', '開始錄音|錄音|開始錄製', '开始录音|录音|开始录制', 'record|start recording', '録音|録音開始|録音して', '녹음|녹음 시작', 'grabar|empezar a grabar'],
    ['recoff', '停止錄音|結束錄音|停止錄製', '停止录音|结束录音|停止录制', 'stop recording|end recording', '録音停止|録音を止めて|録音終了', '녹음 중지|녹음 끝|녹음 멈춰', 'detener grabación|parar grabación|dejar de grabar'],
    ['cap', '找回剛才的彈奏|找回彈奏|找回剛才的|留下剛才的', '找回刚才的弹奏|找回弹奏|找回刚才的|留下刚才的', 'capture|capture that|keep that', 'さっきの演奏を残す|さっきの演奏|今のを残して', '방금 연주 가져오기|방금 연주|방금 친 거', 'recuperar lo que toqué|recuperar|guarda lo que toqué'],
    ['top', '回到開頭|從頭開始', '回到开头|从头开始', 'go to start|back to start|from the top', '最初に戻る|先頭に戻る|最初から', '처음으로|처음부터', 'ir al principio|al principio|desde el principio'],
    ['bar', '到第 {n} 小節|跳到第 {n} 小節|第 {n} 小節', '到第 {n} 小节|跳到第 {n} 小节|第 {n} 小节', 'go to bar {n}|bar {n}|go to measure {n}|measure {n}', '{n} 小節目へ|{n} 小節目|{n} 小節', '{n} 마디로|{n} 마디|{n}번 마디', 'ir al compás {n}|compás {n}'],
    ['scene', '播放場景 {n}|場景 {n}|第 {n} 個場景', '播放场景 {n}|场景 {n}|第 {n} 个场景', 'play scene {n}|launch scene {n}|scene {n}', 'シーン {n} を再生|シーン {n}', '씬 {n} 재생|씬 {n}|신 {n}', 'reproducir escena {n}|escena {n}'],
  ]],
  ['速度與輔助', [
    ['bpm', '速度 {n}|速度改成 {n}|速度調到 {n}|速度設成 {n}', '速度 {n}|速度改成 {n}|速度调到 {n}|速度设成 {n}', 'tempo {n}|set tempo to {n}|tempo to {n}|bpm {n}', 'テンポ {n}|テンポを {n} に|速度 {n}', '템포 {n}|템포를 {n}으로|템포를 {n}로|속도 {n}', 'tempo {n}|tempo a {n}|velocidad {n}'],
    ['faster', '快一點|加快', '快一点|加快', 'faster|speed up', '速く|もっと速く|テンポを上げて', '빠르게|더 빠르게|빨리', 'más rápido|acelera'],
    ['slower', '慢一點|放慢', '慢一点|放慢', 'slower|slow down', '遅く|もっと遅く|ゆっくり|テンポを下げて', '느리게|더 느리게|천천히', 'más lento|más despacio'],
    ['met1', '打開節拍器|開節拍器|開啟節拍器|節拍器打開|節拍器開', '打开节拍器|开节拍器|开启节拍器|节拍器打开|节拍器开', 'metronome on|turn on metronome|turn on the metronome|turn the metronome on|start metronome', 'メトロノームをオン|メトロノームオン|メトロノームをつけて', '메트로놈 켜기|메트로놈 켜|메트로놈 켜 줘', 'activar metrónomo|encender metrónomo'],
    ['met0', '關閉節拍器|關節拍器|關掉節拍器|節拍器關閉|節拍器關掉|節拍器關', '关闭节拍器|关节拍器|关掉节拍器|节拍器关闭|节拍器关掉|节拍器关', 'metronome off|turn off metronome|turn off the metronome|turn the metronome off|stop metronome', 'メトロノームをオフ|メトロノームオフ|メトロノームを消して', '메트로놈 끄기|메트로놈 꺼|메트로놈 꺼 줘', 'desactivar metrónomo|apagar metrónomo'],
    ['loop1', '打開循環|開始循環|開啟循環|循環打開|循環開', '打开循环|开始循环|开启循环|循环打开|循环开', 'loop on|turn on loop|turn on the loop|turn the loop on', 'ループをオン|ループオン', '루프 켜기|루프 켜|반복 켜기', 'activar bucle|encender bucle'],
    ['loop0', '關閉循環|停止循環|關掉循環|循環關閉|循環關掉|循環關', '关闭循环|停止循环|关掉循环|循环关闭|循环关掉|循环关', 'loop off|turn off loop|turn off the loop|turn the loop off', 'ループをオフ|ループオフ', '루프 끄기|루프 꺼|반복 끄기', 'desactivar bucle|apagar bucle'],
  ]],
  ['音軌', [
    ['next', '下一軌|下一條音軌|下一個音軌', '下一轨|下一条音轨|下一个音轨', 'next track', '次のトラック', '다음 트랙', 'pista siguiente|siguiente pista'],
    ['prev', '上一軌|上一條音軌|上一個音軌', '上一轨|上一条音轨|上一个音轨', 'previous track|last track', '前のトラック', '이전 트랙', 'pista anterior|anterior pista'],
    ['trk', '選第 {n} 軌|第 {n} 軌|選取第 {n} 軌|音軌 {n}', '选第 {n} 轨|第 {n} 轨|选取第 {n} 轨|音轨 {n}', 'select track {n}|track {n}|track number {n}', 'トラック {n}|トラック {n} を選択|{n} 番のトラック', '트랙 {n}|{n}번 트랙|{n}번 트랙 선택', 'pista {n}|seleccionar pista {n}|elegir pista {n}'],
    ['mute', '靜音|靜音這一軌', '静音|静音这一轨', 'mute|mute track|mute this track', 'ミュート|ミュートして', '음소거|뮤트', 'silenciar|silenciar pista'],
    ['mute0', '取消靜音|解除靜音', '取消静音|解除静音', 'unmute|unmute track', 'ミュート解除|ミュートを解除', '음소거 해제|뮤트 해제', 'activar sonido|quitar silencio'],
    ['muten', '靜音第 {n} 軌|第 {n} 軌靜音', '静音第 {n} 轨|第 {n} 轨静音', 'mute track {n}', 'トラック {n} をミュート|トラック {n} ミュート', '트랙 {n} 음소거|{n}번 트랙 음소거', 'silenciar pista {n}|silencia la pista {n}'],
    ['solo', '獨奏|獨奏這一軌', '独奏|独奏这一轨', 'solo|solo track|solo this track', 'ソロ|ソロにして', '솔로', 'solo|solo pista'],
    ['solo0', '取消獨奏|解除獨奏', '取消独奏|解除独奏', 'unsolo|solo off', 'ソロ解除|ソロを解除', '솔로 해제', 'quitar solo'],
    ['solon', '獨奏第 {n} 軌|第 {n} 軌獨奏', '独奏第 {n} 轨|第 {n} 轨独奏', 'solo track {n}', 'トラック {n} をソロ|トラック {n} ソロ', '트랙 {n} 솔로|{n}번 트랙 솔로', 'solo pista {n}'],
    ['louder', '大聲一點|音量大一點', '大声一点|音量大一点', 'louder|volume up|turn it up', '音量を上げて|大きく|もっと大きく', '크게|볼륨 올려|소리 크게', 'más alto|subir volumen|sube el volumen'],
    ['softer', '小聲一點|音量小一點', '小声一点|音量小一点', 'quieter|softer|volume down|turn it down', '音量を下げて|小さく|もっと小さく', '작게|볼륨 내려|소리 작게', 'más bajo|bajar volumen|baja el volumen'],
    ['addm', '新增樂器音軌|加一條樂器軌|新增 MIDI 音軌', '新增乐器音轨|加一条乐器轨|新增 MIDI 音轨', 'add instrument track|add midi track|new midi track', '楽器トラックを追加|MIDI トラックを追加', '악기 트랙 추가|미디 트랙 추가', 'añadir pista de instrumento|añadir pista midi'],
    ['adda', '新增音訊音軌|新增錄音音軌|加一條音訊軌', '新增音频音轨|新增录音音轨|加一条音频轨', 'add audio track|new audio track', 'オーディオトラックを追加|音声トラックを追加', '오디오 트랙 추가', 'añadir pista de audio'],
  ]],
  ['編輯與畫面', [
    ['undo', '復原|上一步|取消剛才的動作', '撤销|复原|上一步', 'undo|undo that', '元に戻す|元に戻して|取り消し', '실행 취소|되돌리기|되돌려', 'deshacer'],
    ['redo', '重做|取消復原', '重做|取消撤销', 'redo', 'やり直す|やり直して', '다시 실행', 'rehacer'],
    ['mark', '加上標記|加標記|做標記', '加上标记|加标记|做标记', 'add marker|add a marker|marker', 'マーカーを追加|マーカー', '마커 추가|마커', 'añadir marcador|marcador'],
    ['arr', '打開編曲|切到編曲|編曲畫面|編曲', '打开编曲|切到编曲|编曲画面|编曲', 'arrangement|show arrangement|arrangement view', 'アレンジ|アレンジ画面', '편곡|편곡 화면', 'arreglo|ver arreglo'],
    ['ses', '打開片段格子|切到片段格子|片段格子', '打开片段格子|切到片段格子|片段格子', 'session|show session|session view', 'セッション|セッション画面', '세션|세션 화면', 'sesión|ver sesión'],
    ['save', '儲存|儲存專案|存檔', '保存|保存工程|存档', 'save|save project', '保存|保存して', '저장|저장해', 'guardar|guardar proyecto'],
    ['pick', '第 {n} 個|選第 {n} 個', '第 {n} 个|选第 {n} 个', 'number {n}|option {n}', '{n} 番|{n} 番目', '{n}번', 'número {n}|opción {n}'],
    ['nopick', '都不是|取消', '都不是|取消', 'none of these|cancel', 'どれでもない|キャンセル', '취소', 'ninguno|cancelar'],
    ['off', '關閉語音控制|停止聽', '关闭语音控制|停止听', 'stop listening|turn off voice control', '音声コントロールを終了|聞くのをやめて', '음성 제어 끄기|그만 들어', 'dejar de escuchar|apagar control por voz'],
  ]],
];
const VCOL = { zh: 1, hans: 2, en: 3, ja: 4, ko: 5, es: 6 }, VLOC = { zh: 'zh-TW', hans: 'zh-CN', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', es: 'es-ES' };
const vSay = (c, l) => c[VCOL[l] || 1].split('|');
/* 數字的說法。第一個是辨識用的標準說法 */
const vNum = (() => {
  const C = {}, cjk = (D, z, one, two) => n => {
    const h = Math.floor(n / 100), t = Math.floor(n % 100 / 10), o = n % 10, H = h ? (h === 1 && !one ? '' : D[h]) + D[11] : '', T = t ? (t === 1 && (!one || !h) ? '' : D[t]) + D[10] : '', s = H + (h && !t && o && z ? z : '') + T + (o ? D[o] : ''), R = [s];
    if (z && h && !t && o) R.push(H + D[o] + '號'); if (z && h && t && !o) R.push(H + D[t]); if (one && h && t === 1) R.push(H + D[10] + (o ? D[o] : '')); if (h === 1 && one) R.push(...R.map(x => x.slice(1))); if (two) for (const x of [...R]) { if (x[0] === D[2] && (n === 2 || h === 2)) R.push(two + x.slice(1)); } return R;
  }, Z = '零一二三四五六七八九十百';
  C.zh = cjk(Z, '零', true, '兩'); C.hans = cjk(Z, '零', true, '两'); C.ja = cjk(Z, '', false); C.ko = cjk('영일이삼사오육칠팔구십백', '', false);
  const E1 = ' one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), E10 = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' '), e2 = n => n < 20 ? E1[n] : E10[Math.floor(n / 10)] + (n % 10 ? ' ' + E1[n % 10] : '');
  C.en = n => { const h = Math.floor(n / 100), r = n % 100; if (!h) return [e2(r)]; const a = E1[h] + ' hundred'; return r ? [`${a} ${e2(r)}`, `${a} and ${e2(r)}`, ...(r > 9 ? [`${E1[h]} ${e2(r)}`] : [])] : h === 1 ? [a, 'a hundred'] : [a]; };
  const S1 = ' uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' '), S10 = '   treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' '), S100 = ' ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' '), s2 = n => n < 30 ? S1[n] : S10[Math.floor(n / 10)] + (n % 10 ? ' y ' + S1[n % 10] : '');
  C.es = n => n === 100 ? ['cien'] : [[S100[Math.floor(n / 100)], n % 100 ? s2(n % 100) : ''].filter(Boolean).join(' ')];
  return C;
})();
const vNorm = (s, l) => { s = String(s).normalize('NFKC').toLowerCase(); if (l === 'es') s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return s.replace(/[\s\p{P}\p{S}]+/gu, ''); };
const vLex = {};
function vTab(l) {
  if (vLex[l]) return vLex[l]; const M = new Map(); for (let n = 999; n > 0; n--) for (const w of vNum[l](n)) M.set(vNorm(w, l), n); if (l === 'zh' || l === 'hans') for (const [w, n] of [...M]) if (w.endsWith('號')) M.delete(w);
  const N = '(\\d{1,3}|' + [...M.keys()].sort((a, b) => b.length - a.length).join('|') + ')', R = []; for (const [, L] of VOC) for (const c of L) for (const s of vSay(c, l)) { const k = vNorm(s.replace('{n}', '\u4e00\u9fff'), l), q = k.replace('\u4e00\u9fff', N); R.push({ id: c[0], k, w: k.length, n: q !== k, x: new RegExp('^' + q + '$'), y: new RegExp(q) }); }
  return vLex[l] = { M, R: R.sort((a, b) => b.w - a.w) };
}
const VFILL = { zh: /^(請|幫我|麻煩|現在)+|(好嗎|謝謝|一下|吧)+$/g, hans: /^(请|帮我|麻烦|现在)+|(好吗|谢谢|一下|吧)+$/g, en: /^(please|canyou|ok|okay|now|hey)+|(please|now|thanks)+$/g, ja: /^(では|じゃあ)+|(してください|ください|お願いします|お願い)+$/g, ko: /^(이제|좀)+|(해주세요|주세요|해줘|줘|요)+$/g, es: /^(porfavor|ahora|ok)+|(porfavor|ahora|gracias)+$/g };
/* 一句話對應到哪個指令。loose：句子裡包含指令就算（按一次說一句時用）；連續聽的時候要整句相符，免得聊天或歌詞被當成指令 */
function vParse(text, l, loose) { return vParse1(text, l, loose) || (l === 'zh' ? vParse1(text, 'hans', loose) : null); }   // 有些辨識服務只給簡體字
function vParse1(text, l, loose) {
  const T = vTab(l), a = vNorm(text, l), b = a.replace(VFILL[l], ''), num = m => m == null ? undefined : +m || T.M.get(m); if (!a) return null;
  for (const t of b && b !== a ? [a, b] : [a]) for (const r of T.R) { const m = r.x.exec(t); if (m) return { id: r.id, n: num(m[1]) }; }
  if (!loose) return null; const H = T.R.filter(r => r.w > 1).map(r => ({ r, m: r.y.exec(a) })).filter(x => x.m && a.length <= x.m[0].length * 2 + 4).sort((x, y) => y.m[0].length - x.m[0].length); return H.length ? { id: H[0].r.id, n: num(H[0].m[1]) } : null;
}
/* 給電腦版辨識用的完整句子：固定說法，加上帶數字的（前、後、數字上限） */
const vGram = l => { const F = [], N = []; for (const [, L] of VOC) for (const c of L) for (const s of vSay(c, l)) { const i = s.indexOf('{n}'); if (i < 0) F.push(s); else N.push([s.slice(0, i).trim(), s.slice(i + 3).trim(), c[0] === 'bpm' ? 240 : 99]); } return { lang: VLOC[l], f: F, n: N, w: Array.from({ length: 240 }, (_, i) => vNum[l](i + 1)[0]) }; };

/* ───── 聽聲音 ─────
   App 有自己的辨識（window.VOX：手機內建或 Windows 內建），網頁用瀏覽器提供的。都不會存檔 */
const Voice = {
  on: false, hands: false, cb: () => { }, r: null, t: 0, no: 0,
  get kind() { return window.VOX ? VOX.kind : window.SpeechRecognition || window.webkitSpeechRecognition ? 'web' : ''; },
  wait: false, dead: false,
  get can() { return !!this.kind && !this.dead && !(this.kind === 'web' && policyBlocks('microphone')); },
  get more() { return this.can && !window.VOX?.once; },
  /* cb(種類, 內容)：on 開始聽、part 聽到一半、text 一句的各種可能、err 錯誤代碼、end 結束 */
  start(lang, hands, cb) {
    this.stop(); const no = ++this.no, me = (...a) => { if (no === this.no) cb(...a); }; this.cb = cb; this.on = true; this.hands = hands && this.more; this.err = 0; if (window.VOX) { VOX.start(lang, this.hands, (k, v) => { if (no !== this.no) return; if (k === 'end' || k === 'err') this.on = false; me(k, v); }); return; }
    const S = window.SpeechRecognition || window.webkitSpeechRecognition, go = () => {
      const r = this.r = new S(), t0 = performance.now(); let bad = ''; r.lang = VLOC[lang]; r.continuous = this.hands; r.interimResults = true; r.maxAlternatives = 5; r.onstart = () => me('on');
      r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i], A = [...x].map(y => y.transcript.trim()).filter(Boolean); if (x.isFinal) { this.err = 0; me('text', A); } else if (A[0]) me('part', A[0]); } };
      r.onerror = e => { bad = e.error; };
      /* 瀏覽器聽一陣子會自己結束；連續聽的時候接著再開。太快結束好幾次就停 */
      r.onend = () => { if (no !== this.no) return; if (this.hands && this.on && /^(|no-speech|aborted)$/.test(bad)) { this.err = performance.now() - t0 < 700 ? this.err + 1 : 0; if (this.err < 4) { this.t = setTimeout(() => { if (no === this.no) go(); }, 250 + this.err * 500); return; } } this.on = false; this.r = null; if (bad && bad !== 'aborted') me('err', bad); me('end'); };
      try { r.start(); } catch (e) { this.on = false; me('err', e.name); me('end'); }
    }; go();
  },
  stop() { this.no++; clearTimeout(this.t); const was = this.on; this.on = false; if (window.VOX) { if (was) VOX.stop(); } else if (this.r) { const r = this.r; this.r = null; try { r.abort(); } catch { } } return was; },
};

