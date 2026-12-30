'use strict';
/* 麥克風輸入：開關裝置、監聽、依播放時間切出錄音、補償延遲 */
class Mic {
  constructor(eng, opt, onSave) { this.eng = eng; this.ctx = eng.ctx; this.o = opt; this.onSave = onSave; this.chunks = []; this.hold = new Set(); this.level = 0; this.on = false; this.mon = G(this.ctx); this.outs = new Map(); this.busy = 0; }
  static get supported() { return !!navigator.mediaDevices?.getUserMedia; }
  async open() {
    if (this.on) return true;
    if (this.opening) return this.opening;
    return this.opening = this._open().finally(() => this.opening = null);
  }
  async _open() {
    const c = this.ctx, get = dev => navigator.mediaDevices.getUserMedia({ audio: { ...(dev ? { deviceId: { exact: dev } } : {}), ...(this.o.ch ? { channelCount: { ideal: 2 } } : {}), echoCancellation: this.o.proc, noiseSuppression: this.o.proc, autoGainControl: this.o.proc } });
    let st; const X = window.BTX, want = X ? await X.pick(this.o.dev) : this.o.dev; try { st = await get(want); } catch (e) { if (want && /OverconstrainedError|NotFoundError/.test(e.name)) { if (X) X.miss(); else this.o.dev = ''; st = await get(''); } else throw e; }
    this.stream = st; this.track = st.getAudioTracks()[0]; this.src = c.createMediaStreamSource(st); const sink = this.sink = G(c, 0); sink.connect(c.destination);
    const got = (t, d) => this.push(t, d);
    try { await (this.mod ||= c.audioWorklet.addModule('js/recorder.js')); this.node = new AudioWorkletNode(c, 'mic-tap'); this.node.port.onmessage = e => got(e.data.t, e.data.d); }
    catch { this.mod = null; this.node = c.createScriptProcessor(1024, 1, 1); this.node.onaudioprocess = e => got(e.playbackTime - 2048 / c.sampleRate, e.inputBuffer.getChannelData(0).slice()); }
    /* 錄音介面常把兩個插孔當成左右聲道送來；指定聲道時只取那一個 */
    const tap = this.tap = G(c); if (this.o.ch) { const sp = this.sp = c.createChannelSplitter(2); this.src.connect(sp); sp.connect(tap, this.track.getSettings?.().channelCount === 1 ? 0 : +this.o.ch - 1); } else this.src.connect(tap);
    tap.connect(this.node).connect(sink); tap.connect(this.mon); this.track.onended = () => { this.close(); this.onend?.(); };
    this.on = true; this.devs = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'audioinput' && d.deviceId); X?.opened(this); return true;
  }
  close() { if (!this.on) return; this.on = false; this.track.onended = null; this.stream.getTracks().forEach(t => t.stop()); this.src.disconnect(); this.sp?.disconnect(); this.sp = null; this.tap.disconnect(); this.node.disconnect(); if (this.node.port) this.node.port.onmessage = null; this.sink.disconnect(); window.BTX?.closed(this); this.level = 0; if (!this.busy) this.chunks = []; }
  /* 監聽：把輸入送進指定音軌的效果鏈，可以同時送多軌。開關時淡入淡出，避免爆音 */
  route(strips) {
    for (const s of strips) if (!this.outs.has(s)) { const g = G(this.ctx, 0); this.mon.connect(g).connect(s.in); this.outs.set(s, g); soft(g.gain, 1, this.ctx); }
    for (const [s, g] of this.outs) if (!strips.includes(s)) { this.outs.delete(s); soft(g.gain, 0, this.ctx); setTimeout(() => { this.mon.disconnect(g); g.disconnect(); }, 200); }
  }
  push(t, d) { let m = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > m) m = a; } this.level = Math.max(m, this.level * .8); this.chunks.push({ t, d }); const keep = Math.min(this.ctx.currentTime - 1.5, ...this.hold) - .1; while (this.chunks.length && this.chunks[0].t + this.chunks[0].d.length / this.ctx.sampleRate < keep) this.chunks.shift(); }
  /* 你聽到的聲音比排程晚（輸出延遲），你的聲音進來又更晚（輸入延遲），兩者相加後往回推 */
  get lat() { return (this.ctx.outputLatency || this.ctx.baseLatency || 0) + (this.track?.getSettings?.().latency || .01) + this.o.off / 1000; }
  cut(t0, t1, end) {
    const sr = this.ctx.sampleRate, n = Math.max(1, Math.round((t1 - t0) * sr)), b = this.ctx.createBuffer(1, n, sr), o = b.getChannelData(0), a = t0 + this.lat, lim = Math.min(n, Math.round((end - t0) * sr));
    for (const c of this.chunks) { const p = Math.round((c.t - a) * sr); if (p >= lim || p + c.d.length <= 0) continue; const s = Math.max(0, -p), e = Math.min(c.d.length, lim - p); o.set(c.d.subarray(s, e), p + s); }
    const f = Math.min(n >> 1, sr * .003 | 0); for (let i = 0; i < f; i++) { o[i] *= i / f; o[n - 1 - i] *= i / f; } return b;
  }
  /* 先交出目前收到的部分讓循環能立刻接上，尾巴到齊後再換成完整版並存檔 */
  async finish(id, name, t0, t1, end) {
    this.busy++; const e = Math.min(t1, end), L = this.lat; SAMPLES.set(id, { name, buf: this.cut(t0, t1, end) });
    await new Promise(r => setTimeout(r, Math.max(0, e + L - this.ctx.currentTime) * 1000 + 180));
    const buf = this.cut(t0, t1, end), bytes = encodeWav([buf.getChannelData(0)], buf.sampleRate); this.hold.delete(t0); this.busy--; if (!this.on && !this.busy) this.chunks = []; SAMPLES.set(id, { name, buf, bytes });
    for (const s of this.eng.strips.values()) if (s.rt.src?.id === id) s.rt.src.key = null; this.onSave(id, { name, bytes });
  }
}
