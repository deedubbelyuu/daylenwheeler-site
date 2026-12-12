// Vantage, The Dive: a wireframe iPhone that stays pinned beside the story from the hero to Launch.
// Hero and Design: it floats and plays the real Dozu footage. Into Build: it turns around once, then
// comes apart into its stack, one layer per table row, and the row you're reading lights its layer.
// Launch: its screen becomes the real dozuapp.com, then guidedrosary.app, scrolling as you scroll.
// The canvas draws the wireframe; the <video> and the site screen sit under it, mapped onto the
// projected screen corners with a CSS matrix3d. Phone-size layouts and reduced motion get no dive:
// the phone sits under the hero text (reduced motion steps between chapter states without tweening).
(() => {
  const stage = document.getElementById('phone');
  if (!stage) return;
  const fig = stage.closest('figure');
  const canvas = stage.querySelector('canvas');
  const video = stage.querySelector('video');
  const site = stage.querySelector('.cloud__site');
  const shots = site ? [...site.querySelectorAll('img')] : [];
  const cap = fig.querySelector('.cloud__cap span');
  const pauseBtn = fig.querySelector('.cloud__pause');
  const hero = document.querySelector('.hero');
  const marks = ['design', 'build', 'launch', 'grow'].map((id) => document.getElementById(id)).filter(Boolean);
  const rows = [...document.querySelectorAll('#build tbody tr')].slice(0, 5); // Phone app, Server, Scripts and voice, Safety, Payments
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const tok = (n) => css.getPropertyValue(n).trim();
  const COL = { lo: tok('--point-lo'), mid: tok('--point-mid'), hi: tok('--point-hi'), paper: tok('--color-paper'), accent: tok('--color-accent') };
  const FONT = '400 13px Geologica, ui-sans-serif, system-ui, sans-serif';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Model units: 2.0 tall, iPhone proportions (71.5 x 147 x 7.8 mm). Front faces the camera at z = -D/2.
  const H = 2, W = H * (71.5 / 147), D = H * (7.8 / 147), R = 0.17;
  const SW = W - 0.075, SH = H - 0.075, SR = R - 0.035;
  const GAP = 0.42; // distance between layers when the phone comes apart

  const roundRect = (w, h, r, n = 10) => {
    const pts = [], c = [[w / 2 - r, h / 2 - r, 0], [w / 2 - r, -h / 2 + r, -Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI], [-w / 2 + r, h / 2 - r, Math.PI / 2]];
    for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) {
      const a = a0 + Math.PI / 2 - (i / n) * (Math.PI / 2);
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return pts;
  };
  const circle = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)]);
  const at = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

  // Lines: { pts: [[x,y,z]...], closed, face: 'front' | 'back' | null, tone, layer }
  // layer -1 is the body (walls, buttons): it only shows while the phone is whole.
  // Layers 1-3 are the insides: they only show while it is apart.
  const lines = [];
  const add = (pts2, z, o) => lines.push({ pts: pts2.map(([x, y]) => [x, y, z]), closed: true, face: null, tone: 'mid', layer: -1, ...o });
  const outer = roundRect(W, H, R);
  add(outer, -D / 2, { face: 'front', tone: 'hi', layer: 0 });
  add(roundRect(SW, SH, SR), -D / 2 - 0.002, { face: 'front', layer: 0 });
  add(outer, D / 2, { face: 'back', layer: 4 });
  add(roundRect(0.5, 0.5, 0.11).map(([x, y]) => [x + W / 2 - 0.31, y + H / 2 - 0.31]), D / 2 + 0.012, { face: 'back', layer: 4 });
  for (const [cx, cy] of [[W / 2 - 0.2, H / 2 - 0.2], [W / 2 - 0.2, H / 2 - 0.43], [W / 2 - 0.42, H / 2 - 0.31]]) add(circle(cx, cy, 0.085), D / 2 + 0.03, { face: 'back', tone: 'hi', layer: 4 });
  add(roundRect(W - 0.006, H - 0.006, R), 0, { tone: 'lo' });
  outer.forEach(([x, y], i) => { if (i % 2 === 0) lines.push({ pts: [[x, y, -D / 2], [x, y, D / 2]], closed: false, face: null, tone: 'mid', layer: -1 }); });
  const button = (side, top, len) => {
    const x = side * (W / 2 + 0.01);
    lines.push({ pts: [[x, top, -D / 4], [x, top - len, -D / 4], [x, top - len, D / 4], [x, top, D / 4]], closed: true, face: null, tone: 'mid', layer: -1 });
  };
  button(-1, 0.62, 0.1); button(-1, 0.42, 0.2); button(-1, 0.16, 0.2); button(1, 0.5, 0.3);
  // 1 Server: the logic board and its chips
  add(roundRect(W - 0.14, H - 0.36, 0.08), 0, { layer: 1 });
  for (const [x, y, s] of [[-0.12, 0.42, 0.26], [0.17, 0.46, 0.16], [0.02, 0.05, 0.34], [-0.15, -0.38, 0.18], [0.16, -0.34, 0.2]]) add(at(roundRect(s, s, 0.025, 3), x, y), 0, { layer: 1, tone: 'lo' });
  // 2 Scripts and voice: a waveform
  add(roundRect(W - 0.2, H - 0.62, 0.07), 0, { layer: 2 });
  lines.push({ pts: Array.from({ length: 61 }, (_, i) => { const u = i / 60; return [(u - 0.5) * (W - 0.36), 0.2 * Math.sin(u * Math.PI) * Math.sin(u * 37) * Math.cos(u * 9), 0]; }), closed: false, face: null, tone: 'hi', layer: 2 });
  // 3 Safety: three checks, three rings
  for (const k of [0, 1, 2]) add(roundRect(W - 0.24 - k * 0.12, H - 0.74 - k * 0.12, 0.08), 0, { layer: 3, tone: k === 1 ? 'mid' : 'lo' });
  const island = roundRect(0.34, 0.09, 0.045, 6).map(([x, y]) => [x, y + SH / 2 - 0.09, -D / 2 - 0.004]);
  // Each layer's resting depth and its label (the matching table row).
  const LAYER_Z = [-D / 2, 0, 0, 0, D / 2];
  const LABELS = rows.length === 5 ? rows.map((r) => r.querySelector('th').textContent.trim()) : ['Phone app', 'Server', 'Scripts and voice', 'Safety', 'Payments'];

  let w = 0, h = 0, dpr = 1, diving = false;
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = stage.clientWidth; h = stage.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    diving = getComputedStyle(fig).position === 'sticky';
  };

  // CSS matrix3d that maps an element's own box onto four projected corners (a 2D homography).
  const adj = (m) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
  const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; };
  const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const basis = (p) => { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1]; const v = mv(adj(m), [p[3][0], p[3][1], 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
  const homography = (src, dst) => { const t = mm(basis(dst), adj(basis(src))); return t.map((x) => x / t[8]); };
  const VW = video.width, VH = Math.round(VW * (SH / SW));
  for (const el of [video, site]) if (el) { el.style.height = `${VH}px`; el.style.borderRadius = `${(SR / SW) * VW}px`; }
  const toMatrix = (t) => `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;

  // Where the story is: 0 hero, 1 Design, 2 Build, 3 Launch, 4 past Launch; fractions in between.
  // A chapter starts when its section's top crosses 60% of the viewport height.
  const chapter = () => {
    if (!diving || !marks.length) return 0;
    const line = innerHeight * 0.6;
    let prev = hero.getBoundingClientRect().top + line;
    for (let i = 0; i < marks.length; i++) {
      const top = marks[i].getBoundingClientRect().top;
      if (top > line) return i + Math.min(1, Math.max(0, (line - prev) / (top - prev)));
      prev = top;
    }
    return marks.length;
  };
  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

  let aimX = 0, aimY = 0, offX = 0, offY = 0, ts = chapter(), lit = -1, capText = '';
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    aimY = ((e.clientX - r.left) / r.width - 0.5) * 0.3;
    aimX = ((e.clientY - r.top) / r.height - 0.5) * 0.16;
  });
  stage.addEventListener('pointerleave', () => { aimX = 0; aimY = 0; });

  const setCaption = (text) => { if (cap && text !== capText) { cap.textContent = text; capText = text; } };
  const CAP = {
    footage: 'Dozu on iPhone, from its App Store preview: a session from prompt to player.',
    stack: 'Dozu, taken apart: each layer is a row in the table.',
    dozu: 'dozuapp.com on a phone, scrolling as you do.',
    rosary: 'guidedrosary.app on a phone, scrolling as you do.',
  };

  const PERIOD = 7000, SWEEP = 2400, SWING = 16000;
  const draw = (now, glide) => {
    const target = chapter();
    // Reduced motion: no tweening; each chapter shows one representative state (whole, whole, apart, the Dozu site, gone).
    ts = still ? [0, 1.2, 2.5, 3.25, 4][Math.min(4, Math.floor(target))] : glide ? ts + (target - ts) * 0.12 : target;
    const spin = ss(1.55, 2.0, ts) * Math.PI * 2;              // turns around on the way into Build
    const apart = ss(2.0, 2.3, ts) * (1 - ss(2.72, 2.95, ts)); // comes apart in Build, back together before Launch
    const toSite = ss(2.88, 3.05, ts);                          // the screen becomes the website
    const siteK = ss(3.0, 3.95, ts);                            // progress through Launch
    const calm = 1 - 0.75 * ss(0.5, 1.0, ts);                   // the hero's sway settles once the story starts
    fig.style.opacity = diving ? String(1 - ss(3.9, 4.0, ts)) : '';

    offX += (aimX - offX) * 0.06; offY += (aimY - offY) * 0.06;
    const ry = calm * 0.42 * Math.sin((now / SWING) * Math.PI * 2) + offY + spin - 0.62 * apart;
    const rx = -0.1 + 0.04 * Math.sin((now / 9000) * Math.PI * 2) + offX - 0.2 * apart;
    const rz = calm * 0.06 * Math.sin((now / 11000) * Math.PI * 2);
    const bob = 0.045 * Math.sin((now / 5200) * Math.PI * 2);
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    const rot = (x, y, z) => {
      const x1 = x * cz - y * sz, y1 = x * sz + y * cz;
      const x2 = x1 * cy + z * sy, z2 = -x1 * sy + z * cy;
      return [x2, y1 * cx - z2 * sx, y1 * sx + z2 * cx];
    };
    // Layers spread back from the screen; the stack is recentred so it stays in the frame.
    const depth = (layer) => (layer < 0 ? 0 : layer * GAP * apart);
    const mid = 2 * GAP * apart;
    const scale = Math.min(w / (W * 1.5), h / (H * 1.08)) * (1 - 0.44 * apart), camera = 6;
    const ox = w / 2 + apart * w * 0.07; // apart, the stack moves right to leave the legend room
    const proj = ([x, y, z]) => { const [a, b, c] = rot(x, y, z - mid); const f = camera / (camera + c); return [ox + a * scale * f, h / 2 - (b + bob) * scale * f]; };
    const frontVisible = rot(0, 0, -1)[2] < 0;
    const phase = now % PERIOD;
    const sweepY = calm > 0.6 && phase < SWEEP ? H / 2 + 0.1 - (phase / SWEEP) * (H + 0.2) : null;

    // The row you are reading lights its layer.
    let nextLit = -1;
    if (apart > 0.5 && rows.length) {
      let best = Infinity;
      rows.forEach((r, i) => { const b = r.getBoundingClientRect(); const d = Math.abs(b.top + b.height / 2 - innerHeight / 2); if (d < best) { best = d; nextLit = i; } });
    }
    if (nextLit !== lit) { rows.forEach((r, i) => r.classList.toggle('is-lit', i === nextLit)); lit = nextLit; }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const paths = { lo: new Path2D(), mid: new Path2D(), hi: new Path2D(), lit: new Path2D() };
    const whole = apart < 0.02;
    for (const L of lines) {
      if (L.layer === -1 && !whole) continue;
      if (L.layer > 0 && L.layer < 4 && whole) continue;
      if (whole && L.face === 'front' && !frontVisible) continue;
      if (whole && L.face === 'back' && frontVisible) continue;
      const dz = L.layer < 0 ? 0 : depth(L.layer);
      const P = L.pts.map(([x, y, z]) => proj([x, y, z + dz])), n = L.closed ? P.length : P.length - 1;
      for (let i = 0; i < n; i++) {
        const a = L.pts[i], b = L.pts[(i + 1) % L.pts.length];
        const swept = sweepY !== null && Math.abs((a[1] + b[1]) / 2 - sweepY) < 0.05;
        const path = paths[L.layer === lit && lit >= 0 ? 'lit' : swept ? 'hi' : L.tone];
        path.moveTo(P[i][0], P[i][1]); path.lineTo(P[(i + 1) % P.length][0], P[(i + 1) % P.length][1]);
      }
    }
    ctx.lineWidth = 1;
    for (const k of ['lo', 'mid', 'hi']) { ctx.strokeStyle = COL[k]; ctx.globalAlpha = k === 'lo' ? 0.7 : 1; ctx.stroke(paths[k]); }
    ctx.globalAlpha = 1; ctx.strokeStyle = COL.accent; ctx.lineWidth = 1.5; ctx.stroke(paths.lit); ctx.lineWidth = 1;

    // Legend: the layers listed down the left in table order, each on a leader to its own layer's left edge.
    if (apart > 0.35) {
      ctx.font = FONT; ctx.textBaseline = 'middle';
      ctx.globalAlpha = ss(0.35, 0.8, apart);
      LABELS.forEach((label, i) => {
        const [ax, ay] = proj([-W / 2 + 0.04, H / 2 - 0.3 - i * 0.34, LAYER_Z[i] + depth(i)]);
        const end = 4 + ctx.measureText(label).width + 8;
        ctx.strokeStyle = i === lit ? COL.accent : COL.lo;
        ctx.beginPath(); ctx.moveTo(end, ay); ctx.lineTo(ax, ay); ctx.stroke();
        ctx.beginPath(); ctx.arc(ax, ay, 2, 0, Math.PI * 2); ctx.fillStyle = ctx.strokeStyle; ctx.fill();
        ctx.fillStyle = i === lit ? COL.hi : COL.mid;
        ctx.fillText(label, 4, ay);
      });
      ctx.globalAlpha = 1;
    }

    // The screen: the footage or the website, mapped onto the projected corners; the island drawn over it.
    if (frontVisible) {
      const z = -D / 2 - 0.002;
      const dst = [proj([-SW / 2, SH / 2, z]), proj([SW / 2, SH / 2, z]), proj([SW / 2, -SH / 2, z]), proj([-SW / 2, -SH / 2, z])];
      const m = toMatrix(homography([[0, 0], [VW, 0], [VW, VH], [0, VH]], dst));
      video.style.transform = m; video.style.visibility = toSite < 1 ? 'visible' : 'hidden'; video.style.opacity = String(1 - toSite);
      if (site && shots.length === 2) {
        site.style.transform = m; site.style.visibility = toSite > 0 ? 'visible' : 'hidden'; site.style.opacity = String(toSite);
        const second = ss(0.46, 0.54, siteK);
        shots.forEach((img, i) => {
          const travel = Math.max(0, (img.height / img.width) * VW - VH);
          const k = i ? Math.max(0, (siteK - 0.5) / 0.5) : Math.min(1, siteK / 0.5); // first half: Dozu scrolls; second: the rosary site
          img.style.visibility = (i ? second : 1 - second) > 0 ? 'visible' : 'hidden';
          img.style.opacity = String(i ? second : 1 - second);
          img.style.transform = `translateY(${-travel * k}px)`;
        });
      }
      const I = island.map(proj);
      ctx.beginPath(); I.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
      ctx.fillStyle = COL.paper; ctx.fill();
    } else {
      video.style.visibility = 'hidden';
      if (site) site.style.visibility = 'hidden';
    }
    setCaption(!diving || ts < 1.8 ? CAP.footage : ts < 2.9 ? CAP.stack : siteK < 0.5 ? CAP.dozu : CAP.rosary);
  };

  // Motion runs while the phone is on screen; Pause stops the footage and the sway, never the story:
  // scrolling still moves it between chapters, one frame per scroll.
  let running = false, raf = 0, paused = still, onScreen = false, queued = 0;
  const frame = (t) => { draw(t, true); if (running) raf = requestAnimationFrame(frame); };
  const start = () => {
    if (paused || running || !onScreen) return;
    running = true;
    video.play().catch(() => {});
    raf = requestAnimationFrame(frame);
  };
  const stop = () => { running = false; cancelAnimationFrame(raf); video.pause(); };
  const once = () => { if (!running && !queued) queued = requestAnimationFrame(() => { queued = 0; draw(SWEEP * 0.4, false); }); };
  addEventListener('scroll', once, { passive: true });
  if (pauseBtn) {
    const label = () => { pauseBtn.textContent = paused ? 'Play video' : 'Pause video'; pauseBtn.setAttribute('aria-pressed', String(paused)); };
    label();
    pauseBtn.addEventListener('click', () => { paused = !paused; label(); paused ? stop() : start(); });
  }

  size();
  draw(SWEEP * 0.4, false); // a still frame first; reduced motion keeps it
  new ResizeObserver(() => { size(); if (!running) draw(SWEEP * 0.4, false); }).observe(stage);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
})();
