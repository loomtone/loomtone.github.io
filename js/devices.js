'use strict';
/* 外接裝置：MIDI 樂器的輸入與輸出、音訊輸出裝置 */
/* 頁面被放在別的網站的框架裡時，對方可以不開放某項功能。只有瀏覽器明確說不行時才傳回 true */
const policyBlocks = f => { const p = document.permissionsPolicy || document.featurePolicy; try { return !!p?.features?.().includes(f) && !p.allowsFeature(f); } catch { return false; } };

class Midi {
  /* o：設定（mi 輸入、mo 輸出、mt 送出範圍），h：{ on(key, 音高, 力度), off(key), chan(音軌 id) → 頻道或 -1, change() } */
  constructor(ctx, o, h) { this.ctx = ctx; this.o = o; this.h = h; this.acc = null; this.sus = new Map(); this.act = new Map(); this.last = null; }
  static get supported() { return !!navigator.requestMIDIAccess; }
  async open() { if (this.acc) return; const a = this.acc = await navigator.requestMIDIAccess(); a.onstatechange = () => { this.bind(); this.h.change(); }; this.bind(); }
  get ins() { return this.acc ? [...this.acc.inputs.values()].filter(x => x.state !== 'disconnected') : []; }
  get outs() { return this.acc ? [...this.acc.outputs.values()].filter(x => x.state !== 'disconnected') : []; }
  /* 依設定接上或拔掉各輸入；換裝置時先放開還按著的音 */
  bind() { this.letGo(); if (!this.acc) return; for (const i of this.acc.inputs.values()) i.onmidimessage = this.o.mi === 'all' || this.o.mi === i.id ? e => this.got(e.data) : null; }
  letGo() { for (const k of this.down || []) this.h.off(k); this.down = new Set(); this.sus.clear(); }
  got(d) {
    const st = d[0] & 240, ch = d[0] & 15, p = d[1], v = d[2], k = `m${ch}.${p}`;
    if (st === 144 && v) { this.sus.get(ch)?.delete(k); if (this.down.has(k)) this.h.off(k); this.down.add(k); this.last = { p, v }; this.h.on(k, p, v); }
    else if (st === 128 || st === 144) { const s = this.sus.get(ch); if (s) s.add(k); else { this.down.delete(k); this.h.off(k); } }
    else if (st === 176 && p === 64) { if (v >= 64) { if (!this.sus.has(ch)) this.sus.set(ch, new Set()); } else { for (const x of this.sus.get(ch) || []) { this.down.delete(x); this.h.off(x); } this.sus.delete(ch); } }
    else if (st === 176 && (p === 120 || p === 123)) this.letGo();
  }
  /* 送出一個音。t、off 是音訊時鐘的秒數，換算成 MIDI 用的時刻；傳回放開的函式 */
  note(id, p, v, t, off) {
    const o = this.acc && this.o.mo !== 'off' && this.acc.outputs.get(this.o.mo); if (!o || o.state === 'disconnected') return null; const ch = this.h.chan(id); if (ch < 0) return null;
    const at = x => performance.now() + (x - this.ctx.currentTime + (this.ctx.outputLatency || 0)) * 1000, key = ch + '.' + p, end = x => { o.send([128 | ch, p, 0], at(x)); }; o.send([144 | ch, p, clamp(Math.round(v), 1, 127)], at(t));
    this.act.set(key, { o, ch, p, id, end: off ?? Infinity }); for (const [k, a] of this.act) if (a.end < this.ctx.currentTime - .5) this.act.delete(k); if (off != null) end(off); return x => { end(x); const a = this.act.get(key); if (a) a.end = x; };
  }
  /* 停止時立刻收掉所有還在響的音；已經排出去的音頭稍後再收一次 */
  hush(id) { for (const [k, a] of this.act) if (!id || a.id === id) { for (const d of [0, 180]) a.o.send([128 | a.ch, a.p, 0], performance.now() + d); this.act.delete(k); } }
}
