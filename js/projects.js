// Taxi-v3, rebuilt in the browser: 25 squares x 5 passenger places x 4 destinations = 500 states, 6 actions.
{
  const LOC = [[0, 0], [0, 4], [4, 0], [4, 3]], NAMES = ['R', 'G', 'Y', 'B'], COL = ['#d4145a', '#0f8a7e', '#7a3ff2', '#1f5bff'];
  const WALL = new Set(['0,2', '1,2', '3,1', '4,1', '3,3', '4,3']);   // wall on the left side of row,column
  const ALPHA = .1, GAMMA = .9, EPS = .1;
  const rnd = n => Math.random() * n | 0, id = s => ((s.r * 5 + s.c) * 5 + s.p) * 4 + s.d;
  const Q = Array.from({ length: 500 }, () => [0, 0, 0, 0, 0, 0]);
  let seen = false;
  $('grid').innerHTML = Array.from({ length: 25 }, (_, i) => { const r = i / 5 | 0, c = i % 5, l = LOC.findIndex(q => q[0] === r && q[1] === c); return `<i class="${WALL.has(r + ',' + c) ? 'wl' : ''}" style="${l >= 0 ? 'background:' + COL[l] : ''}">${l >= 0 ? NAMES[l] : ''}</i>`; }).join('')
    + '<div id="pax"><svg viewBox="0 0 40 40"><circle cx="20" cy="11" r="8" fill="#fff" stroke="#161512" stroke-width="2"/><path d="M6 38c0-24 28-24 28 0z" fill="#fff" stroke="#161512" stroke-width="2"/></svg></div>'
    + '<div id="cab"><svg viewBox="0 0 48 40"><path d="M12 15l4-10h16l4 10z" fill="#bfe3ef" stroke="#161512" stroke-width="2"/><rect x="18" y="0" width="12" height="6" rx="1" fill="#161512"/><rect x="3" y="14" width="42" height="17" rx="5" fill="#ffd21f" stroke="#161512" stroke-width="2"/><path d="M8 31h8v7h-8zM32 31h8v7h-8z" fill="#161512"/><circle cx="10" cy="21" r="3" fill="#fff"/><circle cx="38" cy="21" r="3" fill="#fff"/><path d="M17 22h14v5H17z" fill="#161512"/></svg></div>';
  const fresh = () => { const p = rnd(4); return { r: rnd(5), c: rnd(5), p, d: (p + 1 + rnd(3)) % 4 }; };
  const best = q => { const m = Math.max(...q), t = []; q.forEach((v, i) => v === m && t.push(i)); return t[rnd(t.length)]; };
  function step(s, a) {   // south, north, east, west, pick up, drop off
    const n = { ...s }, here = LOC.findIndex(l => l[0] === s.r && l[1] === s.c); let rew = -1, end = false;
    if (a === 0) n.r = Math.min(4, s.r + 1);
    else if (a === 1) n.r = Math.max(0, s.r - 1);
    else if (a === 2) { if (s.c < 4 && !WALL.has(s.r + ',' + (s.c + 1))) n.c++; }
    else if (a === 3) { if (s.c > 0 && !WALL.has(s.r + ',' + s.c)) n.c--; }
    else if (a === 4) { if (s.p < 4 && here === s.p) n.p = 4; else rew = -10; }
    else if (s.p === 4 && here === s.d) { n.p = s.d; rew = 20; end = true; }
    else if (s.p === 4 && here >= 0) n.p = here;
    else rew = -10;
    return [n, rew, end];
  }
  function episode() {
    let s = fresh();
    for (let k = 0; k < 200; k++) {
      const q = Q[id(s)], a = Math.random() < EPS ? rnd(6) : best(q), [n, r, end] = step(s, a);
      q[a] += ALPHA * (r + (end ? 0 : GAMMA * Math.max(...Q[id(n)])) - q[a]); s = n; if (end) return true;
    }
    return false;
  }
  function show(s) {
    const cab = $('cab').style, px = $('pax').style, at = s.p < 4 ? LOC[s.p] : [s.r, s.c];
    cab.setProperty('--r', s.r); cab.setProperty('--c', s.c); px.setProperty('--r', at[0]); px.setProperty('--c', at[1]); $('pax').className = s.p === 4 ? 'in' : '';
  }
  // Train quietly the first time the project is opened, then drive fares while it is on screen.
  let left = 10000;
  function train() { for (let i = 0; i < 250; i++) episode(); left -= 250; setTimeout(left > 0 ? train : drive, 10); }
  function drive() {
    let s = fresh(), k = 0; const trip = `Fare from ${NAMES[s.p]} to ${NAMES[s.d]}`; show(s); $('fare').textContent = trip;
    if (calm) return;
    (function go() {
      if (!seen) return setTimeout(go, 500);
      const [n, , end] = step(s, best(Q[id(s)])); s = n; show(s);
      if (end || ++k > 40) { if (end) $('fare').textContent = `${trip}: delivered in ${k + 1} steps`; return setTimeout(drive, 1800); }
      setTimeout(go, 260);
    })();
  }
  show({ r: 2, c: 4, p: 2, d: 0 });
  let started = false;
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !started) { started = true; setTimeout(train, 600); } }); io.observe($('grid'));
}

// 100 m lanes, from world-record times
{
  const RUN = [['Donald Lippincott, 1912', 10.6], ['Jim Hines, 1968', 9.95], ['Usain Bolt, 2009', 9.58], ["My model's limit, 2109", 9.45]], END = 9.45;
  $('lanes').innerHTML = RUN.map(([n, t]) => `<div class="lane"><p><span>${n}</span><b>${t.toFixed(2)} s</b></p><div class="run"><i style="left:${END / t * 100}%"></i></div></div>`).join('');
}
