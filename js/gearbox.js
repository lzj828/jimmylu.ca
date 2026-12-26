// 3-speed constant-mesh gearbox after Jimmy's Fusion 360 design: split co-axial input and output
// shafts above one layshaft. Every pair sums to 54 teeth, so one centre distance fits them all.
{
  const DRIVE = { a: 24, b: 30, x: -4.4 };   // input gear to layshaft gear
  const PAIRS = [{ a: 18, b: 36, x: -1.9 }, { a: 23, b: 31, x: .9 }, { a: 28, b: 26, x: 4.2 }];   // layshaft to output
  const C = 4, M = 2 * C / 54, TAU = Math.PI * 2;
  let gear = '1', rpm = 0, spin = 0, out = 0, outAngle = 0, last = 0;
  const ratio = g => DRIVE.b / DRIVE.a * PAIRS[g - 1].b / PAIRS[g - 1].a;
  function shift(g) { gear = g; for (const b of $('gate').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.g === g); }
  $('gate').onclick = e => { const b = e.target.closest('button'); if (b) shift(b.dataset.g); };
  shift('1');

  // 3D
  let draw = () => {};
  try {
    const cv = $('box'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 100);

    studioLight(R, S);
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-4, 8, 7); S.add(sun);
    const neon = [[0xff3d8b, 7, -3, 5], [0x38c8ff, -8, -4, 4]].map(([col, x, y, z]) => { const l = new THREE.DirectionalLight(col, 2.2); l.position.set(x, y, z); S.add(l); return l; });
    const mood = () => { for (const l of neon) l.intensity = racing() ? .3 : 2.2; sun.intensity = racing() ? 2 : 1.3; }; mood(); addEventListener('themechange', mood);

    const steel = new THREE.MeshStandardMaterial({ color: 0xc9c8c4, metalness: 1, roughness: .28 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x74747a, metalness: .95, roughness: .34 });
    const red = new THREE.MeshStandardMaterial({ color: 0x1f5bff, metalness: .45, roughness: .3 });
    const rig = new THREE.Group(); S.add(rig);

    const arc = (sh, r, x = 0, y = 0) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); sh.holes.push(h); };
    function extrude(sh, w) {
      const g = new THREE.ExtrudeGeometry(sh, { depth: w - .08, bevelThickness: .04, bevelSize: .025, bevelSegments: 2, curveSegments: 28 });
      g.translate(0, 0, -(w - .08) / 2); g.rotateY(Math.PI / 2); return g;
    }
    function gearShape(n, bore, upper) {   // upper gears start with a gap at the bottom, lower ones with a tooth at the top
      const r = n * M / 2, p = TAU / n, o = upper ? -Math.PI / 2 + p / 2 : Math.PI / 2, sh = new THREE.Shape(), pts = [];
      for (let i = 0; i < n; i++) for (const [rad, a] of [[r - 1.2 * M, -.3], [r, -.225], [r + .92 * M, -.115], [r + .92 * M, .115], [r, .225], [r - 1.2 * M, .3]])
        pts.push(new THREE.Vector2(rad * Math.cos((i + a) * p + o), rad * Math.sin((i + a) * p + o)));
      sh.setFromPoints(pts); arc(sh, bore);
      if (r > 1.5) for (let i = 0; i < 6; i++) arc(sh, (r - 1) * .24, Math.cos(i * TAU / 6) * (r + .55) / 2, Math.sin(i * TAU / 6) * (r + .55) / 2);
      return sh;
    }
    const add = (parent, geo, mat, x = 0) => { const m = new THREE.Mesh(geo, mat); m.position.x = x; parent.add(m); return m; };
    const cyl = (r, l) => new THREE.CylinderGeometry(r, r, l, 40).rotateZ(Math.PI / 2);
    function dogs(parent, x, r, mat) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6, m = add(parent, new THREE.BoxGeometry(.26, .24, .24), mat, x); m.position.y = Math.cos(a) * r; m.position.z = Math.sin(a) * r; } }

    const lay = new THREE.Group(), main = new THREE.Group(); lay.position.y = -C / 2; main.position.y = C / 2; rig.add(lay, main);
    add(lay, cyl(.42, 13), steel); const input = new THREE.Group(); input.position.y = C / 2; rig.add(input);
    add(main, cyl(.42, 9.6), steel, 1.7); add(input, cyl(.42, 3.2), steel, -4.9);
    add(input, extrude(gearShape(DRIVE.a, .4, true), .9), steel, DRIVE.x); add(lay, extrude(gearShape(DRIVE.b, .4), .9), dark, DRIVE.x);

    const driven = PAIRS.map((p, i) => {
      add(lay, extrude(gearShape(p.a, .4), .9), dark, p.x);
      const g = new THREE.Group(); g.position.set(p.x, C / 2, 0); rig.add(g);
      const body = add(g, extrude(gearShape(p.b, .46, true), .9), steel);
      dogs(g, i ? -.5 : .5, .72, steel);
      return { g, body, ...p };
    });
    const collars = [-.5, 2.8].map(x => {
      const g = new THREE.Group(); g.position.x = x; main.add(g);
      for (const [r, w, dx] of [[.98, .22, -.26], [.8, .3, 0], [.98, .22, .26]]) add(g, cyl(r, w), red, dx);
      dogs(g, -.45, .52, red); dogs(g, .45, .52, red); g.userData.x = x; return g;
    });
    // Bearing plates and the output flange
    for (const x of [-5.7, 5.7]) {
      const sh = new THREE.Shape(); sh.absarc(0, C / 2, 1.05, 0, Math.PI, false); sh.absarc(0, -C / 2, 1.05, Math.PI, TAU, false);
      arc(sh, .62, 0, C / 2); arc(sh, .62, 0, -C / 2); arc(sh, .55);
      add(rig, extrude(sh, .35), dark, x);
      for (const y of [C / 2, -C / 2]) { const s = new THREE.Shape(); s.absarc(0, 0, .64, 0, TAU); arc(s, .42); add(rig, extrude(s, .5), steel, x).position.y = y; }
    }
    const f = new THREE.Shape(); f.absarc(0, 0, 1.15, 0, TAU); for (let i = 0; i < 5; i++) arc(f, .15, Math.cos(i * TAU / 5) * .8, Math.sin(i * TAU / 5) * .8);
    add(main, extrude(f, .3), red, 6.6);

    let ry = -.5, rx = .2, grab = null;
    cv.onpointerdown = e => { grab = [e.clientX, e.clientY, ry, rx]; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (grab) { ry = grab[2] + (e.clientX - grab[0]) * .008; rx = Math.max(-.7, Math.min(1, grab[3] + (e.clientY - grab[1]) * .006)); } };
    cv.onpointerup = cv.onpointercancel = () => grab = null;
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      R.setSize(w, h, false); cam.aspect = w / h;
      cam.position.z = Math.max(22, 33 / cam.aspect); cam.updateProjectionMatrix();
    };
    new ResizeObserver(size).observe(cv); size();
    draw = dt => {
      rig.rotation.set(rx, ry, 0);
      // tooth meets gap where each pair touches
      const ls = -spin * DRIVE.a / DRIVE.b;
      input.rotation.x = spin;
      lay.rotation.x = ls;
      for (const d of driven) d.g.rotation.x = -ls * d.a / d.b;
      main.rotation.x = outAngle;
      const want = [gear === '1' ? -.5 : gear === '2' ? .5 : 0, gear === '3' ? .5 : 0];
      collars.forEach((c, i) => c.position.x += (c.userData.x + want[i] - c.position.x) * Math.min(1, dt * 14));
      driven.forEach((d, i) => d.body.material = String(i + 1) === gear ? red : steel);
      R.render(S, cam);
    };
  } catch (err) { $('box').hidden = true; }

  let seen = true; const io = new IntersectionObserver(e => seen = e[0].isIntersecting); io.observe($('box'));
  function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return;
    rpm += ((calm ? 0 : 2600) - rpm) * Math.min(1, dt * 2);
    const w = rpm / 8000 * 7;   // slowed down so the teeth stay readable
    spin += w * dt; out += (1 / ratio(gear) - out) * Math.min(1, dt * 5); outAngle += w * out * dt;
    draw(dt);
  }
  requestAnimationFrame(tick);
}
