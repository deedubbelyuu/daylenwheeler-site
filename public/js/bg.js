// Background motion: one canvas behind the page that drifts on its own and answers the pointer.
// Modes: dots, rain, contours, flow. Set with <html data-bg="..."> or override with ?bg=... in the URL.
(() => {
  const root = document.documentElement;
  const mode = new URLSearchParams(location.search).get('bg') || root.dataset.bg;
  const cv = document.querySelector('canvas.bg');
  if (!cv || !mode) return;
  const ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const btn = document.querySelector('.bg-toggle');
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const C = { line: css('--bg-line'), hot: css('--bg-hot'), paper: css('--color-paper') };

  let W = 0, H = 0, held = false, last = 0, t = 0;
  const m = { x: 0, y: 0, tx: 0, ty: 0, on: false, p: 0 }; // p eases the pointer's pull in and out
  addEventListener('pointermove', (e) => {
    m.tx = e.clientX; m.ty = e.clientY;
    if (!m.on && m.p < 0.01) { m.x = m.tx; m.y = m.ty; }
    m.on = e.pointerType !== 'touch';
  }, { passive: true });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) m.on = false; });

  // Smooth pseudo-noise from a few slow sines; range about -1.9 to 1.9.
  const field = (x, y, s) => Math.sin(x * 0.0042 + s * 0.00011) * Math.cos(y * 0.0051 - s * 0.00008)
    + 0.55 * Math.sin((x + y) * 0.0029 + s * 0.00015) + 0.35 * Math.cos(x * 0.0093 - y * 0.0041 + s * 0.0002);
  const near = (x, y, R) => { const d = Math.hypot(x - m.x, y - m.y); return d < R ? (1 - d / R) * m.p : 0; };

  const modes = {
    dots: {
      init() { this.S = 28; },
      draw() {
        const S = this.S, R = 190;
        ctx.clearRect(0, 0, W, H);
        for (let y = S / 2; y < H; y += S) for (let x = S / 2; x < W; x += S) {
          const k = near(x, y, R) ** 2;
          const d = Math.hypot(x - m.x, y - m.y) || 1;
          const px = x + ((x - m.x) / d) * k * 16, py = y + ((y - m.y) / d) * k * 16;
          const a = 0.35 + 0.3 * Math.sin(x * 0.011 + y * 0.008 - t * 0.0007);
          const s = 1.6 + k * 2.4;
          ctx.globalAlpha = Math.min(1, a * (1 - k) + k);
          ctx.fillStyle = k > 0.04 ? C.hot : C.line;
          ctx.fillRect(px - s / 2, py - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
      },
    },
    rain: {
      init() {
        const n = Math.round((W * H) / 7000);
        this.d = Array.from({ length: n }, () => this.drop(Math.random() * H));
      },
      drop(y) { return { x: Math.random() * W * 1.2 - W * 0.1, y, len: 18 + Math.random() * 46, v: 0.14 + Math.random() * 0.18 }; },
      draw(dt) {
        const R = 150, slant = 0.22;
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1;
        for (const r of this.d) {
          r.y += r.v * dt; r.x += r.v * dt * slant;
          if (r.y - r.len > H) Object.assign(r, this.drop(-r.len));
          const k = near(r.x, r.y, R);
          const push = k ? Math.sign(r.x - m.x || 1) * k * k * 70 : 0; // the pointer parts the rain like an umbrella
          ctx.globalAlpha = k ? 0.35 + k * 0.65 : 0.4;
          ctx.strokeStyle = k > 0.05 ? C.hot : C.line;
          ctx.beginPath();
          ctx.moveTo(r.x + push, r.y);
          ctx.lineTo(r.x + push - r.len * slant, r.y - r.len);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    },
    contours: {
      init() { this.S = 16; this.cols = Math.ceil(W / this.S) + 1; this.rows = Math.ceil(H / this.S) + 1; this.v = new Float32Array(this.cols * this.rows); },
      draw() {
        const { S, cols, rows, v } = this, R = 150;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const x = i * S, y = j * S, dx = x - m.x, dy = y - m.y;
          v[j * cols + i] = field(x, y, t) + m.p * 1.5 * Math.exp(-(dx * dx + dy * dy) / 26000); // the pointer raises a hill
        }
        // Marching squares: corner bits a=8 b=4 c=2 d=1; edges t=0 r=1 b=2 l=3.
        const SEG = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]], [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];
        const base = new Path2D(), major = new Path2D(), hot = new Path2D();
        for (let n = 0, L = -1.75; L <= 2.75; L += 0.25, n++) {
          for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
            const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
            const idx = (a > L) << 3 | (b > L) << 2 | (c > L) << 1 | (d > L);
            if (idx === 0 || idx === 15) continue;
            const x = i * S, y = j * S;
            const e = (k) => k === 0 ? [x + S * (L - a) / (b - a), y] : k === 1 ? [x + S, y + S * (L - b) / (c - b)]
              : k === 2 ? [x + S * (L - d) / (c - d), y + S] : [x, y + S * (L - a) / (d - a)];
            for (const [p, q] of SEG[idx]) {
              const [x1, y1] = e(p), [x2, y2] = e(q);
              const path = near((x1 + x2) / 2, (y1 + y2) / 2, R) > 0.08 ? hot : n % 4 === 0 ? major : base;
              path.moveTo(x1, y1); path.lineTo(x2, y2);
            }
          }
        }
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1;
        ctx.strokeStyle = C.line; ctx.globalAlpha = 0.45; ctx.stroke(base);
        ctx.globalAlpha = 0.9; ctx.stroke(major);
        ctx.strokeStyle = C.hot; ctx.globalAlpha = 0.9; ctx.stroke(hot);
        ctx.globalAlpha = 1;
      },
    },
    flow: {
      init() {
        const n = Math.round((W * H) / 2600);
        this.p = Array.from({ length: n }, () => this.spawn());
        ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
      },
      spawn() { return { x: Math.random() * W, y: Math.random() * H, age: Math.random() * 300 }; },
      draw(dt) {
        const R = 200;
        ctx.globalAlpha = 0.07; ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); // trails fade into the paper
        ctx.lineWidth = 1;
        const step = 0.05 * dt;
        const paths = [new Path2D(), new Path2D()];
        for (const q of this.p) {
          const ang = field(q.x * 0.6, q.y * 0.6, t * 0.6) * Math.PI;
          let vx = Math.cos(ang), vy = Math.sin(ang);
          const k = near(q.x, q.y, R);
          if (k) { const dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy) || 1; vx += (-dy / d) * k * 2.4; vy += (dx / d) * k * 2.4; } // a slow whirl round the pointer
          const nx = q.x + vx * step * 10, ny = q.y + vy * step * 10;
          const path = paths[k > 0.1 ? 1 : 0];
          path.moveTo(q.x, q.y); path.lineTo(nx, ny);
          q.x = nx; q.y = ny; q.age += dt / 16;
          if (q.age > 320 || q.x < -10 || q.x > W + 10 || q.y < -10 || q.y > H + 10) Object.assign(q, this.spawn(), { age: 0 });
        }
        ctx.globalAlpha = 0.55; ctx.strokeStyle = C.line; ctx.stroke(paths[0]);
        ctx.globalAlpha = 0.9; ctx.strokeStyle = C.hot; ctx.stroke(paths[1]);
        ctx.globalAlpha = 1;
      },
    },
  };
  const M = modes[mode];
  if (!M) return;

  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    M.init();
  };
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (still || held) paintStill(); }, 150); });

  const paintStill = () => { if (mode === 'flow') for (let i = 0; i < 160; i++) { t += 16; M.draw(16); } else M.draw(16); };
  const frame = (now) => {
    const dt = Math.min(48, now - (last || now)); last = now;
    if (!held && !document.hidden) {
      t += dt;
      m.p += ((m.on ? 1 : 0) - m.p) * 0.06;
      m.x += (m.tx - m.x) * 0.12; m.y += (m.ty - m.y) * 0.12;
      M.draw(dt);
    }
    requestAnimationFrame(frame);
  };

  size();
  cv.classList.add('is-on');
  if (still) { paintStill(); return; } // reduced motion: one still frame, no loop, no pointer
  if (btn) btn.addEventListener('click', () => {
    held = !held;
    btn.setAttribute('aria-pressed', String(held));
    btn.textContent = held ? 'Play background' : 'Pause background';
  });
  requestAnimationFrame(frame);
})();
