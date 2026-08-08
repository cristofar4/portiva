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

The films are not committed to the repository because of their size.
`ASSET_GUIDE.md` lists every shot required, with duration, camera angle,
subject, lighting, resolution and file name.

Until the footage arrives, each scene runs on its poster still with a slow
drift. Nothing looks broken, and no request is made for a file that is not
there. Once the films are in `public/media/video`, open
`src/config/site.config.ts` and set `features.videoFootageReady` to `true`.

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

### Deploying the endpoint

`api/quote.ts` exports a Web Fetch style handler, which is what Vercel and
Netlify functions expect, plus a `nodeHandler` export for platforms that pass
`req` and `res`. Both call the same code that runs in development. Set the
three environment variables in your hosting dashboard.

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
scripts/                  placeholder media generator
```

## Licence

The code is yours to use. The media is your responsibility: see ASSET_GUIDE.md
before publishing anything.
