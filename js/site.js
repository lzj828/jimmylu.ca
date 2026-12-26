// Shared helpers, themes, opening sections and the project list.
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const car = { v: calm ? 0 : .32, steer: 0 };   // road speed and cursor steering
const root = document.documentElement, racing = () => root.dataset.mode === 'race';

// A small studio of light panels, so metal and paint have something to reflect.
function studioLight(renderer, scene) {
  const room = new THREE.Scene(); room.background = new THREE.Color(0x46464a);
  for (const [x, y, z, w, h, d, v] of [[0, 9, 0, 9, .2, 5, 9], [-9, 2, 4, .2, 7, 5, 5], [8, 0, 7, 4, 9, .2, 3], [0, -8, 0, 16, .2, 16, .5]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v * .93) })); m.position.set(x, y, z); room.add(m);
  }
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, .03).texture;
}

let toastTimer;
function toast(msg) {
  $('toast').textContent = msg; $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 4200);
}

// A title starts as wireframe and turns solid from left to right.
function form(el) { if (calm) return; el.classList.remove('lens', 'form'); el.style.removeProperty('--mx'); el.style.removeProperty('--my'); void el.offsetWidth; el.classList.add('form'); }

{
  const label = () => $('mode').textContent = racing() ? 'Cyberpunk' : 'Race day';
  $('mode').onclick = () => {
    const flip = () => {
      root.dataset.mode = racing() ? 'night' : 'race';
      try { localStorage.setItem('jl-theme', root.dataset.mode); } catch {}
      label(); dispatchEvent(new Event('themechange'));
    };
    root.classList.toggle('blinds', racing());
    if (document.startViewTransition && !calm) document.startViewTransition(flip); else flip();
  };
  label();

  // The one easter egg: knock on the logo five times.
  let knocks = 0, timer;
  $('logo').onclick = () => {
    if (++knocks === 1) scrollTo({ top: 0 });
    clearTimeout(timer); timer = setTimeout(() => knocks = 0, 1800);
    if (knocks === 5) { knocks = 0; toast('你好！很高兴认识你。 Hello, nice to meet you.'); }
  };
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText('j463lu@uwaterloo.ca'); toast('Email copied.'); }
    catch { toast('Copy was blocked. The address is j463lu@uwaterloo.ca'); }
  };

  // Sections open one at a time.
  const secs = [...document.querySelectorAll('.sec')];
  const show = s => { for (const o of secs) o.open = o === s; s.scrollIntoView(); form(s.querySelector('.cad')); };
  for (const s of secs) s.querySelector('summary').onclick = e => { e.preventDefault(); if (s.open) s.open = false; else show(s); };
  const go = hash => { const s = secs.find(o => '#' + o.id === hash); if (s) show(s); return !!s; };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && go(a.getAttribute('href'))) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); } });
  addEventListener('hashchange', () => go(location.hash)); go(location.hash);

  // Projects: a list beside one display on wide screens, an accordion on phones.
  const picks = [...document.querySelectorAll('.pick')], narrow = matchMedia('(max-width: 900px)');
  picks.forEach(b => b.onclick = () => {
    const shut = narrow.matches && b.getAttribute('aria-expanded') === 'true';
    for (const o of picks) { const on = o === b && !shut; o.setAttribute('aria-expanded', on); $(o.getAttribute('aria-controls')).hidden = !on; }
    if (narrow.matches && !shut) b.scrollIntoView();
  });
}
