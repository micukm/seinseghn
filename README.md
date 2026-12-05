# SEINSEG — cinematic website

Premium, scroll-driven website for **SEINSEG**, a security company in Tegucigalpa, Honduras.
Next.js 15 (App Router) · TypeScript · Tailwind CSS · GSAP + ScrollTrigger · Lenis · Lucide · Canvas.

The site language is Spanish. All content lives in `src/config/*`.

---

## 1. Local development

Requirements: Node 20+ (22 recommended) and npm. FFmpeg is only needed to prepare video assets.

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

Production build locally:

```bash
npm run build && npm start
```

Useful URL switches while testing the cinematic section:

| URL | Effect |
| --- | --- |
| `/?cine=sequence` | Force WebP image-sequence rendering on canvas |
| `/?cine=video` | Force scroll-synchronised `<video>` rendering |
| `/?cine=still` | Force still images with virtual camera moves (low-power mode) |

In `npm run dev`, scenes still running on stills show a yellow "VISTA PREVIA / PLACEHOLDER" badge.
Set `NEXT_PUBLIC_SHOW_ASSET_BADGES=true|false` to force it on/off.

---

## 2. Project structure

```
src/
  config/
    site.ts                 Company info, phone/WhatsApp, address, nav, contact endpoint
    services.ts             The 9 services (home editorial rows + /servicios/[slug] pages)
    app.ts                  SEINSEG HOME features (only `confirmed: true` are shown) + store links
    cinematic.ts            ★ Cinematic timeline: scenes, scroll length, text, transitions, camera
    cinematic-assets.json   Scene IDs, mobile focal points, FFmpeg output quality (shared w/ script)
  lib/cinematic/
    engine.ts               Canvas compositor (transitions, camera, memory management)
    sources.ts              Frame sources: WebP sequence · scroll-scrubbed video · still
    timeline.ts             Scroll → scene math
    manifest.ts             Manifest types
  components/
    cinematic/              Pinned experience, text overlays, progress rail, loader, static fallback
    sections/               Nosotros, SEINSEG HOME showcase, Servicios, Contacto
    layout/                 Navbar, Footer, WhatsApp button, Lenis smooth scroll
  app/
    page.tsx                Home
    servicios/[slug]/       Service detail pages (statically generated)
    api/contact/route.ts    Contact form endpoint (validates + forwards to your webhook)
    sitemap.ts, robots.ts, icon.png, apple-icon.png
scripts/prepare-cinematic.mjs   FFmpeg pipeline → public/cinematic + manifest.json
media-src/cinematic/            Original Higgsfield masters (backup; excluded from the Docker image)
public/cinematic/               Generated, optimized cinematic assets (committed)
public/app/                     Real SEINSEG HOME screenshots
public/brand/                   SEINSEG logos
public/media/services/          Service photography
```

---

## 3. How the cinematic engine works

* The section is **pinned** with ScrollTrigger. Scroll position is converted to a timeline position
  in "screens" (`scroll: 1.5` = 150vh of scrolling for that scene).
* One `<canvas>` draws the current scene and, during transitions, the next one, so cuts are frame-exact
  in both directions. Scrolling up plays the story backwards.
* Each scene picks the best available source automatically:
  1. **WebP image sequence** (default, most precise scrubbing),
  2. **H.264 video** scrubbed via `currentTime` (exported with a 6-frame GOP for accurate seeking),
  3. **Still image** with a virtual camera move (Ken Burns), used for placeholders and low-power devices.
* Only the current scene ±1 is kept in memory. Sequences load progressively (every 8th frame first, then 4, 2, 1).
* Text overlays, the app credential (scene 03) and the finale CTAs are a GSAP timeline in the same units.
* Transitions: `fade-from-black`, `crossfade`, `match-cut`, `zoom-through` (through the lens/screen),
  `tilt-up`, `dip-to-black`, all configured per scene in `src/config/cinematic.ts`.
* **Never trapped**: "Saltar introducción" button, clickable progress rail, and every nav link jumps past the story.
* **Mobile**: shorter pinned lengths (`scrollMobile`), 3:4 crops centered on each scene's focal point, lighter frames.
* **Low-power / Save-Data / 2–3G**: stills only. **prefers-reduced-motion**: no pin, a static stacked story.
* All story text is real HTML (plus a screen-reader summary), never only in canvas.

### Editing the story

Open `src/config/cinematic.ts`. For each scene you can change:

| Field | Meaning |
| --- | --- |
| `headline`, `body`, `label` | Text overlay (Spanish) |
| `scroll` / `scrollMobile` | Scene length in screens of scrolling |
| `text.position` / `positionMobile` | `left · right · center · bottom-left · bottom-right · top-left · bottom` |
| `text.enter` / `text.exit` | When the text appears / leaves (0–1 of the scene) |
| `transition.type` / `duration` / `origin` | Transition into this scene |
| `camera.from` / `to` | Virtual camera for stills (`cameraOnVideo` scales it on real footage) |
| `shade` | Extra darkening for legibility |

---

## 4. Replacing the placeholders with the final Higgsfield videos

No code changes are needed. Only the files change.

1. Export each clip from Higgsfield (16:9, ideally 1080p or larger, no audio needed) and name it by scene ID:

   ```
   media-src/cinematic/01-guard-intro.mp4
   media-src/cinematic/02-residential-entrance.mp4
   media-src/cinematic/03-qr-access.mp4
   media-src/cinematic/04-barrier-opening.mp4
   media-src/cinematic/05-surveillance-cameras.mp4
   media-src/cinematic/06-monitoring-center.mp4
   media-src/cinematic/07-corporate-security.mp4
   media-src/cinematic/08-peace-of-mind.mp4
   ```
   (`.mov`, `.webm`, `.mkv` also work. Remove the matching `.png` still so the video is used.)

2. Run the pipeline (needs `ffmpeg`/`ffprobe`):

   ```bash
   npm run cinematic:prepare
   ```

   It produces, per scene, in `public/cinematic/`:
   * `<id>.mp4` desktop video (H.264, CRF 23, faststart, 6-frame GOP, no audio)
   * `mobile/<id>.mp4` 3:4 crop for phones
   * `frames/<id>/desktop/0001.webp…` 1600px @ 15 fps
   * `frames/<id>/mobile/0001.webp…` 768px 3:4 @ 12 fps
   * `posters/<id>.webp` and `posters/<id>-mobile.webp`
   * `manifest.json` (the engine reads this; it carries a version hash for cache busting)

   Options: `--only=03-qr-access`, `--force`, `--no-frames`, `--no-video`; `SRC=/path npm run cinematic:prepare`.

3. Adjust the mobile crop for a scene by changing `focalX`/`focalY` in `src/config/cinematic-assets.json`,
   then re-run with `--force --only=<id>`.

4. Commit `public/cinematic` and redeploy.

Tip: a 6 s clip costs about 3–4 MB of WebP frames on desktop and 1.5 MB on mobile. Only nearby scenes load.

The prompts used for the keyframes and the suggested motion for each clip are in
[`docs/higgsfield-prompts.md`](docs/higgsfield-prompts.md).

---

## 5. Content you should confirm before launch

* `src/config/site.ts`: phone `+504 3352-8996`, address *Condominios Toncontín, Edificio Alce*, email (empty),
  social networks (empty). These came from the previous version of the site, so please verify them.
* `src/config/app.ts`: SEINSEG HOME features. Only features visible in the real screenshots are enabled.
  "Historial de accesos" is disabled until SEINSEG confirms it. Add the store URLs via env vars.
* No testimonials, certifications or statistics are published. Add them only if verified.
* App screenshots (`public/app/*`) are the ones supplied by SEINSEG. They include a sample visitor name and
  ID-format number, so replace them with demo data if those are real.

---

## 6. Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | build | Canonical URL for SEO, sitemap, Open Graph (default `https://seinseg.hn`) |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | build | Where the form posts (default `/api/contact`) |
| `NEXT_PUBLIC_GOOGLE_PLAY_URL` | build | SEINSEG HOME on Google Play (button hidden if empty) |
| `NEXT_PUBLIC_APP_STORE_URL` | build | SEINSEG HOME on the App Store (button hidden if empty) |
| `NEXT_PUBLIC_SHOW_ASSET_BADGES` | build | `true`/`false` to force placeholder badges |
| `CONTACT_FORWARD_URL` | runtime | Webhook that receives form submissions as JSON (n8n, Make, Zapier, Formspree, Apps Script…) |
| `CONTACT_FORWARD_AUTH` | runtime | Optional `Authorization` header value for that webhook |

Without `CONTACT_FORWARD_URL` the form still validates, then offers a one-click WhatsApp message with
everything the visitor typed. Nothing is lost.

Payload sent to the webhook:

```json
{ "name": "", "organization": "", "phone": "", "email": "", "service": "", "message": "",
  "source": "seinseg-web", "submittedAt": "2026-12-01T00:00:00.000Z" }
```

---

## 7. Deployment on Coolify

1. **New Resource → Application →** this Git repository / branch.
2. **Build Pack:** `Dockerfile` (the repo root `Dockerfile`).
3. **Ports Exposes:** `3000`.
4. **Environment variables:**
   * mark `NEXT_PUBLIC_*` as **Build Variable** (they are baked in at build time);
   * `CONTACT_FORWARD_URL` / `CONTACT_FORWARD_AUTH` as normal runtime variables.
5. Add your domain (e.g. `https://seinseg.hn`) and enable HTTPS. Coolify handles the certificate.
6. Deploy. The container has a health check on `/robots.txt`.

Plain Docker:

```bash
docker build -t seinseg-web --build-arg NEXT_PUBLIC_SITE_URL=https://seinseg.hn .
docker run -p 3000:3000 -e CONTACT_FORWARD_URL=https://example.com/webhook seinseg-web
```

Cinematic assets are served with long cache headers (`/cinematic/*`). The manifest is revalidated every
minute, and its version hash busts caches whenever you re-run the pipeline.

---

## 8. Quality checklist

* `npm run typecheck`: TypeScript.
* Keyboard: skip link, visible focus rings, progress rail buttons, accessible form errors.
* SEO: Spanish metadata, Open Graph image (`public/og.jpg`), `sitemap.xml`, `robots.txt`,
  `LocalBusiness` + `Service` JSON-LD.
* No autoplay audio anywhere; videos are muted and only scrubbed by scroll.
