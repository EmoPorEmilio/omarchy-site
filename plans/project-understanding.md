# Project understanding — 2026-09-06

This records the implementation inspected before the rework interview. It is a
baseline, not a new specification. Previous design documents describe earlier
decisions; the current interview must establish which still apply.

## Product and repository

This is an Omarchy website redesign built on a copy of the original static site.
The original manual, themes, news, community pages, brand assets, download helpers,
and other material remain in the repository.

The new application uses SolidJS, TanStack Start/Router, TypeScript, Vite, and
Three.js. Cloudflare Workers is the configured deployment target. There is no
application database, authentication, or business API in the inspected app.

The working tree already contained extensive uncommitted redesign work, including
new world modules, changes to the homepage, and deletion of the original root
HTML and GitHub Pages workflow.

## Current experience

- `/` contains a header, animated hero, ISO download links, four directory cards,
  a video section, and a large footer. Links and readable content are DOM elements.
- The cinematic begins in **Bleak**, a sparse dark voxel installation, passes
  through the canonical Omarchy logo portal, and ends in **Quattro**, a colorful
  road island with a voxel car, sunset, mountains, clouds, trees, and billboard.
- Both environments share one Three.js scene, camera, renderer, and timeline.
  World visibility and atmosphere change around the physical threshold.
- The desktop timeline totals 18.2 seconds. Viewports below 768px and reduced-motion
  preferences skip the cinematic. Constrained devices use reduced geometry and DPR.
- A skip button resolves to the landing state. There is no session-storage policy
  to skip the intro on repeat visits, despite that behavior appearing in the plans.
- Rendering prefers WebGPU with WebGL2 fallback. If initialization fails, a
  CSS/SVG Quattro composition sits behind the same readable page.
- `/explorations/first-pass` preserves an older layout with a simpler voxel logo.

## Code ownership

| File | Responsibility |
| --- | --- |
| `src/routes/index.tsx` | Homepage copy, content, and links |
| `src/routes/__root.tsx` | SSR document, metadata, global styles, 404 |
| `src/components/WorldCanvas.tsx` | Client mount boundary, fallback, skip/focus behavior |
| `src/lib/stage-one-world.ts` | Scene assembly, renderer lifecycle, resize, animation loops, diagnostics |
| `src/lib/portal-controller.ts` | Portal states, timing, camera path, portal transforms and colors |
| `src/lib/world-director.ts` | Bleak/threshold/Quattro visibility, fog, lighting, atmosphere |
| `src/lib/world-layout.ts` | Deterministic Bleak geometry and portal source |
| `src/lib/quattro-world.ts` | Quattro geometry, anchors, landing cameras |
| `src/lib/quattro-car.ts` | Procedural car geometry and quality variants |
| `src/lib/*materials.ts`, `*effects.ts` | Palettes, procedural surface response, local effects |
| `src/lib/voxel-batch.ts` | Reusable instanced voxel batches |
| `src/lib/quality-policy.ts` | Device tiers, DPR, motion policy |
| `scripts/generate-logo-voxels.mjs` | Build-time canonical SVG occupancy generation and integrity check |
| `src/styles/stage-one.css` | Homepage layout, typography, responsive behavior, fallback art |

The old news system builds local Markdown through Ruby/ERB. The manual builder
can fetch authoritative chapters from the Omarchy repository or use a local copy.
Neither is integrated into the new application's build pipeline.

## Design history

`design/homepage.md` points to the superseding
`design/homepage-dual-world-architecture-plan.md`. Other documents record earlier
single-world art, camera corrections, and review evidence. References and historic
captures exist under `design/` and `output/playwright/`; these directories are
gitignored.

The earlier contract emphasizes procedural art, canonical branding, a minimal
interface, restrained performance budgets, and real camera travel through the
portal. The current directory cards and video/footer treatment go beyond that
minimal interface. The interview should resolve this mismatch explicitly.

## Verification in this session

- Initial `pnpm build` reported stale generated logo data. `pnpm dev` regenerated
  it through the existing script; the subsequent full build passed.
- `pnpm typecheck` passed.
- Production output prerenders only `/` and `/explorations/first-pass`. Legacy
  pages are absent from `dist/client`. The development server returned HTTP 200
  for `/manual/`, `/themes/`, and `/news/`; that does not establish production support.
- Desktop at 1440×900 and phone at 390×844 rendered in headless Chrome using
  WebGL2. No application console errors were observed in these initial captures.
  WebGPU was unavailable in that browser; it remains unverified in this session.
- Both captures contained one canvas and no horizontal document overflow.
- A subsequent automated full-intro observation timed out while waiting for the
  canvas. Full playback was not verified in this session; the timeline description
  above comes from source inspection.
- Static desktop instrumentation reported 4,043 visible voxels and 12 draw calls;
  phone reported 3,400 voxels and 12 draw calls. These are scene counters, not a
  representative performance benchmark.
- The build reports a large Three.js chunk: approximately 769 kB minified,
  210 kB gzip. It is loaded through the client world import.
- The app has no dedicated automated test suite; an existing legacy screensaver
  test is separate from the new homepage.

Fresh captures:

- `output/playwright/understanding-2026-09-06-desktop.png`
- `output/playwright/understanding-2026-09-06-mobile.png`

## Visual assessment and interview topics

The desktop landing includes the intended Quattro objects, but its sharply lit,
separated blocks, camera angle, and depth differ materially from the supplied
reference. On the phone, the car is largely cropped off the left edge and the
road occupies most of the scene. Lack of overflow does not mean the composition
is successful.

Resolve the intended audience and use of this project first, then the concept to
retain, desired visual standard, content/navigation scope, intro and interaction
policy, mobile experience, acceptable technical changes, and today's deliverable.
The resulting spec should distinguish required outcomes from optional polish and
define observable acceptance criteria.

Interview source: Matt Pocock's `grill-me` entry point delegates to
[`grilling`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md).
The instructions were read from his repository for this session; they were not
installed globally.
