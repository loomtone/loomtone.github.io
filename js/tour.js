'use strict';
/* 新手教學：首頁的文字版與編曲頁的互動版共用同一份步驟。
   at 是要框起來的元件（取第一個看得到的），set 是切到這一步前要打開的畫面 */
const TOUR = [
  { t: '播放一整列', b: '按場景旁的三角形，同一列的片段會一起播放。按空白鍵可以停止。', at: '.scene button', set: { view: 'session' } },
  { t: '播放單一片段', b: '每個格子是一個片段，按它的三角形單獨播放。播放中再按一次，會在這一輪結束後停止。', at: '.slot.has|.slot', set: { view: 'session' } },
  { t: '挑選樂器', b: '點一下名稱可以試聽，再點一下就停止。喜歡的話，拖到音軌上就會換成這個音色。', at: '#browser', set: { view: 'session', cat: 'inst' } },
  { t: '加入現成樂句', b: '「樂句」裡有鼓組節奏、貝斯線、和弦和旋律，點一下可以試聽，拖進格子就能用。音高類的樂句都是同一個調，方便搭配。', at: '#browser', set: { view: 'session', cat: 'loop' } },
  { t: '編輯音符', b: '點片段的名稱，下方會打開音符。雙擊空白處新增，拖曳移動，拉右邊緣改長度，按 Delete 刪除。', at: '#dbody', set: { view: 'session', det: 'clip' } },
  { t: '用鍵盤彈奏', b: '電腦鍵盤的 A 到 K 是白鍵，W、E、T、Y、U 是黑鍵。按 Z 升八度，按 X 降八度。', at: '#keys', set: { kb: true } },
  { t: '調整音色與效果', b: '「裝置」裡由左到右是聲音經過的順序。上下拖曳旋鈕來調整，從左側「效果」拖進來就能加效果。', at: '#dwrap', set: { det: 'dev' } },
  { t: '錄下演奏', b: '先按音軌下方的圓點預備錄音，再按上方的紅色錄音鈕，數完預備拍就開始。錄音中畫面上方會出現紅色提示。', at: '[data-a=arm]', set: { view: 'session' } },
  { t: '排成一首歌', b: '編曲頁沿著時間由左到右播放。在 Session 按住片段，同時按 Tab，就能把它帶到這裡放下。', at: '#arr', set: { view: 'arr' } },
  { t: '命名與匯出', b: '按「專案」可以命名、儲存和開啟作品。按旁邊的「匯出」，可以存成專案檔、MP3、WAV、MIDI 或樂譜。', at: '#bProj', set: { more: 1 } },
];

const Tour = {
  i: -1, L: TOUR, api: null, box: null, card: null, tm: 0,
  start(api, list = TOUR) { this.api = api; this.L = list; if (!this.box) { this.box = document.createElement('div'); this.box.id = 'tspot'; this.card = document.createElement('div'); this.card.id = 'tcard'; this.card.setAttribute('role', 'dialog'); this.card.setAttribute('aria-labelledby', 'tcT'); document.body.append(this.box, this.card); this.card.addEventListener('click', e => { const v = e.target.closest('button')?.dataset.tour; if (v === 'end') this.end(); else if (v) this.go(this.i + +v); }); addEventListener('keydown', e => { if (e.key === 'Escape' && this.i >= 0) this.end(); }); } this.box.hidden = this.card.hidden = false; clearInterval(this.tm); this.tm = setInterval(() => this.place(), 150); this.go(0); },
  end() { if (this.i < 0) return; this.i = -1; clearInterval(this.tm); this.api.end?.(); this.box.hidden = this.card.hidden = true; },
  go(i) {
    if (i >= this.L.length) return this.end(); this.i = i = Math.max(0, i); const s = this.L[i], n = this.L.length; this.api.set(s.set);
    this.card.innerHTML = `<small>第 ${i + 1} 步，共 ${n} 步</small><h2 id="tcT">${s.t}</h2><p aria-live="polite">${s.b}</p><div class="row"><button data-tour="end">${i === n - 1 ? '' : '結束教學'}</button><button data-tour="-1" ${i ? '' : 'disabled'}>上一步</button><button class="on" data-tour="1">${i === n - 1 ? '完成' : '下一步'}</button></div>`;
    if (i === n - 1) this.card.querySelector('[data-tour=end]').remove(); this.el()?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); this.place(); this.card.querySelector('.on').focus({ preventScroll: true });
  },
  el() { for (const q of this.L[this.i].at.split('|')) for (const e of document.querySelectorAll(q)) if (!e.closest('#home') && e.getClientRects().length) return e; return null; },
  /* 元件真正看得到的範圍：扣掉被外層捲動區裁掉的部分 */
  seen(e) { let { left, top, right, bottom } = e.getBoundingClientRect(); const o = { left, top, right, bottom }; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX === 'visible' && s.overflowY === 'visible') continue; const q = a.getBoundingClientRect(); left = Math.max(left, q.left); top = Math.max(top, q.top); right = Math.min(right, q.right); bottom = Math.min(bottom, q.bottom); } return right - left > 8 && bottom - top > 8 ? { left, top, right, bottom } : o; },
  /* 說明卡放在框的下、上、右、左，哪邊放得下就放哪邊；都不行就貼在畫面下緣 */
  place() {
    if (this.i < 0) return; const e = this.el(), W = innerWidth, H = innerHeight, c = this.card, w = c.offsetWidth, h = c.offsetHeight, g = 14; let x = (W - w) / 2, y = (H - h) / 2; this.box.style.display = e ? '' : 'none';
    if (e) {
      const r = this.seen(e), l = Math.max(4, r.left - 4), t = Math.max(4, r.top - 4), R = Math.min(W - 4, r.right + 4), B = Math.min(H - 4, r.bottom + 4); Object.assign(this.box.style, { left: l + 'px', top: t + 'px', width: Math.max(0, R - l) + 'px', height: Math.max(0, B - t) + 'px' });
      const cx = Math.min(Math.max(8, (l + R) / 2 - w / 2), W - w - 8), cy = Math.min(Math.max(8, (t + B) / 2 - h / 2), H - h - 8);
      if (B + g + h < H) [x, y] = [cx, B + g]; else if (t - g - h > 0) [x, y] = [cx, t - g - h]; else if (R + g + w < W) [x, y] = [R + g, cy]; else if (l - g - w > 0) [x, y] = [l - g - w, cy]; else [x, y] = [(W - w) / 2, H - h - 12];
    }
    c.style.left = Math.max(8, x) + 'px'; c.style.top = Math.max(8, y) + 'px';
  },
};
