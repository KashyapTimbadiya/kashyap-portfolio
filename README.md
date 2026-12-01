# Kashyap Timbadiya — Portfolio

Web developer portfolio.
Vite + TypeScript (strict), GSAP, Lenis, Three.js, Web Audio.

## Commands

```bash
npm install
npm run dev        # local development
npm test           # unit and data checks
npm run build      # typecheck + production build into dist/
npm start          # serve the production build locally (run build first)
```

## Tabs

| Link          | What is in it                                                        |
| ------------- | -------------------------------------------------------------------- |
| `/`           | Photo show, then particle symbol, photo section, work link, story    |
| `/web`        | 3D ring of live sites, product case studies, throwable skill tags    |

Each link opens that tab directly, so you can send a recruiter only the work that matters to them.

## Editing content

All text lives in `src/data/`. Each tab's layout is in `src/views/`.

## Photo

`public/me/kashyap-cutout.webp` (transparent background) is used by the first screen (`src/views/home-portrait.ts`,
`src/styles/hero.css`) and the photo section. The first screen assumes a 2:3 upright image.

## Sound

Sound is generated in the browser (`src/audio/`): soft short notes in A minor that play only while scrolling.
A still page is silent, and nothing plays unless the visitor turns sound on.

## Controls

- `1` Web, `0` Home
- Click an opening screen to burst the particles
- Hover or tap the letters of a tab title to play them
- The site always runs with full motion

## Putting it on GitHub

Create an empty **private** repository on GitHub first: the project contains your photo, a résumé with
your phone number, client screenshots and recordings. Then:

```bash
git init
git add .
git commit -m "feat: portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/<repository>.git
git push -u origin main
```

`node_modules/` and `dist/` are already ignored. All files are well under GitHub's size limits.

## Deploying

Import the repository into Vercel. Build command `npm run build`, output folder `dist`.
The site must sit at the root of its domain; a folder such as `github.io/repo/` will not work.
`vercel.json` sends every address to `index.html`, so refreshing `/web` works. Another host needs the same
rule. Old `#/web` links are moved to `/web`.

## Search and sharing (SEO)

Static tags are in `index.html`. `build/seo.ts` adds the rest at build time: structured data, `robots.txt`
and, once it knows the site address, the canonical link, preview image tags and `sitemap.xml`.

- On Vercel the production domain is picked up automatically (keep system environment variables exposed).
- Anywhere else, or to prefer a particular domain, set it when building:
  `VITE_SITE_URL=https://your-domain.com npm run build`
- Only the home address is in the sitemap and canonical link, so the site is listed as one page.
- `public/og-image.jpg` (1200×630) is the picture shown when the link is shared.

