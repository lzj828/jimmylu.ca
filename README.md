# Jimmy Lu portfolio

Plain HTML, CSS and JavaScript with no build step. Open it through any static server:

    python3 -m http.server 8000

To deploy, upload the folder as is (GitHub Pages, Netlify, Vercel or Cloudflare Pages).

- `index.html`: all the text
- `js/playlist.js`: the song list (Spotify track ids), at the top of the file. Covers go in `img/covers/`
- `js/site.js`: themes, opening sections, project list
- `js/car.js`: the 3D formula car. `js/scene.js`: the road it drives on, for both themes
- `js/gearbox.js`: the 3D gearbox in its project
- `js/effects.js`: hover and scroll effects
- `js/projects.js`: the self-driving taxi and the sprint lanes
- `vendor/three.min.js`: Three.js 0.158.0 (MIT)
