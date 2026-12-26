// The road under the car, with a city or a race track behind it. car.js reads car.view to share this perspective.
{
  const cv = $('scene'), g = cv.getContext('2d'), far = document.createElement('canvas');
  let W = 0, H = 0, D = 1, hz = 0, vx = 0, half = 1, dist = 0, last = 0, seen = true, dirty = true;
  const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const Y = z => hz + (H - hz) / z, X = (u, z) => vx + u * half / z;   // u = 1 is the road edge
  function quad(u1, u2, z1, z2, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(X(u1, z1), Y(z1)); g.lineTo(X(u2, z1), Y(z1)); g.lineTo(X(u2, z2), Y(z2)); g.lineTo(X(u1, z2), Y(z2)); g.fill(); }

  // Everything above the horizon is drawn once.
  function backdrop() {
    far.width = W * D; far.height = H * D; const f = far.getContext('2d'); f.scale(D, D);
    const sky = f.createLinearGradient(0, 0, 0, hz), r = rand(828);
    if (racing()) {
      sky.addColorStop(0, '#8ebcff'); sky.addColorStop(1, '#f3f8ff'); f.fillStyle = sky; f.fillRect(0, 0, W, hz);
      [['#bcd3f7', 70, .004], ['#94b6ea', 40, .007]].forEach(([c, h, k], n) => { f.fillStyle = c; f.beginPath(); f.moveTo(0, hz); for (let x = 0; x <= W + 8; x += 8) f.lineTo(x, hz - h * (.7 + .3 * Math.sin(x * k + n * 2)) ); f.lineTo(W, hz); f.fill(); });
      for (const side of [-1, 1]) {   // grandstands
        const a = vx + side * W * .13, b = vx + side * W * .95, P = (t, h) => [a + (b - a) * t, hz - h * (.35 + t * .9)];
        const poly = (c, ...p) => { f.fillStyle = c; f.beginPath(); p.forEach(q => f.lineTo(...q)); f.fill(); };
        poly('#2b4fb8', P(0, 0), P(0, 44), P(1, 66), P(1, 0));
        for (let i = 0; i < 420; i++) { const t = r(), h = 8 + r() * (26 + t * 18); f.fillStyle = ['#fff', '#ffd2e2', '#8feaff', '#0c2684', '#5f8bff'][r() * 5 | 0]; const [x, y] = P(t, h); f.fillRect(x, y, 1.5 + t * 2.5, 1.5 + t * 2.5); }
        for (let q = 0; q <= 12; q++) { const [x, y] = P(q / 12, 44 + q / 12 * 22), [, y2] = P(q / 12, 52 + q / 12 * 26); f.fillStyle = '#2b4fb8'; f.fillRect(x, y2, 1 + q / 4, y - y2); }
        poly('#fff', P(0, 50), P(0, 56), P(1, 86), P(1, 76)); poly('#1f5bff', P(0, 56), P(0, 60), P(1, 92), P(1, 86));
      }
    } else {
      sky.addColorStop(0, '#060818'); sky.addColorStop(.6, '#101a4d'); sky.addColorStop(1, '#5a2a80'); f.fillStyle = sky; f.fillRect(0, 0, W, hz);
      const glow = f.createRadialGradient(vx, hz, 0, vx, hz, W * .42); glow.addColorStop(0, '#ff3d8b77'); glow.addColorStop(1, '#ff3d8b00'); f.fillStyle = glow; f.fillRect(0, 0, W, hz);
      [['#2a2468', .30, 34], ['#171b52', .42, 48], ['#0a0e2c', .34, 70]].forEach(([c, tall, wide], n) => {
        for (let x = -20; x < W;) {
          const w = wide * (.6 + r()), away = Math.min(1, Math.abs(x + w / 2 - vx) / (W * .45)), h = hz * tall * (.25 + r() * .55 + away * .35);
          f.fillStyle = c; f.fillRect(x, hz - h, w, h); if (r() > .6) f.fillRect(x + w * .45, hz - h - 22, 2, 22);
          if (n) for (let yy = hz - h + 8; yy < hz - 6; yy += 9) for (let xx = x + 6; xx < x + w - 6; xx += 8) if (r() > .72) { f.fillStyle = ['#5fe0ff', '#7f9dff', '#ffc7de'][r() * 3 | 0]; f.globalAlpha = .3 + r() * .5; f.fillRect(xx, yy, 3, 4); f.globalAlpha = 1; }
          if (n === 2 && r() > .55) { const s = r() > .5 ? '#ff3d8b' : '#38c8ff', sh = h * .4; f.fillStyle = s + '44'; f.fillRect(x + w - 15, hz - h + 9, 14, sh + 6); f.fillStyle = s; f.fillRect(x + w - 12, hz - h + 12, 8, sh); f.fillStyle = '#0a0e2c'; for (let q = 5; q < sh - 4; q += 9) f.fillRect(x + w - 10, hz - h + 12 + q, 4, 4); }
          x += w + r() * 10;
        }
      });
    }
  }
  function road() {
    const m = racing(), p = ((dist % 1) + 1) % 1, n0 = Math.floor(dist);
    g.fillStyle = m ? '#4f9d5d' : '#070a1c'; g.fillRect(0, hz, W, H - hz);
    if (m) {
      quad(-1, 1, 1, 60, '#3b4256');
      for (let k = 26; k >= 0; k--) {
        const z1 = Math.max(1, 1 + (k - p) * .5), z2 = 1 + (k + 1 - p) * .5; if (z2 <= 1) continue; const odd = (k + n0) & 1;
        if (odd) { quad(-6, -1.12, z1, z2, '#58a866'); quad(1.12, 6, z1, z2, '#58a866'); for (const l of [-.5, .5]) quad(l - .012, l + .012, z1, z2, '#fff'); }
        for (const s of [-1, 1]) quad(s, s * 1.12, z1, z2, odd ? '#1f5bff' : '#fff');
        if ((k + n0) % 48 === 0) for (let q = 0; q < 12; q++) for (const j of [0, 1]) quad(-1 + q / 6, -1 + (q + 1) / 6, z1 + (z2 - z1) * j / 2, z1 + (z2 - z1) * (j + 1) / 2, (q + j) & 1 ? '#fff' : '#10152a');
      }
    } else {
      const f = g.createLinearGradient(0, hz, 0, H); f.addColorStop(0, '#4a236d'); f.addColorStop(.25, '#121640'); f.addColorStop(1, '#070a1c'); g.fillStyle = f; g.fillRect(0, hz, W, H - hz);
      g.lineWidth = 1; g.strokeStyle = '#38c8ff55'; g.beginPath();
      for (let k = 0; k < 30; k++) { const z = 1 + (k + 1 - p) * .5; g.moveTo(0, Y(z)); g.lineTo(W, Y(z)); }
      for (let u = -9; u <= 9; u += .5) if (Math.abs(u) > 1) { g.moveTo(X(u, 60), Y(60)); g.lineTo(X(u, 1), Y(1)); } g.stroke();
      quad(-1, 1, 1, 60, '#0a0d24');
      for (const [s, c] of [[-1, '#ff3d8b'], [1, '#38c8ff']]) { quad(s - .06, s + .06, 1, 60, c + '44'); quad(s - .018, s + .018, 1, 60, c); }
      for (let k = 0; k < 26; k++) if ((k + n0) & 1) for (const l of [-.5, .5]) quad(l - .009, l + .009, Math.max(1, 1 + (k - p) * .5), 1 + (k + 1 - p) * .5, '#8fa4e0');
      for (let i = 0; i < 9; i++) {   // light trails stretch with speed
        const left = i % 2, lane = (left ? -1 : 1) * (.25 + (i * .37 % 1) * .55), z = 1 + ((i * 2.9 - dist * (left ? .35 : .9)) % 24 + 24) % 24, len = .15 + Math.abs(car.v) * z * .9;
        if (z < 3.5 && Math.abs(lane) < .55) continue;   // keep the car's lane clear
        for (const o of [-.05, .05]) quad(lane + o - .014, lane + o + .014, z, z + len, left ? '#ff3d8bcc' : '#c9f3ffcc');
      }
    }
  }
  function draw() { g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(far, 0, 0, W, H); road(); }
  function size() {
    D = Math.min(devicePixelRatio, 1.5); W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    cv.width = W * D; cv.height = H * D; const rig = document.querySelector('.rig'), wide = W > 900;
    hz = Math.round(rig.offsetTop + rig.offsetHeight * .5); vx = rig.offsetLeft + rig.offsetWidth / 2; half = W * (wide ? .42 : .62);
    car.view = { half, drop: H - hz }; backdrop(); dirty = true;
  }
  const ro = new ResizeObserver(size); ro.observe(cv); addEventListener('themechange', () => { backdrop(); dirty = true; });
  const eye = new IntersectionObserver(e => seen = e[0].isIntersecting); eye.observe(cv);
  function tick(t) {
    requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!seen || !W || (!dirty && Math.abs(car.v) < .002)) return;
    dist += car.v * dt * 16; dirty = false; draw();
  }
  requestAnimationFrame(tick);
}
