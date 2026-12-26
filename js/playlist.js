// THE PLAYLIST. Each song needs its Spotify track id (the part after /track/ in a share link)
// and a square cover saved as img/covers/<id>.jpg. The order is shuffled on every visit.
const TRACKS = [
  {"id": "3lTdjfpGVeYLeHfrczXw1a", "title": "seesaw (Feat. IU)", "artist": "Crush, IU", "secs": 181},
  {"id": "21IVUjbu1ms4ZISGt74NCy", "title": "Skrr (feat. GISELLE)", "artist": "HAON, GISELLE", "secs": 219},
  {"id": "1GxXymBkVQJtSPZhiyl2wZ", "title": "courage", "artist": "wave to earth", "secs": 192},
  {"id": "1KA2JLeMi0Mo3hjO0442re", "title": "SUPERPOSITION (feat. John Mayer)", "artist": "Daniel Caesar, John Mayer", "secs": 264},
  {"id": "5GUYJTQap5F3RDQiCOJhrS", "title": "Self Control", "artist": "Frank Ocean", "secs": 250},
  {"id": "38umMmZQdeoOG7Zojor4g3", "title": "ANGOSTURA", "artist": "keshi", "secs": 171},
  {"id": "1a19jsjG2DvbN1fVJonKUU", "title": "Beaches", "artist": "beabadoobee", "secs": 230},
  {"id": "0a4MMyCrzT0En247IhqZbD", "title": "Hype Boy", "artist": "NewJeans", "secs": 179},
  {"id": "3bKpQla1Cn6WF7vZqb0MRZ", "title": "'Til We Die", "artist": "aespa", "secs": 203},
  {"id": "7nCetU1Jc1pPkbZm4CaRo3", "title": "JUST A DREAM", "artist": "Yel", "secs": 189}
];
{
  const time = s => (s / 60 | 0) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const url = t => 'https://open.spotify.com/track/' + t.id, art = t => `img/covers/${t.id}.jpg`;
  let order = [], i = -1, playing = false, player = null, blocked = false, wanted = false, nearEnd = false;

  function shuffle(keep) {   // Fisher-Yates; a song that is playing moves to the top
    const a = TRACKS.filter(t => t !== keep);
    for (let n = a.length - 1; n > 0; n--) { const j = Math.random() * (n + 1) | 0; [a[n], a[j]] = [a[j], a[n]]; }
    order = keep ? [keep, ...a] : a; i = keep ? 0 : -1; list();
  }
  function list() {
    $('tracks').replaceChildren(...order.map((t, n) => {
      const li = document.createElement('li'), b = document.createElement('button'), img = document.createElement('img');
      const txt = document.createElement('span'), name = document.createElement('b'), by = document.createElement('small'), len = document.createElement('span');
      img.src = art(t); img.alt = ''; img.width = img.height = 40;
      name.textContent = t.title; by.textContent = t.artist; txt.className = 'song'; txt.append(name, by); len.className = 'len'; len.textContent = time(t.secs);
      b.append(img, txt, len); b.onclick = () => n === i && playing ? pause() : n === i && player ? resume() : start(n);
      li.append(b); return li;
    }));
    ui();
  }
  const PLAY = 'M7 4l13 8-13 8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z';
  function ui() {
    const t = order[i];
    $('art').src = art(t || order[0]);
    $('tname').textContent = t ? t.title : 'My playlist';
    $('tart').textContent = t ? t.artist : TRACKS.length + ' songs';
    $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('play').querySelector('path').setAttribute('d', playing ? PAUSE : PLAY);
    [...$('tracks').children].forEach((li, n) => { li.className = n === i ? 'cur' : ''; if (n === i) li.firstChild.setAttribute('aria-current', 'true'); else li.firstChild.removeAttribute('aria-current'); });
    $('spnote').hidden = !(blocked && t); if (t) $('splink').href = url(t);
  }
  function open(on) { $('music').classList.toggle('open', on); $('mopen').setAttribute('aria-expanded', on); $('mopen').setAttribute('aria-label', on ? 'Hide playlist' : 'Show playlist'); }
  $('mopen').onclick = () => open(!$('music').classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  function start(n) {
    i = (n + order.length) % order.length; nearEnd = false; $('bar').style.width = 0;
    if (player) { player.loadUri('spotify:track:' + order[i].id); player.play(); playing = true; } else { wanted = !blocked; if (blocked) open(true); }
    ui();
  }
  function pause() { player?.pause(); playing = false; ui(); }
  function resume() { player.resume(); playing = true; ui(); }
  const toggle = () => playing ? pause() : i < 0 || !player ? start(Math.max(i, 0)) : resume();
  $('play').onclick = toggle;
  $('next').onclick = () => start(i + 1); $('prev').onclick = () => start(i < 0 ? 0 : i - 1);
  $('shuffle').onclick = () => { shuffle(playing ? order[i] : null); };
  shuffle();

  // Spotify's own embedded player does the playing. Logged-out visitors hear 30-second previews.
  window.onSpotifyIframeApiReady = api => api.createController($('spotify'), { uri: 'spotify:track:' + order[0].id, width: '100%', height: 80 }, c => {
    c.addListener('ready', () => { if (player) return; player = c; if (wanted) { wanted = false; start(i); } });
    c.addListener('playback_update', e => {
      const { isPaused, position, duration } = e.data; if (!duration || i < 0 && isPaused) return;
      $('bar').style.width = position / duration * 100 + '%';
      if (nearEnd && isPaused) { nearEnd = false; return start(i + 1); }
      nearEnd = !isPaused && duration - position < 1500;
      if (i < 0) i = 0;
      if (playing === isPaused && !(isPaused && position === 0)) { playing = !isPaused; ui(); }
    });
  });
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
  s.onerror = () => { blocked = true; wanted = false; ui(); };
  document.body.append(s);
}
