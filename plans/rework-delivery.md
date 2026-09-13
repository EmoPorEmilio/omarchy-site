# Omarchy homepage pitch — delivery, 2026-09-06

Implemented the accepted [rework spec](./rework-spec.md), using the existing
Solid/TanStack/Three project. Three Astra agents at medium effort handled page
design, portal interaction/controller verification, and scene/Blender art;
root integrated camera choreography, lighting, rendering and final review.

## Experience and design

- One deterministic controller owns 3,600 ms portal trips and a development-only 6,700 ms opening preview.
  The camera crosses the same physical portal in either direction. A brief
  threshold veil conceals the scene exchange, and the whole page changes theme.
- Quattro has the car driving forward toward the sunset and remaining visible
  down the road. The Barrens has no car. The car resets while Quattro is hidden when
  returning, so it never drives backward.
- Public visits open settled in The Barrens, or the saved world. Portal trips require a click. Skip, keyboard focus recovery, duplicate-click
  protection, touch, reduced motion, and resizing preserve a usable page.
- Reworked homepage hierarchy, wordmark, content columns, video section and
  footer. Useful official destinations remain linked; the pitch identifies
  itself as an independent concept.
- Rebuilt Quattro terrain, stepped clouds, mountains, trees and landmark;
  revised both cameras, lighting, materials, shadows, contact shading and bloom.
  Hardware renderers retain bevels and ambient occlusion. Detected software
  rasterizers use simpler geometry, fewer pixels and smaller shadows.
- Authored an original violet coupe through the installed Blender MCP extension.
  Source `.blend`, reproducible script and 496 KiB GLB are included. The user's
  original Blender scene was preserved.
- Authored fallback stills keep both world switches available without graphics.
  Initialization has a thirty-second UI deadline and abortable five-second asset
  loading. Three's in-flight initialization/compilation cannot be cancelled;
  teardown waits for that GPU work to settle after immediately detaching and
  stopping presentation and network loading.

## Verification

- Production build, logo source integrity, and TypeScript checks pass. Vite
  prerenders `/` and `/explorations/first-pass`. The lazy Three chunk still
  produces Vite's bundle-size advisory; it is about 235 KiB gzipped.
- Six controller checks pass, covering opening timing, overlapping reveal and
  continuous motion through the final handoff, three complete round
  trips, exactly one theme commit, forward car progress, busy requests, skips
  before/after the threshold, and deterministic seeking.
- Browser checks passed for early loading Skip, remembered-world behavior,
  keyboard focus into/through/out of journeys, duplicate clicks, both travel
  directions, reduced motion, and mobile fallback switching.
- Layout checked at desktop, 390 px and 320 px. Portal labels stay in bounds;
  no horizontal overflow. Fallback portal coordinates follow both image aspect
  ratio and host resizing.
- Held camera frames were inspected at approach, threshold, emergence,
  establishment, departure and arrival. The emergence now turns toward the
  road immediately after crossing; the departure keeps the complete car in view.
- Local production preview serves prerendered copy, accurate concept metadata,
  GLB, both WebP stills and social JPG successfully. The retained official ISO
  destination returned HTTP 200 to a HEAD request; the ISO was not downloaded.
- Final production browser round trip at 1280×800 loaded the Blender car and
  completed Quattro → The Barrens → Quattro with correct page themes, usable copy,
  restored portal controls, and zero runtime exceptions.

### Continuous reveal and initial loading follow-up

- Added the canonical SVG logo and a simple animated loading line. Preparation
  finishes before playback begins; the loader fades away over 180 ms and never
  returns during portal journeys. Reduced motion keeps the indicator static.
- The 6.7-second intro reveals the page from 4.2 seconds while the camera and
  car continue moving through its final frame. Repeat trips reveal from 2.4
  seconds through their 3.6-second endpoint. Removed the intermediate camera
  stop and the extra CSS opacity transition that delayed readable copy.
- Scene buffers retain one allocation through the cinematic layout change.
  The camera aspect follows the displayed scene; the drawing buffer changes
  only when the viewport actually changes. Its pixel budget matches the settled
  scene, with the same canvas scaled during the larger cinematic presentation.
- Both worlds, off-camera geometry, shadows, and postprocessing are prepared
  behind the loader, including asynchronous GPU completion. All scene lights
  keep stable membership so switching worlds does not rebuild shared shaders.
- Native Windows Chrome with hardware WebGPU was verified using an isolated
  temporary profile on the local production preview at 1280 × 800. The intro
  took 6.71 seconds with no frame gaps over 100 ms; 95% of sampled frame intervals
  were at or below 7.1 ms. Both repeat trips completed around 3.6 seconds, with
  zero new render-pipeline compilations, unchanged buffer dimensions, usable
  copy, no loader reappearance, and no application errors. These measurements
  apply to the tested machine, not a universal frame-rate guarantee.
- Loader checks at 320 px and 390 px confirmed visible logo/indicator, no
  overflow, immediate early Skip, usable fallback copy, two-way fallback
  switching, and static reduced-motion loading. Production build, logo integrity,
  six controller tests, TypeScript, and whitespace checks pass.
- The Linux browser still uses a slow software WebGL2 rasterizer. Hardware
  playback was checked separately rather than inferred from software captures.
  Evidence: `output/playwright/motion-production-webgpu.json`,
  `motion-production-webgpu.png`, and `motion-production-webgpu-loader.png`.

## Review locally

- Development: `pnpm dev`, then `http://localhost:3000/`. The explicit development-only `?intro=play` previews the longer opening.
- Production: `pnpm build`, then `pnpm preview --host 127.0.0.1 --port 4173`.
- Static evidence: `output/playwright/pitch-quattro-final.png`,
  `pitch-bleak-final.png`, `pitch-mobile-final.png`; car studio evidence lives
  in `output/blender/quattro-car-beauty.png`.
- Before a public build, set `VITE_SITE_URL` to the preview's real origin for
  absolute social image URLs. The owner has authorized redeployment to the existing Cloudflare preview.

The existing dirty/untracked project work was preserved. The review branch retains the framework migration and incorporates the updated fork base.

## September 6 deployment and fork synchronization

- Fresh public visits now open the readable homepage in The Barrens with no
  automatic journey. Portal activation starts travel; subsequent visits restore
  the saved world. The longer intro is an explicit development diagnostic only.
- Added guarded persistent preferences, crawler detection, visible naming as
  The Barrens, darker desaturated scene fog, and richer Quattro palette fields.
  Refreshed both full-quality scene stills and the social image.
- Built with the public `VITE_SITE_URL`; logo integrity, TypeScript and both
  controller/preference test files pass. Local production round trips and
  Quattro restoration were verified with a software WebGL2 browser.
- Merged the fork's current master `2396466` into the redesign and preserved
  upstream content. Published `1d6ef99` normally to both `master` and
  `redesign/tanstack-start-solid` on `EmoPorEmilio/omarchy-site`. Framework changes
  remain visible; generated type/logo data is marked generated for GitHub review.
- Deployed Worker `omarchy-homepage-redesign`, version
  `2fcf6d0b-e372-4365-abdd-1d2f4b9a0e36`, to
  https://omarchy-homepage-redesign.proyecto-viviana.workers.dev.
  The first upload encountered a transient fetch failure; retry succeeded.
- Public HTML, referenced JavaScript/CSS and all four art assets return 200.
  A Googlebot browser receives visible Barrens copy, 56 links, a hidden loader,
  an absolute social image URL, and makes no renderer/model requests.
- Live browser verification also passed: fresh Barrens arrival remained settled,
  portal activation reached Quattro, and reload restored Quattro with only the
  settled phase observed. Copy was usable, the loader dismissed, and no
  application errors were reported. This check used software WebGL2 and does
  not establish native-device frame timing for the latest palette.
- Restarted 4173 with a static server over `dist/client`, avoiding the old Vite
  preview process's stale asset manifest. Current referenced assets return 200.
- The subsequent full-page world-unification request is planned in
  `plans/world-unification-plan.md`, supported by three agent studies. That
  next composition pass is not implemented in this deployment checkpoint.
