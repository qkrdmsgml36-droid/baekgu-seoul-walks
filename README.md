# Baekgu's Seoul Walks — web / PWA build (v0.1)

The version you can open on a phone **right now**. No build step, no server, no keys, no account.

- Single file for the phone: **`../../downloads/baekgu-seoul-walks.html`** (open it in Safari — images, data and code are inside the file)
- This folder is the readable source; host it as-is on GitHub Pages / Netlify / Cloudflare Pages for the installable PWA (the service worker needs https).

## Files

```
index.html              shell + MapLibre CDN (pinned, SRI)
css/app.css             design system (cream paper, saekdong accents, serif display)
js/app.js               state, routing (hash), map, paywall, walking mode, i18n
js/scenes.js            hand-built SVG illustration per course (offline fallback when a photo cannot load)
img/courses/*.jpg       real Seoul photo per course, 900x520, from Wikimedia Commons (see data/photo-credits.js)
data/courses.json       source of truth: 14 courses, 100 stops, EN + KO
data/courses.js         generated from the JSON — the app reads this (file:// has no fetch)
data/photo-credits.js   author + licence + Commons page for each course photo (shown on the Info screen)
tools/                  photo search/fetch scripts (Wikimedia Commons API, no key) + photo_credits.json
img/                    Baekgu avatar / hero / walk character / PWA icons
manifest.webmanifest    PWA manifest
sw.js                   offline shell + map tile cache (400 tiles, LRU)
build_single_file.py    bundles everything into downloads/baekgu-seoul-walks.html
```

Rebuild after editing content or code:

```bash
python3 build_single_file.py
```

## Hosting (free, 0 won)

1. Push this folder to a GitHub repo.
2. Settings → Pages → deploy from branch, root folder.
3. Open `https://<user>.github.io/<repo>/` on the phone → Share → Add to Home Screen.
   The service worker then keeps the app shell offline and caches visited map tiles.

## What is in the build

- 14 courses: **3 free** (Bukchon, Cheonggyecheon–Gwanghwamun, Namsan Sowol-gil) and **11 behind the Trip Pass** ($6.99 one-time).
- 100 stops with English + Korean names, category, stay time, a "why", a Baekgu tip, Korean address, and Naver / Kakao / Apple Maps walking links.
- Live map: MapLibre GL JS + OpenFreeMap `liberty` style (no key, commercial use allowed), dashed route line, numbered pins, fit-to-route.
- **Offline**: if the map library or tiles cannot load, the same route is drawn as a schematic SVG with numbered stops — verified with tile requests blocked. The service worker caches the shell and visited tiles.
- Trip Pass sheet with a **preview toggle** (opens the paid walks for review, marked with a ribbon). Checkout is simulated: nothing is charged, no card fields exist.
- EN / KO switch across the whole UI and content. Saved walks (heart), progress ticks, "now walking" bar, search and theme filters. Everything is stored in `localStorage` on the device.

## Honest limits of v0.1

- Coordinates are curated estimates; re-verify against TourAPI EN / Naver before the store release (plan W1).
- No spot photos yet — the TourAPI English service needs an API key, and keys must never ship in the app, so photos are a build-time step (W1) and the current art is original SVG.
- The full offline tile packs (PMTiles per district, ~50 MB) are W5; today offline = route sketch + cached tiles.
- Payment is a demo. Real IAP needs the store products and Apple/Google fees ($99/yr or $25 once).

## Credits

Tiles: OpenFreeMap (free public instance). Map data © OpenStreetMap contributors, ODbL.
Renderer: MapLibre GL JS. Character art, course text and Korean names are original to this project.
