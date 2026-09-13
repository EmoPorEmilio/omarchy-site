# Public pitch review plan — proposal, 2026-09-06

Planning only. This document authorizes no implementation, installation, or
deployment. The target is a convincing, shareable homepage design pitch for a
designer role. Review covers the experience a recipient can actually see and
use, with a bounded set of resilience checks. It is not a production operations,
security, infrastructure, or whole legacy-site migration program.

## Decision boundary

Confirmed: approximately seven-second opening; Bleak entry through the canonical
physical Omarchy portal; Quattro car driving toward sunset; page reveal;
repeatable two-way travel with hover cue and click; matching scene and whole-page
world colors; reference fidelity as close as possible.

Before final acceptance, record the owner's choices for settled car disposition,
page content scope, phone motion policy and repeat-visit policy. Reverse timing
and repeat car behavior also need the consolidated motion contract. Do not call
an implementation defective merely for differing from a recommendation that
the owner has not accepted. Explicitly mark an undecided criterion as pending.

## Repository evidence and scope recommendation

- `package.json` defines `build` as logo integrity check, Vite build and TypeScript
  checking; `preview` is `vite preview`; `deploy` builds and runs Wrangler. There
  is no homepage test script. Run local checks later; do not run deployment as
  part of review.
- `vite.config.ts` enables prerendering with `crawlLinks: false`; it contains no
  legacy copy step. Current `dist/client` contains `/` and
  `/explorations/first-pass`, with bundled assets. There is no `public/` directory.
  Root-level legacy HTML existence does not establish a production route.
- `src/routes/index.tsx` currently links locally to `/manual/`, `/themes/`,
  `/workstations/`, `/security/`, `/news/`, `/meetups/`, `/teams/`, `/patrons/`,
  `/sponsorships/`, `/air/`, `/brand/`, and a dated news article. Development HTTP
  200 responses for several paths were reported in `project-understanding.md`;
  inspect actual content on the built preview because a fallback document or
  not-found page can also return a superficially successful response.
- Recommendation: retained links to legacy content should use verified absolute
  `https://omarchy.org/...` destinations. Keep local `/` and actual in-page
  anchors local. This gives the pitch functional navigation without expanding
  into rebuilding the manual/news/theme sites. Remove links belonging to content
  the owner chooses to remove. If local legacy pages are explicitly required,
  scope that work separately and verify their nested assets and direct loads.
- The announcement's `$10 million` title and `8-million` slug are also present
  together in the legacy article HTML and its canonical metadata. The mismatch
  alone is not a broken-link finding. Verify the authoritative destination if
  retained; do not invent a replacement slug. ISO links currently hard-code
  `omarchy-4.0.2.iso`; verify the intended official download target at share time,
  without downloading an entire ISO or silently changing product copy.
- `src/routes/__root.tsx` currently identifies official Omarchy, uses
  `og:url=https://omarchy.org`, and points at the official site's OG image. There
  is a bundled favicon but no canonical link in this root. The pitch needs
  accurate preview identity and a scene card belonging to the pitch.
- Existing `capture`, `world`, `intro`, held-progress, and forced-renderer review
  controls are development-only. `renderer=fallback` does not force failure in
  the built preview. Existing development diagnostics include a scene seed.

These are source/output observations, not fresh build, live-link, browser, or
deployment verification performed for this planning artifact.

## Bounded acceptance checklist

1. **Art direction:** Bleak and Quattro each read as the approved reference world;
   camera, silhouette, palette, lighting softness, terrain, car, road and sunset
   feel deliberately composed. The canonical logo remains recognizable. The
   physical portal is visible and usable at both settled endpoints. Hero copy
   has intentional clear space. On phone, neither the car nor target disappears
   through accidental desktop cropping.
2. **Opening and return:** the opening crosses a physical threshold, shows actual
   car displacement relative to road landmarks toward sunset, and reveals usable
   hero content once at approximately seven seconds under the agreed timeline.
   Both return directions work repeatedly, with synchronized world and page
   themes. No camera snaps, logo-solid clipping, geometry pops, backward car
   reset, focus loss, or dead portal after arrival.
3. **Page finish:** every retained section belongs to both world themes, reads
   clearly, aligns at target widths, and has no placeholders or accidental
   overflow. Footer/link/copy quality is judged only against the agreed scope.
4. **Use:** mouse, keyboard, and touch reach both worlds; hover advertises entry
   without triggering travel. Links and scrolling still work around the portal.
   Reduced motion, skip, resize, hidden-tab resume and unavailable graphics leave
   an understandable usable page. Loading never leaves the visitor trapped.
5. **Share:** built output works by direct navigation and reload; retained links
   resolve to intended content; social metadata describes this design concept
   accurately; the card is attractive and accessible without running JavaScript.

## Deterministic visual and motion evidence

Use one capture manifest per integrated candidate. Record source revision plus
working-diff identity, date, local URL/build mode, reference filenames and crops,
browser/version, OS, viewport, device scale, actual renderer backend, quality
tier, motion preference, cache/storage state, seed, and shot/time/world. Version
the evidence against the candidate; a screenshot from another build cannot pass
the final candidate. Keep captures under `output/playwright/pitch-<candidate>/`
and a concise review report under `plans/`. Existing output/design directories
are ignored; retain a deliberate shareable evidence bundle when handing off.

Baseline viewports: desktop 1440×900 and phone 390×844, matching the understanding
captures. Add one narrow 360px layout check and one wide desktop framing check;
do not multiply every scenario across every size. Fix DPR for comparisons and
record the quality policy's effective DPR. Phone emulation proves layout, not
real mobile GPU performance.

For art stills, wait for fonts and the actual first rendered scene, not merely
canvas attachment or network idle. Use frozen seed/idle animation and exact
controller progress after both scene and DOM evaluate that progress. Extend
existing development review controls only if needed during implementation;
support journey direction and phase without relying on arbitrary sleep delays.
Any new hook should exercise the same production evaluator, not a separate
mocked scene. Readiness and deterministic seeking are proposed review contracts,
not features that are already present.

Required evidence:

| Evidence | Capture and assessment |
| --- | --- |
| Reference comparison | Side-by-side reference and actual Bleak/Quattro endpoints, same aspect ratio and declared crop. Add car detail crop. Annotate camera, scale, horizon, palette and lighting differences. Do not distort or selectively crop actual output to hide a mismatch. |
| Opening storyboard | Frames at roughly 0, 0.8, 1.7, 2.5, 4.5 and 6.7 seconds, plus exact settled endpoint; update times to final choreography. Include threshold-adjacent frames to expose clipping/pops. |
| Two-way storyboard | Both directions: settled source, hover/focus cue, approach, immediately before/after crossing, arrival and settled destination. Include full-page endpoint captures in both themes. |
| Phone | Both settled compositions and portal target/focus visibility; opening/return motion if the owner chooses it, otherwise proof of the agreed static/direct transition. |
| Motion proof | Uncut real-time recording of opening and Quattro→Bleak→Quattro on built preview; three full cycles in the behavioral run. No editing that hides loading, dropped frames, resets or awkward timing. Review at normal speed before frame stepping. |

Deterministic development stills establish composition and continuity; real
built-preview recordings establish integration and perceived motion. Headless
software rendering is not representative hardware performance. Record observed
stutters and confirm on a normal accelerated browser before attributing them to
the product. No unmeasured FPS claim or arbitrary Lighthouse score is required.

Measure separately: navigation→readable DOM, navigation→first scene frame, and
first scene frame→usable revealed hero. The approximately seven-second promise
applies to the last interval; report the full perceived wait too. Record one cold
cache first visit and one warm repeat with the approved storage policy. Keep
real loading visible in the recording; a prewarmed capture alone is insufficient.

## Pragmatic checks after integration

- Run `pnpm build` once on the final candidate; it includes the required logo and
  type checks. If generated logo data is stale, regenerate using the existing
  script and inspect the resulting change before rebuilding. Do not write tests
  that merely snapshot implementation internals or reinstall dependencies for
  routine review. Run any narrow controller tests introduced for real invariants.
- Start `pnpm preview` and verify `/` with a direct load, reload and ordinary
  navigation. Inspect rendered content, console errors, failed app requests,
  font/image loads, and an unknown route's not-found behavior. Do not treat
  `pnpm dev` success as built-output success. Prior build output is only baseline
  evidence and must not substitute for the integrated build.
- Primary desktop browser: full opening, both journeys and three cycles. Cover
  rapid repeated activation, skip before/after crossing, tab hide/resume and a
  resize during travel in one focused flow. Check no duplicate loops, queued
  unintended return, drifting endpoints or stranded content. Cross-check one
  second browser engine and a real phone if available; list any unavailable
  device/backend honestly rather than claiming broad compatibility.
- Keyboard: visible skip-to-content, logical heading/landmark order, portal
  button with destination name, Enter/Space, visible focus on both themes,
  retained/restored focus after travel, no focusable content concealed beneath
  the cinematic. Touch: single-tap target, comfortable size, no hover prerequisite,
  no accidental travel during scroll. Check normal text contrast against its
  actual scene-backed surface in both endpoints and readable transition phases.
- Force reduced motion before load and change it during travel. Verify spatial
  travel stops and the destination settles coherently. Phone policy must not
  override a user's reduced-motion preference.
- Loading/fallback: inspect slow cold loading, development forced fallback, and
  one actual built-preview renderer/module initialization failure induced by
  browser tooling. Confirm readable DOM, coherent palette, no indefinite hidden
  hero, and functional navigation. Check static world switching if that is the
  chosen fallback contract. Inspect disabled-JavaScript initial content once.
  Do not expose diagnostic controls in the pitch UI to make these tests easier.
- Extract/deduplicate retained anchors from the rendered page. Verify local
  anchors exist and preview routes return intended documents. Check outbound
  destinations by status/redirect and recognizable page content; use a small
  request or headers for large downloads. A bot block is unresolved evidence,
  not automatically a broken link. Confirm `mailto:` syntax without sending mail.

## Preview identity and handoff

Recommend title and description identify an Omarchy homepage design concept,
with designer attribution once supplied by the owner. Use the actual eventual
preview URL for `og:url` and, if added, canonical metadata. Supply one absolute,
public image URL for a deliberate 1200×630 scene card, readable when reduced in a
message preview. Preserve canonical brand artwork and accurate credit. Confirm
title, description, card, favicon, URL and image response in built HTML and
after the public URL exists; raw HTML inspection matters because scrapers may
not execute JavaScript. Do not leave localhost, an invented author, or the
official site's URL masquerading as this preview.

The public URL may remain pending while all local review is completed. Publishing
is outside this planning task. After separately authorized publication, perform
a short clean-context direct-load/link/card check on that exact URL. No separate
approval is needed for routine reversible local checks. Recommend keeping the
old exploration route out of pitch navigation; its mere existence is not a
blocker for the homepage pitch. Search-indexing policy can remain a small
handoff choice rather than becoming a production SEO project.

Handoff consists of the candidate identity, preview URL when available, desktop
and phone endpoints, uncut motion proof, review report, final command results,
and explicit remaining limitations. Do not claim ready-to-share while a critical
visual or interaction issue is still open.

## Independent review ownership and action criteria

After integration, use the user-authorized Astra medium agent team. With four
slots, the integrator coordinates three independent review roles; this document
does not start them. Reviewers should not be the sole approver of their own
implementation. Reassign roles where necessary. Reviewers report findings and
evidence without concurrently editing shared integration files.

| Reviewer | Exclusive primary responsibility |
| --- | --- |
| Art/reference reviewer | Desktop/phone composition, car and landscape fidelity, canonical branding, endpoint screen space, normal-speed motion aesthetics and card composition. |
| Motion/interaction reviewer | Opening timing, physical crossing, actual car drive, both directions and repeated cycles, skip/interruption/reduced motion, pointer/keyboard/touch and focus. |
| Page/share reviewer | Whole-page theme/typography, responsive content, built-preview sanity, fallback/loading, retained links and accurate social metadata. |
| Integrator | Freeze candidate/manifest and pending decisions; run shared build once; resolve overlapping findings; route fixes to module owners; verify changed criteria and final public-pitch readiness. |

Every finding states severity, reproducible viewport/state/action, expected
accepted result, observed result, evidence path/timecode and responsible owner.
Separate reference observations from subjective optional preferences.

- **Blocker:** blank/unusable preview, broken main action, inaccessible portal on
  a supported input, missing return direction, unskippable/stranded intro, failed
  build, or fundamentally wrong approved scene/concept. Fix before sharing.
- **Major:** obvious camera/car/portal discontinuity, material reference or phone
  composition miss, theme mismatch/unreadable text, broken retained primary link,
  misleading share identity, or missing evidence for a central promise. Fix and
  recapture the affected flow before calling the pitch ready.
- **Minor:** small spacing, secondary decorative detail, or isolated nonessential
  polish issue with no impact on the story or use. Fix cheaply when possible;
  otherwise list explicitly. Do not inflate these into a new implementation scope.
- **Evidence gap:** unsupported browser/device or unverified external response.
  Mark unknown; severity follows the user-visible risk, not the absence of a
  particular tool. Central motion proof cannot be replaced with a claim.

After fixes, repeat the affected checks plus one complete opening/round-trip
smoke flow when shared motion/state code changed. Broaden checks only when new
failures or shared changes justify it. Close with pass, pass with named minor
limitations, or needs fixes; do not hide major findings behind an average score.
