// Hover and scroll effects. Everything here is decoration: the page works without it.
{
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Rev lights fill as you scroll.
  const revs = () => { const max = root.scrollHeight - innerHeight; $('revs').style.setProperty('--p', (max > 0 ? scrollY / max * 100 : 0) + '%'); };
  addEventListener('scroll', revs, { passive: true }); addEventListener('resize', revs); revs();

  // Lists come in one after another.
  for (const g of document.querySelectorAll('.edu, .xp, .projs')) [...g.children].filter(c => c.tagName !== 'ARTICLE').forEach((c, n) => c.style.setProperty('--n', n));

  if (!calm) {
    document.fonts.ready.then(() => form(document.querySelector('h1')));
    const last = document.querySelector('footer .cad');
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { form(last); io.disconnect(); } }, { threshold: .6 }); io.observe(last);
    for (const t of document.querySelectorAll('.cad')) t.addEventListener('animationend', () => t.classList.remove('form'));
  }

  if (fine && !calm) {
    // Wireframe lens under the cursor
    for (const t of document.querySelectorAll('.cad')) {
      t.addEventListener('pointermove', e => {
        const b = t.firstChild.getBoundingClientRect(); t.classList.remove('form'); t.classList.add('lens');
        t.style.setProperty('--mx', e.clientX - b.left + 'px'); t.style.setProperty('--my', e.clientY - b.top + 'px');
      });
      t.addEventListener('pointerleave', () => t.classList.remove('lens'));
    }

    // Hovered text decodes in cyberpunk. On race day the letters speed off and new ones brake into place.
    function launch(el, text, current) {
      const letters = [...text].map(c => { const s = document.createElement('span'); s.textContent = c; s.style.cssText = 'display:inline-block;white-space:pre'; return s; });
      el.style.width = ''; el.replaceChildren(...letters);
      const runs = letters.map((s, n) => s.animate([
        { transform: 'none', opacity: 1, easing: 'cubic-bezier(.6,0,1,.6)' },
        { transform: 'translateX(1.6em) skewX(-35deg)', opacity: 0, color: '#d4145a', offset: .38 },
        { transform: 'translateX(-1.6em) skewX(-35deg)', opacity: 0, color: '#1f5bff', offset: .39, easing: 'cubic-bezier(0,.6,.2,1)' },
        { transform: 'translateX(.06em) skewX(8deg)', opacity: 1, offset: .82 },
        { transform: 'none', opacity: 1 }], { duration: 460, delay: (letters.length - 1 - n) * 14, fill: 'backwards' }).finished);
      Promise.allSettled(runs).then(() => { if (current()) el.textContent = text; });
    }
    const GLYPHS = '01<>/#=+アイウカサタナ';
    for (const el of document.querySelectorAll('header nav a, .pick b, .btn')) {
      const text = el.textContent; let id = 0;
      (el.closest('.pick') || el).addEventListener('pointerenter', () => {
        const me = ++id; if (racing()) { launch(el, text, () => me === id); return; }
        const t0 = performance.now(), len = 260 + text.length * 14;
        if (!el.closest('.pick')) el.style.width = el.getBoundingClientRect().width + 'px';
        (function step(t) {
          if (me !== id) return; const done = (t - t0) / len;
          if (done >= 1) { el.textContent = text; el.style.width = ''; return; }
          el.textContent = [...text].map((c, n) => c === ' ' || n / text.length < done ? c : GLYPHS[Math.random() * GLYPHS.length | 0]).join(''); requestAnimationFrame(step);
        })(t0);
      });
    }

    // Project displays tilt toward the cursor
    for (const v of document.querySelectorAll('.vis')) {
      v.addEventListener('pointermove', e => { const b = v.getBoundingClientRect(); v.style.setProperty('--ty', ((e.clientX - b.left) / b.width - .5) * 9 + 'deg'); v.style.setProperty('--tx', (.5 - (e.clientY - b.top) / b.height) * 7 + 'deg'); });
      v.addEventListener('pointerleave', () => { v.style.setProperty('--tx', '0deg'); v.style.setProperty('--ty', '0deg'); });
    }

    addEventListener('pointermove', e => car.steer = e.clientX / innerWidth * 2 - 1, { passive: true });
  }
}
