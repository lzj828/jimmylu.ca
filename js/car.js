// A formula-style race car built from simple parts. Right is +x, up is +y, forward is -z.
try {
  const cv = $('car'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 60); studioLight(R, S);
  const sun = new THREE.DirectionalLight(0xffffff, 2), left = new THREE.DirectionalLight(0xff3d8b, 3), right = new THREE.DirectionalLight(0x38c8ff, 3);
  sun.position.set(-3, 8, 5); left.position.set(-7, 1.5, 2); right.position.set(7, 2, 1); S.add(sun, left, right);

  const mat = (color, metalness, roughness, more) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...more });
  const paint = mat(0xffffff, .35, .24, { vertexColors: true }), blue = mat(0x1f5bff, .35, .26), white = mat(0xf4f7ff, .1, .35), carbon = mat(0x15181f, .5, .42), rubber = mat(0x17181c, 0, .85), metal = mat(0xb9bec9, 1, .3);
  const glow = new THREE.MeshBasicMaterial({ color: 0xff3d8b }), hot = new THREE.MeshBasicMaterial({ color: 0xff2347 });
  const car3 = new THREE.Group(), body = new THREE.Group(); S.add(car3); car3.add(body);
  const add = (g, m, x = 0, y = 0, z = 0, to = body) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  const box = (w, h, d, m, x, y, z, to) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, to);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function rod(a, b, r, m) { const o = add(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return o; }

  // Skin a list of rounded cross-sections: [z, width, height, centre y, centre x]
  function loft(secs, stripe) {
    const N = 48, K = 8, pos = [], col = [], idx = [], c1 = new THREE.Color(0x1f5bff), c2 = new THREE.Color(0xffffff), rows = [];
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < K + (i === secs.length - 2); k++) {
      const p = [secs[Math.max(0, i - 1)], secs[i], secs[i + 1], secs[Math.min(secs.length - 1, i + 2)]]; rows.push([0, 1, 2, 3, 4].map(n => cr(...p.map(s => s[n] || 0), k / K)));
    }
    rows.forEach(([z, w, h, y, x]) => { for (let n = 0; n <= N; n++) {
      const a = n / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = .68;
      pos.push(x + Math.sign(c) * Math.abs(c) ** e * w / 2, y + Math.sign(s) * Math.abs(s) ** e * h / 2, z); const q = stripe && Math.abs(a - Math.PI / 2) < .34 ? c2 : c1; col.push(q.r, q.g, q.b);
    } });
    for (let r = 0; r < rows.length - 1; r++) for (let n = 0; n < N; n++) { const a = r * (N + 1) + n, b = a + N + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    for (const [r, flip] of [[0, 1], [rows.length - 1, 0]]) { const m = pos.length / 3; pos.push(rows[r][4], rows[r][3], rows[r][0]); col.push(c1.r, c1.g, c1.b); for (let n = 0; n < N; n++) { const a = r * (N + 1) + n; flip ? idx.push(m, a + 1, a) : idx.push(m, a, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return add(g, paint);
  }
  paint.side = THREE.DoubleSide;
  loft([[-2.45, .14, .08, .27], [-2.1, .24, .15, .31], [-1.5, .36, .27, .38], [-.8, .5, .42, .43], [-.2, .62, .5, .45], [.4, .64, .52, .46], [1, .46, .46, .45], [1.6, .26, .32, .42], [2, .16, .2, .4]], true);
  loft([[.42, .26, .3, .84], [.7, .25, .36, .82], [1.1, .17, .34, .72], [1.6, .08, .22, .58], [1.95, .05, .12, .5]], true);   // engine cover
  for (const k of [-1, 1]) loft([[-.35, .34, .3, .36, k * .46], [0, .46, .38, .37, k * .52], [.6, .44, .36, .36, k * .5], [1.2, .28, .26, .32, k * .38], [1.65, .14, .16, .28, k * .26]]);
  for (const k of [-1, 1]) box(.3, .2, .03, carbon, k * .5, .39, -.36);

  // Cockpit, driver and roll hoop
  const well = add(new THREE.SphereGeometry(.5, 32, 16), carbon, 0, .66, .02); well.scale.set(.44, .14, .78);
  add(new THREE.SphereGeometry(.155, 32, 20), white, 0, .87, .16); const visor = add(new THREE.SphereGeometry(.16, 32, 12, 0, Math.PI * 2, 1.2, .55), carbon, 0, .87, .155); visor.scale.set(1.01, 1, 1.02);
  const band = add(new THREE.TorusGeometry(.157, .016, 8, 40), glow, 0, .87, .16); band.rotation.y = Math.PI / 2;
  const hoop = add(new THREE.TorusGeometry(.2, .022, 10, 32, Math.PI), metal, 0, .9, .38); hoop.scale.y = 1.05; const hoop2 = add(new THREE.TorusGeometry(.2, .018, 10, 32, Math.PI), metal, 0, .64, -.36); hoop2.scale.y = .9;

  // Floor, diffuser and wings
  box(1.36, .035, 2.7, carbon, 0, .11, .35); const dif = box(1, .03, .55, carbon, 0, .2, 1.95); dif.rotation.x = -.38; for (let i = -2; i <= 2; i++) box(.014, .17, .5, carbon, i * .22, .17, 1.95);
  for (const k of [-1, 1]) box(.025, .012, 2.6, glow, k * .69, .1, .35);
  const wing = (w, d, m, y, z, tilt) => { const o = add(new THREE.CylinderGeometry(d / 2, d / 2, w, 24, 1).rotateZ(Math.PI / 2), m, 0, y, z); o.scale.y = .13; o.rotation.x = tilt; return o; };
  wing(1.86, .4, carbon, .14, -2.4, .06); wing(1.8, .24, blue, .23, -2.2, .4); wing(1.76, .18, white, .31, -2.06, .6);
  for (const k of [-1, 1]) { box(.025, .3, .62, blue, k * .94, .22, -2.27); rod(V(k * .08, .28, -2.3), V(k * .1, .14, -2.36), .018, carbon); }
  wing(1.42, .46, carbon, 1.0, 1.95, .16); wing(1.42, .28, blue, 1.14, 2.16, .62);
  for (const k of [-1, 1]) { box(.028, .62, .66, blue, k * .72, .98, 2.03); box(.032, .5, .035, glow, k * .72, .98, 2.37); rod(V(k * .1, .5, 1.8), V(k * .12, .99, 1.92), .02, carbon); }
  box(.1, .16, .04, hot, 0, .4, 2.03);

  // Wheels and suspension
  const wheels = [], fronts = [];
  function wheel(x, z, r, w) {
    const hub = new THREE.Group(), spin = new THREE.Group(); hub.position.set(x, r, z); body.parent.add(hub); hub.add(spin); const k = Math.sign(x), h = w / 2;
    const prof = [[r * .62, -h], [r * .9, -h], [r * .98, -h * .84], [r, -h * .6], [r, h * .6], [r * .98, h * .84], [r * .9, h], [r * .62, h]].map(p => new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(prof, 48).rotateZ(Math.PI / 2), rubber, 0, 0, 0, spin);
    const ring = add(new THREE.TorusGeometry(r * .76, .012, 8, 48), glow, k * (h + .002), 0, 0, spin); ring.rotation.y = Math.PI / 2;
    add(new THREE.CylinderGeometry(r * .63, r * .63, w * .9, 40, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2a2e39, metalness: .9, roughness: .35, side: THREE.DoubleSide }), 0, 0, 0, spin);
    for (let i = 0; i < 5; i++) { const s = box(.03, r * .62, .06, metal, k * h * .7, 0, 0, spin), a = i * Math.PI * .4; s.position.y = Math.cos(a) * r * .31; s.position.z = Math.sin(a) * r * .31; s.rotation.x = a; }
    add(new THREE.CylinderGeometry(.06, .06, w * .9, 20).rotateZ(Math.PI / 2), blue, k * .03, 0, 0, spin); add(new THREE.CylinderGeometry(r * .48, r * .48, .03, 32).rotateZ(Math.PI / 2), metal, 0, 0, 0, spin);
    wheels.push([spin, r]); return hub;
  }
  for (const k of [-1, 1]) {
    fronts.push(wheel(k * .86, -1.55, .33, .27)); wheel(k * .84, 1.5, .36, .36);
    for (const [zi, zo, y, yi, xi] of [[-1.85, -1.55, .24, .28, .14], [-1.2, -1.55, .24, .28, .2], [-1.8, -1.55, .43, .44, .13], [-1.25, -1.55, .43, .5, .2], [1.1, 1.5, .25, .28, .2], [1.8, 1.5, .25, .3, .1], [1.15, 1.5, .47, .5, .18], [1.75, 1.5, .47, .5, .1]]) rod(V(k * xi, yi, zi), V(k * .74, y, zo), .015, carbon);
  }

  // Shadow and underglow
  const soft = c => { const t = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'), f = x.createRadialGradient(64, 64, 8, 64, 64, 64); f.addColorStop(0, c); f.addColorStop(.55, c + 'aa'); f.addColorStop(1, c + '00'); x.fillStyle = f; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(t); };
  const flat = (w, d, c, o, y) => { const m = add(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: soft(c), transparent: true, toneMapped: false, opacity: o, depthWrite: false }), 0, y, 0, car3); m.rotation.x = -Math.PI / 2; return m; };
  const neon = flat(3.8, 6, '#38c8ff', .4, .004); neon.renderOrder = -2; const shade = flat(2.9, 5.8, '#05070f', .9, .008); shade.renderOrder = -1;
  const mood = () => { const m = racing(); left.intensity = right.intensity = m ? .4 : 3.4; sun.intensity = m ? 2.6 : 1.1; neon.visible = !m; glow.color.set(m ? 0xffffff : 0xff3d8b); };
  mood(); addEventListener('themechange', mood);

  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  let seen = true, last = 0, turn = 0; const io = new IntersectionObserver(e => seen = e[0].isIntersecting); io.observe(cv);
  function tick(t) {
    requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return;
    if (!car.view || !cv.clientWidth) return;
    // Match the road: same horizon, same vanishing point, same eye height, so the car sits flat in its lane.
    const eye = 1.45, wide = innerWidth > 900, f = cv.clientHeight / 2 / Math.tan(cam.fov * Math.PI / 360), { half, drop } = car.view, edge = eye * half / drop;
    cam.position.set(0, eye, 1.86 + f * eye / (drop * (wide ? .78 : .84)));
    const was = turn; turn += (car.steer - turn) * Math.min(1, dt * 2.5); const rate = dt ? (turn - was) / dt : 0;
    car3.position.x = -edge * .1 + turn * .45; car3.rotation.y = -rate * .035;
    body.rotation.z = rate * .02; body.position.y = calm ? 0 : Math.sin(t * .021) * .004 + Math.sin(t * .0133) * .004;
    for (const f of fronts) f.rotation.y = -rate * .12; if (!calm) for (const [w, r] of wheels) w.rotation.x -= dt * 9.5 / r;
    R.render(S, cam);
  }
  requestAnimationFrame(tick);
} catch (err) { $('car').hidden = true; }
