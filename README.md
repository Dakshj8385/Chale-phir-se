# Chale Phir Se

A 3D, no-scroll website for the trip company. Five full-screen sections (Home,
Past Trips, Upcoming Trips, Our Story, Contact) swap in place on scroll/swipe/
arrow keys instead of the page scrolling. The Home section's background —
mountains, stars, sunrise, or sunset — changes based on the visitor's local
time of day.

## Running it

```bash
npm install
npm run dev
```

Open the printed `http://localhost:5173` URL. `npm run dev` also starts a
watcher that keeps the site's content in sync with the folders described
below — no restart needed after adding photos.

To test every hero background without waiting for the actual time of day,
add `?hour=2` (night), `?hour=6` (dawn), `?hour=13` (day), or `?hour=18`
(dusk) to the URL.

## Adding past trips

Drop photos/videos straight into `public/past-trips/`, one folder per
location:

```
public/past-trips/
  Kashmir/
    cover.jpg       <- optional; shown as the tile image. If missing, the first photo is used.
    dal-lake.jpg
    trek.mp4
  Spiti Valley/
    ...
```

Any folder name works — it just becomes the location's display name. Add,
rename, or delete folders/files any time; while `npm run dev` is running the
site updates automatically. Supported images: `.jpg .jpeg .png .webp .gif`.
Supported videos: `.mp4 .webm` (`.mov`/`.m4v` work as a fallback, but see
below — browsers handle their rotation/codec inconsistently).

### iPhone photos and videos (HEIC / MOV)

By default, iPhones save photos as `.heic` and videos as `.mov` (often HEVC,
with rotation stored as metadata) — browsers largely can't display `.heic` at
all, and `.mov` rotation is handled inconsistently, so a portrait video can
come out sideways.

**You don't need to do anything about this.** Whenever `npm run dev` is
running, dropping `.heic`/`.mov` files into a trip folder is automatically
detected and converted in the background — a same-named `.jpg` (via macOS's
built-in `sips`) or `.mp4` (via `ffmpeg`, with the correct orientation baked
into the video itself) appears next to the original within a few seconds,
and the site picks it up right after. Nothing is deleted; originals stay put.
`npm run build` does the same conversion pass before every production build,
so it's also covered if you build/deploy without `npm run dev` running.

If you'd rather your phone save directly in a web-friendly format (skips the
conversion step entirely, and the videos won't need re-encoding): iPhone
Settings → Camera → Formats → **Most Compatible**.

(`npm run convert-media` still exists if you ever want to trigger a
conversion pass by hand — e.g. right before a build, without starting the
dev server.)

## Adding upcoming trips

Create one folder per trip under `public/upcoming-trips/`, with an
`info.json` describing it:

```
public/upcoming-trips/
  ladakh-oct-2026/
    cover.jpg
    info.json
```

```json
{
  "title": "Ladakh High Passes",
  "tagline": "Cold desert, warm strangers",
  "description": "A 7 day loop through Khardung La, Pangong, and Nubra.",
  "startDate": "2026-10-10",
  "endDate": "2026-10-17",
  "price": 24999,
  "seatsLeft": 4,
  "highlights": ["Pangong Tso camping", "Khardung La", "Bonfire nights"]
}
```

Only `title` is required — everything else is optional and falls back
gracefully if left out.

## Editing site text & contact info

Company name, tagline, "Our Story" copy, and contact email/WhatsApp/
Instagram all live in one place: `src/config/site.ts`. Update the
placeholder contact details there before launching.

## Building for production

```bash
npm run build   # converts new media, regenerates the content manifest, then builds to dist/
npm run preview # serve the production build locally
```

This is a static site — `dist/` can be deployed to any static host (Vercel,
Netlify, etc.). Because the manifest is generated at build time, re-run
`npm run build` (or redeploy) whenever you add/remove trip content.
