/* 在音訊執行緒逐取樣運算的效果：包絡、動態等化。即時播放與匯出混音用同一份程式 */
/* 舊版檔案已經登記過的名稱就跳過，讓補載入的新版只補上缺少的處理器 */
const regP = globalThis.registerProcessor, registerProcessor = (n, c) => { try { regP(n, c); } catch { } };
const K = s => 1 - Math.exp(-1 / Math.max(1, s * sampleRate));   // 一階平滑係數，s 為時間常數（秒）

/* 底層用掉的欄位是 p live n wq port end，效果自己的狀態不要用這些名字 */
class FxProc extends AudioWorkletProcessor {
  constructor(o) { super(); this.p = o.processorOptions.p; this.live = o.processorOptions.live; this.n = 0; this.wq = []; this.port.onmessage = ({ data: d }) => { if (d === 'end') this.end = true; else if (d === 'ping') this.port.postMessage('ack'); else if (d.at > currentTime) this.wq.push(d); else { this.wq = []; this.p = d.p; this.setup(); } }; }
  /* 自動化送來的參數帶有生效時刻 */
  due() { let d; while (this.wq.length && this.wq[0].at <= currentTime) d = this.wq.shift(); if (d) { this.p = d.p; this.setup(); } }
  meter(len, msg) { if (this.live && (this.n += len) > sampleRate / 25) { this.n = 0; this.port.postMessage(msg()); } }
}

/* 包絡：trig 每次加一代表重新觸發，until 是放開的時間；trig 為 0 表示還沒觸發過，聲音照常通過 */
registerProcessor('fx-env', class extends FxProc {
  static get parameterDescriptors() { return [{ name: 'trig', defaultValue: 0 }, { name: 'until', defaultValue: 0 }]; }
  constructor(o) { super(o); this.e = 1; this.g = 1; this.lv = 0; this.last = 0; this.s = [[0, 0], [0, 0]]; this.setup(); }
  setup() { const p = this.p; this.ka = 1 / Math.max(1, p.a * sampleRate); this.kd = K(p.d / 4); this.kr = K(p.r / 4); this.kl = K(.03); this.k1 = K(.0008); this.ki = K(.05); this.on = 10 ** (p.th / 20); }
  process([x], [y], q) {
    if (this.end) return false; this.due(); const p = this.p, n = y[0].length, T = q.trig, U = q.until, au = p.trig === 'audio', flt = p.tgt !== 'vol';
    for (const c of this.s) for (let i = 0; i < 2; i++) if (c[i] < 1e-20 && c[i] > -1e-20) c[i] = 0;
    let a1, a2, a3, k = 2 - Math.min(p.res / 20, .96) * 1.96;
    for (let i = 0; i < n; i++) {
      let gate, idle = false;
      if (au) {
        let v = 0; for (const c of x) v = Math.max(v, Math.abs(c[i])); this.lv = v > this.lv ? v : this.lv + (v - this.lv) * this.kl;
        if (!this.open && this.lv > this.on) this.open = this.att = true; else if (this.open && this.lv < this.on * .5) this.open = false; gate = this.open;
      } else {
        const t = T.length > 1 ? T[i] : T[0]; if (t !== this.last) { if (!this.last) this.e = 0; this.last = t; this.att = t > 0; }
        idle = !t; gate = currentTime + i / sampleRate < (U.length > 1 ? U[i] : U[0]);
      }
      if (idle) this.e += (1 - this.e) * this.ki; else if (gate) { if (this.att) { this.e += this.ka; if (this.e >= 1) { this.e = 1; this.att = false; } } else this.e += (p.s - this.e) * this.kd; } else { this.att = false; this.e -= this.e * this.kr; }
      this.g += (this.e - this.g) * this.k1;
      if (!flt) { const g = 1 - p.amt + p.amt * this.g; for (let c = 0; c < y.length; c++) y[c][i] = (x[c] || x[0])?.[i] * g || 0; continue; }
      if (!(i & 7)) { const f = Math.min(p.cut * 2 ** (p.amt * 8 * this.g), 18000, sampleRate * .45), g = Math.tan(Math.PI * f / sampleRate); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
      for (let c = 0; c < y.length; c++) { const s = this.s[c], v0 = ((x[c] || x[0])?.[i] || 0) + NZ[i & 127], v3 = v0 - s[1], v1 = a1 * s[0] + a2 * v3, v2 = s[1] + a2 * s[0] + a3 * v3; s[0] = 2 * v1 - s[0]; s[1] = 2 * v2 - s[1]; y[c][i] = p.tgt === 'lp' ? v2 : v0 - k * v1 - v2; }
    }
    this.meter(n, () => this.g); return true;
  }
});

/* 動態等化：每段各自偵測所在頻帶的音量，超過臨界值才往「動態量」的方向增減 */
registerProcessor('fx-deq', class extends FxProc {
  constructor(o) { super(o); this.b = Array.from({ length: 4 }, () => ({ e: 0, d: 0, det: [[0, 0], [0, 0]], z: [[0, 0], [0, 0]] })); this.setup(); }
  setup() {
    const p = this.p; this.ka = K(p.at); this.kr = K(p.re); this.o = p.out <= -60 ? 0 : 10 ** (p.out / 20);
    p.b.forEach((b, i) => { const q = b.t === 'peaking' ? b.q : .71, g = Math.tan(Math.PI * Math.min(b.f, sampleRate * .45) / sampleRate), k = 1 / q, a1 = 1 / (1 + g * (g + k)); Object.assign(this.b[i], { k, a1, a2: g * a1, a3: g * g * a1 }); });
  }
  /* 與瀏覽器內建濾波器相同的公式，畫面上的曲線才會一致 */
  coef(b, st, dB) {
    const w = 2 * Math.PI * Math.min(b.f, sampleRate * .49) / sampleRate, A = 10 ** (dB / 40), cs = Math.cos(w), sn = Math.sin(w); let b0, b1, b2, a0, a1, a2;
    if (b.t === 'peaking') { const al = sn / (2 * b.q); b0 = 1 + al * A; b1 = a1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    else { const s = b.t === 'lowshelf' ? 1 : -1, r = Math.SQRT2 * sn * Math.sqrt(A), P = A + 1, M = A - 1; b0 = A * (P - s * M * cs + r); b1 = s * 2 * A * (M - s * P * cs); b2 = A * (P - s * M * cs - r); a0 = P + s * M * cs + r; a1 = s * -2 * (M + s * P * cs); a2 = P + s * M * cs - r; }
    st.c = [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
  }
  process([x], [y]) {
    if (this.end) return false; this.due(); const p = this.p, n = y[0].length, C = y.length;
    for (let c = 0; c < C; c++) { const s = x[c] || x[0]; if (s) y[c].set(s); else y[c].fill(0); for (let i = 0; i < n; i++) y[c][i] += NZ[i & 127]; }
    for (let j = 0; j < p.b.length; j++) {
      const b = p.b[j], S = this.b[j]; if (!b.on) { S.d = S.e = 0; continue; }
      const { k, a1, a2, a3 } = S, G = b.rg < 0 ? -1 : 1, R = Math.abs(b.rg), sl = 1 - 1 / p.ra;
      for (let m = 0; m < n; m += 16) {
        for (let i = m; i < m + 16; i++) {
          let v = 0; for (let c = 0; c < C; c++) { const s = S.det[c], v0 = ((x[c] || x[0])?.[i] || 0) + NZ[i & 127], v3 = v0 - s[1], v1 = a1 * s[0] + a2 * v3, v2 = s[1] + a2 * s[0] + a3 * v3; s[0] = 2 * v1 - s[0]; s[1] = 2 * v2 - s[1]; v = Math.max(v, Math.abs(b.t === 'peaking' ? k * v1 : b.t === 'lowshelf' ? v2 : v0 - k * v1 - v2)); }
          S.e += (v - S.e) * (v > S.e ? this.ka : this.kr);
        }
        const over = 20 * Math.log10(S.e + 1e-7) - b.th; S.d = over > 0 ? G * Math.min(R, over * sl) : 0; this.coef(b, S, b.g + S.d); const [b0, b1, b2, d1, d2] = S.c;
        for (let c = 0; c < C; c++) { const z = S.z[c], o = y[c]; for (let i = m; i < m + 16; i++) { const v = o[i], w = b0 * v + z[0]; z[0] = b1 * v - d1 * w + z[1]; z[1] = b2 * v - d2 * w; o[i] = w; } }
      }
    }
    if (this.o !== 1) for (const o of y) for (let i = 0; i < n; i++) o[i] *= this.o;
    this.meter(n, () => this.b.map(s => [s.d, 20 * Math.log10(s.e + 1e-7)])); return true;
  }
});

/* ───── 第二批效果。輸入一律兩聲道：run(左, 右, 左輸出, 右輸出, 長度, 參數) ───── */
const ZERO = new Float32Array(128), TAU = 2 * Math.PI, dg = d => 10 ** (d / 20), og = d => d <= -60 ? 0 : dg(d);
const NZ = Float32Array.from({ length: 128 }, () => (Math.random() - .5) * 2e-13);
const hush = a => { for (let i = 0; i < a.length; i++) if (a[i] > 1e-6 || a[i] < -1e-6) return false; return true; };
class Fx2 extends FxProc {
  constructor(o) { super(o); this.z = new Float32Array(128); this.ia = new Float32Array(128); this.ib = new Float32Array(128); this.bc = 0; this.init(); this.setup(); }
  init() { }
  setup() { }
  process([x], [y], q) { if (this.end) return false; this.due(); const a = x[0] || ZERO; const n = y[0].length, r = y[1] || this.z;
    /* 極小的數值（1e-308 上下）會讓處理器慢好幾倍：輸入墊一層聽不到的微量雜訊（約 -260 dB），每隔一陣子再把快歸零的狀態清成 0 */
    if (!(this.bc = this.bc + 1 & 63)) for (const k of this.ks0 ||= Object.keys(this).filter(k => typeof this[k] === 'number')) { const v = this[k]; if (v < 1e-20 && v > -1e-20 && v !== 0) this[k] = 0; }
    /* 進來和出去都安靜超過 5 秒就休息，有聲音進來立刻恢復，省下整台效果器的運算 */
    if (hush(a) && (!x[1] || hush(x[1]))) { if (this.qt > sampleRate * 5) return true; } else this.qt = 0;
    const A = this.ia, B = this.ib, a2 = x[1] || a; for (let i = 0; i < n; i++) { const e = NZ[i & 127]; A[i] = a[i] + e; B[i] = a2[i] + e; } this.run(A, B, y[0], r, n, q); if (!Number.isFinite(y[0][n - 1] + r[n - 1])) { y[0].fill(0); r.fill(0); this.init(); this.setup(); } this.qt = hush(y[0]) && hush(r) ? (this.qt || 0) + n : 0; return true; }   /* 算壞了就靜音這一小塊並重來，不讓無效數值傳到後面的音軌 */
}
/* 可用小數位置讀取的環形緩衝 */
class Line { constructor(s) { this.b = new Float32Array(2 ** Math.ceil(Math.log2(s * sampleRate + 4))); this.m = this.b.length - 1; this.i = 0; } put(v) { this.b[this.i = this.i + 1 & this.m] = v; } get(d) { const n = Math.floor(d), f = d - n, k = this.i - n; return this.b[k & this.m] * (1 - f) + this.b[k - 1 & this.m] * f; } }

/* 限幅器：預看 2 毫秒，在峰值到達之前就先平滑降下來，所以輸出保證不超過上限 */
registerProcessor('fx-lim', class extends Fx2 {
  init() { const L = this.L = Math.round(.002 * sampleRate); this.a = new Float32Array(L); this.b = new Float32Array(L); this.r = new Float64Array(L).fill(1); this.h = new Float64Array(L).fill(1); this.sum = L; this.e = 1; this.k = 0; this.g = dg(this.p.gain); this.pk = 0; }
  setup() { this.gt = dg(this.p.gain); this.ce = dg(this.p.ce); this.kr = K(this.p.re / 3); this.ks = K(.01); }
  run(a, b, y, z, n) {
    const { L, r, h, ce } = this;
    for (let i = 0; i < n; i++) {
      this.g += (this.gt - this.g) * this.ks; const l = a[i] * this.g, q = b[i] * this.g, k = this.k = (this.k + 1) % L, pk = Math.max(Math.abs(l), Math.abs(q)); r[k] = pk > ce ? ce / pk : 1;
      let m = 1; for (let j = 0; j < L; j++) if (r[j] < m) m = r[j]; this.e = Math.min(m, this.e + (1 - this.e) * this.kr); this.sum += this.e - h[k]; h[k] = this.e; const g = this.sum / L, o = (k + 1) % L;
      this.a[k] = l; this.b[k] = q; y[i] = Math.max(-ce, Math.min(ce, this.a[o] * g)); z[i] = Math.max(-ce, Math.min(ce, this.b[o] * g)); if (pk > this.pk) this.pk = pk;
    }
    this.meter(n, () => { const v = 20 * Math.log10(this.pk / this.g + 1e-7); this.pk = 0; return v; });
  }
});

/* 噪音閘：關門的臨界值比開門低 4 dB，音量在邊緣時才不會抖動 */
registerProcessor('fx-gate', class extends Fx2 {
  init() { this.v = 0; this.g = 1; this.t = 0; }
  setup() { const p = this.p; this.on = dg(p.th); this.off = dg(p.th - 4); this.fl = p.fl <= -80 ? 0 : dg(p.fl); this.ka = K(p.at / 3); this.kr = K(p.re / 3); this.kd = K(.01); this.ho = p.ho * sampleRate; }
  run(a, b, y, z, n) { for (let i = 0; i < n; i++) { const v = Math.max(Math.abs(a[i]), Math.abs(b[i])); this.v = v > this.v ? v : this.v + (v - this.v) * this.kd; if (this.v > (this.open ? this.off : this.on)) { this.open = true; this.t = this.ho; } else if (this.t-- <= 0) this.open = false; this.g += this.open ? (1 - this.g) * this.ka : (this.fl - this.g) * this.kr; y[i] = a[i] * this.g; z[i] = b[i] * this.g; } this.meter(n, () => [20 * Math.log10(this.v + 1e-7), this.g]); }
});

/* 瞬態塑形：比較快慢兩種包絡的差距，差多少就加強或減弱多少 */
registerProcessor('fx-trans', class extends Fx2 {
  init() { this.f = this.s = this.u = this.w = 0; this.g = 1; this.k1 = K(.0005); this.k2 = K(.02); this.kr = K(.05); this.kq = K(.02); this.kl = K(.25); this.kg = K(.0007); }
  setup() { this.o = og(this.p.out); }
  run(a, b, y, z, n) {
    const p = this.p, E = 1e-4; for (let i = 0; i < n; i++) {
      const v = Math.max(Math.abs(a[i]), Math.abs(b[i])), F = (k, up, dn) => this[k] += (v - this[k]) * (v > this[k] ? up : dn); F('f', this.k1, this.kr); F('s', this.k2, this.kr); F('u', this.k1, this.kq); F('w', this.k1, this.kl);
      const d = p.at * 20 * Math.log10((this.f + E) / (this.s + E)) + p.su * 20 * Math.log10((this.w + E) / (this.u + E)); this.g += (dg(Math.max(-24, Math.min(15, d))) - this.g) * this.kg; y[i] = a[i] * this.g * this.o; z[i] = b[i] * this.g * this.o;
    }
  }
});

registerProcessor('fx-phaser', class extends Fx2 {
  init() { this.ph = 0; this.c = [0, 1].map(() => ({ x: new Float64Array(12), y: new Float64Array(12), l: 0, a: 0 })); }
  run(a, b, y, z, n) {
    const p = this.p, N = +p.st; for (let i = 0; i < n; i++) {
      if (!(i & 7)) { this.ph = (this.ph + 8 * p.rate / sampleRate) % 1; for (let c = 0; c < 2; c++) { const f = Math.min(p.f * 2 ** (p.dep * 2.2 * Math.sin(TAU * (this.ph + c * .2))), sampleRate * .45), t = Math.tan(Math.PI * f / sampleRate); this.c[c].a = (t - 1) / (t + 1); } }
      for (let c = 0; c < 2; c++) { const s = this.c[c], x = c ? b[i] : a[i]; let v = x + s.l * p.fb; for (let j = 0; j < N; j++) { const w = s.a * (v - s.y[j]) + s.x[j]; s.x[j] = v; s.y[j] = w; v = w; } s.l = v; (c ? z : y)[i] = x * (1 - p.mix) + v * p.mix; }
    }
  }
});

registerProcessor('fx-flanger', class extends Fx2 {
  init() { this.ph = 0; this.l = [new Line(.03), new Line(.03)]; this.d = this.p.d; this.ks = K(.03); this.q = this.p.dep; }
  run(a, b, y, z, n) {
    const p = this.p; for (let i = 0; i < n; i++) {
      this.ph = (this.ph + p.rate / sampleRate) % 1; this.d += (p.d - this.d) * this.ks; this.q += (p.dep - this.q) * this.ks;
      for (let c = 0; c < 2; c++) { const x = c ? b[i] : a[i], L = this.l[c], d = this.d + this.q * 6 * (.5 - .5 * Math.cos(TAU * (this.ph + c * .25))), v = L.get(d * sampleRate / 1000); L.put(x + v * p.fb); (c ? z : y)[i] = x * (1 - p.mix) + v * p.mix; }
    }
  }
});

/* 黑膠磁帶：飄移 → 飽和 → 頻寬變窄 → 雜訊。雜訊只在有聲音時出現 */
registerProcessor('fx-vinyl', class extends Fx2 {
  init() { this.l = [new Line(.04), new Line(.04)]; this.t = 0; this.w = this.p.wob; this.f = [0, 1].map(() => [0, 0, 0, 0]); this.r = 22222; this.act = this.hold = 0; this.hs = [0, 0]; this.cr = 0; this.pn = .5; this.ks = K(.05); this.ka = K(.25); this.kc = K(.0004); }
  rnd() { return (this.r = this.r * 16807 % 2147483647) / 2147483647; }
  setup() { const p = this.p; this.kl = 1 - Math.exp(-TAU * 16000 * 2 ** (-p.age * 2.8) / sampleRate); this.kh = 1 - Math.exp(-TAU * 15 * 2 ** (p.age * 4.3) / sampleRate); this.dr = dg(p.dr); this.o = og(p.out); this.nz = p.no * p.no; }
  run(a, b, y, z, n) {
    for (let i = 0; i < n; i++) {
      this.w += (this.p.wob - this.w) * this.ks; this.t += 1 / sampleRate; const w = this.w, d = (.0004 + w * (.0068 + .006 * Math.sin(TAU * .55 * this.t) + .00015 * Math.sin(TAU * 6.3 * this.t) + .0006 * Math.sin(TAU * 1.7 * this.t))) * sampleRate;
      if (Math.max(Math.abs(a[i]), Math.abs(b[i])) > 2e-4) this.hold = sampleRate; this.act += ((this.hold-- > 0 ? 1 : 0) - this.act) * this.ka;
      if (this.rnd() < 9 / sampleRate) { this.cr = .05 + .4 * this.rnd() ** 4; this.pn = this.rnd(); } this.cr -= this.cr * this.kc;
      for (let c = 0; c < 2; c++) { const L = this.l[c], f = this.f[c]; L.put(c ? b[i] : a[i]); let v = Math.tanh(L.get(d) * this.dr) / Math.sqrt(this.dr); const ns = this.rnd() * 2 - 1; this.hs[c] += (ns - this.hs[c]) * .3; v += this.nz * this.act * (this.hs[c] * .03 + this.cr * ns * (c ? this.pn : 1 - this.pn)); f[0] += (v - f[0]) * this.kl; f[1] += (f[0] - f[1]) * this.kl; f[2] += (f[1] - f[2]) * this.kh; v = f[1] - f[2]; f[3] += (v - f[3]) * this.kh; (c ? z : y)[i] = (v - f[3]) * this.o; }
    }
  }
});

/* 節奏重複：trig 每次加一就抓住接下來的一小段（這時原聲照常通過），然後重複到時間結束 */
registerProcessor('fx-rep', class extends Fx2 {
  static get parameterDescriptors() { return [{ name: 'trig', defaultValue: 0 }]; }
  init() { this.b = [0, 1].map(() => new Float32Array(3 * sampleRate)); this.last = 0; this.k = -1; this.d = 1; this.ks = K(.002); }
  run(a, b, y, z, n, q) {
    const p = this.p, T = q.trig, [A, B] = this.b, fd = .002 * sampleRate; for (let i = 0; i < n; i++) {
      const t = T.length > 1 ? T[i] : T[0]; if (t !== this.last) { this.last = t; this.k = t ? 0 : -1; this.g = Math.min(A.length, Math.round(+p.grid * p.spb * sampleRate)); this.len = Math.round(+p.len * p.spb * sampleRate); this.ins = p.md === 'ins'; }
      let l = 0, r = 0, dry = 1;
      if (this.k >= 0) { const k = this.k++, g = this.g; if (k < g) { A[k] = a[i]; B[k] = b[i]; } else { const c = Math.floor(k / g), j = k - c * g, s = j * 2 ** (-p.pit * c / 12), m = Math.floor(s), f = s - m, w = (1 - p.dec) ** c * Math.min(1, (j + 1) / fd, (g - j) / fd); l = (A[m] * (1 - f) + (A[m + 1 < g ? m + 1 : m]) * f) * w; r = (B[m] * (1 - f) + (B[m + 1 < g ? m + 1 : m]) * f) * w; if (this.ins) dry = 0; } if (this.k >= this.len) this.k = -1; }
      this.d += (dry - this.d) * this.ks; y[i] = a[i] * this.d + l; z[i] = b[i] * this.d + r;
    }
  }
});

/* 移頻：用兩串全通濾波器做出相差 90 度的一對訊號，再和正弦、餘弦相乘，只留下單邊頻率 */
const HA = [.6923878, .9360654322959, .988229522686, .9987488452737].map(v => v * v), HB = [.4021921162426, .856171088242, .9722909545651, .9952884791278].map(v => v * v);
registerProcessor('fx-shift', class extends Fx2 {
  init() { this.ph = 0; this.c = [0, 1].map(() => ({ s: new Float64Array(32), d: 0 })); }
  run(a, b, y, z, n) {
    const p = this.p; for (let i = 0; i < n; i++) {
      this.ph = (this.ph + p.f / sampleRate) % 1; const cs = Math.cos(TAU * this.ph), sn = Math.sin(TAU * this.ph) * (p.md === 'down' ? 1 : -1);
      for (let c = 0; c < 2; c++) { const x = c ? b[i] : a[i], C = this.c[c], s = C.s; let w; if (p.md === 'ring') w = x * cs * 1.41; else { const ap = (C2, o) => { let v = x; for (let j = 0; j < 4; j++) { const k = o + j * 4, u = C2[j] * (v + s[k + 3]) - s[k + 1]; s[k + 1] = s[k]; s[k] = v; s[k + 3] = s[k + 2]; s[k + 2] = u; v = u; } return v; }, I = C.d, Q = ap(HB, 16); C.d = ap(HA, 0); w = I * cs - Q * sn; } (c ? z : y)[i] = x * (1 - p.mix) + w * p.mix; }
    }
  }
});

/* 共鳴器：每個音是一條帶阻尼的延遲迴路 */
const CHN = { one: [0], oct: [0, 12, 24], fifth: [0, 7, 12, 19], maj: [0, 4, 7, 12, 16], min: [0, 3, 7, 12, 15], m7: [0, 3, 7, 10, 14] };
registerProcessor('fx-reso', class extends Fx2 {
  init() { this.v = Array.from({ length: 5 }, () => ({ l: [new Line(.05), new Line(.05)], f: [0, 0], d: 0, on: 0 })); this.h = [0, 0]; this.kh = 1 - Math.exp(-TAU * 60 / sampleRate); this.ks = K(.02); }
  setup() { const p = this.p, N = CHN[p.md]; this.v.forEach((v, i) => { v.t = i < N.length ? 1 : 0; if (!v.d) v.on = v.t; if (!v.t) return; const f = 440 * 2 ** ((p.note + N[i] - 69) / 12), w = TAU * f / sampleRate, k = v.k = 1 - Math.exp(-TAU * Math.min(f * 2 ** (2 + p.tone * 5), sampleRate * .4) / sampleRate), re = 1 - (1 - k) * Math.cos(w), im = (1 - k) * Math.sin(w); v.n = sampleRate / f - Math.atan2(im, re) / w; if (!v.d) v.d = v.n; v.fb = Math.min(.9995, 10 ** (-3 / (f * p.dec)) * Math.hypot(re, im) / k); v.in = (1 - v.fb * v.fb) ** .3; }); this.o = 1.1 / Math.sqrt(N.length); }
  run(a, b, y, z, n) {
    const p = this.p; for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) {
      const x = c ? b[i] : a[i]; this.h[c] += (x - this.h[c]) * this.kh; const e = x - this.h[c]; let s = 0;
      for (const v of this.v) { if (!v.t && v.on < 1e-4) continue; if (c === 0) { v.on += (v.t - v.on) * this.ks; v.d += (v.n - v.d) * this.ks; } const L = v.l[c], o = L.get(v.d - 1); v.f[c] += (o - v.f[c]) * v.k; L.put(e * v.in + v.f[c] * v.fb); s += o * v.on; }
      (c ? z : y)[i] = x * (1 - p.mix) + Math.tanh(s * this.o) * p.mix;
    }
  }
});

/* ───── 經典硬體。依公開資料重做同類電路的行為 ───── */
const lin = v => 20 * Math.log10(v + 1e-9), clip = (v, a, b) => v < a ? a : v > b ? b : v;
/* 雙二階濾波器，兩聲道。set 之後係數會平滑過渡，轉旋鈕不會有雜音 */
class Bq {
  constructor() { this.t = null; this.c = [1, 0, 0, 0, 0]; this.s = [0, 0, 0, 0]; this.k = K(.01); this.mv = 0; }
  set(t, f, q = .7071, dB = 0) {
    const w = TAU * Math.min(f, sampleRate * .47) / sampleRate, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q), A = 10 ** (dB / 40); let b0, b1, b2, a0, a1, a2;
    if (t === 'lp') { b1 = 1 - cs; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; } else if (t === 'hp') { b1 = -1 - cs; b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; } else if (t === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (t === 'pk') { b0 = 1 + al * A; b1 = a1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    else { const s = t === 'ls' ? 1 : -1, r = 2 * Math.sqrt(A) * al, P = A + 1, M = A - 1; b0 = A * (P - s * M * cs + r); b1 = s * 2 * A * (M - s * P * cs); b2 = A * (P - s * M * cs - r); a0 = P + s * M * cs + r; a1 = s * -2 * (M + s * P * cs); a2 = P + s * M * cs - r; }
    const c = [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]; if (this.t) { this.t = c; this.mv = sampleRate * .08; } else this.t = this.c = c; return this;
  }
  tick() { if (this.mv > 0) { this.mv--; const c = this.c = this.c === this.t ? [...this.c] : this.c, t = this.t; for (let i = 0; i < 5; i++) c[i] += (t[i] - c[i]) * this.k; if (this.mv <= 0) this.c = this.t; } }
  run(v, ch) { if (!ch) this.tick(); const c = this.c, s = this.s, i = ch * 2, w = c[0] * v + s[i]; s[i] = c[1] * v - c[3] * w + s[i + 1]; s[i + 1] = c[2] * v - c[4] * w; return w; }
}
/* 飽和曲線。hard 用積分差分的算法，重度失真時比較不會產生刺耳的折疊雜音，但會少一點高頻，只用在本來就會濾掉高頻的音箱 */
const lch = v => { const a = Math.abs(v); return a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; };
class Sat { constructor(hard) { this.hard = hard; this.x = [0, 0]; this.F = [0, 0]; } run(v, ch) { if (!this.hard) return Math.tanh(v); const d = v - this.x[ch], F = lch(v), o = Math.abs(d) < 1e-4 ? Math.tanh((v + this.x[ch]) / 2) : (F - this.F[ch]) / d; this.x[ch] = v; this.F[ch] = F; return o; } }
const tubeB = .28, tubeC = Math.tanh(tubeB);   // 不對稱的偏壓，會多出偶次泛音
/* 逐漸逼近目標值，轉旋鈕時不會有階梯聲 */
class Glide { constructor(s = .015) { this.k = K(s); this.v = null; } to(t) { this.t = t; if (this.v == null) this.v = t; } get() { const d = this.t - this.v; return this.v = d < 1e-9 && d > -1e-9 ? this.t : this.v + d * this.k; } }
class Rk extends Fx2 { gl(k, v, s) { (this['g_' + k] ||= new Glide(s)).to(v); } knee(d, r, w) { return d <= -w / 2 ? 0 : d >= w / 2 ? d * (1 - 1 / r) : (1 - 1 / r) * (d + w / 2) ** 2 / (2 * w); } }

registerProcessor('fx-fet', class extends Rk {
  init() { this.e = 0; this.s = new Sat(); this.dc = new Bq().set('hp', 8); this.q = 0; }
  setup() {
    const p = this.p, all = p.ra === 'all'; this.r = all ? 14 : +p.ra; this.th = all ? -26 : -24 + { 4: 0, 8: 1.5, 12: 3, 20: 4 }[p.ra]; this.w = all ? 1 : 6 - this.r * .2; this.all = all;
    this.ka = K(.0008 * 40 ** (-(p.at - 1) / 6) / 2.2); this.kr = K(1.1 * 22 ** (-(p.re - 1) / 6) / 3); this.gl('i', dg(p.in)); this.gl('o', dg(p.out)); this.gl('m', p.mix);
  }
  run(a, b, y, z, n) {
    for (let i = 0; i < n; i++) {
      const gi = this.g_i.get(), go = this.g_o.get(), m = this.g_m.get(), l = a[i] * gi, r = b[i] * gi, v = lin(Math.max(Math.abs(l), Math.abs(r))) - this.th, t = this.knee(v, this.r, this.w), d = t - this.e;
      this.e += d * (d > 0 ? this.ka : this.kr * (this.all ? 1.6 : 1)); const g = dg(-this.e), k = (this.all ? 1.9 : 1.1) + this.e * .02;
      const f = (x, c) => this.dc.run((this.s.run(x * g * k + .06, c)) / k, c); y[i] = a[i] * (1 - m) + f(l, 0) * go * 1.6 * m; z[i] = b[i] * (1 - m) + f(r, 1) * go * 1.6 * m;
    }
    this.meter(n, () => this.e);
  }
});

/* 光學：放開時先快速回到一半，剩下的慢慢放。壓得越久，後段越慢 */
registerProcessor('fx-opto', class extends Rk {
  init() { this.f = this.s = this.h = 0; this.sat = new Sat(); this.sc = new Bq(); this.dc = new Bq().set('hp', 8); this.ka = K(.005); this.k1 = K(.045); this.ks = K(.06); this.kh = K(4); }
  setup() { const p = this.p; this.r = p.md === 'lim' ? 12 : 3.2; this.th = 2 - p.pk * .46; this.sc.set('hs', 1500, .6, p.hf * 12); this.gl('o', dg(p.gain)); this.gl('m', p.mix); this.on = p.pk > 0; }
  run(a, b, y, z, n) {
    for (let i = 0; i < n; i++) {
      const v = Math.max(Math.abs(this.sc.run(a[i], 0)), Math.abs(this.sc.run(b[i], 1))), t = this.on ? Math.min(40, this.knee(lin(v) - this.th, this.r, 14)) : 0; this.f += (t - this.f) * (t > this.f ? this.ka : this.k1);
      this.h += ((this.f > 1 ? 1 : 0) - this.h) * this.kh; this.s += (this.f - this.s) * (this.f > this.s ? this.ks : 1 / ((.8 + 4 * this.h) * sampleRate / 2.5)); const e = this.e = (this.f + this.s) / 2, g = dg(-e) * this.g_o.get(), m = this.g_m.get();
      y[i] = a[i] * (1 - m) + this.dc.run((this.sat.run(a[i] * g * .8 + tubeB * .5, 0)) * 1.28, 0) * m; z[i] = b[i] * (1 - m) + this.dc.run((this.sat.run(b[i] * g * .8 + tubeB * .5, 1)) * 1.28, 1) * m;
    }
    this.meter(n, () => this.e);
  }
});

/* 可變增益真空管：超過越多比率越高。位置 5、6 會依壓縮持續多久自動變慢 */
const MUTC = { 1: [.0002, .3], 2: [.0002, .8], 3: [.0004, 2], 4: [.0004, 5], 5: [.0004, 2, 10], 6: [.0002, .3, 10] };
registerProcessor('fx-mu', class extends Rk {
  init() { this.f = this.s = 0; this.sat = new Sat(); this.sc = new Bq(); this.dc = new Bq().set('hp', 8); }
  setup() { const p = this.p, [a, r, l] = MUTC[p.tc]; this.ka = K(a * 4); this.kr = K(r / 3); this.sl = !!l; this.kl = K((l || 1) / 3); this.ks = K(.5); this.sc.set('hp', p.sc, .7); this.gl('i', dg(p.in)); this.gl('o', dg(p.out)); this.gl('m', p.mix); }
  run(a, b, y, z, n) {
    for (let i = 0; i < n; i++) {
      const gi = this.g_i.get(), l = a[i] * gi, r = b[i] * gi, v = lin(Math.max(Math.abs(this.sc.run(l, 0)), Math.abs(this.sc.run(r, 1)))) - this.p.th, x = v > 0 ? v * v / (v + 12) * .9 : 0;
      this.f += (x - this.f) * (x > this.f ? this.ka : this.kr); if (this.sl) this.s += (this.f * .8 - this.s) * (this.f * .8 > this.s ? this.ks : this.kl); else this.s = 0; const e = this.e = Math.max(this.f, this.s), g = dg(-e), o = this.g_o.get(), m = this.g_m.get();
      const f = (q, c) => this.dc.run((this.sat.run(q * g * .7 + tubeB, c) - tubeC) * 1.54, c) * o; y[i] = a[i] * (1 - m) + f(l, 0) * m; z[i] = b[i] * (1 - m) + f(r, 1) * m;
    }
    this.meter(n, () => this.e);
  }
});

registerProcessor('fx-tubeq', class extends Rk {
  init() { this.f = [0, 1, 2, 3].map(() => new Bq()); this.s = new Sat(); this.dc = new Bq().set('hp', 8); }
  setup() { const p = this.p, [a, b, c, d] = this.f, lf = +p.lf; a.set('ls', lf * 1.6, .55, p.lb * 1.35); b.set('ls', lf * 3.4, .5, -p.la * 1.75 * (1 - p.lb * .058)); c.set('pk', p.hf * 1000, 2.6 - p.bw * .22, p.hb * (1.8 - p.bw * .06)); d.set('hs', p.af * 900, .55, -p.ha * 1.6); this.gl('d', .15 + p.dr * p.dr * 3.5); this.gl('o', og(p.out)); }
  run(a, b, y, z, n) { for (let i = 0; i < n; i++) { const d = this.g_d.get(), o = this.g_o.get(); for (let c = 0; c < 2; c++) { let v = c ? b[i] : a[i]; for (const f of this.f) v = f.run(v, c); v = this.dc.run((this.s.run(v * d + tubeB, c) - tubeC) / d / (1 - tubeC * tubeC), c) * o; (c ? z : y)[i] = v; } } }
});

registerProcessor('fx-strip', class extends Rk {
  init() { this.f = [0, 1, 2, 3, 4, 5].map(() => new Bq()); this.e = 0; this.g = 1; this.v = 0; this.ka = K(.004); this.kv = K(.02); this.go = K(.0007); this.gc = K(.06); this.s = new Sat(); }
  setup() { const p = this.p, F = this.f; F[0].set('hp', p.hp <= 16 ? 5 : p.hp, .75); F[1].set('lp', p.lp >= 22000 ? 40000 : p.lp, .7); F[2].set('hs', p.hf, .7, p.hg); F[3].set('pk', p.mf, p.mq, p.mg); F[4].set('pk', p.nf, p.nq, p.ng); F[5].set('ls', p.lf, .7, p.lg); this.kr = K(p.re / 3); this.gate = p.gt > -80; this.on = dg(p.gt); this.mk = p.th < 10 ? (0 - p.th + 10) * (1 - 1 / p.ra) * .22 : 0; this.gl('m', dg(this.mk)); this.gl('o', og(p.out)); }
  run(a, b, y, z, n) {
    const p = this.p; for (let i = 0; i < n; i++) {
      let l = a[i], r = b[i]; const pk = Math.max(Math.abs(l), Math.abs(r)); this.v = pk > this.v ? pk : this.v + (pk - this.v) * this.kv; const T = !this.gate || this.v > this.on ? 1 : .01; this.g += (T - this.g) * (T > this.g ? this.go : this.gc);
      for (const f of this.f) { l = f.run(l, 0); r = f.run(r, 1); } const v = p.th >= 10 ? 0 : this.knee(lin(Math.max(Math.abs(l), Math.abs(r))) - p.th, p.ra, 6); this.e += (v - this.e) * (v > this.e ? this.ka : this.kr); const g = dg(-this.e) * this.g * this.g_m.get() * this.g_o.get(); y[i] = this.s.run(l * g * .35, 0) / .35; z[i] = this.s.run(r * g * .35, 1) / .35;
    }
    this.meter(n, () => [this.e, this.g < .5 ? 1 : 0]);
  }
});

const VAT = { s: .08, ms: .04, m: .02, mf: .008, f: .002 };
registerProcessor('fx-vox', class extends Rk {
  init() { this.f = [0, 1, 2, 3, 4].map(() => new Bq()); this.d1 = new Bq(); this.d2 = new Bq(); this.e = this.d = 0; this.lv = this.hv = 0; this.s = new Sat(); this.dc = new Bq().set('hp', 8); this.kd = K(.001); this.kq = K(.05); }
  setup() { const p = this.p, F = this.f; F[0].set('hp', +p.lc || 5, .7); F[1].set('ls', 180, .6, p.lo); F[2].set('pk', 900, .9, p.mid); F[3].set('pk', 4200, .8, p.pre); F[4].set('hs', 11000, .6, p.air); this.d1.set('hp', p.df * .8, .8); this.ka = K(VAT[p.at] / 2); this.kr = K(p.re / 3); this.kh = 1 - Math.exp(-TAU * p.df * .8 / sampleRate); this.gl('g', dg(p.gain)); this.gl('d', .2 + p.dr * p.dr * 3); this.gl('m', dg(-p.th * .22)); this.gl('o', og(p.out)); this.dt = -14 - p.ds * 26; }
  run(a, b, y, z, n) {
    const p = this.p; this.h ||= [0, 0]; for (let i = 0; i < n; i++) {
      const G = this.g_g.get(), D = this.g_d.get(), M = this.g_m.get(), O = this.g_o.get(); let l = this.f[0].run(a[i] * G, 0), r = this.f[0].run(b[i] * G, 1);
      l = this.dc.run((this.s.run(l * D + tubeB, 0) - tubeC) / D / .926, 0); r = this.dc.run((this.s.run(r * D + tubeB, 1) - tubeC) / D / .926, 1);
      const v = this.knee(lin(Math.max(Math.abs(l), Math.abs(r))) - p.th, 3.1, 8); this.e += (v - this.e) * (v > this.e ? this.ka : this.kr); const g = dg(-this.e) * M; l *= g; r *= g;
      const s = Math.max(Math.abs(this.d1.run(l, 0)), Math.abs(this.d1.run(r, 1))), q = p.ds > 0 ? clip(lin(s) - this.dt, 0, 24 * p.ds) * .8 : 0; this.d += (q - this.d) * (q > this.d ? this.kd : this.kq); const k = 1 - dg(-this.d);
      this.h[0] += (l - this.h[0]) * this.kh; this.h[1] += (r - this.h[1]) * this.kh; l -= (l - this.h[0]) * k; r -= (r - this.h[1]) * k;
      for (let j = 1; j < 5; j++) { l = this.f[j].run(l, 0); r = this.f[j].run(r, 1); } y[i] = l * O; z[i] = r * O;
    }
    this.meter(n, () => [this.e, this.d]);
  }
});

/* 自動校音：每 5 毫秒找一次音高，再用和音高週期同步的方式移動聲音 */
registerProcessor('fx-tune', class extends Rk {
  init() { this.D = Math.max(1, Math.round(sampleRate / 11025)); this.dr = sampleRate / this.D; this.N = 512; this.b = new Float32Array(this.N); this.bi = 0; this.dc = 0; this.lp = 0; this.lp2 = 0; this.L = [new Line(.2), new Line(.2)]; this.T = sampleRate / 200; this.f0 = 0; this.hop = Math.round(.005 * sampleRate); this.t = 0; this.sh = this.st = 0; this.pos = 0; this.x = 0; this.xt = 0; this.xl = 0; this.kl = 1 - Math.exp(-TAU * 1000 / sampleRate); this.nt = null; this.hold = 0; this.lat = .012 * sampleRate; this.pos = this.lat; this.un = 0; }
  setup() { this.ks = this.p.sp <= 0 ? 1 : 1 - Math.exp(-5 / this.p.sp); this.gl('m', this.p.mix); }
  detect() {
    const { b, N, dr } = this, i0 = this.bi, W = 230, hi = Math.min(N - W - 2, Math.floor(dr / 65)), lo = Math.floor(dr / 900), q = this.q ||= new Float32Array(N), d = this.df ||= new Float32Array(N); let e = 0; for (let i = 0; i < N; i++) { q[i] = b[(i0 + i) % N]; e += q[i] * q[i]; } if (e / N < 1e-6) return 0;
    let s = 0, best = 0, bv = 9; d[0] = 1; const o = N - W; for (let t = 1; t <= hi; t++) { let v = 0; for (let i = 0; i < W; i++) { const x = q[o + i] - q[o + i - t]; v += x * x; } s += v; d[t] = v * t / (s || 1); }
    for (let t = lo; t < hi; t++) if (d[t] < .16 && d[t] <= d[t + 1]) { best = t; bv = d[t]; break; } if (!best) { for (let t = lo; t < hi; t++) if (d[t] < bv) { bv = d[t]; best = t; } if (bv > .32) return 0; }
    const A = d[best - 1], B = d[best], C = d[best + 1], k = A + C - 2 * B; return dr / (best + (k > 0 ? clip((A - C) / (2 * k), -1, 1) : 0));
  }
  track() {
    const f = this.detect(), p = this.p, m = p.mask; if (!f) { this.un++; if (this.un > 4) { this.f0 = 0; this.nt = null; this.st = p.tr; } this.sh += (this.st - this.sh) * .3; return; } this.un = 0;
    const n = 69 + 12 * Math.log2(f / 440); this.f0 = f; let best = Math.round(n), bd = 99; for (let k = Math.floor(n) - 6; k <= n + 7; k++) if (m[(k % 12 + 12) % 12]) { const d = Math.abs(k - n) - (k === this.nt ? .18 : 0); if (d < bd) { bd = d; best = k; } }
    if (best !== this.nt) { this.nt = best; this.hold = 0; } else this.hold++; this.n = n; const target = best - n + p.tr, slow = p.hu > 0 && this.hold > 24 ? 1 / (1 + p.hu * 9) : 1; this.sh += (target - this.sh) * Math.min(1, this.ks * slow); this.T = sampleRate / f;
  }
  run(a, b, y, z, n) {
    const [A, B] = this.L; for (let i = 0; i < n; i++) {
      A.put(a[i]); B.put(b[i]); this.lp += ((a[i] + b[i]) / 2 - this.lp) * this.kl; this.lp2 += (this.lp - this.lp2) * this.kl; if (++this.dc >= this.D) { this.dc = 0; this.b[this.bi] = this.lp2; this.bi = (this.bi + 1) % this.N; } if (++this.t >= this.hop) { this.t = 0; this.track(); }
      /* pos 是讀取點落後多少。跑太遠就跳一個週期，兩段重疊淡接 */
      const r = 2 ** (this.sh / 12); this.pos += 1 - r; if (this.xl) this.xo += 1 - r;
      if (!this.xl) { const T = this.T, mid = this.lat; let j = 0; if (this.pos < mid - T * .55 || this.pos < 8) j = Math.max(1, Math.ceil((8 - this.pos) / T)) * T; else if (this.pos > mid + T * .55) j = -T; if (j && this.pos + j > 4) { this.xo = this.pos; this.pos += j; this.xl = this.xn = Math.round(clip(T * .7, 60, 400)); if (this.pos + (1 - r) * this.xn < 4) this.pos += T; } }
      let l, q; if (this.xl) { const w = .5 - .5 * Math.cos(Math.PI * (1 - this.xl / this.xn)), xo = Math.max(1, this.xo), po = Math.max(1, this.pos); l = A.get(po) * w + A.get(xo) * (1 - w); q = B.get(po) * w + B.get(xo) * (1 - w); this.xl--; } else { const po = Math.max(1, this.pos); l = A.get(po); q = B.get(po); }
      const m = this.g_m.get(), k = this.lat; y[i] = l * m + (m < .999 ? A.get(k) * (1 - m) : 0); z[i] = q * m + (m < .999 ? B.get(k) * (1 - m) : 0);
    }
    this.meter(n, () => this.f0 ? [this.n, this.nt + this.p.tr, this.n + this.sh] : null);
  }
});

/* 彈簧殘響：一串全通讓高低頻先後到達，再加上來回反射 */
class Spring {
  constructor() { this.A = [0, 1].map(() => Array.from({ length: 24 }, () => [0, 0])); this.D = [[.0337, .0411], [.0371, .0443]].map(d => d.map(s => ({ l: new Line(.06), s: s * sampleRate, f: 0 }))); this.lp = [0, 0]; this.hp = [0, 0]; }
  run(v, c) { const lp = this.lp[c] += (v - this.lp[c]) * .42, hp = this.hp[c] += (lp - this.hp[c]) * .016; let x = lp - hp, o = 0; for (const D of this.D[c]) { const e = D.l.get(D.s); D.f += (e - D.f) * .45; D.l.put(x - D.f * .74); o += e; } x = o * .7; for (const s of this.A[c]) { const y = -.6 * x + s[0]; s[0] = x + .6 * y; x = y; } return x; }
}

const AMPS = {   // 前級推力、第二級推力、低切、音調電路中心、箱體（低切、共鳴頻率與增益、中頻、清晰度、高切）
  cl: { g1: .5, r1: 16, g2: .7, tight: 60, mf: 500, cab: [85, 120, 2.5, 550, -3, 3400, 6, 5600], lv: 1.35 }, br: { g1: 1, r1: 60, g2: 1.5, tight: 110, mf: 750, cab: [80, 120, 3.5, 700, 1, 2700, 6, 4900], lv: .34 }, hi: { g1: 3, r1: 230, g2: 2.6, tight: 170, mf: 650, cab: [72, 105, 5, 480, -4, 2600, 5.5, 4600], lv: .24 } };
registerProcessor('fx-amp', class extends Rk {
  init() { this.f = Array.from({ length: 13 }, () => new Bq()); this.s1 = new Sat(1); this.s2 = new Sat(1); this.s3 = new Sat(); this.sp = new Spring(); this.f[1].set('hp', 20); this.f[6].set('hp', 20); this.lv = 0; }
  setup() {
    const p = this.p, A = AMPS[p.md], F = this.f, C = A.cab, t = v => (v - 5) / 5, k = 2 ** ((.5 - p.mic) * 1.5); F[0].set('hp', A.tight, .6); F[2].set('ls', 140, .6, t(p.ba) * 11); F[3].set('pk', A.mf, .7, t(p.mi) * 9); F[4].set('hs', 2200, .6, t(p.tr) * 11); F[5].set('hs', 3800, .6, p.pr * .8 - 3);
    F[7].set('hp', C[0], .9); F[8].set('pk', C[1], 1, C[2] + p.mic * 2); F[9].set('pk', C[3], .8, C[4]); F[10].set('pk', C[5], 1.1, C[6] * (1.4 - p.mic * 1.5)); F[11].set('lp', C[7] * k, .8); F[12].set('lp', C[7] * k * 1.15, .7); this.gl('g', A.g1 * A.r1 ** (p.gain / 10)); this.gl('h', A.g2); this.gl('l', A.lv / (1 + p.gain * .035)); this.gl('r', (p.rv / 10) ** 1.5 * 1.1); this.gl('o', dg(p.out));
  }
  run(a, b, y, z, n) {
    const F = this.f; for (let i = 0; i < n; i++) {
      const g = this.g_g.get(), h = this.g_h.get(), l = this.g_l.get(), rv = this.g_r.get(), o = this.g_o.get(); for (let c = 0; c < 2; c++) {
        let v = F[0].run(c ? b[i] : a[i], c); v = F[1].run(this.s1.run(v * g + tubeB, c) - tubeC, c); v = this.s2.run(v * h - .1, c); v = F[6].run(v, c); for (let j = 2; j < 6; j++) v = F[j].run(v, c); v += this.sp.run(v, c) * rv; v = this.s3.run(v * .9, c); for (let j = 7; j < 13; j++) v = F[j].run(v, c); (c ? z : y)[i] = v * l * o;
      }
      const v = Math.abs(y[i]); this.lv = v > this.lv ? v : this.lv * .9997;
    }
    this.meter(n, () => lin(this.lv));
  }
});

const HEADS = { 1: [1, 0, 0, 0], 2: [0, 1, 0, 0], 3: [0, 0, 1, 0], 4: [0, 1, 1, 0], 5: [1, 0, 0, 1], 6: [0, 1, 0, 1], 7: [0, 0, 1, 1], 8: [1, 1, 0, 1], 9: [0, 1, 1, 1], 10: [1, 0, 1, 1], 11: [1, 1, 1, 1], 12: [0, 0, 0, 1] };
registerProcessor('fx-echo', class extends Rk {
  init() { this.l = [new Line(3.2), new Line(3.2)]; this.h = [0, 0, 0, 0].map(() => new Glide(.01)); this.sp = new Spring(); this.f = [0, 1, 2, 3].map(() => new Bq()); this.f[0].set('hp', 90, .6); this.f[1].set('lp', 4200, .6); this.s = new Sat(); this.t = 0; this.lv = 0; this.r = 777; this.w = 0; this.rs = 0; }
  setup() {
    const p = this.p, H = HEADS[p.md]; H.forEach((v, i) => this.h[i].to(v)); let d = p.rate / 1000; if (p.sy === 'on') { const u = [1 / 8, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 1].map(x => x * p.spb); d = u.reduce((a, x) => Math.abs(Math.log(x / d)) < Math.abs(Math.log(a / d)) ? x : a); } d = clip(d, .02, 1);
    this.gl('d', d * sampleRate, .12); this.gl('fb', p.fb); this.gl('ev', p.ev * 1.4); this.gl('rv', p.rv * p.rv * 1.6); this.gl('w', p.wow); this.f[2].set('ls', 250, .6, p.ba); this.f[3].set('hs', 2500, .6, p.tr); this.gl('n', 1 / Math.sqrt(H[0] + H[1] + H[2] || 1));
  }
  run(a, b, y, z, n) {
    const F = this.f; for (let i = 0; i < n; i++) {
      this.t += 1 / sampleRate; if (!(i & 63)) { this.r = this.r * 16807 % 2147483647; this.rs += (this.r / 1073741823.5 - 1 - this.rs) * .02; } const W = this.g_w.get(), wo = 1 + W * (.0022 * Math.sin(TAU * .9 * this.t) + .0004 * Math.sin(TAU * 7.1 * this.t) + .006 * this.rs), d = this.g_d.get(), fb = this.g_fb.get(), ev = this.g_ev.get(), rv = this.g_rv.get(), h = this.h.map(g => g.get()), N = this.g_n.get();
      for (let c = 0; c < 2; c++) { const x = c ? b[i] : a[i], L = this.l[c]; let e = 0; for (let k = 0; k < 3; k++) if (h[k] > 1e-4) e += h[k] * L.get(d * (k + 1) * wo); e *= N; const f = F[1].run(F[0].run(e, c), c); L.put(this.s.run((x + f * fb) * 1.15, c) / 1.05); let w = F[3].run(F[2].run(f, c), c); const o = x + w * ev + this.sp.run(x + f * .3 * ev, c) * rv * h[3]; (c ? z : y)[i] = o; if (!c) { const v = Math.abs(x + f * fb); this.lv = v > this.lv ? v : this.lv * .9996; } }
    }
    this.meter(n, () => [lin(this.lv), this.g_d.t / sampleRate]);
  }
});

registerProcessor('fx-rotary', class extends Rk {
  init() { this.lo = [new Bq(), new Bq()]; this.hi = [new Bq(), new Bq()]; for (const f of this.lo) f.set('lp', 800); for (const f of this.hi) f.set('hp', 800); this.s = new Sat(); this.H = new Line(.03); this.B = new Line(.03); this.ph = 0; this.pb = .3; this.rh = null; this.f = [new Bq().set('pk', 2600, .9, 5), new Bq().set('lp', 7000, .7), new Bq().set('hp', 60, .7)]; this.lp = [0, 0]; }
  setup() { const p = this.p, R = { off: [0, 0], slow: [.8, .67], fast: [6.7, 5.7] }[p.sp]; [this.th, this.tb] = R; if (this.rh == null) { this.rh = this.th; this.rb = this.tb; } const q = 4 ** (.5 - p.ac); this.kh = K(.9 * q / 2.3); this.kb = K(5 * q / 2.3); this.gl('d', .3 + p.dr * p.dr * 9); this.gl('b', p.bal); this.gl('m', p.mix); this.gl('w', p.wid); this.gl('c', p.mic); }
  run(a, b, y, z, n) {
    const sm = .00055 * sampleRate; for (let i = 0; i < n; i++) {
      this.rh += (this.th - this.rh) * this.kh; this.rb += (this.tb - this.rb) * this.kb; this.ph = (this.ph + this.rh / sampleRate) % 1; this.pb = (this.pb + this.rb / sampleRate) % 1;
      const d = this.g_d.get(), bal = this.g_b.get(), m = this.g_m.get(), w = this.g_w.get(), c0 = this.g_c.get(), x = this.s.run((a[i] + b[i]) / 2 * d, 0) / (.25 + d * .75) * 1.1, H = this.hi[1].run(this.hi[0].run(x, 0), 0), B = this.lo[1].run(this.lo[0].run(x, 0), 0); this.H.put(this.f[1].run(this.f[0].run(H, 0), 0)); this.B.put(this.f[2].run(B, 0));
      const g = this.gg ||= [0, 0]; for (let c = 0; c < 2; c++) { const an = TAU * this.ph + (c ? 1 : -1) * w * Math.PI / 4, ab = -TAU * this.pb + (c ? 1 : -1) * w * Math.PI / 4, ch = Math.cos(an), cb = Math.cos(ab), am = 1 - .55 * (1 - c0 * .6) * (.5 - .5 * ch), h = this.H.get(3 + sm * (1 - ch) + sm * 2 * (1 - c0) * .1), hr = this.H.get(3 + sm * 5.3 + sm * ch); this.lp[c] += (h - this.lp[c]) * (.35 + .6 * (.5 + .5 * ch)); g[c] = (this.lp[c] * am + hr * (.12 + c0 * .22)) * 1.5 * Math.min(1, 2 * bal) + this.B.get(3 + sm * .5 * (1 - cb)) * (1 - .4 * (1 - c0 * .5) * (.5 - .5 * cb)) * 1.25 * Math.min(1, 2 - 2 * bal); }
      y[i] = a[i] * (1 - m) + g[0] * m; z[i] = b[i] * (1 - m) + g[1] * m;
    }
    this.meter(n, () => [this.ph, this.pb, this.rh, this.rb]);
  }
});

/* 殘響室：麥克風前的早期反射加上八條互相回授的延遲。麥克風越遠，直接聲越少、反射越多 */
const ROOMS = { wood: { t: .75, sz: .62, d: .42, er: [3.1, 5.7, 8.3, 11.9, 16.1, 19.7, 24.4, 31.3], mod: .2, g: 1 }, tile: { t: 2.3, sz: .85, d: .2, er: [4.3, 7.1, 9.7, 13.3, 17.9, 22.3, 27.1, 35.9], mod: .5, g: .82 }, hall: { t: 4.6, sz: 1.75, d: .36, er: [11, 19, 27, 38, 47, 59, 71, 83], mod: .8, g: .72 } };
const FDN = [.0297, .0371, .0411, .0437, .0533, .0613, .0677, .0731];
registerProcessor('fx-chamber', class extends Rk {
  init() { this.L = FDN.map(() => new Line(.16)); this.lp = new Float64Array(8); this.hs = new Float64Array(8); this.pd = [new Line(.35), new Line(.35)]; this.ap = [0, 1].map(() => [.0047, .0036, .0127, .0093].map(s => ({ l: new Line(.02), s: s * sampleRate }))); this.f = [new Bq(), new Bq()]; this.t = 0; }
  setup() { const p = this.p, R = this.R = ROOMS[p.rm], t = R.t * p.dec; this.fb = FDN.map(s => 10 ** (-3 * s * R.sz / t)); this.dl = FDN.map(s => s * R.sz * sampleRate); this.dk = 1 - Math.min(.92, R.d + .1); this.f[0].set('hp', p.lc, .6); this.f[1].set('lp', p.hc, .6); this.gl('p', (p.pd / 1000 + .0002) * sampleRate, .05); this.gl('m', p.mix); this.gl('w', p.wid); this.gl('e', R.g * (1.25 - p.mic * .85)); this.gl('l', R.g * (.35 + p.mic * .95)); this.gl('d', (1 - p.mic) ** 2 * .7); }
  run(a, b, y, z, n) {
    const { L, R, lp, fb, dl } = this, v = this.v ||= new Float64Array(8), ms = sampleRate / 1000, o0 = this.o0 ||= new Float64Array(8), od = this.od ||= new Float64Array(8), er = this.er ||= [0, 0], in2 = this.i2 ||= [0, 0], [p0, p1] = this.pd; let cm = 1, sm = 0;
    for (let i = 0; i < n; i++) {
      if (!(i & 31)) { for (let k = 0; k < 8; k++) { const f = t => dl[k] + (k & 1 ? 1 : -1) * R.mod * 6 * (1 + Math.sin(TAU * (.31 + k * .073) * t)); o0[k] = f(this.t); od[k] = (f(this.t + 32 / sampleRate) - o0[k]) / 32; } this.t += 32 / sampleRate; }   /* 晃動很慢，每 32 個取樣算一次，中間用直線連起來 */
      const P = this.g_p.get(), m = this.g_m.get(), w = this.g_w.get(), E = this.g_e.get(), G = this.g_l.get(), D = this.g_d.get(); if (!(i & 15)) { cm = Math.cos(m * Math.PI / 2); sm = Math.sin(m * Math.PI / 2); } p0.put(this.f[1].run(this.f[0].run(a[i], 0), 0)); p1.put(this.f[1].run(this.f[0].run(b[i], 1), 1));
      const P0 = Math.floor(P), fr = P - P0; for (let c = 0; c < 2; c++) { let e = 0; const rc = c ? 1.07 : 1, pc = c ? p1 : p0, po = c ? p0 : p1; for (let k = 0; k < 8; k++) { const l = k & 1 ? pc : po, q = l.i - P0 - Math.round(R.er[k] * ms * rc), M = l.m; e += (l.b[q & M] * (1 - fr) + l.b[q - 1 & M] * fr) * (k & 2 ? -1 : 1) * (.8 - k * .07); } er[c] = e * .45; let x = pc.get(P + R.er[0] * ms); const ap = this.ap[c]; for (let k = 0; k < 4; k++) { const A = ap[k], o = A.l.get(A.s), u = x - .62 * o; A.l.put(u); x = o + .62 * u; } in2[c] = x; }
      let s = 0; for (let k = 0; k < 8; k++) { const o = L[k].get(o0[k] + od[k] * (i & 31)); lp[k] += (o - lp[k]) * this.dk; v[k] = lp[k] * fb[k]; s += v[k]; } s *= .25; let l = 0, r = 0; for (let k = 0; k < 8; k++) { L[k].put(in2[k & 1] * .5 + v[k] - s); if (k & 1) r += v[k] * (k & 2 ? -1 : 1); else l += v[k] * (k & 2 ? -1 : 1); }
      const pl = p0.get(P), pr = p1.get(P); l = l * G * .8 + er[0] * E + pl * D; r = r * G * .8 + er[1] * E + pr * D; const M = (l + r) / 2, S = (l - r) / 2 * w; y[i] = a[i] * cm + (M + S) * sm; z[i] = b[i] * cm + (M - S) * sm;
    }
  }
});

/* 磁帶機：錄音前先提升高頻、飽和後再還原，所以高頻會先壓縮；帶速決定頻寬與低頻隆起的位置 */
const IPS = { 7: { hf: 12500, b: 45, bg: 3.6, w: 1.7, em: 7, n: 1.6 }, 15: { hf: 23000, b: 62, bg: 3, w: 1, em: 5, n: 1 }, 30: { hf: 42000, b: 110, bg: 1.8, w: .55, em: 3, n: .7 } };
registerProcessor('fx-reel', class extends Rk {
  init() { this.l = [new Line(.05), new Line(.05)]; this.f = Array.from({ length: 5 }, () => new Bq()); this.s = new Sat(); this.dc = new Bq().set('hp', 12); this.t = 0; this.r = 4242; this.rs = 0; this.lv = 0; this.m2 = [0, 0]; }
  setup() { const p = this.p, S = IPS[p.sp], e = S.em * (1.3 - p.bias * .6); this.S = S; const F = this.f; F[0].set('hs', 4500, .5, e); F[1].set('hs', 4500, .5, -e); F[2].set('pk', S.b, 1, S.bg * p.bump * 2); F[3].set('hp', S.b * .3, .7); F[4].set('lp', S.hf * (1.25 - p.bias * .5), .65); this.gl('i', dg(p.in)); this.gl('c', dg(-p.in * .82) * 1.02); this.gl('w', p.wow * S.w); this.gl('o', og(p.out)); this.gl('n', p.no * p.no * S.n * .02); this.as = .1 + (1 - p.bias) * .15; this.at = Math.tanh(this.as); }
  run(a, b, y, z, n) {
    const F = this.f; for (let i = 0; i < n; i++) {
      this.t += 1 / sampleRate; const W = this.g_w.get(), I = this.g_i.get(), C = this.g_c.get(), O = this.g_o.get(), N = this.g_n.get(); if (!(i & 31)) { this.r = this.r * 16807 % 2147483647; this.rs += (this.r / 1073741823.5 - 1 - this.rs) * .03; } const d = (.0006 + W * (.0045 + .0028 * Math.sin(TAU * .62 * this.t) + .00009 * Math.sin(TAU * 8.3 * this.t) + .0009 * this.rs)) * sampleRate;
      for (let c = 0; c < 2; c++) { const x = F[0].run((c ? b[i] : a[i]) * I, c); this.l[c].put(x); let v = this.l[c].get(d); const m = this.m2[c] += (v - this.m2[c]) * .5; v = (this.s.run((v * .93 + m * .07) * .75 + this.as, c) - this.at) / .75; if (!c) { const q = Math.abs(v); this.lv = q > this.lv ? q : this.lv * .9997; } this.r = this.r * 16807 % 2147483647; v = v * C + (this.r / 1073741823.5 - 1) * N; v = this.dc.run(F[4].run(F[3].run(F[2].run(F[1].run(v, c), c), c), c), c); (c ? z : y)[i] = v * O; }
    }
    this.meter(n, () => lin(this.lv));
  }
});
