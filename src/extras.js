  setupExtras() {
    const rm = this.rmx = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ids = ['about', 'projects', 'edu', 'work', 'skills'];
    const once = { edu: 1, work: 1, skills: 1 };
    this.mt0 = performance.now();
    if (rm || !('IntersectionObserver' in window)) this.setState({ on: { about: 1, projects: 1, edu: 1, work: 1, skills: 1 } });
    else {
      this.io = new IntersectionObserver((es) => es.forEach((e) => {
        const id = e.target.id, cur = (this.state.on || {})[id];
        if (e.isIntersecting && e.intersectionRatio >= 0.15 && !cur) {
          if (id === 'projects') this.mt0 = performance.now();
          this.setState((s) => ({ on: Object.assign({}, s.on, { [id]: 1 }) }));
        } else if (!e.isIntersecting && cur && !once[id]) this.setState((s) => ({ on: Object.assign({}, s.on, { [id]: 0 }) }));
      }), { threshold: [0, 0.15, 0.3] });
      ids.forEach((id) => { const el = document.getElementById(id); if (el) this.io.observe(el); });
    }
    const view = document.getElementById('view');
    this.clicks = [];
    if (view) view.addEventListener('click', () => {
      const now = performance.now();
      this.clicks = this.clicks.filter((t) => now - t < 2500); this.clicks.push(now);
      if (this.clicks.length >= 5) { this.clicks = []; this.startEgg(); }
    });
    try { console.log('%cPsst. Click my photo five times.', 'font: 600 13px Inter, sans-serif; color: #1f3a6b'); } catch (e) {}
    this.onNav = (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest('header a.nl[href^="#"]') : null;
      if (!a) return;
      const id = a.getAttribute('href').slice(1), el = document.getElementById(id);
      if (!el) return;
      ev.preventDefault();
      const box = a.parentElement && a.parentElement.querySelector('.nbar') ? a.parentElement : null;
      const inMenu = box && a.parentElement === box;
      this.setState({ nav: inMenu ? id : '', nbx: inMenu ? [a.offsetLeft, a.offsetWidth] : null, hit: '' });
      let sc = el.parentElement;
      while (sc && sc !== document.body && !(/(auto|scroll)/.test(getComputedStyle(sc).overflowY) && sc.scrollHeight > sc.clientHeight)) sc = sc.parentElement;
      if (!sc || sc === document.body) sc = document.scrollingElement || document.documentElement;
      const y0 = sc.scrollTop, top = el.getBoundingClientRect().top - (sc === document.scrollingElement || sc === document.documentElement ? 0 : sc.getBoundingClientRect().top);
      const y1 = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, y0 + top - 8));
      const land = () => {
        if (id === 'projects') this.mt0 = performance.now();
        this.setState({ hit: id });
        clearTimeout(this.hitT); this.hitT = setTimeout(() => this.setState({ hit: '' }), 1800);
      };
      cancelAnimationFrame(this.sraf);
      if (this.rmx || Math.abs(y1 - y0) < 2) { sc.scrollTop = y1; requestAnimationFrame(land); return; }
      const d = Math.min(1100, 420 + Math.abs(y1 - y0) * 0.25), t0 = performance.now();
      const ease = (p) => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const step = (now) => { const p = Math.min(1, (now - t0) / d); sc.scrollTop = y0 + (y1 - y0) * ease(p); if (p < 1) this.sraf = requestAnimationFrame(step); else land(); };
      this.sraf = requestAnimationFrame(step);
    };
    document.addEventListener('click', this.onNav);
    this.stopNav = () => cancelAnimationFrame(this.sraf);
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, this.stopNav, { passive: true }));
    this.startMinis();
  }
  startMinis() {
    const cs = [0, 1, 2, 3].map((i) => document.getElementById('mini' + i));
    if (cs.some((c) => !c)) return;
    const NAVY = '#1f3a6b', RED = '#b3261e', MUT = '#5a6273', INK = '#0f1b33', LINE = '#c3c9d3', MONO = "'JetBrains Mono', monospace";
    const fit = () => cs.forEach((c) => { const d = window.devicePixelRatio || 1; c.width = Math.max(1, Math.round(c.clientWidth * d)); c.height = Math.max(1, Math.round(c.clientHeight * d)); c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); });
    const nz = (i) => { const s = Math.sin(i * 12.9898) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
    const sig = (i) => 0.3 * Math.sin(i * 0.33) + 0.12 * nz(i) + (i > 70 ? Math.pow((i - 70) / 48, 2) * 1.15 : 0);
    const prof = (h) => Math.min(1, 0.1 + 0.85 * Math.exp(-Math.pow(h - 8, 2) / 3.5) + 0.72 * Math.exp(-Math.pow(h - 17.5, 2) / 4.5) + 0.22 * Math.exp(-Math.pow(h - 13, 2) / 6));
    const SENT = [
      { lang: 'EN', p: '0.94', w: [['Member', 0.15], ['States', 0.15], ['shall', 0.05], ['reduce', 0.5], ['fishing', 0.95], ['quotas.', 0.85]] },
      { lang: 'IT', p: '0.92', w: [['Gli', 0.05], ['Stati', 0.15], ['membri', 0.15], ['riducono', 0.5], ['le', 0.05], ['quote', 0.85], ['di', 0.05], ['pesca.', 0.95]] },
      { lang: 'DE', p: '0.95', w: [['Die', 0.05], ['Mitgliedstaaten', 0.2], ['senken', 0.5], ['die', 0.05], ['Fangquoten.', 0.95]] }
    ];
    const cl = (v) => Math.max(0, Math.min(1, v));
    const chip = (ctx, x, y, txt, bg) => { ctx.font = '500 11px ' + MONO; const w = ctx.measureText(txt).width + 12; ctx.fillStyle = bg; ctx.fillRect(x, y, w, 19); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, x + 6, y + 13); return w; };
    const head = (ctx, txt) => { ctx.font = '11px ' + MONO; ctx.fillStyle = MUT; ctx.textAlign = 'left'; ctx.fillText(txt, 10, 16); };
    const d0 = (c, tt) => {
      const ctx = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight; ctx.clearRect(0, 0, W, H);
      head(ctx, 'sensor 3 · vibration');
      const N = 120, pl = 10, pr = 10, pt = 28, pb = 10, cw = W - pl - pr, ch = H - pt - pb;
      const X = (i) => pl + i / (N - 1) * cw, Y = (v) => pt + ch - (v + 0.6) / 2.4 * ch;
      ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(pl, Y(1)); ctx.lineTo(W - pr, Y(1)); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '10px ' + MONO; ctx.fillStyle = MUT; ctx.fillText('limit', pl, Y(1) - 4);
      const n = Math.min(N, Math.floor(tt / 6500 * N));
      if (n > 2) { const a = Math.max(0, n - 24); ctx.fillStyle = 'rgba(31,58,107,0.09)'; ctx.fillRect(X(a), pt, X(n - 1) - X(a), ch); }
      ctx.strokeStyle = NAVY; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i < n; i++) { if (i) ctx.lineTo(X(i), Y(sig(i))); else ctx.moveTo(X(i), Y(sig(i))); }
      ctx.stroke();
      const F = 86;
      if (n > F) {
        ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(F), pt); ctx.lineTo(X(F), pt + ch); ctx.stroke();
        const lbl = 'failure risk 0.93'; ctx.font = '500 11px ' + MONO; const w = ctx.measureText(lbl).width + 12;
        chip(ctx, X(F) + 4 + w <= W - pr ? X(F) + 4 : Math.max(pl, X(F) - 4 - w), pt + 2, lbl, RED);
      }
    };
    const d1 = (c, tt) => {
      const ctx = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight; ctx.clearRect(0, 0, W, H);
      head(ctx, 'cars per hour · junction 4');
      const pl = 10, pr = 10, pt = 28, pb = 18, cw = W - pl - pr, ch = H - pt - pb, bw = cw / 24, peak = tt > 3300;
      for (let h = 0; h < 24; h++) {
        const p = cl((tt - h * 110) / 320), e = 1 - Math.pow(1 - p, 3), bh = prof(h) * ch * e;
        ctx.fillStyle = peak && h === 8 ? RED : NAVY; ctx.fillRect(pl + h * bw + 1, pt + ch - bh, bw - 2, bh);
      }
      ctx.font = '10px ' + MONO; ctx.fillStyle = MUT;
      ['00', '06', '12', '18'].forEach((s, k) => ctx.fillText(s, pl + k * 6 * bw, H - 4));
      if (peak) chip(ctx, pl + 9 * bw + 3, pt + 2, 'peak 08:00', RED);
    };
    const d2 = (c, si, tt) => {
      const ctx = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight; ctx.clearRect(0, 0, W, H);
      const S = SENT[si]; head(ctx, S.lang + ' · input text');
      ctx.font = '13px ' + MONO; const sp = ctx.measureText(' ').width;
      let x = 10, y = 44;
      S.w.forEach(([wd, a], k) => {
        const ww = ctx.measureText(wd).width;
        if (x + ww > W - 10 && x > 10) { x = 10; y += 22; }
        const q = cl((tt - 300 - k * 170) / 380) * a;
        if (q > 0) { ctx.fillStyle = 'rgba(31,58,107,' + (q * 0.34).toFixed(3) + ')'; ctx.fillRect(x - 2, y - 14, ww + 4, 19); }
        ctx.fillStyle = INK; ctx.font = '13px ' + MONO; ctx.fillText(wd, x, y);
        x += ww + sp;
      });
      if (tt > 2300) chip(ctx, 10, H - 27, 'topic: fisheries ' + S.p, NAVY);
    };
    const d3 = (c, tt) => {
      const ctx = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight; ctx.clearRect(0, 0, W, H);
      const T = [0, 1800, 3700, 5500, 8600], st = tt < T[1] ? 0 : tt < T[2] ? 1 : tt < T[3] ? 2 : 3;
      const ease = (p) => { p = cl(p); return p * p * (3 - 2 * p); };
      const out = 1 - ease((tt - 8100) / 500);
      // step labels with a progress line under the active one
      const labs = ['input', 'segment', 'score', 'mask'];
      ctx.font = '500 10px ' + MONO; ctx.textAlign = 'left';
      let lx = 10;
      labs.forEach((l, i) => {
        const w = ctx.measureText(l).width;
        ctx.fillStyle = i === st ? NAVY : i < st ? MUT : LINE; ctx.fillText(l, lx, 15);
        if (i === st) { ctx.fillStyle = NAVY; ctx.fillRect(lx, 19, w * cl((tt - T[i]) / (T[i + 1] - T[i] - 300)), 1.5); }
        lx += w + 6;
        if (i < 3) { ctx.fillStyle = LINE; ctx.fillText('›', lx, 15); lx += 12; }
      });
      // scene geometry
      const top = 25, hz = 46, vx = W * 0.5, xL = W * 0.03, xR = W * 0.97;
      const P = (z) => 1 / z, Y = (p) => hz + (H - hz) * p, X = (u, p) => vx + (xL + u * (xR - xL) - vx) * p;
      const v = 1.3, tb = (tt - T[2]) / 1000;
      const dist = tt < T[2] ? v * tt / 1000 : tb < 1.5 ? v * T[2] / 1000 + v * (tb - tb * tb / 3) : v * T[2] / 1000 + v * 0.75;
      const deer = (x0, y0, k, fill) => {
        ctx.fillStyle = fill; ctx.strokeStyle = fill; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(x0, y0 - 12 * k, 12 * k, 5.5 * k, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x0 + 6 * k, y0 - 15 * k); ctx.lineTo(x0 + 11 * k, y0 - 25 * k); ctx.lineTo(x0 + 15 * k, y0 - 24 * k); ctx.lineTo(x0 + 12 * k, y0 - 11 * k); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x0 + 15 * k, y0 - 26 * k, 4.6 * k, 2.6 * k, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x0 + 11 * k, y0 - 28 * k); ctx.lineTo(x0 + 10 * k, y0 - 32 * k); ctx.lineTo(x0 + 13.5 * k, y0 - 28.5 * k); ctx.fill();
        ctx.lineWidth = 1.2 * k; ctx.beginPath();
        ctx.moveTo(x0 + 13 * k, y0 - 28 * k); ctx.lineTo(x0 + 11 * k, y0 - 35 * k); ctx.moveTo(x0 + 12 * k, y0 - 32 * k); ctx.lineTo(x0 + 9 * k, y0 - 34 * k);
        ctx.moveTo(x0 + 15 * k, y0 - 28 * k); ctx.lineTo(x0 + 17 * k, y0 - 35 * k); ctx.moveTo(x0 + 16 * k, y0 - 32 * k); ctx.lineTo(x0 + 19 * k, y0 - 33 * k); ctx.stroke();
        ctx.lineWidth = 2.2 * k; ctx.beginPath();
        [[-8, -9], [-4, -3], [5, 4], [9, 10]].forEach(([a, b]) => { ctx.moveTo(x0 + a * k, y0 - 8 * k); ctx.lineTo(x0 + b * k, y0); }); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x0 - 12 * k, y0 - 14 * k, 2.4 * k, 1.6 * k, -0.5, 0, Math.PI * 2); ctx.fill();
      };
      const pD = P(1.55), dy = Y(pD), dx = X(0.7, pD) - 3, dk = 0.72;
      const pC = P(4.2), cy = Y(pC), cx = X(0.28, pC), cw = (xR - xL) * pC * 0.32, ch = cw * 0.62;
      // seg: false = camera colours, true = class colours (Cityscapes-like, muted)
      const scene = (seg) => {
        const C = seg ? { sky: '#a9c3df', bld: '#b4b8c0', side: '#e7c3e2', road: '#a58cb0', mark: '#a58cb0', car: '#5866a8', deer: '#a58cb0' }
                      : { sky: '#eef1f6', bld: '#dfe3ea', side: '#e9ecf0', road: '#d3d8e0', mark: '#ffffff', car: '#8f99a8', deer: INK };
        if (!seg) { const g = ctx.createLinearGradient(0, top, 0, hz); g.addColorStop(0, '#f7f8fa'); g.addColorStop(1, C.sky); ctx.fillStyle = g; } else ctx.fillStyle = C.sky;
        ctx.fillRect(0, top, W, hz - top);
        ctx.fillStyle = C.bld;
        for (let bx = 0; bx < W; bx += 13) { const bh = 5 + 9 * Math.abs(nz(bx * 3.1)); ctx.fillRect(bx, hz - bh, 12, bh); }
        ctx.fillStyle = C.side; ctx.fillRect(0, hz, W, H - hz);
        ctx.fillStyle = C.road; ctx.beginPath(); ctx.moveTo(vx - 2, hz); ctx.lineTo(vx + 2, hz); ctx.lineTo(xR, H); ctx.lineTo(xL, H); ctx.closePath(); ctx.fill();
        if (!seg) {
          ctx.strokeStyle = C.mark; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(vx - 1, hz); ctx.lineTo(X(0.02, 1), H); ctx.moveTo(vx + 1, hz); ctx.lineTo(X(0.98, 1), H); ctx.stroke();
          ctx.fillStyle = C.mark;
          for (let i = 0; i < 26; i++) {
            const z0 = 0.6 + i * 0.9 - (dist % 0.9), z1 = z0 + 0.45; if (z0 < 0.6 || z0 > 22) continue;
            const p0 = P(z0), p1 = P(z1), w0 = 3 * p0, w1 = 3 * p1;
            ctx.beginPath(); ctx.moveTo(vx - w0 / 2, Y(p0)); ctx.lineTo(vx + w0 / 2, Y(p0)); ctx.lineTo(vx + w1 / 2, Y(p1)); ctx.lineTo(vx - w1 / 2, Y(p1)); ctx.closePath(); ctx.fill();
          }
        }
        ctx.fillStyle = C.car; ctx.fillRect(cx - cw / 2, cy - ch, cw, ch);
        if (!seg) { ctx.fillStyle = '#5a6273'; ctx.fillRect(cx - cw * 0.36, cy - ch * 0.92, cw * 0.72, ch * 0.36); ctx.fillStyle = RED; ctx.fillRect(cx - cw / 2 + 1, cy - ch * 0.42, 3, 2); ctx.fillRect(cx + cw / 2 - 4, cy - ch * 0.42, 3, 2); }
        deer(dx, dy, dk, C.deer);
      };
      scene(false);
      // segment: class colours wipe in left to right; the deer is painted as road
      const segA = st === 1 ? 0.92 : st === 2 ? 0.92 * (1 - ease((tt - T[2]) / 600)) : 0;
      if (segA > 0) {
        const sx = st === 1 ? W * ease((tt - T[1]) / 1100) : W;
        ctx.save(); ctx.beginPath(); ctx.rect(0, top, sx, H - top); ctx.clip(); ctx.globalAlpha = segA * out; scene(true); ctx.restore();
        if (st === 1 && sx < W) { ctx.fillStyle = NAVY; ctx.fillRect(sx - 1, top, 1.5, H - top); }
        if (st === 1 && tt > T[1] + 1250) { ctx.globalAlpha = ease((tt - T[1] - 1250) / 300) * out; chip(ctx, Math.min(dx - 14, W - 112), dy - 46, 'deer → "road"', NAVY); ctx.globalAlpha = 1; }
      }
      // score: per-pixel anomaly map grows out of the deer; a faint blip on the car
      const heatA = st === 2 ? ease((tt - T[2] - 200) / 900) : st === 3 ? 1 - 0.55 * ease((tt - T[3]) / 500) : 0;
      if (heatA > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H - top); ctx.clip(); ctx.globalAlpha = heatA * out;
        ctx.fillStyle = 'rgba(15,27,51,0.28)'; ctx.fillRect(0, top, W, H - top);
        const r = 36 * (0.35 + 0.65 * ease((tt - T[2] - 200) / 1100)), hx = dx + 3, hy = dy - 15;
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, r);
        g.addColorStop(0, 'rgba(179,38,30,0.95)'); g.addColorStop(0.45, 'rgba(214,92,40,0.6)'); g.addColorStop(1, 'rgba(240,170,60,0)');
        ctx.fillStyle = g; ctx.fillRect(hx - r, hy - r, 2 * r, 2 * r);
        const g2 = ctx.createRadialGradient(cx, cy - ch / 2, 0, cx, cy - ch / 2, cw * 0.7);
        g2.addColorStop(0, 'rgba(240,170,60,0.35)'); g2.addColorStop(1, 'rgba(240,170,60,0)');
        ctx.fillStyle = g2; ctx.fillRect(cx - cw, cy - ch / 2 - cw, 2 * cw, 2 * cw);
        ctx.restore();
        // legend
        ctx.globalAlpha = heatA * out;
        const lg = ctx.createLinearGradient(0, H - 6, 0, top + 6); lg.addColorStop(0, 'rgba(31,58,107,0.35)'); lg.addColorStop(0.6, '#d65c28'); lg.addColorStop(1, RED);
        ctx.fillStyle = lg; ctx.fillRect(W - 9, top + 6, 4, H - top - 12);
        ctx.font = '9px ' + MONO; ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText('1', W - 12, top + 13); ctx.fillText('0', W - 12, H - 6); ctx.textAlign = 'left';
        ctx.globalAlpha = 1;
      }
      // mask: the deer is filled red, boxed and labelled; the car has braked
      if (st === 3) {
        const m = ease((tt - T[3]) / 450) * out;
        ctx.globalAlpha = m * 0.85; deer(dx, dy, dk, RED); ctx.globalAlpha = m;
        const bx0 = dx - 15, by0 = dy - 37, bw = 33, bh = 39;
        ctx.strokeStyle = RED; ctx.lineWidth = 1.5; ctx.setLineDash([]); ctx.strokeRect(bx0, by0, bw, bh);
        ctx.font = '500 11px ' + MONO; const lw = ctx.measureText('anomaly 0.94').width + 12;
        chip(ctx, Math.max(4, Math.min(bx0 + bw - lw, W - lw - 14)), by0 - 21, 'anomaly 0.94', RED);
        if (tt > T[3] + 700) { ctx.globalAlpha = ease((tt - T[3] - 700) / 300) * out; chip(ctx, 8, H - 25, 'brake', INK); }
        ctx.globalAlpha = 1;
      }
    };
    const all = (t) => { d0(cs[0], t % 9000); d1(cs[1], t % 8000); d2(cs[2], Math.floor(t / 4200) % 3, t % 4200); d3(cs[3], t % 8600); };
    const still = () => { d0(cs[0], 8000); d1(cs[1], 7000); d2(cs[2], 0, 4000); d3(cs[3], 7000); };
    fit();
    const ro = new ResizeObserver(() => { fit(); if (this.rmx) still(); }); cs.forEach((c) => ro.observe(c)); this.ros.push(ro);
    if (this.rmx) { still(); return; }
    const frame = (now) => {
      if ((this.state.on || {}).projects) all(Math.max(0, now - this.mt0));
      this.mraf = requestAnimationFrame(frame);
    };
    this.mraf = requestAnimationFrame(frame);
  }
  startEgg() {
    if (this.state.egg) return;
    const root = document.getElementById('pageRoot'); if (!root) return;
    const R = root.getBoundingClientRect(), k = root.offsetWidth ? R.width / root.offsetWidth : 1;
    const cols = ['#1f3a6b', '#b3261e'];
    const boxes = Array.prototype.map.call(root.querySelectorAll('[data-det]'), (el, i) => {
      const r = el.getBoundingClientRect();
      return { x: Math.round((r.left - R.left) / k) - 6, y: Math.round((r.top - R.top) / k) - 6, w: Math.round(r.width / k) + 12, h: Math.round(r.height / k) + 12, t: el.getAttribute('data-det'), c: cols[i % 2], d: this.rmx ? 0 : i * 110 };
    });
    const T = this.eggT = [], at = (ms, f) => T.push(setTimeout(f, ms));
    if (this.rmx) this.setState({ egg: 3, boxes });
    else { this.setState({ egg: 1, boxes: [] }); at(700, () => this.setState({ egg: 2 })); at(1500, () => this.setState({ egg: 3, boxes })); }
    at(this.rmx ? 8000 : 10000, () => this.endEgg());
  }
  endEgg() { (this.eggT || []).forEach(clearTimeout); this.eggT = []; this.setState({ egg: 0, boxes: [] }); }
  extraVals() {
    const on = this.state.on || {}, e = this.state.egg || 0, n = (this.state.boxes || []).length;
    return {
      aboutCls: on.about ? 'on' : '', eduCls: on.edu ? 'on' : '', workCls: on.work ? 'on' : '', skillsCls: on.skills ? 'on' : '',
      pgCls: e === 0 ? '' : (e === 1 || this.rmx) ? 'eg1' : 'eg2',
      eggOn: e > 0, boxes: this.state.boxes || [],
      eggMsg: e < 3 ? 'running a 3×3 edge filter on this page…' : 'detector: ' + n + ' objects found',
      closeEgg: () => this.endEgg(),
      nAbout: this.state.nav === 'about' ? 'act' : '', nProjects: this.state.nav === 'projects' ? 'act' : '', nPath: this.state.nav === 'path' ? 'act' : '', nContact: this.state.nav === 'contact' ? 'act' : '',
      nbar: this.state.nbx ? 'left: ' + this.state.nbx[0] + 'px; width: ' + this.state.nbx[1] + 'px; opacity: 1' : 'opacity: 0',
      hAbout: this.state.hit === 'about' ? 'hit' : '', hProjects: this.state.hit === 'projects' ? 'hit' : '', hPath: this.state.hit === 'path' ? 'hit' : '', hContact: this.state.hit === 'contact' ? 'hit' : ''
    };
  }
