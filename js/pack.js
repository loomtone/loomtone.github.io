'use strict';
/* 下載本機版：把這個網頁自己的檔案抓下來，組成一個可離線開啟的 HTML，連同 Windows 捷徑工具壓成 zip。
   local/shell.txt 是 index.html 的精簡版，改了 index.html 要一起重新產生。 */
const PACK_CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const packB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 24576) s += btoa(String.fromCharCode(...u.subarray(i, i + 24576))); return s; };
const packSwap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('pack: ' + a.slice(0, 40)); return s.split(a).join(b); };

async function packZip(files) {
  const te = new TextEncoder(), body = [], cen = []; let at = 0;
  for (const [name, blob] of files) {
    const d = new Uint8Array(await blob.arrayBuffer()), nm = te.encode(name); let c = ~0; for (let i = 0; i < d.length; i++) c = PACK_CRC[(c ^ d[i]) & 255] ^ c >>> 8; c = ~c >>> 0;
    let z = blob, m = 0; if (window.CompressionStream) try { z = await new Response(blob.stream().pipeThrough(new CompressionStream('deflate-raw'))).blob(); m = 8; } catch { z = blob; }
    const head = cd => { const v = new DataView(new ArrayBuffer(cd ? 46 : 30)); let o = 0; const w2 = x => { v.setUint16(o, x, true); o += 2; }, w4 = x => { v.setUint32(o, x, true); o += 4; }; w4(cd ? 0x02014b50 : 0x04034b50); if (cd) w2(20); w2(20); w2(0x800); w2(m); w2(0); w2(0x5a21); w4(c); w4(z.size); w4(d.length); w2(nm.length); w2(0); if (cd) { w2(0); w2(0); w2(0); w4(0); w4(at); } return v; };
    body.push(head(false), nm, z); cen.push(head(true), nm); at += 30 + nm.length + z.size;
  }
  const cs = cen.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, at, true);
  return new Blob([...body, ...cen, e], { type: 'application/zip' });
}

async function packLocal(prog = () => { }) {
  const get = async p => { const r = await fetch(p); if (!r.ok) throw Error(`${p} ${r.status}`); return r; }, text = async p => (await get(p)).text(), bin = async p => new Uint8Array(await (await get(p)).arrayBuffer());
  const O = '<' + 'script', C = '</' + 'script>', plain = (id, s) => `${O} type="text/plain" id="${id}">${s}${C}\n`;
  const [shell, css, logo, f4, f6, lame, tool] = await Promise.all([text('local/shell.txt'), text('css/style.css'), bin('logo.svg'), bin('local/plex-400.woff2'), bin('local/plex-600.woff2'), text('local/lame.txt'), text('local/tool.json').then(JSON.parse)]);
  const names = [...shell.matchAll(/<script src="([^"]+)"><\/script>\n?/g)].map(m => m[1]), src = await Promise.all(names.map(text)), [fxproc, recorder] = await Promise.all([text('js/fxproc.js'), text('js/recorder.js')]), tl = LANGL.map(l => l[0]).filter(l => l !== 'zh' && l !== 'en'), langs = await Promise.all(tl.map(l => text(`js/lang-${l}.js`)));
  const FIX = {
    'js/library.js': [['const r = await fetch(`lib/${LIB[id]?.f || id}.mp3`); if (!r.ok) throw Error(r.status); const b = await c.decodeAudioData(libPart(await r.arrayBuffer(), id));', 'const b = await c.decodeAudioData(libPart(await embLib(LIB[id]?.f || id), id));']],
    'js/fx2.js': [["addModule('js/fxproc.js')", "addModule(embMod('fxproc'))"]], 'js/mic.js': [["addModule('js/recorder.js')", "addModule(embMod('recorder'))"]],
    'js/app.js': [["s.src = 'js/lame.js';", "s.src = embMod('lame');"]],
  };
  const boot = `/* 單一檔案版：音色、字型與程式都內嵌在這個檔案裡 */
window.LOCAL = true;
const embDom = new Promise(r => addEventListener('DOMContentLoaded', r, { once: true })), embEl = async id => document.getElementById(id) || (await embDom, document.getElementById(id));
async function embLib(f) { const e = await embEl('lib-' + f); if (!e) throw Error('missing ' + f); const s = atob(e.textContent.trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
const embUrl = {}, embMod = n => embUrl[n] ||= 'data:text/javascript;charset=utf-8,' + encodeURIComponent(document.getElementById('mod-' + n).textContent);`;
  /* 面板圖片直接放進樣式表 */
  const pics = [...new Set([...css.matchAll(/url\(\.\.\/(img\/[^)]+)\)/g)].map(m => m[1]))], pic = new Map(await Promise.all(pics.map(async p => [p, packB64(await bin(p))])));
  const face = (w, u) => `@font-face{font-family:"IBM Plex Sans Condensed";font-weight:${w};src:url(data:font/woff2;base64,${packB64(u)}) format("woff2")}\n`;
  let h = packSwap(shell, '<link rel="stylesheet" href="css/style.css">', '<style>\n' + face(400, f4) + face(600, f6) + css.replace(/url\(\.\.\/(img\/[^)]+)\)/g, (_, p) => `url(data:image/webp;base64,${pic.get(p)})`).split('"Noto Sans TC",').join('"Noto Sans TC","PingFang TC","Microsoft JhengHei",') + '</style>');
  h = packSwap(h, 'href="logo.svg"', `href="data:image/svg+xml;base64,${packB64(logo)}"`);
  const mods = plain('mod-fxproc', fxproc) + plain('mod-recorder', recorder) + tl.map((l, i) => plain('mod-lang-' + l, langs[i])).join('') + plain('mod-lame', '/* lamejs 1.2.1，LAME 的 JavaScript 移植，LGPL 授權，未修改。 https://github.com/zhuker/lamejs ・ https://lame.sourceforge.net */\n' + lame);
  names.forEach((n, i) => { let s = src[i]; for (const [a, b] of FIX[n] || []) s = packSwap(s, a, b); if (/<\/script|<!--/i.test(s)) throw Error('pack: ' + n); h = packSwap(h, `<script src="${n}"></script>`, (i ? '' : `${O}>\n${boot}\n${C}\n${mods}`) + `${O}>\n${s}\n${C}`); });
  const lib = [...new Set([...Object.keys(LIB).map(id => LIB[id].f || id), ...Object.keys(HITS)])], out = Array(lib.length); let k = 0, done = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (k < lib.length) { const i = k++; out[i] = new Blob([plain('lib-' + lib[i], packB64(await bin(`lib/${lib[i]}.mp3`)))]); prog(++done / lib.length * .9); } }));
  const end = h.lastIndexOf('</body>'), page = new Blob([h.slice(0, end), ...out, h.slice(end)]); prog(.92);
  const ico = Uint8Array.from(atob(tool.ico), c => c.charCodeAt(0));
  const z = await packZip([['Loomtone/織音 Loomtone.html', page], ['Loomtone/建立桌面捷徑.bat', new Blob([tool.bat])], ['Loomtone/tool/shortcut.ps1', new Blob(['\ufeff' + tool.ps1])], ['Loomtone/tool/loomtone.ico', new Blob([ico])]]); prog(1); return z;
}
