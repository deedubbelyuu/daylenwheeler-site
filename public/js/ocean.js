// Vantage ground: a bird's-eye night ocean drawn as scanlines bent by the swell, on one fixed WebGL canvas.
// The hero is an opaque black box; scrolling slides it up to reveal the ocean behind it.
// The water pans with scroll and the camera climbs as you go down.
// Reduced motion: one still frame. No WebGL: the plain ground shows instead.
// Add ?tune to the URL for a slider panel (saved in this browser only; Copy gives values to bake into P).
(() => {
  const cv = document.querySelector('canvas.ocean');
  const btn = document.querySelector('.ocean-toggle');
  const hero = document.querySelector('.hero');
  const gl = cv && cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The look. Change defaults here; the ?tune panel edits these live.
  const P = { spacing: 6.5, lift: 0.25, weight: 4, scale: 7, speed: 0.4, ink: 1.3, moon: 1.2, edge: 1.2, pan: 0, climb: 1.5,
    water: '#001852', lines: '#0b273c', crests: '#2177b5', moonColor: '#6b80a8' }; // Daylen's tune, Dec 9
  const SLIDERS = [
    ['spacing', 'Line spacing (px)', 3, 30, 0.5],
    ['lift', 'Swell lift', 0, 3, 0.05],
    ['weight', 'Line weight', 0.3, 4, 0.05],
    ['scale', 'Wave size (smaller = bigger waves)', 3, 50, 0.5],
    ['speed', 'Wave speed', 0, 2, 0.05],
    ['ink', 'Line brightness', 0, 4, 0.05],
    ['moon', 'Moon sheen', 0, 3, 0.05],
    ['edge', 'Edge falloff', 0, 1.2, 0.05],
    ['pan', 'Scroll pan rate', 0, 2, 0.05],
    ['climb', 'Climb with scroll', 0, 1.5, 0.05],
  ];
  const COLORS = [['water', 'Water'], ['lines', 'Lines'], ['crests', 'Crest lines'], ['moonColor', 'Moon sheen colour']];
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

  const vs = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
  const fs = `precision highp float;
uniform vec2 uRes; uniform float uT, uY, uZoom, uSpacing, uLift, uWeight, uScale, uInk, uMoon, uEdge, uDpr;
uniform vec3 uWater, uLines, uCrests, uMoonColor;
// Sum of sharp-crested waves; each one drags the sample point so small waves ride the big ones.
float sea(vec2 p, float t) {
  float w = 0., ws = 0., a = 1., f = 1., s = 1.2, seed = 0.;
  for (int i = 0; i < 7; i++) {
    vec2 d = vec2(sin(seed), cos(seed));
    float x = dot(d, p) * f + t * s;
    float e = exp(sin(x) - 1.);
    p -= d * e * cos(x) * a * 0.38;
    w += e * a; ws += a;
    a *= 0.78; f *= 1.22; s *= 1.07; seed += 1232.4;
  }
  return w / ws;
}
void main() {
  vec2 sc = (gl_FragCoord.xy - .5 * uRes) / uRes.y;   // screen units, viewport height = 1
  float px = uScale * uZoom / uRes.y;                  // world units per device pixel
  vec2 p = (sc * uZoom + vec2(0., -uY)) * uScale;      // scrolling down pans the water up
  float e = .02;
  float h = sea(p, uT);
  vec2 g = vec2(sea(p + vec2(e, 0.), uT) - h, sea(p + vec2(0., e), uT) - h) / e; // slope per world unit
  vec3 n = normalize(vec3(-g * .5, 1.));
  vec3 V = normalize(vec3(-sc, 1.4));                  // camera straight above the screen centre
  vec3 L = normalize(vec3(.62, .42, 1.));              // moon: its sheen lands in the top-right corner, clear of the text
  float moon = min(1., uMoon * pow(max(dot(reflect(-V, n), L), 0.), 24.));

  // Distance to the nearest scanline, in world units, and how wide one pixel is there.
  float S = uSpacing * uDpr * px;                      // spacing is in CSS px
  float d = abs(fract((p.y + h * uLift) / S + .5) - .5) * S;
  float fw = px * length(vec2(uLift * g.x, 1. + uLift * g.y));
  float line = 1. - smoothstep(.2 * fw * uWeight, 1.1 * fw * uWeight, d);

  vec3 ink = mix(uLines, uCrests, smoothstep(.3, .9, h)) * uInk; // crests draw brighter
  ink = mix(ink, uMoonColor * max(1., uInk), moon);
  vec3 col = mix(uWater, ink, line);
  col *= max(0., 1. - uEdge * dot(sc, sc));                  // falls off toward the edges
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 255.; // dither: no banding
  gl_FragColor = vec4(col, 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, 'u' + n);
  const U = Object.fromEntries(['Res', 'T', 'Y', 'Zoom', 'Spacing', 'Lift', 'Weight', 'Scale', 'Ink', 'Moon', 'Edge', 'Dpr', 'Water', 'Lines', 'Crests', 'MoonColor'].map((n) => [n, u(n)]));

  // Full device resolution: thin lines blur if the canvas is upscaled.
  // shortcut: no adaptive quality; cut the wave count in sea() if low-end phones stutter.
  let dpr = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
  };
  const target = () => scrollY / innerHeight;
  const progress = () => scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  // The black box is the hero, plus the phone's rail where it sits in flow under the hero (phone-size layouts).
  const covers = [hero, document.querySelector('.dive__rail')].filter(Boolean);
  const revealed = () => covers.every((el) => getComputedStyle(el).position === 'absolute' || el.getBoundingClientRect().bottom < innerHeight - 1);
  let t = 10, y = target(), zoom = 1, last = 0, raf = 0, paused = still;
  const draw = () => {
    gl.uniform2f(U.Res, cv.width, cv.height);
    gl.uniform1f(U.T, t); gl.uniform1f(U.Y, y * P.pan); gl.uniform1f(U.Zoom, zoom); gl.uniform1f(U.Dpr, dpr);
    gl.uniform1f(U.Spacing, P.spacing); gl.uniform1f(U.Lift, P.lift); gl.uniform1f(U.Weight, P.weight);
    gl.uniform1f(U.Scale, P.scale); gl.uniform1f(U.Ink, P.ink); gl.uniform1f(U.Moon, P.moon); gl.uniform1f(U.Edge, P.edge);
    for (const [k] of COLORS) gl.uniform3fv(U[k[0].toUpperCase() + k.slice(1)], rgb(P[k]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    t += dt * P.speed;
    y += (target() - y) * Math.min(1, dt * 5);                         // eased, so the flyover glides
    zoom += (1 + P.climb * progress() - zoom) * Math.min(1, dt * 3);  // climbs as you go down the page
    if (revealed()) draw();                                            // nothing to draw while the black box covers it
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!paused && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  // Tuning panel: only with ?tune, for Daylen; visitors never see it.
  if (new URLSearchParams(location.search).has('tune')) {
    const KEY = 'ocean-tune', DEF = { ...P };
    try { Object.assign(P, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
    const box = document.createElement('form');
    box.className = 'ocean-tune';
    box.setAttribute('aria-label', 'Ocean tuning');
    box.innerHTML = SLIDERS.map(([k, label, min, max, step]) =>
      `<label><span>${label} <output data-k="${k}"></output></span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}"></label>`).join('')
      + COLORS.map(([k, label]) => `<label class="ocean-tune__color"><span>${label} <output data-k="${k}"></output></span><input type="color" name="${k}"></label>`).join('')
      + '<div><button type="button" data-act="copy">Copy values</button><button type="button" data-act="reset">Reset</button><button type="button" data-act="hide">Hide</button></div>';
    const sync = () => {
      for (const [k] of [...SLIDERS, ...COLORS]) { box.elements[k].value = P[k]; box.querySelector(`output[data-k="${k}"]`).textContent = P[k]; }
    };
    box.addEventListener('input', (e) => {
      P[e.target.name] = e.target.type === 'color' ? e.target.value : +e.target.value;
      box.querySelector(`output[data-k="${e.target.name}"]`).textContent = e.target.value;
      localStorage.setItem(KEY, JSON.stringify(P));
      draw(); // paused or reduced motion still shows the change
    });
    box.addEventListener('click', (e) => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act === 'copy') navigator.clipboard.writeText(JSON.stringify(P)).then(() => { e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy values'; }, 1500); });
      if (act === 'reset') { Object.assign(P, DEF); localStorage.removeItem(KEY); sync(); draw(); }
      if (act === 'hide') box.classList.toggle('is-min');
      if (act === 'hide') e.target.textContent = box.classList.contains('is-min') ? 'Show' : 'Hide';
    });
    document.body.append(box);
    sync();
  }

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(); }, 150); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  size(); draw();
  cv.classList.add('is-on');
  if (still || !btn) return start();
  // The pause control appears with the ocean, not over the black box.
  const showBtn = () => btn.classList.toggle('is-shown', revealed());
  addEventListener('scroll', showBtn, { passive: true });
  showBtn();
  btn.hidden = false;
  btn.addEventListener('click', () => {
    paused = !paused;
    btn.textContent = paused ? 'Play ocean' : 'Pause ocean';
    btn.setAttribute('aria-pressed', String(paused));
    paused ? stop() : start();
  });
  start();
})();
