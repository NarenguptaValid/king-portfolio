# KING — Naren Gupta | Independent Creative Studio

A cinematic, one-page, black-and-white portfolio: opening, About, services intro, five floating glossy spheres, animated galleries, certificates that spiral into a ring, a music-note transition into the contact footer, and a custom END arrow that loops back to the start.

Stack: React 19, Vite 8, Tailwind CSS v4, Motion 15 (`motion/react`), Lenis smooth scroll, Outfit + JetBrains Mono (self-hosted via Fontsource). No backend, no database.

## Run it

Needs Node **20.19+ or 22.12+** (check with `node -v`).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # checks imports + assets, then builds to dist/
npm run preview   # serves dist/ at http://localhost:4173
```

`npm run build` first runs `npm run verify`: it confirms every named import from React, Motion, Lenis and React-DOM really exists in the installed version, and that every local file referenced in `src/data` exists.

## Put your own content in (everything is in `src/data`)

| File | What it controls |
| --- | --- |
| `site.js` | Name, intro line, section headings, nav labels, optional sound file |
| `about.js` | Roles, education, tool groups, skills (each tool names its logo file) |
| `projects.js` | The five categories (sphere size/position) and every project in each gallery |
| `certificates.js` | Certificate cards (8 to 12 look best) |
| `contacts.js` | Email, Telegram link, social links. Empty values show placeholders; nothing is invented |

**Media files.** Every placeholder points at a real file in `public/`. Overwrite it with yours using the same name (full list with ratios and sizes: `docs/MEDIA.md`, or run `npm run media`). Cloudflare Pages accepts single files up to 25 MiB, so keep videos under that or host them on Cloudinary and paste the URL into `src`.

**Galleries.** Each project has `type` (`video` or `image`), `src` (a URL, a `/videos/...` path, or an array of webm + mp4), optional `poster`, and `aspect` (`'16/9'`, `'9/16'`, `'1/1'`, `'4/5'`). Videos never autoplay and keep their own ratio. Remove `placeholder: true` once an entry is real.

**Cloudinary.** Copy `.env.example` to `.env`, set `VITE_CLOUDINARY_CLOUD`, then give a project `cld: 'folder/public_id'` instead of `src`. Images get `f_auto,q_auto` and a 800/1280/1920 `srcset`. Full URLs work without any setup.

**Certificates.** Drop images in `public/certificates/` and set `image: '/certificates/cert-01.jpg'`.

**Logos.** Real marks are bundled for Python, HTML, CSS, Bootstrap, Flask, MySQL, ChatGPT, Gemini, Kling and Photopea (sources recorded in `src/data/logoSources.js`). These are still missing, so their tiles show an empty dashed slot with the tool name: **CapCut, DaVinci Resolve (full colour), KineMaster, Canva, Adobe Express, Flow, Seedance, Leonardo AI.** Save each official logo from the brand's own press or brand page as SVG, or as a transparent PNG (512 px) with a `.png` ending, into `public/logos/` as `capcut.svg`, `davinci-resolve.svg`, `kinemaster.svg`, `canva.svg`, `adobe-express.svg`, `flow.svg`, `seedance.svg`, `leonardo-ai.svg`. They appear automatically. Flask and ChatGPT use their white variants because the originals are black.

**Sound.** The music transition plays an original sting synthesised in the browser (`src/utils/audio.js`) only when the disc is clicked. To use your own file, put it in `public/audio/` and set `transitionAudio: '/audio/your-file.mp3'` in `site.js`. Only use audio you own or have licensed.

**Look and feel.** Colours, type scale and easing live in `src/styles/index.css` (`@theme` and the section styles). Sphere positions and sizes are in `projects.js` (`layout`).

## Structure

```
src/
  components/  Navigation, Opening, About, Services, Playground, Galleries, Certificates, Footer, EndScreen, ui
  data/        site.js about.js projects.js certificates.js contacts.js logoSources.js socialIcons.js
  hooks/       useExperience.jsx (smooth scroll, active section, gallery state, loop), useWindowSize.js
  utils/       audio.js cloudinary.js math.js
  styles/      index.css
public/        logos/ images/ videos/ certificates/ audio/
scripts/       verify-imports.mjs check-assets.mjs list-media.mjs
docs/          MEDIA.md (every media file, ratio and size)
tests/e2e/     optional browser tests (Python + Playwright)
```

## How it behaves

- One continuous scroll. Galleries are a full-screen layer, not routes: BACK, Esc or the browser Back button closes one and you land exactly where you were.
- Eight indicators on the right (a compact pill on phones). Indicator 05 opens the last-viewed gallery.
- `prefers-reduced-motion`: smooth scroll, floating, pinned scenes and the circular wipes are replaced by plain stacked sections and fades.
- Everything interactive works from the keyboard; overlays trap focus and hide the page behind them.

## Tests that were run

Production build and a headless Chromium (Playwright) pass: 47 desktop/responsive checks and 15 reduced-motion, viewport-fit and dev-server (React StrictMode) checks, zero console errors or warnings. To re-run: `pip install playwright && playwright install chromium`, then `npm run build && npx vite preview --port 4173`, and in another terminal `python tests/e2e/desktop.py`. For `extra.py` also run `npm run dev -- --port 5174`.

Not tested here: how the sound actually sounds, real iPhone/Safari behaviour, and real-device frame rate. Check those on your own devices.

## Deploy (free-first, nothing locked in)

1. **GitHub.** Create a repository and push this folder (`node_modules`, `dist` and `.env` are git-ignored).
2. **Cloudflare Pages.** Workers & Pages, create a Pages project, connect the repository. Cloudflare's docs list React (Vite) as build command `npm run build`, output directory `dist`. Add `VITE_CLOUDINARY_CLOUD` under environment variables if you use Cloudinary. Cloudflare also offers a Workers-based static route; either serves the same `dist` folder.
3. **Domain.** In the Pages project open Custom domains. A subdomain can point at `<project>.pages.dev` with a CNAME record; a root (apex) domain needs its nameservers on Cloudflare. Community reports in DigitalPlat's own GitHub discussions say some of its endings are rejected by Cloudflare as subdomains (not on the Public Suffix List) while others work, and that free names can be delayed or released, so check the current state of your chosen ending before relying on it. Keep the `pages.dev` address as a fallback.
4. **Cloudinary** holds the heavy media; replacing a file never needs a rebuild if you keep the same public id.

**Moving later.** The build output is plain static files in `dist/`, so it runs on any static host (Netlify, Vercel, GitHub Pages, Firebase, your own server). Media lives behind URLs in `src/data`, so changing media host means editing URLs, not code. No provider or free plan is guaranteed to stay free; review pricing and terms yearly.

## Known gaps

- The music-note disc and END arrow follow the written brief, not your hand-drawn sketches (they were not available). Compare them with the sketches and tell me what to adjust.
- WOWWW, Angelo and Flashform could not be fully verified from here (see the design spec), so spheres/gallery/certificate styling is built from the brief.
- Eight tool logos are missing (see above). Galleries and certificates hold clearly labelled placeholder files (replace them by name, see `docs/MEDIA.md`).
- The three heaviest sections are not lazy-loaded as separate chunks; the whole app is a single initial bundle (see build output for its size).
