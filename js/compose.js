'use strict';
/* 和弦軌的資料，以及「文字產生和弦與旋律」。只處理資料，畫面在 app.js。
   產生的方式是樂理規則加上亂數，全部在這台裝置上計算，不連網，也沒有使用 AI 模型。 */

/* ───── 和弦軌 ─────
   P.ct = { on 是否顯示, L: [{ id, s 起點, d 長度（拍）, r 根音, q 種類, v 轉位 }] }，依時間排序、互不重疊 */
const CTMAX = 2000, CTMIN = .25;
const ctOk = x => x && typeof x === 'object' && Number.isFinite(x.s) && x.s >= 0 && x.s < 1e6 && Number.isFinite(x.d) && x.d > 0 && x.d < 1e5 && typeof x.r === 'string' && /^[A-G](♯{0,2}|♭{0,2})$/.test(x.r) && Object.hasOwn(CHQ, x.q);
function ctNorm(P) {
  if (P.ct == null) return; if (typeof P.ct !== 'object' || !Array.isArray(P.ct.L)) { delete P.ct; return; }
  const L = P.ct.L.filter(ctOk).sort((a, b) => a.s - b.s).slice(0, CTMAX), o = [], I = new Set();
  for (const x of L) { x.q = String(x.q); if (typeof x.id !== 'string' || !/^[\w-]{1,40}$/.test(x.id) || I.has(x.id)) x.id = uid(); I.add(x.id); x.v = Number.isInteger(x.v) ? clamp(x.v, 0, CHQ[x.q].t.length - 1) : 0; const p = o[o.length - 1]; if (p && p.s + p.d > x.s + EPS) { p.d = x.s - p.s; if (p.d < EPS) o.pop(); } o.push(x); }
  P.ct.L = o; P.ct.on = !!P.ct.on;
}
/* 清出 a–b：碰到的和弦切短，整個在裡面的移除。a = b 時把跨過那一點的和弦切成兩段 */
function ctClear(L, a, b) {
  for (let i = L.length - 1; i >= 0; i--) { const x = L[i], e = x.s + x.d; if (e <= a + EPS || x.s >= b - EPS) continue; const l = a - x.s, r = e - b; if (l > EPS && r > EPS) L.splice(i + 1, 0, { ...x, id: uid(), s: b, d: r }); if (l > EPS) x.d = l; else if (r > EPS) { x.s = b; x.d = r; } else L.splice(i, 1); }
}
function ctPut(L, N) { for (const x of N) ctClear(L, x.s, x.s + x.d); L.push(...N); L.sort((a, b) => a.s - b.s); return L; }
const ctCopy = L => L.map(x => ({ ...x, id: uid() }));
/* 插入、刪除、複製一整段時間（edit.js 呼叫） */
function ctIns(P, at, w) { const L = P.ct?.L; if (!L) return; ctClear(L, at, at); for (const x of L) if (x.s >= at - EPS) x.s += w; }
function ctDel(P, a, b) { const L = P.ct?.L; if (!L) return; ctClear(L, a, b); for (const x of L) if (x.s >= b - EPS) x.s -= b - a; const J = []; for (const x of L) { const p = J[J.length - 1]; if (p && Math.abs(p.s + p.d - a) < EPS && Math.abs(x.s - a) < EPS && p.r === x.r && p.q === x.q && p.v === x.v) p.d += x.d; else J.push(x); } P.ct.L = J; }
const ctCut = (L, a, b) => { const o = []; for (const x of L || []) { const s = Math.max(a, x.s), e = Math.min(b, x.s + x.d); if (e - s > EPS) o.push({ ...x, id: uid(), s, d: e - s }); } return o; };
const ctAt = (L, b) => { let lo = 0, hi = L.length - 1; while (lo <= hi) { const m = lo + hi >> 1, x = L[m]; if (b < x.s - EPS) hi = m - 1; else if (b >= x.s + x.d - EPS) lo = m + 1; else return x; } return null; };
const ctPcs = x => CHQ[x.q].t.map(([s]) => (notePc(x.r) + s) % 12);

/* ───── 調性 ───── */
const K7 = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11] }, K7OF = { pmaj: 'major', pmin: 'minor', blues: 'minor' };
/* 音階第 i 級上、由 D（度數）疊成的和弦；CHQ 裡沒有這種和弦就是 null。結果一定都是音階裡的音 */
function chOn(K, i, D) {
  const S = K7[K.type], at = n => S[n % 7] + 12 * Math.floor(n / 7), T = D.map(d => [at(i + d - 1) - at(i), d]), k = T.map(x => x.join('.')).join(); const q = Object.keys(CHQ).find(q => CHQ[q].t.map(x => x.join('.')).join() === k);
  return q ? { pc: (K.root + S[i % 7]) % 12, q } : null;
}
/* 寫音名用的調：調式換成同一組音的大調或小調 */
const spellKey = K => K.type === 'dorian' ? { root: (K.root + 10) % 12, type: 'major' } : K.type === 'mixo' ? { root: (K.root + 5) % 12, type: 'major' } : { root: K.root, type: K.type === 'major' ? 'major' : 'minor' };
/* 整首換調：同一種音階只移高低；大小調互換時，調內的和弦換成新調的同一級 */
function ctShift(P, from, to, st) {
  const sp = K7[to.type] ? spellKey(to) : { root: 0, type: 'major' }, D = [[1, 3, 5], [1, 3, 5, 7], [1, 3, 5, 7, 9], [1, 3, 5, 9], [1, 2, 5], [1, 4, 5], [1, 3, 5, 6]];
  for (const x of P.ct?.L || []) {
    const pc = (notePc(x.r) + st + 120) % 12; if (from.type !== to.type && K7[from.type] && K7[to.type]) { const i = K7[from.type].indexOf((notePc(x.r) - from.root + 12) % 12), d = i < 0 ? null : D.find(d => { const c = chOn(from, i, d); return c && c.q === x.q; }), n = d && (chOn(to, i, d) || chOn(to, i, [1, 3, 5])); if (n) { x.r = crRoot(n.pc, sp); x.q = n.q; x.v = Math.min(x.v || 0, CHQ[n.q].t.length - 1); continue; } }
    x.r = crRoot(pc, sp);
  }
}

/* 讀和弦名稱，例如 Am7、F#m7b5、C/E、降號可以用 b。看不懂傳回 null */
const CHAL = { '': 'maj', M: 'maj', maj: 'maj', major: 'maj', m: 'm', min: 'm', minor: 'm', '-': 'm', 6: '6', maj7: 'maj7', M7: 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7', 7: '7', dom7: '7', add9: 'add9', maj9: 'maj9', M9: 'maj9', 9: '9', 13: '13', sus2: 'sus2', sus4: 'sus4', sus: 'sus4', '7sus4': '7sus4', '7sus': '7sus4', aug: 'aug', '+': 'aug', m6: 'm6', min6: 'm6', m7: 'm7', min7: 'm7', '-7': 'm7', mM7: 'mM7', mmaj7: 'mM7', minmaj7: 'mM7', madd9: 'madd9', minadd9: 'madd9', m9: 'm9', min9: 'm9', m11: 'm11', min11: 'm11', dim: 'dim', '°': 'dim', o: 'dim', m7b5: 'm7b5', min7b5: 'm7b5', 'ø': 'm7b5', 'ø7': 'm7b5', dim7: 'dim7', '°7': 'dim7', o7: 'dim7' };
function chParse(s) {
  if (typeof s !== 'string' || s.length > 24) return null; const m = s.trim().replace(/[Ａ-Ｚａ-ｚ０-９＃／]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).match(/^([A-Ga-g])([#♯b♭]?)([^/]*)(?:\/([A-Ga-g])([#♯b♭]?))?$/); if (!m) return null;
  const n = (l, a) => l.toUpperCase() + (a === '#' || a === '♯' ? '♯' : a ? '♭' : ''), k = m[3].replace(/[()\s]/g, '').replace(/♭/g, 'b'), q = Object.hasOwn(CHAL, k) ? CHAL[k] : null; if (!q) return null; const r = n(m[1], m[2]); let v = 0;
  if (m[4]) { const b = notePc(n(m[4], m[5])); v = CHQ[q].t.findIndex(([x]) => (notePc(r) + x) % 12 === b); if (v < 0) return null; } return { r, q, v };
}

/* ───── 讀懂描述 ─────
   每一項是 [效果, 字詞]。效果：v 明暗、e 強弱、d 疏密、p 快慢、r 音域、c 和弦色彩、s 風格、w 搖擺、n 五聲音階。
   字詞用空白分開；拉丁字母的字要從字頭比對，結尾的 * 代表後面可以接別的字母。
   不用「往前看」的正規式：舊的 Safari 讀到會整個檔案失效 */
const MOOD = [
  [{ v: 1 }, '快樂 快乐 開心 开心 歡樂 欢乐 愉快 高興 高兴 喜悅 喜悦 陽光 阳光 明亮 輕快 轻快 楽し 嬉し 明る 幸せ 陽気 ハッピー 행복 즐거 기쁜 기쁨 밝은 밝고 신나 happy happi* joy* cheer* bright* sunny uplifting playful fun feliz felices alegr* content* luminos* divertid*'],
  [{ v: -1, e: -.15 }, '悲傷 悲伤 難過 难过 傷心 伤心 憂鬱 忧郁 憂傷 忧伤 哀傷 哀伤 悲 失戀 失恋 孤單 孤单 寂寞 孤獨 孤独 眼淚 眼泪 切な 寂し 哀し 涙 슬프 슬픈 슬픔 우울 외로 쓸쓸 이별 눈물 sad* melanchol* lonel* heartbr* tear* sorrow* gloom* triste* melanc* soledad solitari* lágrim*'],
  [{ v: -1, s: 'cine' }, '黑暗 陰暗 阴暗 暗黑 恐怖 緊張 紧张 懸疑 悬疑 詭異 诡异 神秘 暗い 怖い 不気味 ホラー 어두 무서 긴장 신비 공포 dark* scary horror tense suspens* myster* eerie ominous oscur* terror tenso tensa misterios*'],
  [{ e: -.35, d: -.2 }, '平靜 平静 安靜 安静 放鬆 放松 舒服 舒緩 舒缓 溫柔 温柔 寧靜 宁静 睡 冥想 療癒 疗愈 治愈 輕柔 轻柔 静か 穏やか 落ち着 リラックス 優し 癒し 眠 조용 잔잔 편안 차분 부드러 힐링 calm* relax* peace* gentl* soft* quiet* sooth* sleep* meditat* tranquil* relaj* suave* seren* dormir'],
  [{ e: -.3, d: -.2 }, '慵懶 慵懒 懶洋洋 懒洋洋 懶散 懒散 悠閒 悠闲 悠哉 隨性 随性 けだる 気だる まったり のんび ゆったり 나른 느긋 여유로 나긋 lazy lazily laid-back mellow easygoing languid* perezos* lánguid* despreocupad*'],
  [{ e: .4, d: .15 }, '熱血 热血 激昂 活力 動感 动感 激烈 興奮 兴奋 強烈 强烈 戰鬥 战斗 激しい 元気 熱い 情熱 ノリノリ 戦闘 강렬 활기 열정 전투 에너지 energetic energy power* intens* excit* battle driving enérgic* energía potente* emocionante* batalla'],
  [{ s: 'cine', e: .15 }, '史詩 史诗 壯闊 壮阔 磅礴 電影 电影 宏大 壮大 映画 エピック 웅장 영화 epic* cinema* film* movie* orchestra* heroic* épic* película* orquest* heroico*'],
  [{ v: .5, c: 'air', s: 'ballad' }, '浪漫 愛情 爱情 甜蜜 溫暖 温暖 戀愛 恋爱 婚禮 婚礼 ロマンチック 恋 甘い 暖か 温か 로맨틱 사랑 달콤 따뜻 romantic* love* sweet* warm* wedding* romántic* amor* dulce* cálid* boda*'],
  [{ c: 'air', s: 'amb', e: -.15 }, '夢幻 梦幻 空靈 空灵 飄 飘 星空 太空 宇宙 幻想 浮遊 夢 梦 몽환 꿈 우주 별빛 dream* ethereal* float* space* ambient* stars soñador* sueño* etére* espacial* estrella*'],
  [{ v: -.3, c: 'sev' }, '懷舊 怀旧 回憶 回忆 懷念 怀念 懐かし ノスタル 思い出 그리운 추억 향수 nostalg* memor* recuerdo*'],
  [{ v: -.35, e: -.1 }, '雨 夜晚 深夜 夜裡 夜里 秋 冬 밤 비오는 비가 빗소리 장마 가을 겨울 rain* night* autumn* winter* lluvi* noche* otoño invierno'],
  [{ v: .4 }, '夏 春天 早晨 清晨 海邊 海边 海灘 海滩 朝 여름 아침 바다 summer* springtime morning* beach* ocean* verano primavera playa*'],
  [{ v: .7, d: -.05, c: 'tri', s: 'game' }, '可愛 可爱 兒歌 儿歌 兒童 儿童 かわいい 可愛い 子供 귀여 어린이 동요 cute* child* kids nursery niño* niña* infantil* tiern*'],
  [{ p: -1, d: -.25 }, '慢 緩 缓 ゆっくり スロー 遅い 느린 느리 느릿 천천 slow* adagio lento* lenta* despacio'],
  [{ p: 1, d: .25 }, '速い 速く アップテンポ 빠른 빠르 fast* upbeat quick* rapid* allegro rápid* movid*'],
  [{ d: -.2, c: 'tri' }, '簡單 简单 簡潔 简洁 シンプル 簡単 단순 심플 간단 simple* minimal* sparse sencill*'],
  [{ d: .25, c: 'sev' }, '複雜 复杂 華麗 华丽 複雑 華やか 복잡 화려 complex* busy intricate ornate complej* elaborad*'],
  [{ r: 1 }, '高音 高い音 높은 high-pitched agud*'], [{ r: -1 }, '低音 低沉 低い音 낮은 low-pitched grave graves'],
  [{ s: 'jazz', c: 'sev', w: 1 }, '爵士 藍調 蓝调 ジャズ ブルース 재즈 블루스 jazz* blues* swing*'],
  [{ s: 'lofi', c: 'sev' }, '讀書 读书 咖啡 ローファイ カフェ 로파이 카페 lofi lo-fi coffee study* chill* café estudiar 靈魂樂 灵魂乐 ソウル 소울 알앤비 r&b rnb soul* hip-hop hiphop 嘻哈 饒舌 说唱 ヒップホップ 힙합'],
  [{ s: 'bossa', c: 'sev' }, '巴薩諾瓦 巴萨诺瓦 ボサノバ ボサノヴァ 보사노바 bossa* latin* 拉丁 ラテン 라틴'],
  [{ s: 'rock', e: .2 }, '搖滾 摇滚 ロック 락음악 록음악 rock* punk* metal* 龐克 金屬 金属'],
  [{ s: 'edm', e: .2 }, '電音 电音 舞曲 夜店 派對 派对 電子 电子 ダンス クラブ エレクトロ パーティー 댄스 클럽 일렉 파티 edm dance* club* techno* house trance* electro* party bailar baile* bailable* fiesta* electrónic*'],
  [{ s: 'folk', c: 'tri' }, '民謠 民谣 木吉他 鄉村 乡村 フォーク アコースティック カントリー 포크 어쿠스틱 컨트리 folk* acoustic* country campfire acústic* campestre'],
  [{ s: 'class', c: 'tri' }, '古典 優雅 优雅 クラシック 클래식 우아 classical* elegan* baroque* clásic* barroc*'],
  [{ s: 'ballad', e: -.15 }, '抒情 情歌 慢歌 バラード 발라드 ballad* balada*'], [{ s: 'game', d: .1 }, '遊戲 游戏 ゲーム 게임 game* chiptune* 8-bit 8bit videojuego*'],
  [{ s: 'pop' }, '流行 ポップ J-POP 팝 가요 pop'], [{ n: 1 }, '中國風 中国风 古風 古风 國風 国风 五聲 五声 中華風 和風 국악 동양 chinese* japanese* pentatonic* chino china pentatónic*'],
];
const MWORD = (() => {
  const E = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return MOOD.map(([f, w]) => { const R = w.split(' ').map(x => { if (!/^[a-z0-9áéíóúñü]/i.test(x)) return E(x); const s = x.endsWith('*'); return `${E(s ? x.slice(0, -1) : x)}${s ? '\\p{Script=Latin}*' : '(?![\\p{Script=Latin}])'}`; }); if (f.p === 1) R.push('快(?![樂乐])'); if (w[0] === '雨') R.push('夜(?!店)', '비 (?=오|내)'); return [f, new RegExp(R.join('|'), 'giu')]; });
})();
/* 前面或後面有「不要」「not」「ない」之類的字，就當成要避開 */
const LATN = /\p{Script=Latin}/u, NEGB = /(?:不要|不想|不是|不|(?:^|[^特個个分離离告差])[別别]|沒有|没有|勿|(?:^|[^\p{L}])안\s?|(?:^|[^\p{L}])(?:not|no|never|without|less|avoid|sin|nada|poco|evita\p{L}*)|\p{L}n['’]t)(?:太|很|那麼|那么|這麼|这么|要|過於|过于|會|会|\s+(?:want|need|like|to|it|quiero|too|very|so|be|sound|overly|any|really|de|muy|demasiado|tan|sea|suene|música))*\s*$/iu, NEGA = /^[^\s、。，,.]{0,4}?(?:ない|なく|すぎず|지\s?않|지\s?말|없)/u;
const NOTEL = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, ハ: 0, ニ: 2, ホ: 4, ヘ: 5, ト: 7, イ: 9, ロ: 11, 다: 0, 라: 2, 마: 4, 바: 5, 사: 7, 가: 9, 나: 11 };
function readKey(s) {
  const f = (pc, ac, mn) => ({ root: ((pc + ac) % 12 + 12) % 12, type: mn ? 'minor' : 'major' }), up = x => /^(#|♯|sharp|升|嬰|올림|sostenido)$/i.test(x || '') ? 1 : /^(b|♭|flat|降|変|내림|bemol)$/i.test(x || '') ? -1 : 0; let m;
  if (m = s.match(/(?:^|[^\p{Script=Latin}升降]|(升|降)\s*)([A-G])\s*(#|♯|b(?!\p{L})|♭|-?sharp|-?flat)?[\s-]*(大調|大调|小調|小调|長調|短調|major|minor|maj(?!\p{L})|min(?!\p{L})|メジャー|マイナー|장조|단조|메이저|마이너|mayor|menor)/iu)) if (!(m[2] === 'a' && !m[3] && /^m/.test(m[4]))) return f(LETP[m[2].toUpperCase()], up(m[1]) + up((m[3] || '').replace('-', '')), /^(小|短|min|マイ|단|마이|men)/i.test(m[4]));
  if (m = s.match(/(嬰|変)?([ハニホヘトイロ])(長|短)調/)) return f(NOTEL[m[2]], up(m[1]), m[3] === '短'); if (m = s.match(/(올림|내림)?([다라마바사가나])(장|단)조/)) return f(NOTEL[m[2]], up(m[1]), m[3] === '단');
  if (m = s.match(/(?:^|[^\p{L}])(do|re|mi|fa|sol|la|si)(?:\s+(sostenido|bemol))?\s+(mayor|menor)/iu)) return f(NOTEL[m[1].toLowerCase()], up(m[2]), /menor/i.test(m[3])); return null;
}
/* 傳回 { v, e, d, p, r, c, st:[風格], w, n, hit:[看懂的字], no:[要避開的字], cm 明暗矛盾, cp 快慢矛盾, key, bars, bpm, empty } */
function readMood(text) {
  const s = String(text ?? '').slice(0, 2000).normalize('NFKC').replace(/\s+/g, ' ').trim(), play = readPlay(s), s1 = play.s, o = { play, v: 0, e: .5, d: .5, p: 0, r: 0, c: null, st: [], w: 0, n: 0, hit: [], no: [], cm: false, cp: false, empty: !s }; let vp = 0, vn = 0, pf = 0, ps = 0; const J = [];
  for (const [f, re] of MWORD) { const seen = new Set(); for (const m of s1.matchAll(re)) { const w = m[0].toLowerCase(), b = s[m.index - 1] || ''; if (LATN.test(w[0]) && (LATN.test(b) || /\d/.test(b)) || w === '快' && /[愉輕轻暢畅痛爽]/.test(b)) continue; if (seen.has(w)) continue; seen.add(w); const i = m.index; J.push({ i, w: m[0], f, no: NEGB.test(s.slice(Math.max(0, i - 24), i)) || NEGA.test(s.slice(i + m[0].length)) }); } }
  J.sort((a, b) => a.i - b.i || b.w.length - a.w.length); const mj = s.match(/大調|大调|長調|(?:^|[^\p{L}])major|mayor|メジャー|장조/iu), mn = s.match(/小調|小调|短調|(?:^|[^\p{L}])minor|menor|マイナー|단조/iu);
  for (const { w, f, no } of J) {
    const L = no ? o.no : o.hit; if (!L.includes(w)) L.push(w); const k = no ? -.6 : 1; if (f.v) { const x = f.v * k; if (Math.abs(x) >= .5) x > 0 ? vp++ : vn++; o.v += x; } if (f.e) o.e += f.e * k; if (f.d) o.d += f.d * k; if (f.p) { f.p * k > 0 ? pf++ : ps++; o.p += f.p * k; }
    if (no) continue; if (f.r) o.r = f.r; if (f.c) o.c ||= f.c; if (f.s && !o.st.includes(f.s)) o.st.push(f.s); if (f.w) o.w = 1; if (f.n) o.n = 1;
  }
  if (play.low && !o.r) o.r = -1; for (const x of play.sty) if (!o.st.includes(x)) o.st.push(x); if (play.sty.includes('jazz')) { o.c ||= 'sev'; o.w = 1; } for (const x of play.no) if (!o.no.includes(x)) o.no.push(x); if (play.arts.some(a => a.k === 'swing')) o.w = play.arts.some(a => a.k === 'swing' && !a.no) ? 1 : 0;
  { const aw = new Set(play.arts.map(a => a.w.toLowerCase())); o.hit = o.hit.filter(w => !aw.has(w.toLowerCase())); }
  o.cm = vp > 0 && vn > 0; o.cp = pf > 0 && ps > 0; if (o.cp) o.p = 0; o.e = clamp(o.e, .1, 1); o.d = clamp(o.cp ? .5 : o.d, .08, .95);
  o.key = readKey(s); if (!o.key && !!mj !== !!mn) o.mode = mj ? 'major' : 'minor'; const b = s.match(/(\d{1,4})\s*(?:個|个)?\s*(?:小節|小节|마디|bars?(?!\p{L})|measures?|comp[aá]s(?:es)?)/iu), t = s.match(/(\d{2,3})\s*bpm/i); if (b) o.bars = +b[1]; if (t) o.bpm = +t[1]; o.none = !o.empty && !J.length && !play.any && !play.drum && !play.low && !o.key && !o.mode; return o;
}

/* ───── 產生 ───── */
const GSTY = {
  pop: { n: '流行', c: 'tri', b: ['sync', 'pulse', 'arp'] }, ballad: { n: '抒情', c: 'tri', b: ['arp', 'pad', 'sync'] }, jazz: { n: '爵士', c: 'sev', b: ['jazz', 'pad', 'bossa'] }, lofi: { n: 'Lo-fi', c: 'sev', b: ['jazz', 'sync', 'arp'] }, bossa: { n: '拉丁', c: 'sev', b: ['bossa', 'bossa', 'jazz'] },
  rock: { n: '搖滾', c: 'tri', b: ['pulse', 'strum', 'sync'] }, edm: { n: '電子舞曲', c: 'tri', b: ['off', 'sync', 'pulse'] }, folk: { n: '民謠', c: 'tri', b: ['strum', 'arp', 'pulse'] }, class: { n: '古典', c: 'tri', b: ['alb', 'arp', 'pad'] }, cine: { n: '電影配樂', c: 'tri', b: ['pad', 'pulse', 'arp'] }, amb: { n: '氛圍', c: 'air', b: ['pad', 'arp', 'pad'] }, game: { n: '遊戲音樂', c: 'tri', b: ['arp', 'pulse', 'off'] },
};
const GCOMP = { pad: '長音', pulse: '每拍彈奏', sync: '切分節奏', strum: '刷奏', arp: '分解和弦', arp16: '琶音', block: '柱式和弦', finger: '指彈', alb: '阿爾貝蒂低音', off: '反拍', jazz: '爵士伴奏', bossa: '巴薩諾瓦', walz: '圓舞曲' };
/* 和弦進行，數字是第幾級（0 起算）。前面是明亮、後面是憂傷的主音 */
const GPRO = {
  0: { pop: [[0, 4, 5, 3], [5, 3, 0, 4], [3, 4, 2, 5], [0, 5, 3, 4], [0, 2, 3, 4], [0, 4, 5, 2, 3, 0, 3, 4]], jazz: [[1, 4, 0, 5], [2, 5, 1, 4], [0, 5, 1, 4], [3, 2, 1, 0], [0, 3, 2, 5, 1, 4, 0, 4]], folk: [[0, 3, 0, 4], [0, 3, 4, 0], [0, 4, 3, 0], [0, 5, 3, 0]], cine: [[0, 2, 5, 3], [3, 0, 4, 5], [0, 4, 1, 3], [5, 3, 0, 4]] },
  1: { pop: [[0, 5, 2, 6], [0, 3, 6, 2], [0, 5, 3, 4], [0, 6, 5, 6], [0, 2, 6, 3], [5, 6, 0, 0]], jazz: [[0, 3, 6, 2], [0, 5, 3, 4], [3, 6, 2, 5], [0, 3, 6, 2, 5, 3, 4, 0]], folk: [[0, 6, 0, 6], [0, 3, 0, 4], [0, 2, 6, 0]], cine: [[0, 5, 2, 6], [0, 5, 3, 4], [0, 2, 6, 5], [0, 6, 5, 4]] },
}, GPOOL = { jazz: 'jazz', lofi: 'jazz', bossa: 'jazz', folk: 'folk', class: 'folk', cine: 'cine', amb: 'cine' };
const GREL = { major: 5, mixo: 1, minor: 2, dorian: 6 };   // 音階裡相對小調／大調的主音是第幾級
const mulb = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* o.pl 是樂器與奏法（players.js 的 planPlay），沒有寫樂器時是空的，結果和原本相同 */
/* m：readMood 的結果。o：{ key 調性, mel 旋律用的音階, B 每小節的拍數陣列, bpm, what: 'both' | 'ch' | 'me' }。k 是第幾個結果 */
function compose(m, o, seed, k = 0) {
  const pl = o.pl || null, lg = pl?.me?.A.long; if (pl) m = { ...m, d: clamp(m.d - (lg ? .4 : 0) + (pl.me?.N.long ? .1 : 0), .08, .95) };
  const R = mulb(seed), pick = a => a[Math.floor(R() * a.length)], K = o.key, B = o.B, N = B.length, st = m.st.length ? m.st[k % m.st.length] : 'pop', G = GSTY[st], at = []; let len = 0; for (const b of B) { at.push(len); len += b; }
  const isD = !/^(major|mixo)$/.test(K.type), want = m.cm ? k % 2 === (m.v < 0 ? 0 : 1) : m.mode ? m.mode === 'minor' : Math.abs(m.v) < .3 ? isD : m.v < 0, off = want === isD ? 0 : GREL[K.type] ?? 0, dk = want === isD ? isD : GREL[K.type] == null ? isD : want;
  const sp = spellKey(K), T3 = [1, 3, 5], col = m.c || G.c;
  /* 和弦：減三和弦與增三和弦只有爵士類保留 */
  const mk = (d, end) => { let i = (d + off) % 7, t = chOn(K, i, T3); if (!t || /^(dim|aug)$/.test(t.q) && col !== 'sev' || t.q === 'aug') { i = (i + (t?.q === 'aug' ? 2 : 5)) % 7; t = chOn(K, i, T3); } const sh = end && R() < .5 ? [T3] : col === 'sev' ? [pick([[1, 3, 5, 7], [1, 3, 5, 7], [1, 3, 5, 7, 9]]), [1, 3, 5, 7]] : col === 'air' ? [pick([[1, 3, 5, 9], [1, 3, 5, 7], [1, 2, 5], T3])] : R() < .14 ? [pick([[1, 3, 5, 9], [1, 4, 5]])] : [T3]; const c = sh.map(s => chOn(K, i, s)).find(Boolean) || t; return { i, r: crRoot(c.pc, sp), q: c.q, v: 0 }; };
  const pool = GPRO[+dk][GPOOL[st] || 'pop'], A = pool[Math.floor(R() * pool.length + k) % pool.length], A2 = pick(pool), hr = N >= 4 && (st === 'amb' || m.e < .25) && R() < .7 ? 2 : 1, home = N >= 2 && k % 3 !== 2, C = [];
  for (let b = 0; b < N; b += hr) { const j = b / hr, Q = N > 8 && Math.floor(b / 8) % 2 ? A2 : A, last = b + hr >= N, pre = b + 2 * hr >= N; let d = Q[j % Q.length]; if (home && last) d = 0; else if (home && pre && N >= 4) d = dk ? pick([6, 4, 3]) : pick([4, 4, 3]); const w = B.slice(b, b + hr).reduce((x, y) => x + y, 0);
    if (hr === 1 && !last && w >= 4 && w % 2 === 0 && (b % 4 === 3 && col === 'sev' || m.d > .8 && R() < .3)) { C.push({ s: at[b], d: w / 2, ...mk(col === 'sev' ? 1 : d) }, { s: at[b] + w / 2, d: w / 2, ...mk(dk ? 6 : 4) }); } else C.push({ s: at[b], d: w, ...mk(d, last) }); }
  for (let i = C.length - 1; i > 0; i--) if (C[i].r === C[i - 1].r && C[i].q === C[i - 1].q) { C[i - 1].d += C[i].d; C.splice(i, 1); }
  /* 伴奏：低音加上靠近前一個和弦的排列 */
  let bp = B[0] === 3 && /^(class|ballad|folk|pop|cine)$/.test(st) && k !== 1 ? 'walz' : G.b[k % G.b.length]; if (pl) bp = playBp(pl, G.b, k, B[0] === 3); const cn = [], vb = Math.round(66 + m.e * 26), hum = () => Math.round((R() - .5) * 8); let pv = [55, 60, 64];
  const add = (p, s, d, v) => cn.push({ p, s, d, v: clamp(v + hum(), 20, 120) });
  const chAt = b => C.find(x => b >= x.s - EPS && b < x.s + x.d - EPS) || C[C.length - 1], vo = new Map();
  for (const x of C) { let t = CHQ[x.q].t.map(([s]) => (notePc(x.r) + s) % 12); if (t.length > 4) t = t.slice(1); let best = null; for (let lo = 50; lo < 62; lo++) { const V = t.map(pc => lo + ((pc - lo) % 12 + 12) % 12).sort((a, b) => a - b); if (new Set(V).size < V.length) continue; const c = V.reduce((s, p) => s + Math.min(...pv.map(q => Math.abs(q - p))), 0) + Math.abs(V[0] - 55) * .4; if (!best || c < best.c) best = { c, V }; } vo.set(x, best.V); pv = best.V; }
  for (let b = 0; b < N; b++) for (const x of C) {
    const a = Math.max(at[b], x.s), e = Math.min(at[b] + B[b], x.s + x.d), w = e - a; if (w < EPS) continue; const V = vo.get(x), rt = 36 + notePc(x.r), ff = CHQ[x.q].t.find(y => y[1] === 5)?.[0] ?? 7, f5 = rt + ff > 47 ? rt + ff - 12 : rt + ff, hit = (o, d, v = 0) => { if (o < w - EPS) for (const p of V) add(p, a + o, Math.min(d, w - o) * .96, vb + v); }, bs = (o, d, p = rt) => { if (o < w - EPS) { add(p, a + o, Math.min(d, w - o) * .97, vb + 6); if (pl) cn[cn.length - 1].b = 1; } };
    if (bp === 'pad') { if (a > x.s + EPS) continue; for (const p of V) add(p, x.s, x.d * .98, vb - 6); add(rt, x.s, x.d * .98, vb); if (pl) cn[cn.length - 1].b = 1; }
    else if (bp === 'block') { for (let i = 0; i < w; i += 2) { hit(i, 2, i ? -5 : 0); bs(i, 2); } }
    else if (bp === 'arp16') { const S = [...V, ...V.map(p => p + 12)], Q = [...S, ...S.slice(1, -1).reverse()]; for (let i = 0; i * .25 < w - EPS; i++) add(Q[i % Q.length], a + i * .25, Math.min(1, w - i * .25) * .95, vb - (i % 4 ? 9 : 0)); bs(0, w); }
    else if (bp === 'finger') { for (let i = 0; i < w; i++) bs(i, 1, i % 2 ? f5 : rt); const S = [V[V.length - 1], V[1], V[V.length - 1], V[0]]; for (let i = 0; i * .5 < w - EPS; i++) if (i % 4 || !i) add(S[i % 4], a + i * .5, Math.min(1, w - i * .5) * .95, vb - 6 - (i % 2 ? 4 : 0)); }
    else if (bp === 'pulse') { for (let i = 0; i < w; i++) hit(i, .9, i % 2 ? -8 : 0); bs(0, 2); bs(2, w); } else if (bp === 'sync') { hit(0, 1.4, 2); hit(1.5, 1.4, -4); hit(3, w); bs(0, 1.5); bs(1.5, 1.5); bs(3, w); }
    else if (bp === 'strum') { for (const o of [0, 1, 1.5, 2.5, 3, 3.5, 4, 5, 5.5, 6]) hit(o, .5, o % 1 ? -10 : 0); bs(0, 2); bs(2, w, f5); } else if (bp === 'arp') { const S = [...V, V[0] + 12, ...V.slice(1).reverse()]; for (let i = 0; i * .5 < w - EPS; i++) add(S[i % S.length], a + i * .5, Math.min(1, w - i * .5) * .95, vb - (i % 2 ? 8 : 2)); bs(0, w); }
    else if (bp === 'alb') { const S = [V[0], V[V.length - 1], V[1], V[V.length - 1]]; for (let i = 0; i * .5 < w - EPS; i++) add(S[i % 4], a + i * .5, .47, vb - (i % 4 ? 10 : 0)); bs(0, w); } else if (bp === 'off') { for (let i = .5; i < w; i++) hit(i, .4, 2); for (let i = 0; i < w; i++) bs(i, .5); }
    else if (bp === 'jazz') { hit(0, 1.4); hit(w > 3 ? 2.5 : 1.5, 1, -6); bs(0, 2); bs(2, w, f5); } else if (bp === 'bossa') { for (const o of [0, 1.5, 2.5, 3.5, 5]) hit(o, .7, o % 1 ? -6 : 0); bs(0, 1.5); bs(1.5, .5, f5); bs(2, 1.5, f5); bs(3.5, w); }
    else { bs(0, w); for (let i = 1; i < w; i++) hit(i, .85, -6); }
  }
  /* 旋律：四小節一句，第三小節重複第一小節的節奏與走向，句尾拉長再休息 */
  const pent = m.n || o.mel === 'pent', MS = pent ? (K.type === 'major' || K.type === 'mixo' ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10]).filter(x => K7[K.type].includes(x)) : K7[K.type], ms = new Set(MS.map(x => (x + K.root) % 12)), Z = [], pm = pl?.me, ctr = pm ? clamp((pm.t === 'b' ? 43 : 73) + m.r * 7, Math.min(pm.lo + 8, (pm.lo + pm.hi) / 2), Math.max(pm.hi - 7, (pm.lo + pm.hi) / 2)) : 73 + m.r * 7; for (let p = pm ? pm.lo : 40; p < (pm ? pm.hi + 1 : 108); p++) if (ms.has(p % 12) && Math.abs(p - ctr) <= 10) Z.push(p);
  const npb = clamp((1 + m.d * 2.6) * 60 / o.bpm, .4, 2.6), gr = npb > 1.55 && !m.w ? .25 : .5, mn = [], RH = {}; const rhy = (w, end, half) => {
    const lim = end ? Math.max(1, Math.min(w - 1, Math.ceil(w * .6))) : half ? w - .5 : w, S = []; for (let s = 0; s < lim - EPS; s += gr) S.push({ s, w: (s === 0 ? 3 : s % 2 === 0 ? 1.6 : s % 1 === 0 ? 1.1 : s % .5 === 0 ? .7 : .22) * (.4 + R()) * (pl?.me?.A.sync && s % 1 !== 0 ? 2.6 : pl?.me?.N.sync && s % 1 !== 0 ? .2 : 1) }); let n = clamp(Math.round(npb * lim + (R() - .5)), 1, S.length); if (end) n = Math.max(1, Math.round(n * .75)); return S.sort((x, y) => y.w - x.w).slice(0, n).map(x => x.s).sort((x, y) => x - y).map((s, i, L) => ({ s, d: Math.min(end && i === L.length - 1 ? w - s - 1 : (L[i + 1] ?? (half ? w - .5 : w)) - s, 3) })).map(x => ({ s: x.s, d: Math.max(gr, x.d) })); };
  let pi = Z.findIndex(p => p >= ctr - 3), lp = 0, mo = null; if (pi < 0) pi = 0;
  for (let b = 0; b < N; b++) {
    const ph = b % 4, end = ph === 3 || b === N - 1, w = B[b], key = [end ? 'e' : ph === 1 ? 'b' : ph === 2 ? 'a' : ph ? 'c' : 'a', w].join(), H = RH[key] && R() < .85 ? RH[key] : RH[key] = rhy(w, end, ph === 1), rep = ph === 2 && mo && mo.w === w && R() < .8, seq = [];
    H.forEach((h, j) => {
      const s = at[b] + h.s, x = chAt(s), pc = new Set(ctPcs(x)), strong = h.s % 1 === 0 && (h.s % 2 === 0 || h.d >= 1) || h.d >= 1, fin = b === N - 1 && j === H.length - 1, tgt = ctr + 5 * Math.sin(Math.PI * Math.min(1, (ph + h.s / w) / 3.4)) - 2 + (Math.floor(b / 4) % 2 ? 2 : 0); let hasC = Z.some((p, i) => Math.abs(i - pi) <= 5 && pc.has(p % 12));
      let q; if (rep && mo.L[j] != null && j) { q = clamp(seq[0] + mo.L[j], 0, Z.length - 1); if ((strong || fin) && !pc.has(Z[q] % 12) && hasC) { const n = [1, -1, 2, -2, 3, -3].find(d => Z[q + d] != null && pc.has(Z[q + d] % 12)); q += n || 0; } }
      else { const W = Z.map((p, i) => { const d = i - pi, ad = Math.abs(d), c = pc.has(p % 12); if (ad > 5) return 0; if ((strong || fin) && hasC && !c) return 0; let y = Math.exp(-ad * (.5 + (1 - m.d) * .15)) * Math.exp(-Math.abs(p - tgt) / 4.5) * (d ? 1 : .2) * (c ? 1 : .75); if (Math.abs(lp) > 2 && d * lp < 0 && ad <= 2) y *= 2.4; if (fin && home && p % 12 === notePc(C[C.length - 1].r)) y *= 6; return y; }); let r = R() * W.reduce((a, c) => a + c, 0); q = W.findIndex(y => (r -= y) <= 0); if (q < 0) q = pi; }
      lp = q - pi; pi = q; seq.push(q); mn.push({ p: Z[q], s, d: h.d * .94, v: clamp(Math.round(80 + m.e * 22 + (h.s === 0 ? 6 : h.s % 1 ? -5 : 0) + hum()), 30, 124) });
    }); if (ph === 0) mo = { w, L: seq.map(q => q - seq[0]) };
  }
  if (m.w) for (const L of [cn, mn]) for (const n of L) { const f = n.s % 1; if (Math.abs(f - .5) < 1e-6) { const e = n.s + n.d; n.s += 1 / 6; n.d = Math.max(.12, e - n.s); } }
  /* 收尾檢查：全部留在範圍內，旋律一次只有一個音 */
  const fix = L => { L.sort((a, b) => a.s - b.s || a.p - b.p); for (const n of L) { n.id = uid(); n.s = +n.s.toFixed(5); n.d = +Math.max(.05, Math.min(n.d, len - n.s)).toFixed(5); } return L; }; let CN = cn, MN = mn, BN = [];
  if (pl) { const sc = K7[K.type].map(x => (x + K.root) % 12), up = (p, d) => { for (let i = 1; i < 5; i++) if (sc.includes((((p + d * i) % 12) + 12) % 12)) return p + d * i; return null; }; ({ cn: CN, mn: MN, bn: BN } = playFit(pl, cn, mn, { len, bpm: o.bpm, up, C })); for (const n of CN) delete n.b; for (const n of BN) delete n.b; fix(BN); }
  fix(CN); fix(MN); MN.forEach((n, i) => { const x = MN[i + 1]; if (x && n.s + n.d > x.s) n.d = +(x.s - n.s).toFixed(5); });
  return { seed, k, len, st, bp, dk, off, C: C.map(({ s, d, r, q, v }) => ({ s, d, r, q, v })), cn: o.what === 'me' ? [] : CN, mn: o.what === 'ch' ? [] : MN, bn: o.what === 'me' ? [] : BN, pl, tonic: crRoot((K.root + K7[K.type][off]) % 12, sp), pent: !!pent };
}

/* ───── 用自己的 AI ─────
   只組出一段文字讓使用者自己複製，織音不會連到任何 AI 服務。貼回來的內容一律當成資料，照固定格式逐項檢查 */
class GenErr extends Error { }
const GAI = { text: 200000, ch: 256, mn: 2000, bars: 64 };
function aiPrompt({ text, key, bars, sig, bpm, what, pl }) {
  const NN = p => ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][p % 12] + (Math.floor(p / 12) - 1), who = x => `${PLAY[x.k].n.en}${x.r === 'me' ? `, MIDI ${x.lo}-${Math.min(96, x.hi)} (${NN(x.lo)}-${NN(Math.min(96, x.hi))})` : ''}${x.mono && x.r === 'me' ? ', one note at a time' : ''}`, art = pl ? [...new Set([pl.ch, pl.me].filter(Boolean).flatMap(x => Object.keys(x.A)))].map(k => ARTS[k].n.en) : [], non = pl ? [...new Set([pl.ch, pl.me].filter(Boolean).flatMap(x => Object.keys(x.N)))].map(k => ARTS[k].n.en) : [];
  return `You are helping write music for a DAW. Reply with ONE JSON object only, no explanation.

Request: ${String(text || '').replace(/\s+/g, ' ').trim().slice(0, 500) || '(no description, choose something pleasant)'}
Key: ${key}. Length: ${bars} bars of ${sig} beats. Tempo: ${bpm} BPM.
Write: ${what === 'ch' ? 'chords only (leave "melody" as [])' : what === 'me' ? 'a melody, plus the chords it is based on' : 'chords and a melody that fits them'}.${pl?.ch ? `\nChords will be played on: ${who(pl.ch)}.` : ''}${pl?.me ? `\nMelody will be played on: ${who(pl.me)}. Write what suits this instrument.` : ''}${art.length ? `\nPlaying style: ${art.join(', ')}.` : ''}${non.length ? `\nAvoid: ${non.join(', ')}.` : ''}

Format:
{"loomtone":1,"bars":${bars},"beatsPerBar":${sig},"chords":[["Am",0,${sig}],["F",${sig},${sig}]],"melody":[[69,0,1,96],[72,1,0.5,88]]}

chords: [name, start beat, length in beats]. Must not overlap. Use names such as C, Am, G7, Fmaj7, Dm7, Bm7b5, Csus4, Cadd9, Edim, C/E.
melody: [MIDI pitch 36-96, start beat, length in beats, velocity 1-127]. One note at a time, with phrases and rests.
Beats start at 0. Everything must end by beat ${bars * sig}.`;
}
function aiRead(src, sig) {
  const bad = m => { throw new GenErr(m); }, s = String(src ?? ''); if (!s.trim()) bad('還沒有貼上內容'); if (s.length > GAI.text) bad('貼上的內容太長'); const a = s.indexOf('{'), z = s.lastIndexOf('}'); if (a < 0 || z < a) bad('找不到 JSON 內容，請貼上 AI 的完整回覆');
  let o; try { o = JSON.parse(s.slice(a, z + 1)); } catch { bad('JSON 格式不完整，請 AI 重新輸出一次'); } if (!o || typeof o !== 'object' || Array.isArray(o) || o.loomtone !== 1) bad('不是織音的格式，請用「複製提示」的內容再問一次');
  const num = Number.isFinite, B = o.bars, S = o.beatsPerBar; if (!Number.isInteger(B) || B < 1 || B > GAI.bars) bad(`小節數必須是 1 到 ${GAI.bars}`); if (S !== sig) bad(`每小節拍數和專案不同，專案是 ${sig} 拍`); const len = B * S;
  const cs = o.chords ?? [], ms = o.melody ?? []; if (!Array.isArray(cs) || !Array.isArray(ms)) bad('和弦或旋律的格式不對'); if (cs.length > GAI.ch) bad(`和弦太多，最多 ${GAI.ch} 個`); if (ms.length > GAI.mn) bad(`音符太多，最多 ${GAI.mn} 個`); if (!cs.length && !ms.length) bad('裡面沒有和弦，也沒有音符');
  const C = cs.map((x, i) => { if (!Array.isArray(x) || x.length < 3) bad(`第 ${i + 1} 個和弦的格式不對`); const c = chParse(x[0]); if (!c) bad(`第 ${i + 1} 個和弦的名稱看不懂`); if (!num(x[1]) || !num(x[2]) || x[1] < 0 || x[2] < CTMIN || x[1] + x[2] > len + 1e-3) bad(`第 ${i + 1} 個和弦的位置或長度超出範圍`); return { s: x[1], d: Math.min(x[2], len - x[1]), ...c }; }).sort((a, b) => a.s - b.s);
  C.forEach((x, i) => { const n = C[i + 1]; if (n && x.s + x.d > n.s + 1e-3) bad('有和弦互相重疊'); });
  const mn = ms.map((x, i) => { if (!Array.isArray(x) || x.length < 3) bad(`第 ${i + 1} 個音符的格式不對`); const [p, b, d, v = 90] = x; if (!Number.isInteger(p) || p < 21 || p > 108) bad(`第 ${i + 1} 個音符的音高超出範圍`); if (!num(b) || !num(d) || b < 0 || d < .03 || b + d > len + 1e-3) bad(`第 ${i + 1} 個音符的位置或長度超出範圍`); if (!num(v) || v < 1 || v > 127) bad(`第 ${i + 1} 個音符的力度超出範圍`); return { id: uid(), p, s: b, d: Math.min(d, len - b), v: Math.round(v) }; }).sort((a, b) => a.s - b.s);
  return { ai: true, len, bars: B, C, mn, cn: C.length ? crNotes(C.map(x => ({ ...x, g: [x.s] })), { low: true, beat: false }) : [] };
}
