'use strict';
/* 音色、節奏與樂句素材，以及開啟時的示範歌曲 */
const COLORS = ['#ff9f7a', '#ffc85c', '#e6e35a', '#b4dc5e', '#6fd49a', '#5fd3cf', '#6dbdf5', '#8fa4ff', '#bd97ff', '#f190dc', '#f5829b', '#c9beb0'];
const PADS = [['kick', '大鼓'], ['rim', '鼓邊'], ['snare', '小鼓'], ['clap', '拍手'], ['snare', '小鼓 2'], ['tom', '低筒鼓'], ['hat', '閉鈸'], ['shaker', '沙鈴'], ['tom', '中筒鼓'], ['cow', '牛鈴'], ['open', '開鈸'], ['tom', '高筒鼓'], ['rim', '木魚'], ['crash', '碎音鈸'], ['shaker', '手搖鈴'], ['ride', '疊音鈸']];
const kit = (o = {}, trim = 0) => PADS.map(([s, n], i) => { const b = { 4: { tu: 3, de: .7 }, 5: { tu: -3 }, 8: { tu: 2 }, 11: { tu: 7 }, 12: { tu: 5, de: 1.4 }, 14: { tu: 4, de: .6 } }[i] || {}, x = { ...(o['*'] || {}), ...(o[i] || {}) }; return { s: x.s || s, n: x.n || (x.s && x.s !== s ? DNAME.find(d => d[0] === x.s)[1] : n), tu: (b.tu || 0) + (x.tu || 0), de: (b.de || 1) * (x.de || 1), vol: clamp((x.vol ?? -4) + trim, -36, 6), pan: x.pan ?? [0, -.2, 0, .1, 0, -.4, .15, -.25, 0, .3, .15, .4, -.35, -.1, .3, .25][i] }; });
const KITS = {
  '經典電子鼓': () => kit({ 0: { vol: -1 } }),
  '深沉長尾鼓': () => kit({ 0: { tu: -3, de: 2.6, vol: 0 }, 2: { de: .8, tu: -2 }, 6: { de: .7 }, 10: { de: 1.3 } }),
  '硬派舞曲鼓': () => kit({ 0: { tu: 2, de: .8, vol: 0 }, 2: { tu: 2, de: .8 }, 3: { de: 1.3, vol: -2 }, 6: { tu: 2 }, 10: { de: .8, vol: -3 } }),
  '原音鼓組': () => kit({ 0: { s: 'kicka', vol: 1 }, 2: { s: 'snarea', vol: -2 }, 3: { s: 'snarea', tu: 3, de: .7, vol: -5 }, 4: { s: 'snarea', tu: 0, de: 1.2 }, 5: { s: 'conga', tu: -9, de: 1.7, n: '低筒鼓', vol: -1 }, 6: { s: 'hatr', vol: -7 }, 7: { s: 'tamb' }, 8: { s: 'conga', tu: -7, de: 1.5, n: '中筒鼓', vol: -1 }, 10: { de: 1.4, vol: -7 }, 11: { s: 'conga', tu: -8, de: 1.3, n: '高筒鼓', vol: -1 }, 13: { vol: -6 }, 14: { s: 'china', tu: -4, vol: -7 }, 15: { vol: -7 } }, 0),
  '搖滾鼓組': () => kit({ 0: { s: 'kicka', tu: -1, de: 1.3, vol: 3 }, 2: { s: 'snarea', tu: -2, de: 1.5, vol: 1 }, 3: { s: 'gated', vol: -3 }, 4: { s: 'snarea', tu: -1, vol: 0 }, 5: { s: 'taiko', tu: 3, de: .6, n: '低筒鼓' }, 6: { s: 'hatr', tu: -2, de: 1.5, vol: -5 }, 7: { s: 'tamb', vol: -5 }, 8: { s: 'taiko', tu: 6, de: .5, n: '中筒鼓' }, 10: { de: 1.8, tu: -2, vol: -5 }, 11: { s: 'taiko', tu: 5, de: .45, n: '高筒鼓' }, 13: { de: 1.4, vol: -4 }, 14: { s: 'china', tu: -4, vol: -5 }, 15: { vol: -6 } }, 0),
  '爵士刷鼓': () => kit({ 0: { s: 'kicka', tu: 3, de: 1.2, vol: -4 }, 2: { s: 'brush', vol: 0 }, 3: { s: 'brush', tu: 4, de: .5 }, 4: { s: 'brush', tu: -6, de: 2.2 }, 5: { s: 'conga', tu: -7, de: 1.4, n: '低筒鼓', vol: -5 }, 6: { s: 'hatr', tu: 2, de: .7, vol: -10 }, 8: { s: 'conga', tu: -5, de: 1.2, n: '中筒鼓', vol: -5 }, 10: { vol: -11 }, 11: { s: 'conga', tu: -7, n: '高筒鼓', vol: -5 }, 13: { vol: -11, de: 1.4 }, 14: { s: 'snap' }, 15: { de: 1.8, vol: -6 } }, 4),
  '陷阱鼓組': () => kit({ 0: { s: 'sub', vol: 0 }, 1: { tu: 4 }, 2: { tu: 5, de: .7 }, 3: { de: 1.1, vol: -1 }, 4: { s: 'snap', tu: -3 }, 5: { s: 'sub', tu: 8, de: .6, vol: -2 }, 6: { tu: 4, de: .6 }, 7: { s: 'hat', tu: 7, de: .4 }, 8: { s: 'sub', tu: 3, de: .8, vol: -2 }, 10: { de: .7 }, 11: { s: 'zap', tu: -7 }, 14: { s: 'tri', tu: -4, vol: -8 } }, -6),
  '浩室鼓組': () => kit({ 0: { tu: 1, de: 1.1, vol: 1 }, 2: { de: .7, vol: -6 }, 3: { de: 1.5, vol: -1 }, 5: { s: 'conga', tu: -2 }, 6: { tu: 1, de: .8 }, 8: { s: 'conga', tu: 0 }, 9: { s: 'tamb' }, 10: { de: .9, vol: -2 }, 11: { s: 'conga', tu: -2 }, 12: { s: 'clave', tu: -5 } }, -2),
  '合成波鼓組': () => kit({ 0: { tu: 1, de: .9, vol: 1 }, 2: { s: 'gated', de: 1.3, vol: 0 }, 3: { vol: -3, de: 1.4 }, 4: { s: 'gated', tu: 1, de: 1.2 }, 5: { tu: -1, de: 1.8, vol: 0 }, 6: { vol: -6 }, 8: { tu: 0, de: 1.6, vol: 0 }, 11: { tu: -1, de: 1.5, vol: 0 }, 12: { s: 'zap', tu: -5 }, 13: { de: 1.5 } }, -1),
  '工業電子鼓': () => kit({ 0: { s: 'dist', vol: -1 }, 1: { s: 'metal', tu: 5, de: .4 }, 2: { s: 'gated', tu: -4, vol: 0 }, 3: { s: 'metal', de: .7 }, 4: { s: 'dist', tu: 9, de: .5 }, 5: { s: 'dist', tu: -2, de: 1.8, vol: -3 }, 6: { tu: -5, de: .8 }, 7: { s: 'chipn', tu: 12 }, 8: { s: 'metal', tu: -7, de: 1.6 }, 9: { s: 'metal', tu: 9 }, 10: { s: 'china', de: .5 }, 11: { s: 'zap', tu: -7 }, 12: { s: 'metal', tu: 7, de: .3 }, 13: { s: 'china', tu: -3, de: 1.5 } }, -7),
  '八位元鼓組': () => kit({ 0: { s: 'chip', vol: 0 }, 1: { s: 'chip', tu: 24, de: .3 }, 2: { s: 'chipn', tu: 10, de: 1.6, vol: 0 }, 3: { s: 'chipn', tu: 16, de: 1.1 }, 4: { s: 'chipn', tu: 0, de: 2 }, 5: { s: 'chip', tu: 7, de: 1.6 }, 6: { s: 'chipn', tu: 28, de: .3 }, 7: { s: 'chipn', tu: 24, de: .5 }, 8: { s: 'chip', tu: 6, de: 1.5 }, 9: { s: 'zap', tu: 7, de: .6 }, 10: { s: 'chipn', tu: 28, de: 1.8 }, 11: { s: 'chip', tu: 5, de: 1.3 }, 12: { s: 'chip', tu: 24, de: .2 }, 13: { s: 'chipn', tu: 20, de: 6 }, 14: { s: 'chipn', tu: 18, de: .5 }, 15: { s: 'chipn', tu: 26, de: 3 } }, 14),
  '拉丁打擊': () => kit({ 0: { s: 'conga', n: '低康加鼓', tu: -5, de: 1.4, vol: 0 }, 1: { s: 'clave' }, 2: { s: 'slap', vol: -2 }, 3: { vol: -4 }, 4: { s: 'slap', tu: 2 }, 5: { s: 'conga', n: '中康加鼓', tu: 3, vol: -2 }, 6: { s: 'shaker', tu: 2, de: .7 }, 8: { s: 'conga', n: '高康加鼓', tu: 3, vol: -2 }, 10: { s: 'guiro' }, 11: { s: 'conga', n: '悶音康加鼓', tu: 5, de: .6, vol: -2 }, 12: { s: 'block', tu: -5, de: .7 }, 13: { s: 'tri', vol: -8 }, 14: { s: 'tamb' }, 15: { s: 'cow', tu: 7, vol: -7 } }, 1),
  '太鼓群': () => kit({ 0: { s: 'taiko', n: '大太鼓', tu: -4, de: 1.4, vol: 2 }, 1: { s: 'block', tu: -7 }, 2: { s: 'taiko', n: '高太鼓', tu: 5, de: .6, vol: 1 }, 3: { s: 'clave', tu: -9, vol: -5 }, 4: { s: 'taiko', n: '高太鼓 2', tu: 6, de: .5 }, 5: { s: 'taiko', n: '低太鼓', tu: 1, vol: 1 }, 6: { s: 'block', tu: 3, de: .6 }, 8: { s: 'taiko', n: '中太鼓', tu: 2, vol: 0 }, 9: { s: 'metal', tu: 3, de: 2.5, vol: -9 }, 10: { s: 'shaker', de: 2 }, 11: { s: 'taiko', n: '次高太鼓', tu: 3, vol: 0 }, 13: { s: 'china', tu: -7, de: 2, vol: -5 }, 15: { s: 'tri', tu: -9, vol: -8 } }, -2),
  '低傳真小鼓組': () => kit({ '*': { tu: -4, de: .75 }, 0: { tu: 1, de: .9, vol: -1 }, 6: { tu: -7, de: .6, vol: -7 }, 10: { tu: -7, de: .5, vol: -8 } }),
};
const K = (o) => ({ type: 'pluck', p: { ...instDef('pluck'), ...o } }), B = (o) => ({ type: 'bow', p: { ...instDef('bow'), ...o } });
const S = (o) => ({ type: 'synth', p: { ...instDef('synth'), ...o } }), F = (o) => ({ type: 'fm', p: { ...instDef('fm'), ...o } });
const PRESETS = [
  ['貝斯', '圓潤次低音', S({ w1: 'sine', w2: 'triangle', mix: .3, det: 0, cut: 900, a: .004, d: .4, s: .8, r: .08, gain: -2 })],
  ['貝斯', '酸性貝斯', S({ w1: 'sawtooth', mix: 0, cut: 260, res: 15, fe: 3.4, fd: .22, d: .3, s: .4, r: .06, gain: -9 })],
  ['貝斯', '失諧重貝斯', S({ w1: 'sawtooth', w2: 'sawtooth', mix: .5, det: 28, sub: .5, cut: 700, res: 2, fe: 1.4, fd: .4, s: .8, r: .1, gain: -8 })],
  ['貝斯', 'FM 撥貝斯', F({ ra: 1, ix: 4, md: .18, ms: .1, det: 0, cut: 5000, d: .5, s: .5, r: .08, gain: -4 })],
  ['主奏', '超級鋸齒', S({ uni: 5, det: 26, mix: .5, semi: 0, cut: 9000, a: .008, s: .8, r: .35, gain: -10 })],
  ['主奏', '方波主奏', S({ w1: 'square', w2: 'square', mix: .4, semi: 12, det: 8, cut: 3200, res: 3, fe: 1, s: .7, r: .18, gain: -13 })],
  ['主奏', '柔和笛音', S({ w1: 'triangle', w2: 'sine', mix: .4, semi: 12, noi: .06, det: 3, a: .06, cut: 3500, s: .85, r: .25, gain: -5 })],
  ['鍵盤', '電鋼琴', F({ ra: 1, ix: 1.6, md: 1.1, ms: .15, det: 5, cut: 6000, d: 2.2, s: .15, r: .4, gain: -4 })],
  ['鍵盤', '玻璃鐘', F({ ra: 3.5, ix: 3.5, md: 1.4, ms: .05, det: 3, cut: 12000, d: 2.6, s: 0, r: 1.4, gain: -6 })],
  ['鍵盤', '管風琴', S({ w1: 'sine', w2: 'sine', semi: 12, mix: .45, sub: .6, det: 2, cut: 9000, s: 1, d: .1, r: .06, gain: -7 })],
  ['合成器', '合成銅管', S({ uni: 3, det: 14, mix: .5, cut: 700, res: 1.5, fe: 3, fd: .5, a: .03, d: .5, s: .75, r: .2, gain: -6 })],
  ['合成器', '復古多音', S({ w1: 'sawtooth', w2: 'square', mix: .45, det: 12, sub: .3, cut: 1800, res: 2.5, fe: 1.6, fd: .6, a: .006, d: .9, s: .6, r: .4, lr: 4, la: .08, gain: -8 })],
  ['合成器', '共振掃頻', S({ uni: 3, det: 16, mix: .5, cut: 420, res: 11, lr: .22, la: 2.6, a: .02, d: .5, s: .9, r: .7, gain: -9 })],
  ['合成器', '同步硬主音', S({ w1: 'sawtooth', w2: 'square', semi: 19, mix: .55, det: 7, cut: 5200, res: 5, fe: 1.5, fd: .3, s: .8, r: .15, gain: -8 })],
  ['合成器', '未來低音和弦', S({ uni: 5, det: 34, mix: .5, sub: .35, cut: 3400, res: 1, fe: 1.2, fd: .5, a: .02, d: .7, s: .8, r: .3, lr: 6, la: .5, gain: -9 })],
  ['合成器', '八位元方波', S({ w1: 'square', w2: 'square', mix: 0, det: 0, cut: 14000, a: .001, d: .1, s: .8, r: .03, gain: -12 })],
  ['合成器', '玻璃鋪陳', F({ ra: 2, ix: 2.2, md: 2.5, ms: .35, det: 14, cut: 9000, a: .25, d: 2, s: .7, r: 1.6, gain: -14 })],
  ['合成器', '金屬音序', F({ ra: 2.5, ix: 6, md: .12, ms: .08, det: 6, cut: 8000, d: .3, s: .1, r: .2, gain: -9 })],
  ['合成器', '太空雜訊風', S({ w1: 'triangle', w2: 'sine', mix: .4, noi: .8, ft: 'bandpass', cut: 900, res: 6, lr: .1, la: 1.8, a: 1.2, s: .9, r: 2.4, gain: 6 })],
  ['弦樂', '弦樂合奏', B({ uni: 6, det: 15, a: .22, d: .6, s: .85, r: .55, cut: 7000, gain: -10 })],
  ['弦樂', '慢板弦樂', B({ uni: 6, det: 18, a: .9, d: 1, s: .9, r: 1.5, cut: 3800, noi: .1, gain: -10 })],
  ['弦樂', '短弓弦樂', B({ uni: 6, det: 13, a: .012, d: .2, s: .25, r: .16, cut: 8000, noi: .5, vib: 0, gain: 1 })],
  ['弦樂', '震弓弦樂', B({ uni: 6, det: 16, a: .12, d: .5, s: .9, r: .4, cut: 6500, trm: 1, noi: .35, gain: -7 })],
  ['弦樂', '小提琴獨奏', B({ uni: 1, det: 0, vib: 24, vr: 5.8, a: .09, d: .4, s: .88, r: .22, cut: 7500, noi: .22, bd: 1, gain: -10 })],
  ['弦樂', '大提琴獨奏', B({ uni: 1, det: 0, vib: 18, vr: 5, a: .12, d: .5, s: .88, r: .3, cut: 3200, noi: .25, bd: .8, gain: -9 })],
  ['弦樂', '撥奏弦樂', K({ pos: .3, bri: .3, dec: .55, det: 9, cab: 'off', cut: 5200, r: .2, gain: -2 })],
  ['弦樂', '豎琴', K({ pos: .4, bri: .55, dec: 3.2, cab: 'off', cut: 7000, r: .9, gain: 2 })],
  ['吉他', '清音電吉他', K({ pos: .16, bri: .78, dec: 5, cut: 9000, r: .12, gain: 1 })],
  ['吉他', '合唱清音', K({ pos: .12, bri: .85, dec: 5, det: 13, cut: 11000, r: .2, gain: -2 })],
  ['吉他', '微破音', K({ pos: .14, bri: .8, dec: 6, drv: .38, cut: 9000, r: .1, gain: -9 })],
  ['吉他', '重破音節奏', K({ pos: .1, bri: .85, dec: 8, drv: .82, cut: 9000, r: .06, gain: -14 })],
  ['吉他', '悶音破音', K({ pos: .08, bri: .42, dec: .5, drv: .78, cut: 5500, r: .05, gain: -12 })],
  ['吉他', '主奏破音', K({ pos: .2, bri: .75, dec: 14, drv: .9, vib: 22, cut: 7000, r: .14, gain: -14 })],
  ['吉他', '悶音清音', K({ pos: .1, bri: .5, dec: .45, cut: 6000, r: .06, gain: 0 })],
  ['吉他', '爵士吉他', K({ pos: .34, bri: .45, dec: 3.5, cut: 2200, r: .12, gain: 2 })],
  ['吉他', '木吉他', K({ pos: .18, bri: .82, dec: 3, cab: 'off', cut: 11000, r: .18, gain: 3 })],
  ['鍵盤', '平台鋼琴', K({ md: 'ham', pos: .12, bri: .62, dec: 9, det: 2, cab: 'off', cut: 14000, r: .25, gain: -2 })],
  ['鍵盤', '柔音鋼琴', K({ md: 'ham', pos: .12, bri: .25, dec: 7, det: 2, cab: 'off', cut: 3200, r: .3, gain: -2 })],
  ['鍵盤', '酒吧鋼琴', K({ md: 'ham', pos: .1, bri: .8, dec: 6, det: 19, cab: 'off', cut: 14000, r: .15, gain: 0 })],
  ['鍵盤', '復古電鋼琴', F({ ra: 1, ix: 2.6, md: .5, ms: .22, det: 9, cut: 4200, d: 2.6, s: .12, r: .3, gain: -7 })],
  ['鍵盤', '數位電鋼琴', F({ ra: 7, ix: 1.1, md: .35, ms: .08, det: 7, cut: 11000, d: 2.4, s: .15, r: .5, gain: -8 })],
  ['鍵盤', '放克電古鋼琴', K({ pos: .06, bri: .9, dec: 1.6, drv: .2, cab: 'off', cut: 7500, r: .04, gain: 3 })],
  ['鍵盤', '大鍵琴', K({ pos: .08, bri: .97, dec: 2.6, det: 5, cab: 'off', cut: 16000, r: .09, gain: 2 })],
  ['鍵盤', '搖滾管風琴', S({ w1: 'sine', w2: 'square', semi: 12, mix: .22, sub: .8, det: 5, cut: 4200, res: 1, s: 1, d: .1, r: .05, lr: 6.4, la: .12, gain: -13 })],
  ['鍵盤', '教堂管風琴', S({ w1: 'triangle', w2: 'sawtooth', semi: 12, mix: .3, sub: .8, uni: 3, det: 6, cut: 5200, a: .07, s: 1, r: .5, gain: -15 })],
  ['鍵盤', '鋼片琴', F({ ra: 4, ix: .8, md: .3, ms: .05, det: 2, cut: 12000, d: 1.6, s: 0, r: .9, gain: -9 })],
  ['撥弦', '短促撥弦', S({ w1: 'sawtooth', w2: 'square', mix: .4, det: 9, cut: 600, res: 4, fe: 3.2, fd: .16, d: .28, s: 0, r: .22, gain: -7 })],
  ['撥弦', '馬林巴', F({ ra: 4, ix: 1.4, md: .08, ms: 0, det: 0, d: .5, s: 0, r: .3, cut: 9000, gain: -2 })],
  ['鋪底', '溫暖鋪底', S({ uni: 3, det: 18, mix: .5, cut: 1400, res: .6, a: .7, d: 1.5, s: .85, r: 1.6, lr: .18, la: .5, gain: -12 })],
  ['鋪底', '空氣合唱', S({ w1: 'triangle', w2: 'sawtooth', mix: .25, noi: .12, uni: 3, det: 22, cut: 2600, a: 1, s: .9, r: 2.2, lr: .12, la: .7, gain: -10 })],
  ['鋪底', '舞曲和弦', S({ uni: 3, det: 20, mix: .5, sub: .25, cut: 900, res: 2, fe: 2.4, fd: .35, a: .004, d: .5, s: .35, r: .25, gain: -11 })],
].map(([c, n, i]) => ({ kind: 'inst', cat: c, n, make: () => structuredClone(i) }));
for (const k of Object.keys(KITS).reverse()) PRESETS.unshift({ kind: 'inst', cat: '鼓組', n: k, make: () => ({ type: 'drum', pads: KITS[k](), kit: k }) });
for (const k in LIB) PRESETS.push({ kind: 'inst', cat: LIB[k].cat, n: LIB[k].n, make: () => ({ type: 'multi', lib: k, p: { ...instDef('multi'), a: .002, s: 1, r: LIB[k].r, gain: 4 } }) });
/* 實錄鼓組：'c' 會切斷同組的 'o'（開鈸） */
const smpKit = str => str.trim().split(/\s+/).map((x, i) => { const [id, vol, tu, ch, de, n] = x.split(','); return { s: 'smp', smp: 'cc0:' + id, n: n || HIT['cc0:' + id].n.replace('實錄', ''), tu: +tu || 0, de: +de || 1, vol: vol ? +vol : -4, pan: [0, -.2, 0, .1, 0, -.4, .15, -.25, 0, .3, .15, .4, -.35, -.1, .3, .25][i], ...(ch && { ch }) }; });
/* 每格：編號,音量,移調,開閉鈸組,衰減,名稱 */
const RKITS = {
  '實錄粗獷鼓組': 'rk1,-1 rs3,-5 rs1,-3 fcl,-7 rs2,-4 rt18,-3 rh1,-9,,c ws1,-9 rt15,-3 rn1,-9 rh3,-9,,o rt14,-3 rh2,-9,,o rc1x,-8 rr2,-10 rr1,-10',
  '實錄狂野鼓組': 'uk1,-1 us3,-5 us1,-3 fcl,-7 us2,-3 ut2,-3,-3 uh1,-9,,c wt1,-9 ut2,-3 rn1,-9 uh2,-9,,o ut1,-3 uk2,-2 uc1,-8 rr2,-10 ur1,-10',
  '實錄七零鼓組': 'gk1,-1 gs3,-5 gs1,-3 yb4,-7 gs2,-4 gt3,-3 gh1,-9,,c wt1,-10 gt2,-3 gh4,-10,,c gh3,-9,,o gt1,-3 gh2,-9,,o uc1,-10 wb1x,-7 ur1,-10',
  '實錄怪奇小鼓組': 'uk2,-1 us3,-5 fs2,-3 fcl,-7 fs1,-4 fs9,-3 uh1,-9,,c fs3,-5 fs7,-4 fs8,-5 uh2,-9,,o fs5,-4 fs6,-5 rn1,-9 fs4,-4 rr2,-10',
  '實錄 808 鼓機': 'm8k1,-1 m8r1,-7 m8s1,-4 m8c1,-6 m8s2,-4 m8t1,-4 m8h1,-9,,c m8m1,-9 m8t2,-4 m8b1,-10 m8h2,-10,,o m8t3,-4 m8k3,-2 m8y1,-10 m8g2,-6 m8v1,-9',
  '實錄 909 鼓機': 'm9k1,-1 m9r1,-7 m9s1,-4 m9c1,-6 m9s2,-4 m9t1,-4 m9h1,-9,,c m8m1,-10 m9t2,-4 m9k2,-2 m9h2,-10,,o m9t3,-4 m9k3,-2 m9y1,-10 m8f1,-7 m9y2,-11',
  '實錄 606 鼓機': 'm6k1,-1 m8r1,-7 m6s1,-4 m8f1,-6 m9s2,-5 m6t1,-4 m6h1,-9,,c m8m1,-10 m6t2,-4 m8b1,-11 m6h2,-10,,o m6t3,-4 m8g1,-5 m6y1,-10 m8g2,-5 m8v1,-9',
  '實錄玩具合成鼓': 'p4k,-1 m8v1,-8 p4s,-4 s1c,-6 s9s,-4 bb1,-4 p4h,-9 m8m1,-10 bb2,-5 m8b1,-10 s1y,-11 bb3,-5 s6k,-2 s4k,-2 s14s,-4 m6y1,-10',
  '實錄身體打擊組': 'yb2,-1 yb3,-4 yb4,-4 yb5,-6 yb6,-6 yb1,-3 yb8,-7 we1,-10 yb1,-3,4 yb7,-6 fcl,-6 yb1,-3,8 yb3,-4,4 cl1,-7 yb8,-7,5 yb4,-6,4',
  '實錄中東手鼓組': 'wd1,-1 wv1x,-9 wd2,-4 yb5,-6 wj2,-5 wc3,-4 ws1,-9 wm1,-10 wc1,-4 wc4,-5 wt1,-9 wc2,-4 wj1,-2 sh1,-10 wb2x,-5 wb1x,-5',
  '實錄爵士鼓組': 'vk1,-1 vs4 vs1,-3 cl1,-7 vs2,-4 vt2,-4 vh1,-9,0,c sh1,-9 vt2,-4,4 cw1,-10 vh4,-10,0,o vt1,-4 wb1,-9 vc1,-9 tb1,-9 vr1,-10',
  '實錄管弦打擊組': 'bd2,-1 ss1,-7 cs1,-5 cl1,-7 cs2,-5 tp1,-4 cc3,-11 sl1,-9 tp1,-4,5 av1,-9 cc2,-9 tp2,-4 wb1,-9 cc1,-7 tr1,-11 gg1,-6',
  '實錄拉丁打擊組': 'caj1,-1 cv1,-9 caj2,-4 cl1,-7 cg2,-5 cg3,-4 sh1,-9 sh2,-9 cg1,-4 cw1,-9 cb1,-9 cg4,-4 wb1,-9 gr1,-9 ag2,-9 ag1,-9',
  '實錄世界手鼓組': 'fd1,-1 ld2,-6 db2,-4 cl2,-7 db1,-4 cg3,-4 tr2,-11 sh1,-9 fd2,-4 ag2,-9 tr1,-11 bg1,-4 ld1,-6 cc3,-10 cb1,-9 vb1,-9',
  '實錄搖滾鼓組': 'vk3,0,-1 vs4,-5 vs3,-2 cl1,-7 vs5,-4 vt2,-3,-3 vh1,-8,,c tb2,-9 vt2,-3,2,,,中筒鼓 cw1,-10 vh4,-8,,o vt1,-3 vh3,-8,,o vc1,-6 vh5,-9,,c vr2,-9',
  '實錄放克鼓組': 'vk1,0,2,,.5 vs4,-5 vs1,-2,3,,.6 cl1,-6 vs8,-5,2 vt3,-4 vh1,-7,2,c sh2,-9 vt3,-4,5,,,中筒鼓 cw1,-8,3 vh3,-8,2,o vt1,-4,3,,.6 ag1,-10 vc1,-9,2 tb2,-9 vr2,-10',
  '實錄低傳真嘻哈': 'vk2,0,-3 vs4,-5,-3 vs2,-1,-3 cl2,-6,-2 vs6,-4,-4 vt3,-4,-3 vh2,-7,-2,c sh1,-10,-2 cg2,-6,-3 cv1,-11,-4 vh3,-10,-3,o bg1,-6,-4 wb1,-10,-3 vc2,-11,-4 tr2,-12,-2 vr3,-10,-3',
  '實錄巴薩諾瓦': 'vk2,-1 vs4,-3 vs7,-5 cv1,-8 vs2,-6 cg3,-4 vh5,-8,,c sh1,-8 cg1,-4 ag2,-10 vh3,-12,,o cg4,-4 wb1,-9 vr3,-9 gr1,-10 tr1,-12',
  '實錄史詩電影': 'bd2,0,-3 ld2,-4,-5 cs2,-3,-5 ss1,-6,-4 bd1,-2,-5 tp1,-2,-2 av1,-9,-3 sl1,-10 tp2,-3 br1,-8 x4,-8 fd1,-2,-4 ld1,-5,-5 cc1,-5,-2 x9,-5 x6,-6',
  '實錄金屬工廠': 'bd2,0,2,,.4 ss1,-6 br1,-3,-5 ss1,-5,-5,,,低響板鞭 av1,-7,-5 br1,-4,-12,,,低煞車鼓 tr2,-9,,c rc1,-9 br1,-5,4,,,高煞車鼓 cw1,-7,-7 tr1,-10,-4,o av1,-8,5,,,高鐵砧 fx1,-10 x7,-8 vb1,-9 gg1,-6,-5',
  '實錄行進鼓隊': 'bd1,0,3 vs4,-6 cs2,-2 cl1,-7 cs1,-3 bd1,-2,7,,,中行進大鼓 cc3,-10,,c tb1,-9 bd1,-3,12,,,高行進大鼓 cw1,-9 cc2,-8,,o vs5,-4 wb1,-9 cc1,-6 tb2,-9 y8,-12',
  '實錄木質極簡': 'caj1,-1 cv1,-8 caj2,-3 cl2,-7 ld1,-5 ld2,-4,-4 cb1,-9,,c sh2,-10 ld2,-4,3,,,中木鼓 wb1,-8,-7,,,低木魚 gr1,-10,,o ld1,-4,5,,,高音木鼓 wb1,-8 cc3,-11 sh1,-10 cv1,-9,-7,,,低響棒',
};
for (const k in RKITS) PRESETS.push({ kind: 'inst', cat: '鼓組', n: k, make: () => ({ type: 'drum', pads: smpKit(RKITS[k]), kit: k }) });
PRESETS.push({ kind: 'inst', cat: '取樣', n: '空白取樣器', make: () => ({ type: 'sampler', sample: null, p: instDef('sampler') }) });

/* 同分類排在一起，瀏覽器才不會出現重複的標題 */
{ const o = ['鼓組', '貝斯', '鍵盤', '吉他', '弦樂', '管樂', '人聲', '撥弦', '打擊琴', '合成器', '主奏', '鋪底', '取樣']; PRESETS.sort((a, b) => o.indexOf(a.cat) - o.indexOf(b.cat));
  /* 音色多的分類再分一層，比較好找 */
  const SUB = { 鍵盤: [[/電鋼琴|FM 鋼琴/, '電鋼琴'], [/^(?!.*電?古鋼琴).*鋼琴/, '鋼琴'], [/風琴|簧管/, '風琴'], [/./, '其他鍵盤']], 弦樂: [[/撥奏/, '弦樂撥奏'], [/跳弓|顫弓|短弓/, '跳弓與顫弓'], [/獨奏|二胡|拉奏|長音|弓弦琴/, '獨奏弦樂'], [/./, '弦樂合奏']],
    管樂: [[/斷奏/, '管樂斷奏'], [/薩克斯風/, '薩克斯風'], [/小號|長號|法國號|低音號/, '銅管'], [/口琴/, '口琴'], [/直笛|竹笛|曲笛|班蘇里|排笛|陶笛|背簫|風笛|瓶子/, '直笛與民族笛'], [/./, '木管']], 貝斯: [[/^實錄/, '實錄貝斯'], [/./, '合成貝斯']],
    合成器: [[/銅管|號角/, '合成銅管'], [/弦樂|弦群|大提琴/, '合成弦樂'], [/人聲|合唱/, '合成人聲'], [/撥|鐘|叮|琴槌|手碟/, '撥奏與鐘聲'], [/./, '其他合成']] };
  for (const c in SUB) { const L = PRESETS.filter(p => p.cat === c), i = PRESETS.indexOf(L[0]), S = SUB[c].map(x => x[1]); L.forEach(p => p.sub = SUB[c].find(([r]) => r.test(p.n))[1]); PRESETS.splice(i, L.length, ...L.sort((a, b) => S.indexOf(a.sub) - S.indexOf(b.sub))); } }

/* 鼓件：實錄鼓聲、每種合成鼓聲，加上各鼓組調好的版本，可單獨放進打擊墊。sub 是第二層分類 */
const PARTS = (() => {
  const G = [['大鼓', 'kick kicka sub dist chip'], ['小鼓與拍手', 'snare snarea gated brush clap snap rim'], ['鈸', 'hat hatr open ride crash china'], ['筒鼓與手鼓', 'tom taiko conga slap'], ['打擊與特效', '']], sub = s => (G.find(g => g[1].split(' ').includes(s)) || G[4])[0];
  const out = DNAME.map(([s, n]) => ({ kind: 'pad', cat: '鼓件', sub: sub(s), n, pad: { s, tu: 0, de: 1 } })), seen = new Set(out.map(x => [x.pad.s, 0, 1].join())), names = new Set();
  for (const k in KITS) for (const p of KITS[k]()) { const de = +p.de.toFixed(3), id = [p.s, p.tu, de].join(); if (seen.has(id)) continue; seen.add(id); let n = `${k} ${p.n}`, i = 2; while (names.has(n)) n = `${k} ${p.n} ${i++}`; names.add(n); EN.set(n, `${en(k)} ${en(p.n)}${i > 2 ? ' ' + (i - 1) : ''}`); out.push({ kind: 'pad', cat: '鼓件', sub: sub(p.s), n, pad: { s: p.s, tu: p.tu, de } }); }
  const real = ['kick', 'snare', 'cym', 'tom', 'perc'].flatMap((f, i) => [...(HITS[f + 3] || []), ...HITS[f], ...HITS[f + 2]].map(([id, n]) => ({ kind: 'pad', cat: '鼓件', sub: G[i][0], n, pad: { s: 'smp', smp: 'cc0:' + id, tu: 0, de: 1, ...(/^(vh[125]|[rug]h1|gh4|m[689]h1)$/.test(id) ? { ch: 'c' } : /^(vh[34]|rh[23]|uh2|gh[23]|m[689]h2)$/.test(id) ? { ch: 'o' } : {}) } })));
  return G.flatMap(g => [...real, ...out].filter(x => x.sub === g[0]));
})();

/* 'x' 普通、'X' 重音、'o' 輕音，每字一個十六分音符 */
const beat = (rows, rep = 1) => { const out = []; for (const p in rows) { const r = rows[p].replace(/ /g, ''); for (let k = 0; k < rep; k++) [...r].forEach((c, i) => { if (c !== '.') out.push({ p: +p, s: (i + k * r.length) / 4, d: .25, v: { x: 98, X: 120, o: 58 }[c] }); }); } return out; };
const seq = (str, d = .25, v = 100) => str.trim().split(/\s+/).flatMap((x, i) => x === '-' ? [] : [{ p: +x, s: i * d, d, v }]);
const chords = (list, len, rhythm = [[0, 1]], v = 88) => list.flatMap((c, i) => rhythm.flatMap(([s, l]) => c.map(p => ({ p, s: i * len + s * len, d: l * len, v }))));
/* 三連音節奏：每字三分之一拍，一小節 12 字 */
const beat3 = (rows, rep) => beat(rows, rep).map(n => ({ ...n, s: n.s * 4 / 3 }));
/* 旋律：'D5:1' 是音名:拍數，省略拍數就沿用前一個，'-' 是休止。C4 = 60；開頭加 > 是重音 */
const mel = (str, v = 92, gate = .92) => { let s = 0, d = 1; const o = []; for (const w of str.trim().split(/\s+/)) { const m = /^(>?)([A-G])([#b]?)(\d)(?::([\d.]+))?$|^-(?::([\d.]+))?$/.exec(w); d = +(m[5] || m[6] || d); if (m[2]) o.push({ p: 12 * (+m[4] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[2]] + ({ '#': 1, b: -1 }[m[3]] || 0), s, d: d * gate, v: clamp(v + (m[1] ? 18 : s % 1 ? -10 : 0), 1, 127) }); s += d; } return o; };
/* 和弦名稱 → 排列：低音放根音，上方聲部挑離前一個和弦最近的轉位，接起來才順 */
const CQ = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m9: [0, 3, 10, 14], maj9: [0, 4, 11, 14], add9: [0, 2, 4, 7], sus4: [0, 5, 7], sus2: [0, 2, 7], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], 13: [0, 4, 9, 10], 5: [0, 7] };
const voice = (names, root = true) => { let c = 65; return names.trim().split(/\s+/).map(n => { const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(n), pc = (a, b) => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[a] + ({ '#': 1, b: -1 }[b] || 0) + 12) % 12, r = pc(m[1], m[2]), P = [...new Set(CQ[m[3]].map(x => (r + x) % 12))].sort((a, b) => a - b), ref = c; let best = null; for (let k = 0; k < P.length; k++) for (const o of [48, 60]) { const v = P.map((_, i) => o + P[(k + i) % P.length] + (k + i >= P.length ? 12 : 0)), a = v.reduce((x, y) => x + y) / v.length, e = Math.abs(a - ref); if (!best || e < best.e) best = { v, a, e }; } c = best.a * .5 + 65 * .5; const b = m[4] ? pc(m[4], m[5]) : r; return root ? [36 + b + (b < 5 ? 12 : 0), ...best.v] : best.v; }); };
const prog = (names, len = 4, rhythm, v, root) => chords(voice(names, root), len, rhythm, v);
/* 分解和弦：order 是和弦音的順序，7 以上高八度 */
const arpg = (names, len, order, d, v = 86) => voice(names, false).flatMap((c, i) => Array.from({ length: Math.round(len / d) }, (_, k) => { const o = order[k % order.length]; return o < 0 ? null : { p: c[o % 7 % c.length] + (o > 6 ? 12 : 0), s: i * len + k * d, d: d * .92, v: v + (k * d % 1 < .01 ? 14 : 0) }; }).filter(Boolean));
/* 旋律類都是 D 小調／F 大調，彼此可以疊在一起用；標「藍調」「放克」的多了經過音 */
const LOOPS = [
  ['鼓組節奏', '四拍地板', 4, () => beat({ 36: 'X...X...X...X...', 39: '....x.......x...', 42: 'o.o.o.o.o.o.o.o.', 46: '..x...x...x...x.' }), 1],
  ['鼓組節奏', '碎拍', 8, () => beat({ 36: 'X.X.......X.....X.X.......X..x..', 38: '....X..o.o..X..o....X..o.o....X.', 42: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.' }), 1],
  ['鼓組節奏', '慵懶嘻哈', 8, () => beat({ 36: 'X......x..x.....X......x.xx.....', 38: '....X.......X.......X.......X..o', 42: 'x.xox.x.x.xox.xox.xox.x.x.xox.xx' }), 1],
  ['鼓組節奏', '陷阱節奏', 8, () => beat({ 36: 'X.....x...x.....X..x......x.....', 39: '........X...............X.......', 42: 'x.x.x.x.x.xxx.x.x.x.xxxxx.x.x.xo', 46: '..............x.................' }), 1],
  ['鼓組節奏', '搖滾八分', 8, () => beat({ 36: 'X.......X.x.....X.....x.X.......', 38: '....X.......X.......X.......X...', 42: 'X.x.X.x.X.x.X.x.X.x.X.x.X.x.X...', 46: '..............................x.' }), 1],
  ['鼓組節奏', '搖滾副歌', 8, () => beat({ 36: 'X.....x.X.x.....X.....x.X.x...x.', 38: '....X.......X.......X.......X...', 49: 'X...............................', 51: '....X.x.X.x.X.x.X.x.X.x.X.x.X.x.' }), 1],
  ['鼓組節奏', '流行抒情', 8, () => beat({ 36: 'X.......X.......X......xX.......', 37: '....X.......X.......X.......X...', 42: 'x.o.x.o.x.o.x.o.x.o.x.o.x.o.x.oo' }), 1],
  ['鼓組節奏', '放克十六分', 8, () => beat({ 36: 'X.x.......x..x..X.x...x...x.....', 38: '....X..o.o..X..o....X..o.o..X.o.', 42: 'xoxoxoxoxoxoxo..xoxoxoxoxoxoxoxo', 46: '..............x.................' }), 1],
  ['鼓組節奏', '迪斯可', 4, () => beat({ 36: 'X...X...X...X...', 38: '....X.......X...', 42: 'xo..xo..xo..xo..', 46: '..X...X...X...X.', 50: 'o.o.o.o.o.o.o.o.' }), 1],
  ['鼓組節奏', '浩室切分', 8, () => beat({ 36: 'X...X...X...X...X...X...X...X..x', 39: '....X.......X.......X.......X...', 37: '...x..x....x......x..x.....x..x.', 46: '..x...x...x...x...x...x...x...x.', 43: 'oxoxoxoxoxoxoxoxoxoxoxoxoxoxoxox' }), 1],
  ['鼓組節奏', '科技舞曲', 4, () => beat({ 36: 'X...X...X...X...', 42: '..x...x...x...x.', 37: '......x..x....x.', 41: '..o....o..o....o', 39: '............x...' }), 1],
  ['鼓組節奏', '車庫二步', 8, () => beat({ 36: 'X.........x.....X......x..x.....', 38: '....X.......X.......X.......X...', 42: 'x.oxx.o.xo.xx.o.x.oxx.o.xo.xx.ox', 37: '.......x......x........x.....x..' }), 1],
  ['鼓組節奏', '鼓打貝斯', 8, () => beat({ 36: 'X.........X.....X.........X.....', 38: '....X..o....X..o....X..o.o..X...', 51: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.', 42: '.o.o.o.o.o.o.o.o.o.o.o.o.o.o.o.o' }), 1],
  ['鼓組節奏', '半拍重擊', 8, () => beat({ 36: 'X.....x.........X..x......x.....', 38: '........X...............X.......', 42: 'x.x.x.x.x.x.x.x.x.x.x.x.x.xxx.x.', 46: '......................x.........' }), 1],
  ['鼓組節奏', '鑽頭節奏', 8, () => beat({ 36: 'X.....x.....x...X..x......x...x.', 39: '......X.....X.........X.......X.', 42: 'x..x..x.x..x..x.x..x..xxx..x..x.' }), 1],
  ['鼓組節奏', '低傳真搖擺', 8, () => beat({ 36: 'X......xX.......X..x...xX.......', 38: '....X.......X.......X.......X..o', 42: 'x.o.x.o.x.o.x.o.x.o.x.o.x.o.x...', 46: '..............................o.' }), 1],
  ['鼓組節奏', '雷鬼一拍重', 4, () => beat({ 36: '........X.......', 37: '........X.....x.', 42: 'x.o.x.oox.o.x.o.' }), 1],
  ['鼓組節奏', '雷鬼動', 4, () => beat({ 36: 'X...X...X...X...', 38: '...x..x....x..x.', 42: 'o.o.o.o.o.o.o.o.' }), 1],
  ['鼓組節奏', '非洲節拍', 8, () => beat({ 36: 'X.....x...x.....X.....x...x.....', 37: '...x..x.....x......x..x.....x...', 43: 'x.xxx.xxx.xxx.xxx.xxx.xxx.xxx.xx', 47: '..............x............x..x.' }), 1],
  ['鼓組節奏', '巴薩諾瓦鼓', 8, () => beat({ 36: 'X..xX..xX..xX..xX..xX..xX..xX..x', 37: 'x..x..x...x..x..x..x..x...x..x..', 42: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.' }), 1],
  ['鼓組節奏', '森巴', 4, () => beat({ 36: 'x..xX..xx..xX..x', 43: 'XooxXooxXooxXoox', 37: 'x.x..x.x.x.xx.x.', 45: 'x.x.x..x.x.x.x..' }), 1],
  ['鼓組節奏', '爵士搖擺', 8, () => beat3({ 51: 'X..x.xX..x.xX..x.xX..x.x', 42: '...x.....x.....x.....x..', 36: 'o..o..o..o..o..o..o..o.o', 38: '.....o............o.....' }), 1],
  ['鼓組節奏', '藍調慢搖', 8, () => beat3({ 36: 'X.....X.x...X....xX.....', 38: '...X.....X.....X.....X..', 42: 'x.xx.xx.xx.xx.xx.xx.xx.x' }), 1],
  ['鼓組節奏', '六八抒情', 8, () => beat3({ 36: 'X.....x.....X....xx.....', 38: '...X.....X.....X.....X..', 42: 'xooxooxooxooxooxooxooxoo' }), 1],
  ['鼓組節奏', '華爾滋（三拍）', 6, () => beat({ 36: 'X...........X...........', 38: '....o...o.......o...o...', 51: 'x...x.x.x...x...x.x.x...' }), 1],
  ['鼓組節奏', '雙大鼓金屬', 4, () => beat({ 36: 'XxxxXxxxXxxxXxxx', 38: '....X.......X...', 51: 'X...x...X...x...' }), 1],
  ['鼓組節奏', '沙鈴與打擊', 4, () => beat({ 43: 'xoxoxoxoxoxoxoxo', 48: '...x..x....x..x.', 45: '..........x.....' }), 1],
  ['鼓組節奏', '鈴鼓與拍手', 4, () => beat({ 50: 'x.oxx.oxx.oxx.ox', 39: '....X.......X..o' }), 1],
  ['鼓組節奏', '森巴牛鈴層', 4, () => beat({ 45: 'X.xx.x.xX.xx.x.x', 48: '..x..x....x..x..' }), 1],
  ['過門', '小鼓十六分過門', 4, () => beat({ 36: 'X...X...X...X...', 38: 'x.x.x.x.xxxxXXXX' }), 1],
  ['過門', '筒鼓下行過門', 4, () => beat({ 38: 'XxX.............', 47: '....XxX.........', 44: '........XxX.....', 41: '............XxXX', 36: 'X...X...X...X...' }), 1],
  ['過門', '漸密滾奏', 16, () => beat({ 38: 'X...X...X...X...X...X...X...X...X.x.X.x.X.x.X.x.XxxxXxxxXxxxXxxx', 36: 'X...X...X...X...X...X...X...X...X...X...X...X...................' }).map(n => n.p === 38 ? { ...n, v: Math.round(50 + n.s / 16 * 72) } : n), 1],
  ['過門', '三連筒鼓過門', 4, () => beat3({ 38: 'Xxx.........', 47: '...Xxx......', 44: '......Xxx...', 41: '.........XxX', 36: 'X..X..X..X..' }), 1],
  ['過門', '停拍重擊', 4, () => beat({ 36: 'X..X..X.....X...', 38: 'X..X..X.....X.xx', 49: 'X..X..X.........' }), 1],
  ['過門', '四拍預備', 4, () => beat({ 48: 'X...x...x...x...' }), 1],
  ['貝斯線', '八分貝斯線', 16, () => ['38', '34', '41', '36'].flatMap((r, i) => Array.from({ length: 8 }, (_, k) => ({ p: +r + (k === 6 ? 12 : 0), s: i * 4 + k / 2, d: .4, v: k % 2 ? 84 : 104 })))],
  ['貝斯線', '酸性樂句', 4, () => seq('38 38 50 38 41 - 38 48 38 - 50 53 38 41 - 36', .25, 104)],
  ['貝斯線', '長音根音', 16, () => mel('D2:3.5 D2:.5 Bb1:3.5 Bb1:.5 F2:3.5 F2:.5 C2:3 C2:.5 C#2:.5', 98, .96)],
  ['貝斯線', '反拍浩室貝斯', 16, () => ['38', '34', '41', '36'].flatMap((r, i) => [0, 1, 2, 3].map(k => ({ p: +r + (k === 3 ? 12 : 0), s: i * 4 + k + .5, d: .38, v: 104 })))],
  ['貝斯線', '迪斯可八度貝斯', 16, () => ['38', '34', '41', '36'].flatMap((r, i) => Array.from({ length: 8 }, (_, k) => ({ p: +r + (k % 2 ? 12 : 0), s: i * 4 + k / 2, d: .32, v: k % 2 ? 90 : 106 })))],
  ['貝斯線', '放克切分貝斯', 8, () => mel('>D2:.5 D3:.25 - D2 C2 D2:.5 - F2:.25 G2 Ab2 A2 C3:.5 >D2:.5 D3:.25 - D2 C2 D2:.5 - A2:.25 G2 F2 D2 C2:.5', 98, .8)],
  ['貝斯線', '爵士行走貝斯', 16, () => mel('G2:1 Bb2 D3 Db3 C3 Bb2 G2 E2 F2 A2 C3 B2 Bb2 A2 G2 Gb2', 92, .95)],
  ['貝斯線', '雷鬼貝斯', 8, () => mel('-:1 D2:.5 D2 F2 A2 G2 F2 D2:1 - -:.5 C2 D2:.5 -', 104, .85)],
  ['貝斯線', '巴薩諾瓦貝斯', 16, () => ['G2 D3', 'C3 G2', 'F2 C3', 'Bb2 F2'].flatMap((x, i) => { const [a, b] = x.split(' '); return mel(`${a}:1.5 ${b}:.5 ${b}:1.5 ${a}:.5`, 90).map(n => ({ ...n, s: n.s + i * 4 })); })],
  ['貝斯線', '重低滑行', 8, () => mel('D2:1.5 -:.5 D2:.75 F2:.25 -:1 Bb1:1.5 C2:.5 -:1 D2:.5 C2:.5', 108, .98)],
  ['貝斯線', '合成波脈衝', 16, () => ['38', '34', '41', '36'].flatMap((r, i) => Array.from({ length: 16 }, (_, k) => ({ p: +r, s: i * 4 + k / 4, d: .2, v: [108, 74, 88, 74][k % 4] })))],
  ['貝斯線', '搖滾根音五度', 16, () => mel('D2:.5 D2 D2 D2 D2 D2 A2 C3 Bb1 Bb1 Bb1 Bb1 Bb1 Bb1 F2 A2 F2 F2 F2 F2 F2 F2 C3 E2 C2 C2 C2 C2 C2 C2 E2 C#2', 100, .9)],
  ['貝斯線', '藍調搖擺貝斯', 16, () => [['D2', 'F#2', 'A2', 'B2'], ['D2', 'F#2', 'A2', 'C3'], ['G2', 'B2', 'D3', 'E3'], ['D2', 'A2', 'F2', 'C#2']].flatMap((b, i) => b.flatMap((n, k) => { const p = mel(n, 96)[0].p; return [{ p, s: i * 4 + k, d: .6, v: 100 }, { p, s: i * 4 + k + 2 / 3, d: .28, v: 78 }]; }))],
  ['和弦進行', '小調和弦進行', 16, () => chords([[50, 57, 60, 65, 69], [46, 53, 57, 62, 65], [53, 57, 60, 64, 67], [48, 55, 60, 64, 67]], 4)],
  ['和弦進行', '舞曲切分和弦', 4, () => chords([[62, 65, 69, 72]], 4, [[0, .1], [.1875, .1], [.375, .1], [.625, .1], [.8125, .1]], 100)],
  ['和弦進行', '流行四和弦', 16, () => prog('F C Dm Bb')],
  ['和弦進行', '卡農進行', 16, () => prog('F C Dm Am Bb F Bb C', 2)],
  ['和弦進行', '王道進行', 16, () => prog('Bbmaj7 C7 Am7 Dm7')],
  ['和弦進行', '夜色七和弦', 16, () => prog('Dm9 Gm9 Bbmaj7 A7')],
  ['和弦進行', '爵士二五一', 16, () => prog('Gm7 C13 Fmaj9 Dm7')],
  ['和弦進行', '低傳真爵士', 16, () => prog('Bbmaj9 Am7 Gm9 Fmaj7', 4, [[0, .36], [.4375, .1], [.625, .34]], 78)],
  ['和弦進行', '安達魯西亞下行', 16, () => prog('Dm C Bb A')],
  ['和弦進行', '史詩電影', 16, () => prog('Dm Bb F C/E', 4, [[0, .98]], 104)],
  ['和弦進行', '溫暖抒情', 16, () => prog('Fadd9 Am7 Bbmaj7 Csus4')],
  ['和弦進行', '新靈魂', 16, () => prog('Gm9 Am7 Bbmaj9 A7', 4, [[0, .2], [.3125, .14], [.625, .3]], 84)],
  ['和弦進行', '懸疑鋪陳', 16, () => prog('Dm Dm/C Em7b5 A7')],
  ['和弦進行', '浩室鋼琴', 16, () => prog('Dm7 Fadd9 Bbmaj7 C', 4, [[0, .1], [.1875, .1], [.375, .1], [.5625, .1], [.75, .1], [.875, .08]], 104)],
  ['和弦進行', '雷鬼反拍和弦', 16, () => prog('Dm C Bb C', 4, [[.125, .06], [.375, .06], [.625, .06], [.875, .06]], 96, false)],
  ['和弦進行', '放克短切和弦', 8, () => prog('Dm9 G13', 4, [[.125, .04], [.1875, .04], [.375, .04], [.5625, .04], [.6875, .04], [.9375, .04]], 98, false)],
  ['和弦進行', '強力和弦', 16, () => ['D2', 'Bb1', 'F2', 'C2'].flatMap((n, i) => { const p = mel(n)[0].p; return [0, 1, 2, 3, 4, 5, 6, 7].flatMap(k => [p, p + 7, p + 12].map(q => ({ p: q, s: i * 4 + k / 2, d: k % 4 ? .3 : .46, v: k % 4 ? 88 : 112 }))); })],
  ['和弦進行', '藍調十二小節', 48, () => prog('D7 G7 D7 D7 G7 G7 D7 D7 A7 G7 D7 A7', 4, [[0, .3], [.5, .3]], 88)],
  ['旋律樂句', '流行主旋律', 16, () => mel('A4:1 C5:.5 D5:1.5 C5:.5 A4 G4:1.5 E4:.5 G4:1 - F4:1 A4:.5 C5:1.5 A4:.5 G4 F4:1 G4:.5 A4:1.5 -:1')],
  ['旋律樂句', '五聲音階旋律', 16, () => mel('D5:1 C5:.5 A4 G4:1 A4 F4:.5 G4 A4:1 C5 A4 D4 F4:.5 G4 A4:1 C5:.5 A4 G4:.5 F4 D4:2 -:1')],
  ['旋律樂句', '抒情長音', 16, () => mel('F5:3 E5:1 D5:3 C5:1 A4:2 Bb4 C5:3 -:1', 82, .98)],
  ['旋律樂句', '舞曲主奏切分', 16, () => mel('>D5:.75 >D5 >F5:.5 E5:.75 C5 A4:.5 >D5:.75 >D5 >F5:.5 G5:.75 F5 E5:.5 >C5:.75 >C5 >F5:.5 E5:.75 C5 A4:.5 >C5:.75 >E5 >G5:.5 F5:.75 E5 C5:.5', 98, .8)],
  ['旋律樂句', '未來低音切片', 8, () => mel('A5:.5 -:.25 A5 F5:.5 D5 -:.25 F5 A5:.5 C6 A5 -:.25 G5 G5:.5 E5 -:.25 E5 G5:.5 A5 G5:1', 98, .7)],
  ['旋律樂句', '復古電玩旋律', 8, () => mel('D5:.25 F5 A5 D6 C6:.5 A5 Bb5:.25 A5 G5 F5 G5:.5 E5 F5:.25 A5 C6 F6 E6:.5 C6 D6:.25 C6 A5 G5 A5:1', 94, .7)],
  ['旋律樂句', '藍調樂句', 8, () => mel('-:.5 A4 C5 D5 Eb5:.25 D5:.75 C5:.5 A4 C5:.25 A4 G4:.5 F4 D4:1.5 -:1', 94)],
  ['旋律樂句', '爵士即興句', 8, () => mel('G4:.5 Bb4 D5 F5 E5 D5 C5 Bb4 A4 C5 E5 G5 F5:1 C5:.5 A4', 88)],
  ['旋律樂句', '東方小調', 16, () => mel('D5:1.5 E5:.25 F5 E5:1 D5 C#5:1 Bb4:.5 A4 Bb4:1 A4 G4:.5 A4 Bb4 C#5 D5:1 E5:.5 F5 E5:1 C#5 D5:2', 88)],
  ['旋律樂句', '輕快口哨', 8, () => mel('C5:.5 F5 A5 G5:.25 F5 G5:.5 E5 C5:1 D5:.5 F5 Bb5 A5:.25 G5 F5:1 -', 88, .8)],
  ['旋律樂句', '陷阱鐘聲', 8, () => mel('D5:.5 A5 F5 -:.25 E5 D5:.5 Bb4 A4:1 D5:.5 A5 Bb5 -:.25 A5 F5:.5 E5 C#5:1', 86)],
  ['旋律樂句', '問答短句', 8, () => mel('A4:.5 D5 F5:1 E5:.5 D5 -:1 G4:.5 C5 E5:1 D5:.5 C5 -:1')],
  ['旋律樂句', '華爾滋旋律（三拍）', 12, () => mel('A4:1 D5 F5 E5:2 D5:1 C5 Bb4 A4 G4:2 A4:1', 84)],
  ['旋律樂句', '弦樂對旋律', 16, () => mel('A4:2 F4 D4 G4 C5 A4 G4:2.5 E4:1.5', 80, 1)],
  ['琶音', '十六分琶音', 4, () => seq('62 69 74 77 81 77 74 69 62 69 74 77 81 77 74 69', .25, 86)],
  ['琶音', '上行琶音', 16, () => arpg('Dm Bb F C', 4, [0, 1, 2, 7], .25)],
  ['琶音', '上下琶音', 16, () => arpg('Dm7 Bbmaj7 Fmaj7 C7', 4, [0, 1, 2, 3, 7, 3, 2, 1], .25)],
  ['琶音', '鋼琴分解和弦', 16, () => arpg('F C Dm Bb', 4, [0, 1, 2, 1, 7, 2, 1, 2], .5, 80)],
  ['琶音', '吉他指彈', 16, () => ['D3 A3 D4 F4', 'Bb2 F3 Bb3 D4', 'F3 C4 F4 A4', 'C3 G3 C4 E4'].flatMap((c, i) => { const q = c.split(' ').map(n => mel(n)[0].p); return [0, 2, 1, 3, 0, 2, 1, 3].map((k, j) => ({ p: q[k], s: i * 4 + j / 2, d: Math.min(.9, 4 - j / 2), v: k ? 80 : 98 })); })],
  ['琶音', '出神琶音', 16, () => arpg('Dm Bb F C', 4, [0, 2, 7, 1, 2, 7, 8, 2], .25, 88)],
  ['琶音', '三連琶音', 16, () => arpg('Dm Gm Bb A', 4, [0, 1, 2, 7, 2, 1], 1 / 3, 82)],
  ['琶音', '切分音序', 8, () => arpg('Dm7 C', 4, [0, -1, 7, 2, -1, 1, 7, -1], .25, 92)],
  ['琶音', '低音八度音序', 8, () => mel('D3:.25 D4 A3 D3 F3 D4 C4 D3 D3 D4 A3 D3 G3 F3 E3 C3 Bb2 Bb3 F3 Bb2 D3 Bb3 A3 Bb2 C3 C4 G3 C3 E3 C4 Bb3 G3', 92, .75)],
].map(([cat, n, len, f, drum]) => ({ kind: 'loop', cat, n, drum: !!drum, make: () => ({ id: uid(), name: n, len, notes: f() }) }));

/* 內建音訊素材：由引擎即時算出，不需下載 */
const GEN = {
  'gen:break': { n: '復古碎拍 124', beats: 8, bpm: 124, make: c => { const g = G(c, .8), s = biq(c, 'lowpass', 7000); g.connect(s).connect(c.destination); const q = 60 / 124 / 4, P = kit({ '*': { tu: -2 } }); for (const n of beat({ 36: 'X.X.......X.....X.X.......X..x..', 38: '....X..o.o..X..o....X..o.o....X.', 42: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.' })) { const d = P[n.p - 36], i = n.s * 4; DRUM[d.s](c, g, i * q + (i % 2 ? .012 : 0), { tu: Math.pow(2, d.tu / 12), de: d.de }, (n.v / 127) ** 1.6 * .8); } } },
  'gen:riser': { n: '上升音效', beats: 16, bpm: 120, make: c => { const s = c.createBufferSource(), f = biq(c, 'bandpass', 300, 3), g = G(c, 0); s.buffer = noiseBufs(c).noise; s.loop = true; f.frequency.exponentialRampToValueAtTime(9000, 7.9); g.gain.linearRampToValueAtTime(.75, 7.9); g.gain.linearRampToValueAtTime(0, 8); chainN(s, f, g, c.destination); s.start(); const o = osc(c, 'sawtooth', 110), h = G(c, 0); o.frequency.exponentialRampToValueAtTime(880, 7.9); h.gain.linearRampToValueAtTime(.13, 7.9); h.gain.linearRampToValueAtTime(0, 8); chainN(o, h, c.destination); o.start(); } },
  'gen:impact': { n: '低頻衝擊', beats: 8, bpm: 120, make: c => { const g = G(c, .8); g.connect(c.destination); DRUM.kick(c, g, 0, { tu: .75, de: 5 }, 1); DRUM.crash(c, g, 0, { tu: .8, de: 1.6 }, .9); } },
  'gen:vinyl': { n: '黑膠雜訊', beats: 16, bpm: 120, make: c => { const b = c.createBuffer(1, 8 * c.sampleRate, c.sampleRate), d = b.getChannelData(0); let s = 99, l = 0; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; const r = s / 2147483647; l += ((r * 2 - 1) * .05 - l) * .3; d[i] = l + (r > .9998 ? (r - .9999) * 4000 : 0); } const n = c.createBufferSource(), f = biq(c, 'highpass', 300, .5); n.buffer = b; chainN(n, f, c.destination); n.start(); } },
};
const AUDIO = Object.entries(GEN).map(([id, g]) => ({ kind: 'audio', cat: '內建素材', n: g.n, id, beats: g.beats }));
for (const f of ['fxa', 'fxb']) for (const [id, n, , , len] of HITS[f]) AUDIO.push({ kind: 'audio', cat: '無版權音效', n, id: 'cc0:' + id, dur: len, beats: len * 2 });
/* 內建的音檔（算出來的或 lib/ 裡的），不列入「我的音檔」，也不寫進專案檔 */
const isBuilt = id => !!(GEN[id] || HIT[id]);
async function ensureGen(id) { if (HIT[id]) return loadLib(ctx, HIT[id].f); if (SAMPLES.get(id)?.buf) return; const g = GEN[id]; const c = new OfflineAudioContext(1, Math.round(g.beats * 60 / g.bpm * 44100), 44100); g.make(c); SAMPLES.set(id, { name: g.n, buf: await c.startRendering() }); }
const audioClip = (id, name, beats) => ({ id: uid(), name, len: Math.max(1, Math.round(beats)), sample: id, sb: beats, warp: 'beats', tr: 0, gain: 0 });

/* ───── 專案結構 ───── */
const mkFx = (type, o) => ({ id: uid(), type, on: true, p: { ...fxDef(type), ...o } });
const mkTrack = (type, name, color, inst) => ({ id: uid(), type, name, color, inst: type === 'midi' ? inst || PRESETS.find(p => p.n === '電鋼琴').make() : null, mfx: [], fx: [], vol: -6, pan: 0, mute: false, solo: false, arm: false, sends: [0, 0], clips: [], arr: [], auto: {} });
const mkBus = (name, color, fx) => ({ id: uid(), type: 'bus', name, color, fx, vol: 0, pan: 0, mute: false });
const mkProject = () => ({ v: 1, vr: 2, name: '未命名專案', bpm: 120, sig: 4, swing: 0, quant: '4', recq: .25, scale: { root: 0, type: 'chromatic' }, loop: { on: false, start: 0, end: 16 }, tracks: [], returns: [mkBus('A 殘響', '#c9beb0', [mkFx('reverb', { dec: 3.2, mix: 1 })]), mkBus('B 延遲', '#c9beb0', [mkFx('delay', { mix: 1 })])], master: { ...mkBus('主軌', '#c9beb0', []) }, scenes: Array.from({ length: 8 }, () => ({ name: '' })) });
function emptyProject() { const p = mkProject(), d = mkTrack('midi', '鼓組', COLORS[0], PRESETS.find(x => x.n === '經典電子鼓').make()), m = mkTrack('midi', '電鋼琴', COLORS[6]), a = mkTrack('audio', '音訊', COLORS[3]); m.arm = true; p.tracks = [d, m, a]; p.tracks.forEach(t => t.clips = Array(8).fill(null)); return p; }

function demoProject() {
  const P = mkProject(); Object.assign(P, { name: '示範曲：午夜環島', bpm: 118, swing: .15, scale: { root: 2, type: 'minor' } });
  P.scenes = ['前奏', '主歌', '堆疊', '副歌', '間奏', '尾奏', '', ''].map(name => ({ name }));
  const ps = n => PRESETS.find(p => p.n === n).make(), T = (n, c, i, o) => { const t = mkTrack(i ? 'midi' : 'audio', n, COLORS[c], i ? ps(i) : null); Object.assign(t, o); P.tracks.push(t); return t; };
  const C = (name, len, notes) => ({ id: uid(), name, len, notes });
  const dr = T('鼓組', 0, '硬派舞曲鼓', { vol: -5, sends: [.15, 0], fx: [mkFx('comp', { th: -14, ra: 3, mk: 1 })] });
  const pc = T('打擊', 1, '經典電子鼓', { vol: -13, sends: [.3, .2] });
  const bs = T('貝斯', 4, '失諧重貝斯', { vol: -8, fx: [mkFx('duck', { amt: .6 }), mkFx('eq', { lo: 2, hp: 32 })] });
  const ch = T('和弦', 6, '舞曲和弦', { vol: -10, sends: [.45, .25], fx: [mkFx('duck', { amt: .55 }), mkFx('chorus', { mix: .35 })] });
  const pd = T('鋪底', 8, '溫暖鋪底', { vol: -13, sends: [.5, 0], fx: [mkFx('duck', { amt: .7, rel: .16 })] });
  const ld = T('主奏', 9, '方波主奏', { vol: -14, sends: [.4, .5], arm: true });
  const pl = T('撥弦', 7, '短促撥弦', { vol: -13, sends: [.35, .55] });
  const au = T('音訊', 3, null, { vol: -13, sends: [.1, 0] });
  const CH = [[50, 57, 60, 65, 69], [46, 53, 57, 62, 65], [53, 57, 60, 64, 67], [48, 55, 59, 62, 67]], roots = [38, 34, 41, 36];
  const four = { 36: 'X...X...X...X...', 39: '....x.......x...', 42: 'o.o.o.oxo.o.o.o.', 46: '..x...x...x...x.' };
  const intro = C('大鼓', 4, beat({ 36: 'X...X...X...X...', 42: '..o...o...o...o.' })), verse = C('主節奏', 8, beat({ ...four }, 2).concat(beat({ 42: '............................o.oo' }))), fill = C('堆疊滾奏', 16, beat({ 36: 'X...X...X...X...', 46: '..x...x...x...x.' }, 2).concat(beat({ 36: 'X...X...X...X...X.X.X.X.xxxx....', 38: 'x...x...x...x...x.x.x.x.xxxxXXXX' }).map(n => ({ ...n, s: n.s + 8, v: Math.round(n.v * (.6 + n.s / 20)) })))), full = C('副歌節奏', 8, beat({ ...four, 42: 'xoxoxoxoxoxoxoxo' }, 2).concat(beat({ 49: 'x...............................', 38: '....x.......x.......x.......x.oo' })));
  dr.clips = [intro, verse, fill, full, null, intro, null, null];
  const p1 = C('沙鈴', 4, beat({ 43: 'xoxoxoxoxoxoxoxo' })), p2 = C('沙鈴與木魚', 8, beat({ 43: 'xoxoxoxoxoxoxoxo', 48: '...x..x....x..x.' }, 2).concat(beat({ 45: '..........x...............x..x..' })));
  pc.clips = [null, p1, p2, p2, p1, p1, null, null];
  const bl = (pat, o = 0) => roots.flatMap((r, i) => pat.map(([s, d, k, v]) => ({ p: r + k + o, s: i * 4 + s, d, v })));
  const b1 = C('根音律動', 16, bl([[0, .7, 0, 105], [.75, .4, 0, 85], [1.5, .4, 0, 95], [2.5, .4, 12, 90], [3, .7, 0, 100]])), b2 = C('八度行進', 16, bl([0, 1, 2, 3].flatMap(k => [[k + .5, .3, k % 2 ? 12 : 0, 108], [k + .75, .22, 0, 88]]).concat([[0, .4, 0, 110]])));
  bs.clips = [null, b1, null, b2, null, b1, null, null];
  const hits = [[0, .12], [.1875, .1], [.375, .1], [.625, .14], [.875, .08]];
  const c1 = C('切分和弦', 16, chords(CH.map(c => c.slice(1)), 4, hits, 96)), c2 = C('長和弦', 16, chords(CH.map(c => c.slice(1)), 4, [[0, .95]], 74)); ch.clips = [null, c2, c1, c1, c2, null, null, null];
  const p0 = C('鋪底', 16, chords(CH, 4, [[0, 1]], 80)); pd.clips = [p0, p0, p0, p0, p0, p0, null, null];
  const mel = [[74, 0, 1], [77, 1, .5], [76, 1.5, .5], [72, 2, 1.5], [69, 3.5, .5], [70, 4, 1], [74, 5, .5], [72, 5.5, .5], [69, 6, 1.75], [69, 8, 1], [72, 9, .5], [74, 9.5, 1], [76, 10.5, .5], [77, 11, 1], [79, 12, .75], [77, 12.75, .75], [76, 13.5, .5], [74, 14, 1.75]].map(([p, s, d]) => ({ p, s, d: d * .92, v: s % 1 ? 88 : 104 }));
  const l1 = C('主旋律', 16, mel); ld.clips = [null, null, null, l1, null, null, null, null];
  const ar = CH.flatMap((c, i) => Array.from({ length: 16 }, (_, k) => ({ p: c[[1, 2, 3, 4, 3, 2, 4, 3][k % 8]] + 12, s: i * 4 + k / 4, d: .2, v: k % 4 ? 72 : 98 }))), a1 = C('琶音', 16, ar);
  pl.clips = [a1, null, a1, a1, a1, a1, null, null];
  const v0 = audioClip('gen:vinyl', '黑膠雜訊', 16), r0 = audioClip('gen:riser', '上升音效', 16), k0 = audioClip('gen:break', '復古碎拍', 8); v0.warp = 'raw'; au.clips = [v0, null, r0, k0, v0, null, null, null];
  const plan = [[0, 0, 16], [1, 16, 32], [2, 48, 16], [3, 64, 32], [4, 96, 16], [2, 112, 16], [3, 128, 32], [5, 160, 16]];
  for (const [sc, st, len] of plan) for (const t of P.tracks) if (t.clips[sc]) t.arr.push({ id: uid(), start: st, len, off: 0, clip: structuredClone(t.clips[sc]) });
  ch.auto = { cut: [{ t: 16, v: .3 }, { t: 48, v: .42 }, { t: 64, v: .66 }, { t: 96, v: .66 }, { t: 112, v: .34 }, { t: 128, v: .7 }, { t: 160, v: .5 }] }; pd.auto = { vol: [{ t: 0, v: 0 }, { t: 12, v: .519 }, { t: 160, v: .519 }, { t: 176, v: .083 }] };
  P.loop = { on: false, start: 64, end: 96 };
  P.tracks.forEach(t => t.clips = t.clips.map(c => c && structuredClone({ ...c, id: uid() })));
  P.demo = true; return P;
}
/* 第二首示範曲：日式搖滾。D 大調，最後的副歌升一個全音。破音吉他用實錄音色，每個音分開錄，疊成和弦也不會互相干擾 */
function rockProject() {
  const P = mkProject(); Object.assign(P, { name: '示範曲：黎明前的月台', bpm: 184, scale: { root: 2, type: 'major' } });
  const S = [['前奏', 8], ['主歌', 16], ['導歌', 8], ['副歌', 16], ['間奏', 8], ['橋段', 8], ['大副歌', 16], ['尾奏', 8]]; P.scenes = S.map(([name]) => ({ name }));
  const T = (n, c, i, o) => { const t = mkTrack('midi', n, COLORS[c], PRESETS.find(p => p.n === i).make()); Object.assign(t, o); P.tracks.push(t); return t; };
  const dr = T('鼓組', 0, '實錄搖滾鼓組', { vol: -8.5, sends: [.12, 0], fx: [mkFx('comp', { th: -14, ra: 3, mk: 1 })] });
  const bs = T('貝斯', 4, '實錄六弦貝斯 撥片', { vol: -1, fx: [mkFx('eq', { hp: 38, mid: 2, mf: 900 })] });
  const gl = T('節奏吉他 左', 1, '實錄電吉他 重破音', { vol: -5, pan: -.7, sends: [.06, 0], fx: [mkFx('eq', { hp: 95 })] });
  const gr = T('節奏吉他 右', 2, '實錄電吉他 微破音', { vol: -6.5, pan: .7, sends: [.06, 0], fx: [mkFx('eq', { hp: 95 })] });
  const ga = T('分散和弦吉他', 7, '實錄電吉他 晶亮', { vol: -4.5, pan: .3, sends: [.3, .25] });
  const ld = T('主奏吉他', 9, '實錄電吉他 重破音', { vol: 1, sends: [.28, .22], fx: [mkFx('eq', { hp: 180, mid: 2, mf: 1600 })], arm: true });
  const pn = T('鋼琴', 6, '實錄平台鋼琴', { vol: -7, pan: -.2, sends: [.25, 0] });
  const st = T('弦樂', 8, '實錄小提琴群', { vol: -4, sends: [.45, 0] });
  /* 每個小節一個和弦：[吉他根音, 高把位和弦] */
  const X = { G: [43, [59, 62, 67]], A: [45, [57, 61, 64]], Fm: [42, [57, 61, 66]], Bm: [47, [59, 62, 66]], D: [50, [57, 62, 66]], Em: [40, [59, 64, 67]], B: [47, [59, 63, 66]], E: [40, [59, 64, 68]] };
  const V = 'Bm G D A Bm G D A Bm G D A Bm G Em A', C = 'G A Fm Bm G A D D G A Fm Bm Em A D D', pr = [
    'Bm G D A Bm G A A', V, 'Em Fm G A Em Fm G A', C, 'G A Fm Bm G A Bm A', 'G A Fm Bm G A Bm B', C, 'G A Fm Bm G A D D'].map(s => s.split(' ')), up = [0, 0, 0, 0, 0, 0, 2, 2];
  const clip = (t, i, name, N) => { t.clips[i] = { id: uid(), name, len: S[i][1] * 4, notes: N.filter(n => n.s < S[i][1] * 4 - .01).map(n => ({ ...n, p: t === dr ? n.p : n.p + up[i] })) }; }; for (const t of P.tracks) t.clips = Array(8).fill(null);
  const bars = (i, f) => pr[i].flatMap((c, k) => f(X[c], k, pr[i].length, c).map(([p, s, d, v]) => ({ p, s: k * 4 + s, d, v })));

  /* 鼓：主歌踩鈸八分、導歌四拍大鼓配反拍開鈸、副歌開鈸推進，每八小節一個過門 */
  const g = o => beat(o).map(n => [n.p, n.s, n.d, n.v]), hit = [[49, 0, .25, 118]], F1 = g({ 36: 'X...X...........', 38: 'X.xxX...X.x.XXXX', 47: '......xx........', 41: '..........xx....' }), F2 = g({ 36: 'X.......X.......', 38: 'XxxxXxxx........', 47: '........XX......', 44: '..........XX....', 41: '............XXXX' });
  const ver = [g({ 36: 'X.....x.X.......', 38: '....X.......X..o', 42: 'x.o.x.o.x.o.x.o.' }), g({ 36: 'X.x...x...X.....', 38: '....X.......X...', 42: 'x.o.x.o.x.o.x.o.' })], pre = g({ 36: 'X...X...X...X...', 38: '....X.......X...', 46: '..x...x...x...x.' }), cho = [g({ 36: 'X.....x.X.x.....', 38: '....X.......X...', 46: 'x...x...x...x...' }), g({ 36: 'X..x..x...X...x.', 38: '....X.......X...', 46: 'x...x...x...x...' })];
  const drum = (i, name, A, fill = F1, acc = 4) => clip(dr, i, name, bars(i, (_, k, n) => (k % 8 === 7 ? (k === n - 1 ? fill : F1) : A[k % A.length]).concat(k % acc ? [] : hit)));
  drum(0, '前奏鼓', cho, F2); drum(1, '主歌節奏', ver, F1, 8); drum(2, '四拍推進', [pre], F2); drum(3, '副歌節奏', cho, F2); drum(4, '間奏鼓', cho, F2); drum(6, '大副歌節奏', cho, F2, 2);
  clip(dr, 5, '橋段鼓', bars(5, (_, k) => k < 4 ? k ? [] : hit : k < 6 ? g({ 36: 'X...X...X...X...' }) : k < 7 ? g({ 36: 'X...X...X...X...', 38: 'x.x.x.x.x.x.x.x.' }) : g({ 36: 'X...X...X...X...', 38: 'xxxxxxxxXXXXXXXX' })));
  clip(dr, 7, '尾奏鼓', bars(7, (_, k) => k < 6 ? cho[k % 2].concat(k % 2 ? [] : hit) : k < 7 ? hit.concat([[36, 0, .25, 120]]) : []));

  /* 貝斯：八分音符撥根音，最後兩個音走向下一個和弦 */
  const low = r => r > 45 ? r - 12 : r - 12, nx = (i, k) => low(X[pr[i][(k + 1) % pr[i].length]][0]), bass = (i, name, soft) => clip(bs, i, name, bars(i, ([r], k) => Array.from({ length: 8 }, (_, e) => { const b = low(r), n = nx(i, k); return [e === 6 ? b + 7 : e === 7 ? n + (n > b ? -2 : 2) : e === 3 && !soft ? b + 12 : b, e / 2, .44, e % 2 ? 88 : 106]; })));
  const dia = p => { const M = [1, 2, 4, 6, 7, 9, 11]; return M.includes(p % 12) ? p : p - 1; }; bass(0, '八分根音'); bass(1, '主歌貝斯', 1); bass(2, '推進貝斯', 1); bass(3, '副歌貝斯'); bass(4, '間奏貝斯'); bass(6, '大副歌貝斯');
  clip(bs, 5, '橋段貝斯', bars(5, ([r], k) => k < 4 ? [[low(r), 0, 3.9, 92]] : Array.from({ length: 8 }, (_, e) => [low(r), e / 2, .44, 80 + k * 4]))); clip(bs, 7, '尾奏貝斯', bars(7, ([r], k) => k < 6 ? Array.from({ length: 8 }, (_, e) => [low(r), e / 2, .44, e % 2 ? 90 : 106]) : k < 7 ? [[low(r), 0, 7.8, 110]] : []));
  for (const c of bs.clips) if (c) { const i = bs.clips.indexOf(c); for (const n of c.notes) if (!(up[i] === 0 && i === 5)) n.p = dia(n.p - up[i]) + up[i]; }

  /* 兩把節奏吉他：左邊強力和弦刷八分，右邊反拍切音。空拍讓鼓透出來 */
  const pw = (r, s, d, v) => [[r, s, d, v], [r + 7, s, d, v - 6]], chug = ([r]) => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(e => pw(r, e / 2, e % 4 === 0 ? .48 : .36, e % 4 === 0 ? 108 : 84)), sync = ([r]) => [[0, .7], [.75, .7], [1.5, .45], [2, .7], [2.75, .7], [3.5, .45]].flatMap(([s, d], q) => pw(r, s, d, q % 3 ? 92 : 108)), hold = ([r]) => pw(r, 0, 3.9, 102), off = ([, c]) => [.5, 1.5, 2.5, 3.5].flatMap(s => c.map(p => [p, s, .22, 88])), ring = ([, c]) => [[0, 1.4], [1.5, 1.4], [3, .9]].flatMap(([s, d]) => c.map(p => [p, s, d, 90]));
  clip(gl, 0, '切分刷弦', bars(0, sync)); clip(gl, 1, '主歌長音', bars(1, (x, k) => k < 8 ? [] : hold(x))); clip(gl, 2, '推進刷弦', bars(2, chug)); clip(gl, 3, '副歌刷弦', bars(3, chug)); clip(gl, 4, '間奏切分', bars(4, sync)); clip(gl, 5, '回來的長音', bars(5, (x, k) => k < 6 ? [] : hold(x))); clip(gl, 6, '大副歌刷弦', bars(6, chug)); clip(gl, 7, '尾奏刷弦', bars(7, (x, k) => k < 6 ? sync(x) : k < 7 ? pw(x[0], 0, 7.8, 110) : []));
  clip(gr, 0, '高把位切分', bars(0, ring)); clip(gr, 1, '反拍切音', bars(1, off)); clip(gr, 2, '高把位長音', bars(2, ring)); clip(gr, 3, '副歌高把位', bars(3, ring)); clip(gr, 4, '間奏高把位', bars(4, ring)); clip(gr, 6, '大副歌高把位', bars(6, ring)); clip(gr, 7, '尾奏高把位', bars(7, (x, k) => k < 6 ? ring(x) : k < 7 ? x[1].map(p => [p, 0, 7.8, 100]) : []));
  const arp = ([, c]) => [0, 1, 2, 3, 2, 1, 2, 3].map((q, e) => [q < 3 ? c[q] : c[0] + 12, e / 2, .9, e % 4 ? 72 : 92]); clip(ga, 1, '分散和弦', bars(1, arp)); clip(ga, 2, '導歌分散和弦', bars(2, arp)); clip(ga, 5, '橋段分散和弦', bars(5, arp));
  const stab = ([r, c]) => [[0, .7], [.75, .7], [1.5, .9], [2.5, .45], [3, .9]].flatMap(([s, d], q) => c.map(p => [p + (p < 60 ? 12 : 0), s, d, q ? 78 : 96])).concat([[r, 0, 3.8, 88]]); clip(pn, 0, '前奏鋼琴', bars(0, stab)); clip(pn, 3, '副歌鋼琴', bars(3, stab)); clip(pn, 6, '大副歌鋼琴', bars(6, stab)); clip(pn, 5, '橋段鋼琴', bars(5, ([r, c]) => [[r, 0, 3.9, 84]].concat(c.map(p => [p, 0, 3.8, 74])))); clip(pn, 7, '尾奏鋼琴', bars(7, (x, k) => k < 6 ? stab(x) : k < 7 ? [x[0] - 12, x[0], ...x[1]].map(p => [p, 0, 7.8, 92]) : []));
  const pad = ([, c]) => c.slice(1).map(p => [p + 12, 0, 3.96, 82]); clip(st, 2, '導歌弦樂', bars(2, pad)); clip(st, 3, '副歌弦樂', bars(3, pad)); clip(st, 5, '橋段弦樂', bars(5, (x, k) => k < 2 ? [] : pad(x))); clip(st, 6, '大副歌弦樂', bars(6, pad)); clip(st, 7, '尾奏弦樂', bars(7, (x, k) => k < 6 ? pad(x) : k < 7 ? x[1].map(p => [p + 12, 0, 7.9, 84]) : []));

  /* 旋律：每段寫成「音高:長度」，- 是休止，連起來就是一整段 */
  const mel = (i, name, str) => { let s = 0; const N = []; for (const w of str.trim().split(/\s+/)) { const [p, d] = w.split(':'), l = +d; if (p !== '-') N.push({ p: +p, s, d: l * .95, v: s % 4 === 0 ? 110 : s % 1 ? 92 : 102 }); s += l; } clip(ld, i, name, N); };
  const riff = '78:.5 76:.5 74:.5 76:.5 78:.5 81:.5 78:.5 76:.5 74:.5 71:.5 74:.5 76:.5 78:.5 76:.5 74:.5 71:.5 74:.5 78:.5 81:.5 78:.5 76:.5 74:.5 76:.5 78:.5 76:.5 73:.5 69:.5 73:.5 76:.5 78:.5 76:.5 73:.5';
  mel(0, '前奏樂句', `${riff} 78:.5 76:.5 74:.5 76:.5 78:.5 81:.5 83:1 79:1 78:.5 74:.5 71:1 74:1 76:1.5 73:.5 76:1 81:1 81:3 -:1`);
  const v = '-:.5 71:.5 71:1 69:.5 71:1 73:.5 74:1.5 71:.5 67:1.5 71:.5 69:1 66:.5 69:1 74:.5 73:.5 71:.5', v2 = '-:.5 71:.5 71:1 73:.5 74:1 76:.5 74:1.5 71:.5 74:1.5 76:.5 78:1 76:.5 74:1 73:.5 74:1';
  mel(1, '主歌旋律', `${v} 73:1.5 69:.5 64:1.5 -:.5 ${v} 73:1 74:.5 76:1.5 -:1 ${v2} 76:1.5 73:.5 69:1.5 -:.5 -:.5 71:.5 71:1 73:.5 74:1 76:.5 74:1.5 71:.5 67:1 71:1 71:1.5 74:.5 76:2 76:3 -:1`);
  mel(2, '導歌旋律', '71:2 67:1 71:1 69:2 73:2 74:2 71:1 74:1 76:3 73:1 76:1.5 74:.5 71:2 73:1.5 76:.5 78:2 79:2 78:1 74:1 76:3 -:1');
  const c1 = '74:1 71:.5 74:.5 76:1 78:1 76:1.5 73:.5 69:1 76:1 78:1 76:.5 73:1 69:.5 73:1 74:2.5 71:.5 73:1', c2 = '74:1 74:.5 76:.5 78:1 79:1 81:1.5 79:.5 78:1 76:1 78:1.5 76:.5 74:2 -:2.5 69:.5 71:.5 73:.5', c3 = '76:1 79:1 78:.5 76:.5 74:1 76:1 78:.5 76:.5 73:1 69:1 74:4', cho1 = `${c1} ${c2} ${c1} ${c3}`;
  mel(3, '副歌旋律', `${cho1} -:4`); mel(6, '大副歌旋律', `${cho1} 74:.5 76:.5 78:.5 81:.5 83:1 81:1`);
  mel(4, '吉他獨奏', '79:.5 78:.5 74:.5 71:.5 74:.5 78:.5 79:.5 81:.5 81:.5 79:.5 76:.5 73:.5 76:.5 79:.5 81:.5 83:.5 85:.5 81:.5 78:.5 76:.5 78:.5 81:.5 85:.5 81:.5 83:2 81:1 78:1 79:.5 83:.5 81:.5 79:.5 78:.5 74:.5 78:.5 79:.5 81:.5 76:.5 73:.5 76:.5 81:.5 85:.5 83:.5 81:.5 83:.5 86:.5 85:.5 83:.5 81:.5 78:.5 81:.5 83:.5 81:4');
  mel(5, '橋段旋律', '-:16 74:2 78:2 76:2 73:2 74:2 78:2 75:2 78:2'); mel(7, '尾奏旋律', `${c1} 74:1 74:.5 76:.5 78:1 79:1 81:1.5 79:.5 78:1 76:1 74:7.5`);

  let b = 0; P.marks = S.map(([n, L], i) => { const m = { id: uid(), t: b, n }; for (const t of P.tracks) if (t.clips[i]) t.arr.push({ id: uid(), start: b, len: L * 4, off: 0, clip: structuredClone(t.clips[i]) }); b += L * 4; return m; });
  P.loop = { on: false, start: 128, end: 192 }; P.songKey = { root: 2, type: 'major' }; return P;
}
/* ───── 用和弦與旋律文字寫成的示範曲 ─────
   S：[段落名, 小節數, 速度]；pr：每段每小節的和弦；up：每段升幾個半音。
   part(t, i, f) 逐小節呼叫 f(和弦, 小節)，傳回 [音高, 拍, 長度, 力度]；line(t, i, 旋律) 用「音高:長度」，- 是休止 */
function songKit(P, S, pr, up = []) {
  const T = (n, c, i, o = {}, p) => { const t = mkTrack('midi', n, COLORS[c], PRESETS.find(p => p.n === i).make()); Object.assign(t, o); if (p) Object.assign(t.inst.p, p); t.clips = Array(Math.max(8, S.length)).fill(null); P.tracks.push(t); return t; };
  P.scenes = S.map(([name]) => ({ name })); while (P.scenes.length < 8) P.scenes.push({ name: '' });
  const put = (t, i, N) => { const L = S[i][1] * 4, c = t.clips[i] ||= { id: uid(), name: S[i][0], len: L, notes: [] }; for (const n of N) if (n.s < L - .01) c.notes.push({ p: n.p + (t.inst.type === 'drum' ? 0 : up[i] || 0), s: n.s, d: Math.min(n.d, L - n.s), v: clamp(Math.round(n.v), 1, 127) }); c.notes.sort((a, b) => a.s - b.s || a.p - b.p); };
  const part = (t, i, f) => put(t, i, pr[i].flatMap((c, k) => f(c, k).map(([p, s, d, v]) => ({ p, s: k * 4 + s, d, v }))));
  /* 力度跟著旋律起伏：高音與強拍稍重 */
  const line = (t, i, str, { v = 96, o = 0, at = 0, leg = .97 } = {}) => { let s = at * 4; const N = []; for (const w of str.trim().split(/\s+/)) { const [p, d] = w.split(':'); if (p !== '-') N.push({ p: +p + o, s, d: d * leg, v: v + (s % 4 === 0 ? 6 : s % 1 ? -6 : 0) }); s += +d; } const m = N.reduce((a, n) => a + n.p, 0) / N.length; for (const n of N) n.v += (n.p - m) * .8; put(t, i, N); };
  const done = () => { let b = 0; P.marks = S.map(([n, L, bpm], i) => { const m = { id: uid(), t: b, n, ...(bpm && { bpm }) }; for (const t of P.tracks) if (t.clips[i]) t.arr.push({ id: uid(), start: b, len: L * 4, off: 0, clip: structuredClone(t.clips[i]) }); b += L * 4; return m; }); return P; };
  return { T, part, line, put, done };
}
/* 和弦名稱 → 根音與組成音；up(c, lo, n) 從 lo 往上取 n 個和弦音 */
const SGQ = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], dim: [0, 3, 6], h7: [0, 3, 6, 10], sus: [0, 5, 7], add9: [0, 2, 4, 7] };
const sgCh = x => { const [a, b] = x.split('/'), rt = s => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[s[0]] + (s[1] === 'b' ? -1 : s[1] === '#' ? 1 : 0), k = /^.[b#]?/.exec(a)[0], r = (rt(k) + 12) % 12; return { r, b: b ? (rt(b) + 12) % 12 : r, q: SGQ[a.slice(k.length)].map(i => (r + i) % 12) }; };
const sgUp = (c, lo, n) => { const o = []; for (let p = lo; o.length < n; p++) if (c.q.includes(p % 12)) o.push(p); return o; }, sgLow = (pc, lo) => lo + ((pc - lo) % 12 + 12) % 12;

/* 第三首：交響樂。C 小調開始，最後轉成 C 大調；每段有自己的速度 */
function symphonyProject() {
  const P = mkProject(); Object.assign(P, { name: '示範曲：群山與長風', bpm: 132, scale: { root: 0, type: 'minor' } });
  const S = [['序奏', 8, 72], ['第一主題', 16, 132], ['過渡', 8, 124], ['第二主題', 16, 92], ['發展', 16, 132], ['再現', 16, 134], ['尾聲', 12, 108]], pr = [
    'Cm Cm Ab Ab Fm Fm G G7', 'Cm Cm Ab Bb Cm Fm G G7 Cm Eb Ab Bb Ab G Cm Cm', 'Ab Fm Bb Gm Ab Fm Bb Bb7', 'Eb Gm Ab Bb Cm Ab Fm Bb Eb Gm Ab Abm Eb/Bb Bb7 Eb G', 'Cm Cm Fm Fm Bbm Bbm Eb Eb Ab Ab Dh7 Dh7 G G7 G7 G', 'Cm Cm Ab Bb Cm Fm G G7 Cm Eb Ab Bb Ab Bb C C', 'C Em F G Am F Ab Bb C F C C'].map(s => s.split(' ').map(sgCh));
  const { T, part, line, done } = songKit(P, S, pr), hall = (a, o) => ({ sends: [a, 0], ...o });
  const v1 = T('第一小提琴', 9, '實錄小提琴群', hall(.42, { vol: -1, pan: -.4, arm: true }), { st: .03 }), v2 = T('第二小提琴', 8, '實錄小提琴群', hall(.38, { vol: -2, pan: -.2 }), { st: .035, r: .25 }), va = T('中提琴', 7, '實錄中提琴群', hall(.36, { vol: -5, pan: .15 }), { st: .03, r: .25 });
  const vc = T('大提琴', 6, '實錄大提琴群', hall(.36, { vol: -4, pan: .35 }), { st: .01, r: .3 }), cb = T('低音提琴', 5, '實錄低音提琴拉奏', hall(.25, { vol: -7, pan: .45 }), { st: .03 }), tr = T('弦樂顫弓', 8, '實錄小提琴顫弓', hall(.45, { vol: -7, pan: -.15 }), { st: .02 });
  const fl = T('長笛', 4, '實錄長笛', hall(.45, { vol: -5.5, pan: -.12 }), { st: .015 }), ob = T('雙簧管', 3, '實錄雙簧管', hall(.42, { vol: -1, pan: .08 })), cl = T('單簧管', 2, '實錄單簧管', hall(.42, { vol: -7, pan: .15 }), { st: .01 });
  const hn = T('法國號', 1, '實錄法國號', hall(.5, { vol: -7, pan: -.3 })), tp = T('小號', 0, '實錄小號', hall(.42, { vol: -4, pan: .2 })), tb = T('長號', 0, '實錄長號', hall(.4, { vol: -4, pan: .3 })), hp = T('豎琴', 4, '實錄豎琴', hall(.45, { vol: -7, pan: -.45 }));
  const pc = T('大鼓與銅鈸', 0, '實錄管弦打擊組', hall(.34, { vol: -4 }));
  /* 定音鼓另開兩軌：一軌單擊、一軌滾奏，都照和弦的根音打。rolls 記下滾奏的位置，最後畫成漸強 */
  const tm = T('定音鼓', 1, '實錄定音鼓', hall(.34, { vol: -2 })), tl = T('定音鼓滾奏', 1, '實錄定音鼓 滾奏', hall(.36, { vol: -6 })), rolls = [];
  const tim = (c, s, v) => [[sgLow(c.b, 40), s, .9, v]], roll = (i, k, s = 0, v = 110) => { const c = pr[i][k]; part(tl, i, (_, q) => q === k ? [[sgLow(c.b, 40), s, 4 - s, v]] : []); const b = (S.slice(0, i).reduce((a, x) => a + x[1], 0) + k) * 4; rolls.push([b + s, b + 4]); };
  const crash = (s, v = 110) => [[49, s, .25, v]], bd = (s, v = 110) => [[36, s, .25, v]];
  const root = (c, lo) => sgLow(c.b, lo), hold = (n, lo, d, v) => c => sgUp(c, lo, n).map(p => [p, 0, d, v]);

  /* 序奏：低音弦樂鋪底，法國號與雙簧管先後帶出動機 */
  part(cb, 0, (c, k) => [[root(c, 29), 0, 3.9, 78 + k * 3]]); part(vc, 0, (c, k) => [[root(c, 41), 0, 3.9, 74 + k * 3]]); part(va, 0, (c, k) => k < 2 ? [] : sgUp(c, 51, 2).map(p => [p, 0, 3.9, 66 + k * 4]));
  part(tr, 0, (c, k) => k < 4 ? [] : sgUp(c, 63, 2).map(p => [p, 0, 3.9, 46 + k * 8])); part(hp, 0, (c, k) => k < 2 ? [] : sgUp(c, 48, 8).map((p, e) => [p, e / 2, 2, 60 + k * 3]));
  line(hn, 0, '-:4 55:1.5 60:.5 62:1 63:1 60:4 -:4 -:4 -:4 55:4 55:2 59:2', { v: 98 }); line(ob, 0, '-:12 72:1.5 74:.5 75:1 79:1 77:3 75:1 80:1.5 79:.5 77:2 79:4 -:4', { v: 82 }); line(cl, 0, '-:16 68:4 65:4 67:4 71:4', { v: 72 }); line(tb, 0, '-:24 43:4 43:4', { v: 80 });
  part(pc, 0, (c, k) => k ? [] : bd(0, 60)); part(tm, 0, (c, k) => k === 6 ? tim(c, 0, 70) : []); roll(0, 7);

  /* 第一主題：小提琴主奏，第二小提琴與中提琴的八分音型推動節奏。loud 是再現時的完整編制 */
  const A = '72:1.5 74:.5 75:1 79:1 79:1.5 77:.5 75:1 74:1 75:1.5 74:.5 72:1 68:1 70:2 74:1 77:1 75:1.5 77:.5 79:1 84:1 84:1.5 82:.5 80:1 77:1 79:1.5 77:.5 74:1 71:1 79:3 67:.5 71:.5 72:1.5 74:.5 75:1 79:1 82:1.5 80:.5 79:1 75:1 84:1.5 82:.5 80:1 75:1 77:1.5 79:.5 80:1 82:1 84:2 80:1 75:1 ', A1 = A + '83:1 79:1 77:1 74:1 75:1.5 74:.5 72:2 72:3 -:1', A2 = A + '82:1 77:1 82:1 86:1 84:4 84:3 -:1';
  const osc8 = (lo, v) => c => { const q = sgUp(c, lo, 3); return [0, 1, 2, 1, 0, 1, 2, 1].map((x, e) => [q[x], e / 2, .4, v + (e % 4 === 0 ? 16 : 0)]); }, gal = (lo, v) => c => { const r = root(c, lo); return [[0, .9], [1, .45], [1.5, .45], [2, .9], [3, .45], [3.5, .45]].map(([s, d], q) => [r + (q === 3 ? 7 : 0), s, d, v + (s % 2 ? 0 : 12)]); };
  for (const [i, L] of [[1, 0], [5, 1]]) {
    const end = k => k === 15; line(v1, i, L ? A2 : A1, { v: L ? 108 : 98 }); part(v2, i, (c, k) => end(k) ? hold(2, 60, 3, 92)(c) : osc8(60, L ? 80 : 70)(c)); part(va, i, (c, k) => end(k) ? hold(2, 52, 3, 92)(c) : osc8(51, L ? 82 : 72)(c));
    part(vc, i, (c, k) => end(k) ? [[root(c, 36), 0, 3, 100]] : gal(36, L ? 92 : 82)(c)); part(cb, i, (c, k) => end(k) ? [[root(c, 28), 0, 3, 100]] : [[root(c, 28), 0, 1.8, L ? 104 : 92], [root(c, 28), 2, 1.8, L ? 96 : 82]]);
    part(hn, i, (c, k) => !L && k < 4 ? [] : hold(2, 50, end(k) ? 3 : 3.8, L ? 98 : 78)(c)); part(pc, i, (c, k) => end(k) ? [...bd(0), ...(L ? crash(0) : [])] : [...(k % 4 === 0 ? bd(0, L ? 112 : 90) : []), ...(L && k % 8 === 0 ? crash(0) : [])]);
    part(tm, i, (c, k) => end(k) ? tim(c, 0, 120) : [...tim(c, 0, L ? 112 : 88), ...(k % 2 ? [...tim(c, 3, L ? 100 : 76), ...tim(c, 3.5, L ? 106 : 82)] : [])]);
  }
  part(tb, 1, (c, k) => k < 8 ? [] : [[root(c, 41), 0, k === 15 ? 3 : 3.6, 80]]); part(fl, 1, (c, k) => k < 8 || k > 13 ? [] : sgUp(c, 79, 1).map(p => [p, 0, 3.8, 74])); line(ob, 1, A1.split(' ').slice(30).join(' ').trim(), { v: 78, at: 8 });
  line(tp, 5, A2.split(' ').slice(30).join(' '), { v: 96, at: 8 }); part(tp, 5, (c, k) => k > 7 ? [] : k % 2 ? [] : sgUp(c, 67, 1).flatMap(p => [[p, 0, .4, 100], [p, .5, .4, 88], [p, 1, .9, 104]])); part(tb, 5, (c, k) => [[root(c, 41), 0, k === 15 ? 3 : 1.8, 100], ...(k < 15 ? [[root(c, 41) + 7, 2, 1.8, 94]] : [])]); line(fl, 5, A2, { v: 92 }); line(ob, 5, A2, { v: 76 }); part(cl, 5, hold(2, 67, 3.7, 72));

  /* 過渡：動機交給單簧管與長笛，力度退下來 */
  line(cl, 2, '68:1.5 70:.5 72:1 75:1 77:1.5 75:.5 72:1 68:1 70:1.5 72:.5 74:1 77:1 79:1.5 77:.5 74:1 70:1 72:2 75:2 77:2 80:2 82:3 80:1 77:2 74:2', { v: 86 }); line(fl, 2, '82:1.5 84:.5 86:1 89:1 91:1.5 89:.5 86:1 82:1 84:2 87:2 84:2 80:2 86:4 -:4', { v: 74, at: 2 });
  part(v2, 2, (c, k) => k > 5 ? hold(2, 60, 3.9, 66)(c) : osc8(60, 58)(c)); part(va, 2, hold(2, 51, 3.8, 68)); part(vc, 2, c => [[root(c, 36), 0, 3.8, 76]]); part(cb, 2, (c, k) => k % 2 ? [] : [[root(c, 28), 0, 3.6, 72]]); part(hn, 2, (c, k) => k < 4 ? [] : hold(2, 50, 3.8, 68)(c)); part(hp, 2, (c, k) => k < 6 ? [] : sgUp(c, 46, 8).map((p, e) => [p, e / 2, 2, 74]));
  part(tm, 2, (c, k) => k ? [] : tim(c, 0, 76));

  /* 第二主題：雙簧管獨奏，豎琴分散和弦；後半由小提琴接手 */
  const B1 = '70:1 75:1.5 77:.5 79:1 79:1.5 77:.5 74:2 72:1 75:1 80:1.5 79:.5 77:3 70:1 79:1 75:1 72:1.5 74:.5 75:1.5 77:.5 72:2 68:1 72:1 77:1.5 75:.5 74:3 -:1', B2 = '70:1 75:1.5 77:.5 79:1 82:1.5 79:.5 74:2 84:1.5 82:.5 80:1 75:1 83:2 80:1 75:1 79:2 82:1 75:1 77:1.5 75:.5 74:1 77:1 75:4 74:2 71:2';
  line(ob, 3, B1, { v: 94 }); line(v1, 3, B2, { v: 96, at: 8 }); line(fl, 3, B2.split(' ').slice(0, 22).join(' '), { v: 70, at: 8 }); line(vc, 3, '63:2 67:2 62:2 58:2 60:2 63:2 59:2 63:2 58:2 63:2 62:2 56:2 55:4 55:4', { v: 82, at: 8 });
  part(vc, 3, (c, k) => k < 8 ? [[root(c, 39), 0, 3.8, 72]] : []); part(cb, 3, (c, k) => [[root(c, 28), 0, 3.8, k < 8 ? 62 : 80]]); part(va, 3, (c, k) => hold(2, 51, 3.8, k < 8 ? 58 : 72)(c)); part(v2, 3, (c, k) => k < 4 ? [] : hold(2, 60, 3.8, k < 8 ? 54 : 68)(c));
  part(hp, 3, (c, k) => k === 14 ? sgUp(c, 39, 12).map((p, e) => [p, e / 4, 2, 80]) : [[root(c, 36), 0, 3, 84], ...sgUp(c, 55, 4).flatMap((p, e) => [[p, .5 + e / 2, 1.6, 72]]), ...sgUp(c, 55, 3).reverse().map((p, e) => [p, 2.5 + e / 2, 1.2, 66])]);
  part(hn, 3, (c, k) => k < 8 ? [] : hold(2, 48, 3.8, 70)(c)); part(cl, 3, (c, k) => k < 4 ? [] : sgUp(c, 63, 1).map(p => [p, 0, 3.8, k < 8 ? 58 : 68])); part(pc, 3, (c, k) => k === 8 ? [[50, 0, .25, 70]] : k === 11 ? [[50, 0, .25, 60]] : []); roll(3, 15, 0, 84);

  /* 發展：小號與木管一問一答，和弦每兩小節往下走五度；最後四小節停在屬和弦上堆高 */
  line(tp, 4, '67:1.5 72:.5 74:1 75:1 -:4 68:1.5 72:.5 75:1 77:1 -:4 70:1.5 73:.5 75:1 77:1 -:4 70:1.5 75:.5 77:1 79:1 -:4 72:1.5 75:.5 77:1 80:1 -:4 74:1.5 77:.5 79:1 80:1 -:4 79:3 74:1 79:2 77:2 83:4 79:.5 -:.5 79:.5 -:.5 79:.5 -:1.5', { v: 104 });
  const ans = '-:4 79:.5 77:.5 75:.5 74:.5 75:1 72:1 -:4 80:.5 79:.5 77:.5 75:.5 77:1 72:1 -:4 82:.5 80:.5 77:.5 75:.5 77:1 73:1 -:4 82:.5 80:.5 79:.5 77:.5 79:1 75:1 -:4 84:.5 82:.5 80:.5 79:.5 80:1 75:1 -:4 84:.5 82:.5 80:.5 77:.5 80:1 74:1', rise = ' 67:.5 68:.5 71:.5 72:.5 74:.5 75:.5 77:.5 79:.5 71:.5 72:.5 74:.5 75:.5 77:.5 79:.5 80:.5 83:.5';
  line(fl, 4, ans, { v: 92 }); line(ob, 4, ans, { v: 88 }); line(cl, 4, ans, { v: 84 }); line(v1, 4, '-:48' + rise + ' 86:4 79:.5 -:.5 79:.5 -:.5 79:.5 -:1.5', { v: 102 }); part(tr, 4, (c, k) => k > 14 ? [] : sgUp(c, 62, 2).map(p => [p, 0, 3.8, 66 + k * 3]));
  const stop = (n, lo) => c => [0, 1, 2].flatMap(s => sgUp(c, lo, n).map(p => [p, s, .45, 116])); part(v2, 4, (c, k) => k > 14 ? stop(2, 62)(c) : osc8(60, 72 + k)(c)); part(va, 4, (c, k) => k > 14 ? stop(2, 53)(c) : osc8(50, 74 + k)(c)); part(vc, 4, (c, k) => k > 14 ? stop(1, 43)(c) : gal(36, 84 + k)(c)); part(cb, 4, (c, k) => k > 14 ? stop(1, 31)(c) : [[root(c, 28), 0, 1.8, 90 + k], [root(c, 28), 2, 1.8, 84 + k]]);
  part(hn, 4, (c, k) => k > 14 ? stop(2, 50)(c) : k % 2 && k < 12 ? [] : hold(2, 50, 3.7, 82 + k)(c)); part(tb, 4, (c, k) => k > 14 ? stop(1, 43)(c) : k % 2 && k < 12 ? [] : [[root(c, 41), 0, 3.6, 84 + k]]);
  part(pc, 4, (c, k) => k > 14 ? [0, 1, 2].flatMap(s => bd(s, 112)) : k % 4 || k > 12 ? [] : bd(0, 100)); part(tm, 4, (c, k) => k > 14 ? [0, 1, 2].flatMap(s => tim(c, s, 122)) : k === 14 ? [] : [...tim(c, 0, 94 + k), ...tim(c, 2.5, 80 + k), ...tim(c, 3, 88 + k)]); roll(4, 14, 0, 118);

  /* 尾聲：第二主題轉成 C 大調，由銅管與弦樂一起唱出來 */
  const Z = '67:1 72:1.5 74:.5 76:1 76:1.5 74:.5 71:2 69:1 72:1 77:1.5 76:.5 74:3 67:1 76:1 79:1 84:1.5 83:.5 81:2 77:1 81:1 80:2 84:1 80:1 82:2 77:1 82:1 84:4 81:2 77:2 84:1 79:.5 79:.5 84:1 -:1 84:4';
  line(v1, 6, Z, { v: 110 }); line(tp, 6, Z, { v: 104 }); line(ob, 6, Z, { v: 78 }); line(fl, 6, Z, { v: 96 }); part(cl, 6, (c, k) => hold(2, 64, k === 10 ? .9 : 3.9, 74)(c));
  const last = f => (c, k) => k === 10 ? f(c).filter(n => n[1] < 1).flatMap(([p, , , v]) => [[p, 0, .9, v], [p, 2, .9, v + 6]]) : k === 11 ? f(c).filter(n => n[1] < .4).map(([p, , , v]) => [p, 0, 4, v + 8]) : f(c);
  part(v2, 6, last(osc8(60, 84))); part(tr, 6, (c, k) => k < 6 || k === 10 ? [] : sgUp(c, 67, 2).map(p => [p, 0, 3.9, 92])); part(va, 6, last(hold(2, 52, 3.8, 98))); part(vc, 6, last(c => [[root(c, 36), 0, 1.9, 106], [root(c, 36) + 7, 2, 1.8, 96]])); part(cb, 6, last(c => [[root(c, 28), 0, 3.8, 108]]));
  part(hn, 6, last(hold(3, 48, 3.8, 104))); part(tb, 6, last(c => [[root(c, 41), 0, 3.8, 104]])); part(hp, 6, (c, k) => k > 9 ? k === 11 ? sgUp(c, 36, 16).map((p, e) => [p, e / 8, 3, 96]) : [] : sgUp(c, 48, 8).map((p, e) => [p, e / 2, Math.min(1.8, 4 - e / 2), 84]));
  part(pc, 6, (c, k) => k === 10 ? [...bd(0), ...bd(2)] : k === 11 ? [...bd(0, 122), ...crash(0, 124), [51, 0, .25, 90]] : k % 4 ? [] : [...crash(0, 108), ...bd(0)]);
  part(tm, 6, (c, k) => k === 10 ? [[0, 118], [1, 100], [1.5, 104], [2, 122]].flatMap(([s, v]) => tim(c, s, v)) : k === 11 ? tim(c, 0, 127) : k === 7 ? tim(c, 0, 104) : [...tim(c, 0, 110), ...tim(c, 3, 92), ...tim(c, 3.5, 98)]); roll(6, 7, 1, 108); roll(6, 10, 3, 110);
  tl.auto = { vol: rolls.flatMap(([a, b]) => [{ t: a, v: db2pos(-16) }, { t: b - .25, v: db2pos(1) }, { t: b, v: db2pos(-16) }]) };
  P.loop = { on: false, start: 32, end: 96 }; P.songKey = { root: 0, type: 'minor' }; P.master.vol += 2; return done();
}

/* 第四首：抒情慢歌。F 大調，最後的副歌升一個全音 */
function balladProject() {
  const P = mkProject(); Object.assign(P, { name: '示範曲：雨停以後', bpm: 72, scale: { root: 5, type: 'major' } });
  const C = 'Bb C Am Dm Gm C7', S = [['前奏', 4], ['主歌', 8], ['第二段主歌', 8], ['導歌', 4], ['副歌', 8], ['間奏', 4], ['橋段', 8], ['大副歌', 16], ['尾奏', 6]], V = 'F C/E Dm Am Bb F/A';
  const pr = ['Bbadd9 Am7 Gm7 C7', V + ' Gm7 C', V + ' Gm7 C7', 'Gm7 Am7 Bb C7', C + ' F F', 'Bb Am7 Gm7 C7', 'Dm Am Bb F Gm A7 Bb D7', `${C} F F7 ${C} F F`, 'Bb Bbm F/A C7 F F'].map(s => s.split(' ').map(sgCh)), { T, part, line, done } = songKit(P, S, pr, [0, 0, 0, 0, 0, 0, 0, 2, 2]);
  const vn = T('主旋律小提琴', 9, '實錄小提琴獨奏', { vol: 3, sends: [.42, .12], arm: true }, { st: .008 }), ce = T('大提琴獨奏', 7, '實錄大提琴獨奏', { vol: -4, pan: .15, sends: [.4, .08] }), pn = T('鋼琴', 6, '實錄平台鋼琴', { vol: -3, pan: -.1, sends: [.3, 0] }), gt = T('木吉他', 2, '實錄尼龍弦吉他', { vol: -9, pan: .4, sends: [.26, 0] });
  const s1 = T('弦樂群', 8, '實錄小提琴群', { vol: -7, pan: -.2, sends: [.5, 0] }, { st: .02, r: .9 }), s2 = T('中提琴群', 8, '實錄中提琴群', { vol: -8, pan: .2, sends: [.5, 0] }, { st: .02, r: .9 }), bs = T('貝斯', 4, '實錄爵士貝斯', { vol: -4 }), dr = T('鼓組', 0, '實錄爵士鼓組', { vol: -7, sends: [.18, 0] });
  const low = (c, lo = 29) => sgLow(c.b, lo), n4 = c => sgUp(c, 57, 4);

  /* 鋼琴：安靜的段落是分散和弦，副歌左手八度、右手和弦 */
  const soft = v => c => { const b = low(c, 36), q = n4(c); return [[b, 0, 3.9, v], [b + 12, .5, 3.3, v - 14], [q[0], 1, 2.8, v - 8], [q[1], 1.5, 2.3, v - 12], [q[2], 2, 1.9, v - 4], [q[3], 2.5, 1.4, v - 10], [q[2], 3, .9, v - 12], [q[1], 3.5, .5, v - 14]]; };
  const full = v => c => { const b = low(c, 36), q = n4(c); return [[b, 0, 1.9, v], [b + 12, 0, 1.9, v - 8], [b, 2.5, 1.4, v - 10], ...[0, 1, 2, 3].flatMap(s => q.slice(0, 3).map(p => [p, s, .95, v - (s % 2 ? 6 : 14)])), [q[3], 1.5, .5, v - 18], [q[3], 3.5, .5, v - 18]]; };
  const fin = (c, v) => [low(c, 29), low(c, 41), ...sgUp(c, 57, 5)].map((p, e) => [p, e * .12, 4, v - e * 2]);
  part(pn, 0, soft(70)); line(pn, 0, '-:.5 77:.5 81:.5 84:.5 81:1.5 77:.5 -:.5 76:.5 79:.5 84:.5 81:2 -:.5 74:.5 77:.5 82:.5 79:1.5 77:.5 76:2 79:1 82:1', { v: 82 });
  part(pn, 1, soft(68)); part(pn, 2, soft(74)); part(pn, 3, (c, k) => k < 2 ? soft(78)(c) : full(80 + k * 4)(c)); part(pn, 4, full(84)); part(pn, 5, soft(76)); part(pn, 6, (c, k) => k < 4 ? soft(74)(c) : full(76 + k * 4)(c)); part(pn, 7, (c, k) => k === 15 ? soft(80)(c) : full(88)(c)); part(pn, 8, (c, k) => k < 4 ? soft(78 - k * 4)(c) : k < 5 ? fin(c, 70) : []);

  /* 旋律：第一段主歌大提琴，之後小提琴；大副歌兩把一起 */
  const a = '-:.5 65:.5 67:.5 69:.5 72:1.5 69:.5 67:1.5 65:.5 64:2 -:.5 65:.5 67:.5 69:.5 74:1.5 72:.5 72:1 69:.5 67:.5 69:2 -:.5 70:.5 69:.5 70:.5 74:1.5 72:.5 72:1 69:.5 65:.5 69:2 ', c = '77:1.5 76:.5 77:1 81:1 79:1.5 77:.5 76:1 72:1 76:1.5 74:.5 72:1 76:1 77:2.5 74:.5 76:.5 77:.5 79:1.5 77:.5 74:1 82:1 81:.5 79:1.5 76:1 79:1 ';
  line(ce, 1, a + '-:.5 67:.5 69:.5 70:.5 72:1 70:.5 69:.5 67:3 -:1', { v: 90, o: -12 }); line(vn, 2, a + '-:.5 67:.5 70:.5 74:.5 77:1 76:.5 74:.5 76:2 72:2', { v: 90 });
  line(vn, 3, '74:1.5 72:.5 70:1 74:1 72:1.5 69:.5 64:1 72:1 74:1.5 76:.5 77:1 74:1 79:3 72:.5 76:.5', { v: 94 }); line(vn, 4, c + '77:3 -:5', { v: 104 });
  line(ce, 5, '58:1.5 60:.5 62:2 60:1.5 57:.5 52:2 55:1.5 57:.5 58:1 62:1 60:3 -:1', { v: 92 }); line(vn, 6, '74:1.5 76:.5 77:2 76:1.5 74:.5 72:2 74:1.5 72:.5 70:1 74:1 72:3 -:1 74:1.5 76:.5 77:1 79:1 81:1.5 79:.5 76:1 73:1 77:2 82:2 81:3 -:1', { v: 98 });
  line(vn, 7, `${c}77:2 81:2 84:1 81:1 79:1 75:1 ${c}77:4 -:4`, { v: 110 }); line(vn, 8, '77:1.5 76:.5 74:2 77:1.5 73:.5 70:2 72:3 69:1 67:2 64:2 65:4 -:4', { v: 84 });
  /* 大提琴對旋律 */
  line(ce, 2, '-:16 58:4 57:4 55:2 58:2 60:4', { v: 70 }); line(ce, 3, '55:2 58:2 57:2 60:2 58:2 62:2 60:2 64:2', { v: 80 }); line(ce, 4, '62:2 58:2 60:2 64:2 60:2 57:2 62:2 57:2 58:2 62:2 64:2 60:2 57:1 60:1 65:2 62:1 60:1 57:2', { v: 74 }); line(ce, 6, '-:16 58:2 62:2 61:2 57:2 58:2 62:2 60:4', { v: 86 });
  const cc = '62:2 58:2 60:2 64:2 60:2 57:2 62:2 57:2 58:2 62:2 64:2 60:2 '; line(ce, 7, `${cc}57:2 60:2 63:4 ${cc}57:1 60:1 65:2 62:1 60:1 57:2`, { v: 80 }); line(ce, 8, '58:4 61:4 60:4 58:4 57:4 -:4', { v: 74 });

  /* 木吉他、弦樂、貝斯、鼓：第二段主歌開始一層一層加進來 */
  const pick = v => c => { const q = sgUp(c, 52, 4); return [0, 2, 1, 3, 2, 1, 3, 2].map((x, e) => [q[x], e / 2, 1.1, v + (e % 4 ? 0 : 12)]); }; part(gt, 2, pick(66)); part(gt, 3, pick(72)); part(gt, 4, pick(78)); part(gt, 5, pick(66)); part(gt, 6, (c, k) => k < 4 ? pick(64)(c) : pick(76)(c)); part(gt, 7, (c, k) => k > 14 ? [] : pick(82)(c)); part(gt, 8, (c, k) => k < 4 ? pick(66)(c) : []);
  const pad = (n, lo, v, f = () => 1) => (c, k) => f(k) ? sgUp(c, lo, n).map(p => [p, 0, 3.95, v + k]) : []; part(s1, 3, pad(2, 67, 62)); part(s2, 3, pad(2, 55, 62)); part(s1, 4, pad(2, 69, 78)); part(s2, 4, pad(2, 55, 76)); part(s1, 6, pad(2, 67, 58, k => k > 1)); part(s2, 6, pad(2, 55, 62)); part(s1, 7, pad(2, 69, 80)); part(s2, 7, pad(2, 55, 78)); part(s1, 8, pad(2, 65, 64, k => k < 5)); part(s2, 8, pad(2, 53, 64, k => k < 5)); part(s2, 2, pad(2, 55, 50, k => k > 3));
  const b1 = v => c => { const r = low(c); return [[r, 0, 2.8, v], [r, 3, .9, v - 14]]; }, b2 = v => (c, k) => { const r = low(c); return [[r, 0, 1.4, v], [r, 1.5, .45, v - 14], [r + (c.q.includes((r + 7) % 12) ? 7 : 12), 2, 1.4, v - 6], [r, 3.5, .45, v - 12]]; };
  part(bs, 2, b1(84)); part(bs, 3, b1(90)); part(bs, 4, b2(100)); part(bs, 5, b1(84)); part(bs, 6, (c, k) => k < 4 ? b1(82)(c) : b2(94)(c)); part(bs, 7, (c, k) => k === 15 ? [[low(c), 0, 3.9, 90]] : b2(106)(c)); part(bs, 8, (c, k) => k < 5 ? [[low(c), 0, 3.9, 80 - k * 2]] : []);
  const g = o => beat(o).map(n => [n.p, n.s, n.d, n.v]), low3 = N => N.map(([p, s, d, v]) => [p, s, d, v * .72]), ver = low3(g({ 36: 'X.........x.....', 37: '....x.......x...', 42: 'x.o.x.o.x.o.x.o.' })), cho = g({ 36: 'X......x..x.....', 38: '....X.......X...', 42: 'x.o.x.o.x.o.x.o.' }), rid = g({ 36: 'X......x..x...x.', 38: '....X.......X..o', 51: 'x.o.x.o.x.o.x.o.' }), fil = g({ 36: 'X.......x.......', 38: '....X...x.xx....', 44: '............xx..', 41: '..............XX' }), cr = [[49, 0, .25, 96]];
  part(dr, 2, (c, k) => k < 2 ? [] : ver); part(dr, 3, (c, k) => k === 3 ? fil : ver); part(dr, 4, (c, k) => [...(k ? [] : cr), ...(k === 7 ? low3(cho) : cho)]); part(dr, 5, () => ver); part(dr, 6, (c, k) => k < 4 ? [] : k === 7 ? fil : k > 5 ? cho : ver); part(dr, 7, (c, k) => k === 15 ? cr : [...(k % 8 ? [] : cr), ...(k === 7 ? fil : rid)]); part(dr, 8, (c, k) => k === 4 ? low3(cr) : []);
  P.loop = { on: false, start: 96, end: 128 }; P.songKey = { root: 5, type: 'major' }; P.master.vol += 4; return done();
}
const SCALES = { chromatic: ['半音階', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]], major: ['大調', [0, 2, 4, 5, 7, 9, 11]], minor: ['小調', [0, 2, 3, 5, 7, 8, 10]], dorian: ['多利安', [0, 2, 3, 5, 7, 9, 10]], mixo: ['米索利地安', [0, 2, 4, 5, 7, 9, 10]], harm: ['和聲小調', [0, 2, 3, 5, 7, 8, 11]], pmaj: ['大調五聲', [0, 2, 4, 7, 9]], pmin: ['小調五聲', [0, 3, 5, 7, 10]], blues: ['藍調', [0, 3, 5, 6, 7, 10]] };
const NOTE = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], nn = p => NOTE[p % 12] + (Math.floor(p / 12) - 2);   // 與 Live 相同：C3 = 60
