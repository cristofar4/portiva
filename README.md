# Portiva

A cinematic landing page for a global vehicle sourcing and export company.
React, TypeScript, Vite, GSAP with ScrollTrigger, and Lenis smooth scrolling.

The page follows one story: a vehicle is sourced, inspected, documented,
loaded, shipped and handed over. The opening sequence is scroll controlled and
the rest of the page carries that story into services, routes, vehicles and a
working quote estimator.

## Requirements

Node 20.19 or newer, or Node 22.12 or newer. Any recent npm.

## Getting started

```bash
npm install
npm run dev
```

The site runs on http://localhost:5173. The quote endpoint is served by the
same process, so the form is fully testable straight away.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reloading and the quote endpoint. |
| `npm run build` | Type checks the project, then builds to `dist`. |
| `npm run preview` | Serves the production build, quote endpoint included. |
| `npm run typecheck` | Type checking on its own. |
| `npm run fetch:media` | Downloads real licensed footage and photography. See below. |
| `npm run media` | Regenerates the placeholder stills described in ASSET_GUIDE.md. |

## Changing the brand and the content

Everything a non developer needs is in two places.

`src/config/site.config.ts` holds the brand name, the descriptor, the tagline,
the email addresses, the telephone and WhatsApp numbers, the office address,
the opening hours, the social links, the headline statistics and the trust
statements. Change the value once and it updates across the navigation, the
footer, the contact section and the page title.

`src/data/` holds the page content:

| File | Content |
| --- | --- |
| `hero.ts` | The five opening scenes and their copy. |
| `process.ts` | The six stage customer journey. |
| `services.ts` | The eight service cards. |
| `vehicles.ts` | Featured vehicles and their categories. |
| `routes.ts` | Ports, shipping lanes, transit windows and shipping methods. |
| `testimonials.ts` | Sample customer statements. |
| `advantages.ts` | The comparison rows in the why us section. |
| `media.ts` | File names for every film and poster. |

## Media

### Getting real footage and photography in one command

```bash
PEXELS_API_KEY=your_key npm run fetch:media
```

Get a free key at https://www.pexels.com/api/. Everything on Pexels is free
for commercial use, carries no watermark, and needs no attribution, although
the script records the credits anyway in `public/media/CREDITS.md`.

The script searches for each shot the site needs, downloads the best match,
saves it under the exact file name the code expects, and repoints the image
paths in the data files. If `ffmpeg` is on your PATH it also cuts the portrait
crops for handsets and grabs a poster frame from every film. When all six
films are present it switches `features.videoFootageReady` on for you.

Useful flags: `--dry-run` to see what it would fetch, `--photos` or `--videos`
to do one kind only, `--force` to replace files already on disk.

Swap any individual result for something better by dropping your own file over
the top, keeping the name. Nothing in the code has to change.

### If you would rather choose every shot yourself

`ASSET_GUIDE.md` lists every film and photograph with duration, camera angle,
subject, lighting, resolution and file name, plus the ffmpeg commands to
encode them. Drop the files into `public/media` and set
`features.videoFootageReady` to `true` in `src/config/site.config.ts`.

Until real footage arrives, each scene runs on a generated poster still with a
slow drift. Nothing looks broken, and no request is made for a file that is
not there.

Films play muted, which every browser requires for autoplay. A control in the
lower corner lets the visitor bring the terminal ambience in when they choose.

## The quote form

The form validates in the browser and again on the server, using the same rules
from `src/shared/quote.ts`. Once the vehicle type, origin country, destination
port and shipping method are chosen, an indicative range appears immediately.
It is labelled as an estimate, and the panel lists what is and is not included.

### Email delivery, the one configuration step

```bash
cp env.example .env
```

Fill in `RESEND_API_KEY`, `QUOTE_TO_EMAIL` and `QUOTE_FROM_EMAIL`, then restart
the server. That is all that is needed.

Without those values the endpoint still accepts, validates and acknowledges
submissions, and writes the full request to the server log, so the form can be
tested end to end in development. The response tells you which mode is active.

No credential is ever read in browser code. The handler in
`server/quote-service.ts` runs on the server only, and variables are
deliberately not prefixed with `VITE_`, since that prefix would compile them
into the public bundle.

The endpoint also rate limits by client address, ignores submissions that fill
the hidden honeypot field, and caps the request body size.

### How the endpoint is shaped

`api/quote.ts` inspects what it is handed. Hosts that call a function as
`(request, response)` in the classic node style get a node response, and hosts
that pass a single Web `Request` get a `Response` back. One file, no host
specific configuration, and the same handler code as the dev server.

The rate limit is held in memory, so on a serverless host it applies per
running instance rather than globally. It is a courtesy brake on accidental
double submissions, not a defence against a determined flood. Put a WAF or
your host's own rate limiting in front if you need that.

## Deploying to Vercel

1. Import the repository at vercel.com. When the framework preset shows
   **Vite**, that is correct: this is a Vite project. Leave it alone.
2. Build command `npm run build` and output directory `dist` are already set
   in `vercel.json`, along with cache headers for the assets, fonts and media.
3. Add the three environment variables under Settings, Environment Variables:
   `RESEND_API_KEY`, `QUOTE_TO_EMAIL`, `QUOTE_FROM_EMAIL`. The site deploys and
   runs perfectly well without them. Only email delivery stays in log mode, and
   the response tells you so.
4. Deploy. `api/quote.ts` is picked up automatically as a function at
   `/api/quote`.

The build prints a warning about `configLoader: 'native'` and imports without
file extensions. It is cosmetic, it concerns a future Vite default, and the
extensions are deliberately left off because deployment bundlers reject them.
The build still succeeds.

Netlify, Cloudflare Pages and Render work the same way: build `npm run build`,
publish `dist`, and point the platform at `api/quote.ts` as a function.

## Typography and colour

Two self hosted typefaces, both under the SIL Open Font License, with no
request to any font CDN at runtime:

- **Instrument Serif** for display: headlines, large figures, pull quotes.
  Single weight, 400. Nothing on the page is set heavier than 500.
- **Inter** for interface and body copy, used between 350 and 500.

The palette is a neutral obsidian base with a single warm accent, so the
copper is the only warmth on the page and reads as deliberate rather than as
a tint over everything. All of it lives in `src/styles/tokens.css`: change a
token there and it applies site wide.

## Accessibility and motion

- Semantic landmarks, a skip link, labelled form controls and visible focus
  states throughout.
- Every navigation item moves keyboard focus to the section it targets.
- `prefers-reduced-motion` is respected. Smooth scrolling is turned off, the
  pinned sequences are replaced with clean static sections, and the films get
  ordinary video controls.
- Buttons and tap targets are at least 44 pixels tall.
- Copy is written without hyphen or dash characters, as a house style rule.

## Project structure

```
api/quote.ts              deployable quote endpoint
server/quote-service.ts   validation, rate limiting and email delivery
server/vite-api-plugin.ts serves the endpoint in dev and preview
src/config/               brand, contact details, feature flags
src/data/                 page content
src/shared/quote.ts       validation and estimate logic, browser and server
src/lib/                  motion, smooth scroll, sound and quote providers
src/components/           sections
src/components/ui/        buttons, reveals, counters, film layer
scripts/fetch-media.mjs   downloads real licensed footage and photography
scripts/generate_*.py     generates the stand in stills
public/fonts/             self hosted webfonts
```

## Licence

The code is yours to use. The media is your responsibility: see ASSET_GUIDE.md
before publishing anything.
