class Component extends DCLogic {
  constructor(p) {
    super(p);
    this.T = __THEME__;
    this.state = { st: 0 };
    this.stage = 0; this.prev = 0; this.ts = 0; this.pause = 0; this.ros = []; this.mouse = null;
    this.names = ['pixels', 'gray', 'convolve', 'detect'];
  }
  pickStage(i, auto) {
    if (i === this.stage) return;
    this.prev = this.stage; this.stage = i; this.ts = performance.now();
    if (!auto) this.pause = this.ts + 12000;
    this.setState({ st: i });
    if (this.rm && this.drawView) this.drawView(this.ts + 1e6);
  }
  componentDidMount() {
    const T = this.T;
    const rm = this.rm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const c = document.getElementById('view'); if (!c) return;
    const ctx = c.getContext('2d'); let W = 0;
    const MONO = T.mono, RUL = T.ruler ? 22 : 0, S = 400, G = 12, DUR = [3200, 3200, 8200, 5200];
    if (rm) { this.stage = 3; this.prev = 3; this.setState({ st: 3 }); }
    const size = () => { const d = window.devicePixelRatio || 1; W = c.clientWidth; c.width = W * d; c.height = W * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (rm && this.drawView) this.drawView(1e9); };
    size(); const ro = new ResizeObserver(size); ro.observe(c); this.ros.push(ro);
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); this.mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; if (rm) this.drawView(1e9); });
    c.addEventListener('pointerleave', () => { this.mouse = null; if (rm) this.drawView(1e9); });

    const mk = () => { const k = document.createElement('canvas'); k.width = S; k.height = S; return k; };
    const raw = mk(), gray = mk(), edge = mk();
    let px = null, g = null, ready = false;
    const lum = (i) => 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    const img = new Image();
    img.onload = () => {
      raw.getContext('2d').drawImage(img, 0, 0, S, S);
      try {
        px = raw.getContext('2d').getImageData(0, 0, S, S).data;
        g = new Float32Array(S * S);
        for (let i = 0; i < S * S; i++) g[i] = lum(i * 4);
        const gi = gray.getContext('2d').createImageData(S, S), ei = edge.getContext('2d').createImageData(S, S);
        const [b0, b1, b2] = T.eb, [f0, f1, f2] = T.ef;
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          const k = y * S + x, v = g[k];
          gi.data[k * 4] = gi.data[k * 4 + 1] = gi.data[k * 4 + 2] = v; gi.data[k * 4 + 3] = 255;
          let m = 0;
          if (x > 0 && y > 0 && x < S - 1 && y < S - 1) {
            const a = (dx, dy) => g[k + dy * S + dx];
            const gx = -a(-1, -1) - 2 * a(-1, 0) - a(-1, 1) + a(1, -1) + 2 * a(1, 0) + a(1, 1);
            const gy = -a(-1, -1) - 2 * a(0, -1) - a(1, -1) + a(-1, 1) + 2 * a(0, 1) + a(1, 1);
            m = Math.min(1, Math.hypot(gx, gy) / 260);
          }
          ei.data[k * 4] = b0 + (f0 - b0) * m; ei.data[k * 4 + 1] = b1 + (f1 - b1) * m; ei.data[k * 4 + 2] = b2 + (f2 - b2) * m; ei.data[k * 4 + 3] = 255;
        }
        gray.getContext('2d').putImageData(gi, 0, 0);
        edge.getContext('2d').putImageData(ei, 0, 0);
      } catch (e) {
        px = null; g = null;
        const gc = gray.getContext('2d'); gc.filter = 'grayscale(1)'; gc.drawImage(img, 0, 0, S, S);
        const ec = edge.getContext('2d'); ec.filter = 'grayscale(1) contrast(5)' + (T.ef[0] > T.eb[0] ? ' invert(1)' : ''); ec.drawImage(img, 0, 0, S, S);
      }
      ready = true;
      if (rm) this.drawView(1e9);
    };
    img.src = 'assets/img/aien.jpg';

    const boxes = [
      { b: [0.11, 0.29, 0.85, 1.0], t: 'person 0.98', c: T.accent },
      { b: [0.375, 0.29, 0.645, 0.665], t: 'face 0.96', c: T.accent2 },
      { b: [0.40, 0.435, 0.63, 0.507], t: 'glasses 0.91', c: T.accent },
      { b: [0.0, 0.0, 0.70, 0.36], t: 'tree 0.84', c: T.accent2 }
    ];
    const KER = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
    let cur = { x: 410, y: 420 };
    const panel = (x, y, w, h) => { ctx.fillStyle = T.panel; ctx.strokeStyle = T.line; ctx.lineWidth = 1; ctx.fillRect(x, y, w, h); ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
    const convStep = (k) => (this.stage === k ? Math.max(0, Math.min(G * G, Math.floor((performance.now() - this.ts - 400) / 48))) : G * G);

    const paint = (k, x0, y0, s, now, top, bot) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 + top, s, bot - top); ctx.clip();
      if (k === 0) ctx.drawImage(raw, x0, y0, s, s);
      else if (k === 1) ctx.drawImage(gray, x0, y0, s, s);
      else if (k === 2) {
        ctx.drawImage(gray, x0, y0, s, s);
        const q = rm ? G * G : convStep(2), cj = Math.floor(q / G), ci = q % G, ts = s / G, ss = S / G;
        if (cj > 0) ctx.drawImage(edge, 0, 0, S, cj * ss, x0, y0, s, cj * ts);
        if (ci > 0 && cj < G) ctx.drawImage(edge, 0, cj * ss, ci * ss, ss, x0, y0 + cj * ts, ci * ts, ts);
        if (q < G * G) {
          const wx = x0 + ci * ts, wy = y0 + cj * ts;
          ctx.strokeStyle = T.accent; ctx.lineWidth = 2.5; ctx.strokeRect(wx, wy, ts, ts);
          ctx.lineWidth = 1; ctx.beginPath();
          for (let u = 1; u < 3; u++) { ctx.moveTo(wx + u * ts / 3, wy); ctx.lineTo(wx + u * ts / 3, wy + ts); ctx.moveTo(wx, wy + u * ts / 3); ctx.lineTo(wx + ts, wy + u * ts / 3); }
          ctx.stroke();
        }
      } else {
        ctx.drawImage(raw, x0, y0, s, s);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x0, y0, s, s);
        const t = this.stage === 3 && !rm ? now - this.ts : 1e9;
        boxes.forEach((bx, i) => {
          const p = Math.max(0, Math.min(1, (t - 250 - i * 380) / 450)); if (!p) return;
          const [a, b, c2, d] = bx.b, X = x0 + a * s, Y = y0 + b * s, w = (c2 - a) * s, h = (d - b) * s;
          ctx.globalAlpha = p; ctx.strokeStyle = bx.c; ctx.lineWidth = 2.5;
          const L = Math.min(w, h) * (0.15 + 0.85 * p);
          ctx.beginPath();
          [[X, Y, 1, 1], [X + w, Y, -1, 1], [X, Y + h, 1, -1], [X + w, Y + h, -1, -1]].forEach(([cx, cy, sx, sy]) => { ctx.moveTo(cx + sx * L / 2, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * L / 2); });
          ctx.stroke();
          if (p > 0.6) { ctx.lineWidth = 1.5; ctx.strokeRect(X, Y, w, h); }
          ctx.font = '500 12px ' + MONO; const tw = ctx.measureText(bx.t).width + 12, ly = Y > y0 + 22 ? Y - 21 : Y;
          ctx.fillStyle = bx.c; ctx.fillRect(X, ly, tw, 21); ctx.fillStyle = T.labelInk || '#ffffff'; ctx.fillText(bx.t, X + 6, ly + 15);
          ctx.globalAlpha = 1;
        });
      }
      ctx.restore();
    };

    const insetConv = (x0, y0, s) => {
      const q = Math.min(G * G - 1, rm ? G * G - 1 : convStep(2)), ci = q % G, cj = Math.floor(q / G);
      const cx = Math.floor((ci + 0.5) * S / G), cy = Math.floor((cj + 0.5) * S / G);
      const v = (a, b) => (g ? Math.round(g[(cy + b - 1) * S + cx + a - 1]) : 128);
      let sum = 0; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) sum += KER[b][a] * v(a, b);
      const sc = Math.min(1, s / 520);
      ctx.save(); ctx.translate(x0 + 10, y0 + s - 10 - 122 * sc); ctx.scale(sc, sc);
      panel(0, 0, 300, 122);
      ctx.fillStyle = T.muted; ctx.font = '11px ' + MONO; ctx.fillText('3\u00d73 window at ' + cx * 2 + ', ' + cy * 2, 12, 18);
      const cell = 26, gx = 12, kx = 120, oy = 30;
      for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) {
        const val = v(a, b), kv = KER[b][a];
        ctx.fillStyle = 'rgb(' + val + ',' + val + ',' + val + ')'; ctx.fillRect(gx + a * cell, oy + b * cell, cell - 2, cell - 2);
        ctx.fillStyle = val > 120 ? '#111111' : '#ffffff'; ctx.font = '10px ' + MONO; ctx.textAlign = 'center';
        ctx.fillText(String(val), gx + a * cell + cell / 2 - 1, oy + b * cell + 16);
        ctx.fillStyle = kv > 0 ? T.tintA : kv < 0 ? T.tintB : T.tint0; ctx.fillRect(kx + a * cell, oy + b * cell, cell - 2, cell - 2);
        ctx.fillStyle = T.ink; ctx.font = '500 12px ' + MONO; ctx.fillText(String(kv), kx + a * cell + cell / 2 - 1, oy + b * cell + 17);
      }
      ctx.fillStyle = T.ink; ctx.font = '500 16px ' + MONO;
      ctx.fillText('\u00d7', 104, oy + 44); ctx.fillText('=', 212, oy + 44);
      ctx.font = '700 20px ' + MONO; ctx.fillText(String(sum), 258, oy + 46);
      ctx.textAlign = 'left'; ctx.restore();
    };
    const insetPix = (x0, y0, s) => {
      const sc = Math.min(1, s / 520);
      ctx.save(); ctx.translate(x0 + 10, y0 + s - 10 - 136 * sc); ctx.scale(sc, sc);
      panel(0, 0, 250, 136);
      const sx = Math.max(2, Math.min(S - 3, Math.floor(cur.x / 2))), sy = Math.max(2, Math.min(S - 3, Math.floor(cur.y / 2)));
      if (px) {
        const cell = 23;
        ctx.textAlign = 'center'; ctx.font = '9px ' + MONO;
        for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
          const k = ((sy + j - 2) * S + sx + i - 2) * 4, val = Math.round(lum(k));
          ctx.fillStyle = 'rgb(' + px[k] + ',' + px[k + 1] + ',' + px[k + 2] + ')'; ctx.fillRect(10 + i * cell, 10 + j * cell, cell - 1, cell - 1);
          ctx.fillStyle = val > 120 ? '#111111' : '#ffffff'; ctx.fillText(String(val), 10 + i * cell + cell / 2, 10 + j * cell + 15);
        }
        ctx.strokeStyle = T.accent; ctx.lineWidth = 2; ctx.strokeRect(10 + 2 * cell - 1, 10 + 2 * cell - 1, cell + 1, cell + 1);
        ctx.textAlign = 'left'; ctx.font = '500 12px ' + MONO;
        const k = (sy * S + sx) * 4;
        [['x', Math.round(cur.x)], ['y', Math.round(cur.y)], ['R', px[k]], ['G', px[k + 1]], ['B', px[k + 2]]].forEach(([a, b], i) => { ctx.fillStyle = T.muted; ctx.fillText(a, 144, 26 + i * 22); ctx.fillStyle = T.ink; ctx.fillText(String(b), 166, 26 + i * 22); });
      } else {
        ctx.fillStyle = T.ink; ctx.font = '500 13px ' + MONO; ctx.fillText('x ' + Math.round(cur.x) + '   y ' + Math.round(cur.y), 12, 30);
      }
      ctx.restore();
    };

    this.drawView = (now) => {
      if (!W) return;
      const s = W - RUL, x0 = RUL, y0 = RUL;
      ctx.clearRect(0, 0, W, W);
      if (RUL) {
        ctx.fillStyle = T.rulerBg; ctx.fillRect(0, 0, W, RUL); ctx.fillRect(0, 0, RUL, W);
        ctx.strokeStyle = T.muted; ctx.fillStyle = T.muted; ctx.lineWidth = 1; ctx.font = '9px ' + MONO; ctx.beginPath();
        for (let v = 0; v <= 800; v += 25) {
          const q = v / 800 * s, big = v % 100 === 0, len = big ? 8 : 4;
          ctx.moveTo(x0 + q + 0.5, RUL); ctx.lineTo(x0 + q + 0.5, RUL - len); ctx.moveTo(RUL, y0 + q + 0.5); ctx.lineTo(RUL - len, y0 + q + 0.5);
          if (big && v < 800) { ctx.fillText(String(v), x0 + q + 3, 10); ctx.save(); ctx.translate(10, y0 + q + 3); ctx.rotate(Math.PI / 2); ctx.fillText(String(v), 0, 0); ctx.restore(); }
        }
        ctx.stroke();
      }
      if (!ready) { ctx.fillStyle = T.rulerBg; ctx.fillRect(x0, y0, s, s); return; }
      const t = now - this.ts, dur = 700;
      if (!rm && t < dur && this.prev !== this.stage) {
        const cut = (t / dur) * s;
        paint(this.prev, x0, y0, s, now, cut, s); paint(this.stage, x0, y0, s, now, 0, cut);
        ctx.fillStyle = T.accent; ctx.fillRect(x0, y0 + cut - 1, s, 2);
      } else paint(this.stage, x0, y0, s, now, 0, s);
      const hover = this.mouse && this.mouse.x > x0 && this.mouse.y > y0;
      if (hover) cur = { x: (this.mouse.x - x0) / s * 800, y: (this.mouse.y - y0) / s * 800 };
      else if (!rm) cur = { x: 410 + 110 * Math.sin(now / 1700), y: 420 + 120 * Math.sin(now / 1100) };
      const showCross = hover || this.stage < 2;
      if (showCross) {
        const cx = x0 + cur.x / 800 * s, cy = y0 + cur.y / 800 * s;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx, y0 + s); ctx.moveTo(x0, cy); ctx.lineTo(x0 + s, cy); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = T.accent; ctx.lineWidth = 2; ctx.strokeRect(cx - 8, cy - 8, 16, 16);
        if (RUL) { ctx.fillStyle = T.accent; ctx.beginPath(); ctx.moveTo(cx, RUL); ctx.lineTo(cx - 5, RUL - 7); ctx.lineTo(cx + 5, RUL - 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(RUL, cy); ctx.lineTo(RUL - 7, cy - 5); ctx.lineTo(RUL - 7, cy + 5); ctx.fill(); }
      }
      if (this.stage === 2 && !hover) insetConv(x0, y0, s);
      else if (showCross) insetPix(x0, y0, s);
    };

    if (rm) return;
    const loop = (now) => {
      if (now - this.ts > DUR[this.stage] && now > this.pause) this.pickStage((this.stage + 1) % 4, true);
      this.drawView(now); this.raf = requestAnimationFrame(loop);
    };
    this.ts = performance.now();
    this.raf = requestAnimationFrame(loop);
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); this.ros.forEach((r) => r.disconnect()); }
  renderVals() {
    const st = this.state.st, T = this.T;
    return {
      stageName: this.names[st],
      stageNo: '0' + (st + 1),
      stages: this.names.map((n, i) => ({ n: '0' + (i + 1) + ' ' + n, bg: i === st ? T.ink : 'transparent', fg: i === st ? T.bg : T.ink, pick: () => this.pickStage(i) }))
    };
  }
}
