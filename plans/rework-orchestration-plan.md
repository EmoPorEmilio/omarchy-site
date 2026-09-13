# Omarchy design pitch — orchestration record

2026-09-06. Update: owner accepted the recommendations and authorized execution;
[rework-spec.md](./rework-spec.md) records the decisions and implementation defaults.
The text below preserves the original planning rationale, including questions
that were subsequently resolved. The accepted spec is authoritative; the
delivery record documents implementation and verification. Specialist
recommendations are inputs, not additional approval gates.

## The result we are making

A publicly shareable Omarchy homepage design pitch that retains the Bleak and
Quattro concept and closely matches the supplied reference art. The opening is
roughly seven seconds: enter the portal quickly, emerge in Quattro, watch the
car drive toward the sunset, and reveal a usable homepage. At rest, the portal
remains present; hover signals reentry and clicking travels to the other world.
Both the scene and the entire website's colors follow the selected world.

The seven-second request applies to the intro. It is not an instruction to cut
the page content. Final car position, content scope, and mobile policy are
currently awaiting answers to questions 6–8. Repeat-visit and return-trip policy
will be resolved in the next applicable interview branch.

Close reference fidelity means preserving composition, silhouette, massing,
depth, lighting, and material relationships. Having the same objects is not
enough. Preserve canonical Omarchy branding even where the illustrative
references approximate it. Retain the existing framework unless a demonstrated
limitation requires a change; this work is primarily art, motion, and interface.

## Team and authority

The user authorized Astra at medium effort and Blender MCP. Use
`gpt-6-astra` / `medium` for execution agents, with a bounded handoff containing
the agreed spec, owned files, dependencies, and required evidence. At most three
workers run alongside the root integrator, matching the four available slots.
Do not create a separate concurrent agent for every small prop.

The root integrator owns the consolidated spec, cross-module contracts, shared
runtime integration, final choreography and visual consistency. Agents own
specific modules and deliver captures or verification appropriate to their
changes. An agent may propose changes outside its files, but must hand those to
the owner instead of editing them concurrently. Review findings return to the
responsible implementer. Routine integration/review does not require repeated
owner permission.

Planning contributions already commissioned:

| Specialist | Planning artifact | Decisions it informs |
| --- | --- | --- |
| Scene art | [scene-art-plan.md](./scene-art-plan.md) | Reference gaps, geometry, car, cameras, lighting, Blender pipeline |
| Portal motion | [portal-motion-plan.md](./portal-motion-plan.md) | Bidirectional state, fast opening, car travel, input and interruption |
| Page and themes | [page-theme-plan.md](./page-theme-plan.md) | Brand hierarchy, colors, content, responsive layout, portal UI |
| Public pitch review | [pitch-review-plan.md](./pitch-review-plan.md) | Visual/motion evidence, built preview, links, metadata, release scope |

This document controls orchestration where specialist proposals differ. The
final owner decisions control product behavior. For example, the motion plan's
earlier physical crossing is the preferred timing proposal; the art plan's
longer activation hold is not an extra requirement.

## Shared contracts established before implementation fans out

The root defines a small typed contract module and an anchor/layout manifest.
Exact names can change once, before dependent edits begin. Do not build a
generic scene framework for this pitch.

| Contract | Required agreement |
| --- | --- |
| World state | `bleak` and `quattro`; settled state or an explicit journey with source, destination, phase, progress and busy status. One committed world drives scene and page. |
| Threshold | Canonical logo geometry; one physical portal plane, normal, traversable corridor, approach/exit anchors on both sides, and interaction bounds. Crossing commits the destination once. |
| Composition | Desktop and portrait endpoint cameras; copy-safe regions; portal remains visible and usable in both worlds; road, car, landmark and sunset anchors agree. |
| Car | Local asset coordinates, documented forward axis and scale, root transform, ground contact, optional wheel pivots, path/tangent and deterministic progress. Art does not own world policy. |
| UI boundary | A controller snapshot plus request-travel, skip/settle and hover/focus actions. Projected portal position/visibility drives one accessible DOM control. |
| Theme | Semantic surfaces, text, borders, accents and focus colors; a single world commit coordinates DOM and scene. No independent theme-toggle state. |
| Capture | Fixed seed, viewport and renderer; named endpoint and choreography frames. Development capture helpers remain separate from normal public playback. |

The portal must fit the Quattro resting composition without teleporting or
ending behind the camera. The layout owner should test a roadside placement
alongside a curved exit/settling camera path. Whether it integrates with the
landmark is an art proposal to judge in a blocked-out frame, not a detail the
owner needs to solve in code. Preserve physical continuity in both directions.

Proposed file ownership is explicit before dispatch; new paths below are planned
extractions, not files that already exist:

| Owner | Files and assets |
| --- | --- |
| Root integrator | `stage-one-world.ts`, `quality-policy.ts`, shared experience types, `voxel-batch.ts`, world/Quattro material and effect modules, root document metadata and renderer integration |
| Layout artist | `world-layout.ts` and new `scene-layout.ts` for shared anchors/camera/road data; root performs any initial extraction from `quattro-world.ts` before handoff |
| Bleak artist | New `bleak-world.ts` and Bleak-only asset directory, consuming shared layout rather than editing it |
| Quattro artist | `quattro-world.ts`, extracted terrain/prop modules and Quattro environment assets |
| Car artist | `quattro-car.ts` and car-only source/export assets |
| Motion engineer | `portal-controller.ts`, `world-director.ts`, optional new `car-motion.ts`; geometry and shared runtime remain outside this assignment |
| Interaction engineer | `WorldCanvas.tsx` and optional portal-control stylesheet |
| Page designer | `routes/index.tsx`, `stage-one.css`, `root.css`; consume state contract without a second world controller |

Runtime files in this table are under `src/lib/` unless a component, route or
stylesheet location is indicated. Pipeline experiments stay in an isolated
scratch module/asset directory; root integrates the selected result into shared
renderer/material files. The layout manifest remains owned by the layout artist
until frozen, then changes go through the root integrator.

## Execution waves

### Wave 0 — composition and pipeline proof

Root: finish the interview/spec, publish contracts and baseline captures, and
reserve ownership of `stage-one-world.ts` and quality/render integration.

Three workers:

1. **Layout artist:** block out Bleak and Quattro using simple neutral geometry.
   Own `world-layout.ts`, Quattro layout/anchor extraction, and the camera/road
   manifest. Deliver desktop and portrait endpoint frames and a clear portal
   corridor. Test the car endpoint selected in the interview.
2. **Asset/render specialist:** test one car silhouette and a tile/cloud sample
   in an isolated scene. Establish bevels, normals, contact shading, material
   response and the asset export seam. Deliver a browser render and source
   recipe; root integrates successful renderer/material changes.
3. **Page designer:** establish the canonical wordmark hierarchy, spacing,
   content treatment selected by the owner, and both page palettes using a
   static scene stand-in. Own `src/routes/index.tsx` and homepage styles.

Completion evidence: both worlds read correctly at rest; the scene leaves
space for real copy; the portal is usable in each composition; the chosen asset
method looks right inside the actual renderer. Correct these before expensive
asset detailing. This is an internal review, not a new permission checkpoint.

### Wave 1 — authored environments and car

Root: stabilize anchors and integrate the chosen geometry/material seam. Extract
shared source modules sequentially before assigning them, so workers have
disjoint files. Keep canonical logo generation under one owner.

Three workers:

1. **Bleak artist:** broad stepped podium, quiet floor, broken outside edges,
   sparse formations, beacon, canonical portal thickness and localized green
   activation spill. Own the extracted Bleak environment and assigned assets.
2. **Quattro environment artist:** compact thick island, road/curbs, connected
   shoulders, layered mountains and low sunset, closed stepped clouds,
   substantial trees/shrubs, and a grounded landmark with canonical artwork.
   Own Quattro terrain/prop modules and their assets; preserve the driving path.
3. **Car artist:** recognizable low boxy body, cabin/glass, rear proportions,
   wheel openings, wheels, trim and red lamps. Own `quattro-car.ts` or its
   replacement asset directory. Deliver neutral and colored rear three-quarter
   views, documented bounds/pivots and correct road contact.

Root assembles and lights the scene: broad key/fill/rim balance, controlled
shadow/contact depth, coherent roughness, restrained haze and local glow. Reduce
the existing noisy surface treatment and harsh orange faces. A moving car gets
a moving contact shadow; it must not leave a baked shadow behind.

Completion evidence: reference comparisons at the same aspect ratio, both
settled compositions, car and portal close views, portrait framing. First fix
silhouettes and value hierarchy; add small detail only after these work.

### Wave 2 — opening, reversible travel and website integration

Root: own `stage-one-world.ts`, integrate renderer lifecycle, projection/hit
bounds, scene hooks and final camera anchors. Keep a single animation owner.

Three workers:

1. **Motion engineer:** own `portal-controller.ts`, `world-director.ts`, and any
   dedicated car-pose evaluator. Implement deterministic journeys in both
   directions, exact settled states, one threshold commit, skip, duplicate-input
   handling, hidden-tab pause and agreed car reset policy. Consume the art
   owner's movable asset; do not rebuild it or change layout coordinates.
2. **Interaction engineer:** own `WorldCanvas.tsx` and a separate interaction
   stylesheet if necessary. Implement the projected semantic portal button,
   hover/focus cue, click/tap/keyboard activation, skip/focus recovery and static
   fallback switching. Do not edit page-owned CSS concurrently.
3. **Page/theme designer:** complete the selected homepage scope, consume the
   agreed world snapshot, apply semantic colors across every section, finish
   responsive typography/navigation, and coordinate the single content reveal.

Proposed opening storyboard, subject to the final interview:

| Time | Beat |
| --- | --- |
| 0–0.35 s | Recognizable Bleak portal with one brief activation cue; begin moving. |
| 0.35–1.65 s | Approach and physically cross the portal. |
| 1.65–2.35 s | Emerge into Quattro and acquire the car/sunset view. |
| 2.35–5.30 s | Car drives down the road while camera settles into the homepage composition. |
| 5.30–6.70 s | Resolve the approved car ending and reveal usable content once. |

This gives a little margin around the owner's approximate seven-second target.
Also measure real navigation-to-usable-page time: network/renderer preparation
must not become an unreported extra wait. Keep a readable static presentation
during preparation and a skip path during playback.

Recommended repeat journeys: approximately 3–4.5 seconds without activation
holds; physically approach/cross/settle. Never reverse the car animation so it
drives backward. Whether its departure repeats and how visits begin remain
interview decisions. Whole-page colors commit with the crossing, not on a
second unrelated timer.

Completion evidence: actual opening and return recordings; three complete
Quattro→Bleak→Quattro cycles; correct scene/theme/car endpoints; readable page
and working controls after skip, resize and motion-preference changes.

### Wave 3 — independent review and public preview preparation

Root is the single browser/capture operator for integration evidence and applies
cross-cutting fixes. Worker reviewers use those artifacts or separate named
browser sessions with no shared state. Only one worker controls any Blender
session at a time.

Three bounded reviews:

1. **Art reviewer:** compare references with final desktop/portrait frames and
   motion recordings. Report concrete composition, silhouette, lighting,
   clipping and motion defects with frame names. Fixes return to the art/motion
   owner; a build pass is not visual acceptance.
2. **Interaction reviewer:** verify both directions, hover/focus/touch, keyboard,
   rapid repeat clicks, skip, resize, hidden-tab return, reduced motion and
   renderer failure. Use a small meaningful controller test and browser flow,
   not tests that mirror geometry constants.
3. **Public-preview reviewer:** inspect the built homepage, verify outbound
   destinations and retained claims, prepare accurate concept metadata and a
   share image from the finished scene, and identify preview configuration
   needs. Do not expand into rebuilding the legacy site.

Root resolves material findings, runs the existing logo integrity/build/type
checks, and produces one final evidence record. Repeat checks only when a fix or
unresolved finding warrants it. A public deployment is a distinct final action
once the user has chosen that deliverable/destination; no production domain
change is implied by the design pitch.

## Blender and asset fallback

The currently exposed tools contain no Blender MCP capability, and the local
shell did not return a `blender` executable. This is a session/tool finding, not
a claim about all installations on the user's machine.

Preferred conditional route: use a connected Blender session for silhouette-
critical car and prop assets; preserve source `.blend` files, export portable
GLB, document axes/scale/pivots/materials, and verify runtime parity immediately.
If local Blender becomes callable, scripted batch export can use the same
contract. One agent owns a shared Blender scene at a time; others work on
separate files or code.

If neither route is available, proceed with deliberately authored procedural
meshes, reusable beveled blocks, connected masses and controlled shading. The
same visual acceptance applies. Do not let an unproven asset pipeline hold up
page, state-machine, reference or layout work. Do not substitute a flat reference
image for the traversable scene.

## Public-pitch scope and acceptance

Primary comparison frames: reference aspect ratio 1672×941, working desktop
1440×900, portrait 390×844. Add compact width/short landscape sanity checks after
these pass. Capture Bleak off/ready, Quattro reveal, car mid-departure/end, both
resting portal hover/focus states and both page themes below the hero. A real
recording must demonstrate opening speed and both travel directions.

Must fix before calling the pitch shareable:

- Reference-defining camera, massing, car silhouette or lighting still visibly
  wrong; unintended cropped focal objects; weak or inaccessible return portal.
- Intro that drags, camera clipping/popping, visible car teleport, or a loop that
  leaves the wrong world, car, palette or inert controls behind.
- Broken download/manual navigation, unreadable page content, unusable chosen
  mobile treatment, or a renderer failure that traps visitors in the intro.
- Preview title/URL/share artwork that misrepresents the concept or shows stale
  visuals; app errors during the normal public route.

The built app currently includes only `/` and `/explorations/first-pass`.
Recommend linking retained manual/themes/news destinations to their verified
official URLs rather than migrating the legacy Ruby/static builders. The
foundation headline and its differently worded URL need verification together;
an inherited slug mismatch alone is not proof of a broken link.

Production infrastructure hardening, broad legacy-page migration, analytics,
and a general-purpose rendering framework are outside the pitch by default.
The final deliverable should include the implementation, a concise verification
record, final captures/recording, and any remaining material limitation. Hosting
and deployment follow the owner's still-pending sharing choice.
