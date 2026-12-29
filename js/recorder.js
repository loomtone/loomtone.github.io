/* 麥克風擷取：在音訊執行緒把每塊聲音連同精確時間送回主執行緒 */
registerProcessor('mic-tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(1024); this.n = 0; this.t = 0; }
  process(inp) {
    const c = inp[0], k = c.length; if (!k) return true;
    if (!this.n) this.t = currentTime;
    for (let i = 0; i < c[0].length; i++) { let v = 0; for (let j = 0; j < k; j++) v += c[j][i]; this.b[this.n++] = v / k; }
    if (this.n >= 1024) { this.port.postMessage({ t: this.t, d: this.b }, [this.b.buffer]); this.b = new Float32Array(1024); this.n = 0; }
    return true;
  }
});
