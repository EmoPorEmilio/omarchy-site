# Page art direction, world themes, and responsive plan

Planning contribution, 2026-09-06. No implementation authorized by this document; merge into the shared spec and obtain owner agreement first.

## Evidence and requirement status

Read `plans/project-understanding.md`, the frontend-design skill, `src/routes/index.tsx`, `src/components/WorldCanvas.tsx`, `src/styles/stage-one.css`, and `src/styles/root.css`. Inspected `design/brand-identity-reference.png`, `design/quattro-car-reference.png`, and both `output/playwright/understanding-2026-09-06-*.png` captures.

**Confirmed by owner:** this is a polished, publicly shareable design pitch for the Omarchy homepage designer role; two worlds remain; match references as closely as possible; fast portal entry followed by car departure toward sunset and a usable page in roughly seven seconds; hovering the portal signals reentry; clicking it switches through the portal in both directions; world changes affect the entire page and the scene, including car/no car. “Too long” applied to the intro, not page content. Blender MCP is permitted. Implementation waits for a shared spec agreement.

**Still decisions:** page content scope, mobile cinematic policy, whether the car remains visible after departure, repeat-visit playback, exact copy, and hosting/public URL. Everything below is a recommendation unless it restates confirmed behavior.

## Visual direction

The supplied Quattro image is a specific composition, not simply a list of voxel objects. Its hierarchy is canonical wordmark, concise descriptive copy, clear download/docs actions, then a broad, low, atmospheric road scene. Rear lights and sun draw the eye into depth. Joined voxel masses and soft shading make clouds, road, trees, and car feel constructed rather than scattered. The website frame is restrained enough that the scene carries most color and detail.

The current desktop screenshot places a small wordmark in the center of the navigation while a thin multiline sentence dominates the left. The road is steep and broad, individual block surfaces are harshly separated, the billboard crowds the right edge, and orange specular highlights flatten material distinctions. The phone screenshot enlarges that desktop road until it consumes the lower viewport; the car is clipped and the sun and portal are not legible. Fixing these differences requires coordination with camera/scene ownership, not a stronger CSS overlay.

Recommended settled desktop composition at 1440×900:

- Compact header, approximately 64–76px high, with small canonical wordmark at left and real navigation at right. Avoid duplicated equally prominent home marks.
- Hero copy occupying roughly the left 34–38%, starting in the upper third rather than floating halfway down an empty column. Large canonical SVG wordmark, short readable descriptor, one supporting paragraph if retained, and Download ISO / View manual actions. Keep the accessible H1 in text or give the wordmark an appropriate accessible name; do not rebuild its lettering with a pixel font.
- Scene occupying approximately the right 62–68%, slightly overlapping the visual boundary while retaining a clean copy area. Entire focal composition fits: portal, road toward sunset, and car at the approved moment. Camera pitch substantially lower than the current capture; exact lens/anchors belong to scene planning.
- Terminal-like small labels can support interaction, but omit invented live counts, engine/FPS badges, fake system statuses, and onboarding stage thumbnails unless they gain a concrete purpose in the agreed pitch. They are details in the reference, not verified product features.

Use the canonical logo and wordmark assets without changing their silhouettes, stretching their aspect ratio, or substituting arbitrary pixel typography. Retain the existing JetBrains Mono family for supporting copy and controls: this project benefits from reference continuity more than adding another decorative font. Prefer readable 14–16px body copy and 12–14px navigation over the present 8–10px text. Build hierarchy through the wordmark, spacing, and weight; avoid using extremely negative tracking on every heading. Final text must be owner-approved and factual; the existing foundation headline says $10M while its URL says 8-million, so do not present it as verified editorial content.

## Whole-page world themes

Keep the same document, navigation, content order, and geometry in both settled worlds. World choice should feel like changing the operating system's environment. Color and scene change together; text and buttons must not jump positions.

Candidate palette for art review, not claimed exact sampled brand values:

| Semantic token | Bleak | Quattro | Purpose |
| --- | --- | --- | --- |
| `--page-bg` | `#111219` | `#050512` | Body, page, overscroll |
| `--surface` | `#191B25` | `#0E0A24` | Content panels and navigation |
| `--surface-raised` | `#222532` | `#191032` | Hovered/selected surfaces |
| `--text` | `#D6DCEF` | `#E2DCFF` | Main reading text |
| `--text-muted` | `#A3ACC5` | `#AAA6CE` | Supporting copy |
| `--heading` | `#B1BCD9` | `#90B8FF` | Text headings |
| `--line` | `#42495F` | `#4C3263` | Dividers and borders |
| `--brand` | `#9ECE6A` | `#9ECE6A` | Canonical green, primary CTA |
| `--accent` | `#7AA2F7` | `#EF83E8` | Secondary action/focus details |
| `--scene-glow` | cool, low intensity | amber/magenta, local | Atmosphere only |

Every homepage component consumes semantic tokens: header, links, CTA surfaces, copy, section surfaces, directory structure, video frame, footer, selection, portal control, and fallback. Do not leave Quattro-specific purple grids, pink borders, or fixed dark backgrounds embedded in lower sections. Audit both stylesheets; the root body currently hardcodes a separate background. Brand green remains continuous while surrounding surfaces and secondary colors make the change obvious. Check actual text/background contrast after compositing; values above are starting points.

Recommended lower-page treatment is a quieter extension of each world: clean alignment, hairline rules, restrained blocks of color, enough room for existing content. Reduce decorative scan lines, orbit graphics, card lift, and luminous grid backgrounds if approved; they currently create a different visual language from the hero reference. The canvas should not need to continue rendering beneath every section to express the theme.

## Content hierarchy options for owner agreement

1. **Full homepage pitch, recommended:** preserve existing information and destination coverage. Refine the hero, then present learn/customize, community/support, editorial highlight, videos, and full footer with a shared spacing system. Existing cards may become more restrained link groups, but no information disappears silently.
2. **Focused pitch:** hero, a compact complete resource directory, selected video, footer. This changes visible content depth and needs explicit approval, including which existing videos/editorial items move or disappear.

In either case, prioritize download and manual as usable next steps and keep project/community destinations easy to find. Seven seconds is an intro budget, never a page-length budget. Do not redesign legacy manual/news/themes pages as part of this pitch without a separate request.

## Shared world/UI contract proposal

Agree this boundary before parallel implementation. Names are proposed, not existing APIs:

```ts
type WorldId = 'bleak' | 'quattro'
type ExperiencePhase = 'intro' | 'settled' | 'crossing'
type WorldUiState = {
  world: WorldId              // last committed world
  targetWorld: WorldId | null
  phase: ExperiencePhase
  portalAvailable: boolean
}
```

- One experience controller owns this state and accepts `requestWorld(target)` and `skipIntro()`. Page components cannot independently toggle CSS and canvas state.
- Renderer reports a single portal-threshold commit event. Controller updates committed world there; the DOM theme and renderer atmosphere use that same event. A brief coordinated color transition may straddle it; avoid a long page fade after the scene already changed.
- Stable `data-world` and `data-phase` attributes on the page wrapper expose state to CSS and deterministic captures. Current `data-world-phase` / `data-cinematic` should be deliberately migrated or mapped once, not supplemented with competing truth sources.
- Scene reports the projected portal bounds/anchor after resize and camera changes, plus visibility. UI positions an accessible DOM button over that target. Decorative canvas remains outside the accessibility tree. Existing `pointer-events: none` on `.world-layer` cannot be the sole interaction implementation.
- The button label names the destination: “Enter Bleak world” or “Enter Quattro world.” The page may announce settled state once through a polite live region. Hover and keyboard focus send the same visual cue to the scene.
- The controller rejects duplicate requests during a crossing. Preserve focus on the control across direction changes and avoid scroll resets. Reduced motion and fallback use the same state/actions with a different visual transition.
- Page theme control, scene code, and geometry do not each choose default world or playback policy. Resolve that policy centrally after owner agreement.

## Portal discoverability and timing

Make the portal recognizably interactive while settled: a subtle breathing light only if motion is allowed, plus a small visible nearby destination cue such as “Enter Bleak ↗”. Hover/focus intensifies the rim and briefly reveals the other world through its opening. Activation initiates physical travel in either direction. A hover alone never commits a world change.

Keep the target usable at a minimum 44×44 CSS pixels and ensure its rectangle does not cover navigation or download actions. A projected hit area must follow the actual portal rather than remain at a guessed screen percentage. If the portal is too small or offscreen, use a clearly associated text button in the hero; never leave an invisible floating hit area.

Intro choreography remains the timeline owner's responsibility, with one page requirement: by approximately seven seconds from the first intentional animation frame, content is settled and actionable. Measure renderer/network preparation separately so a slow initialization cannot hold a blank or inert page indefinitely. Show a readable static initial presentation during loading, keep Skip intro available during playback, and let skip resolve all page/scene state together. Reentry should have its own shorter timing proposal; replaying the entire car intro on every click is not yet approved.

## Mobile, touch, reduced motion, and failure

**Recommended mobile composition:** explicitly authored portrait scene, not a crop of desktop. Header, compact wordmark/copy/actions, then a 280–380px-high scene area with the full portal, sun/path relationship, and car if the approved settled pose includes it. The hero may exceed one viewport on short phones; readable content and an intact scene take precedence over cramming everything into `100svh`. Below-hero content stacks naturally with 16–20px gutters. Manual and Download remain visible controls rather than hiding Manual at 480px. Remaining navigation can remain in the footer if that is sufficient for the chosen content scope.

Touch needs an always-visible portal destination cue and single-tap activation; no double tap to simulate hover and no swipe/drag requirement. Restrict the interactive hit area so ordinary scroll gestures remain available.

Owner must choose mobile playback: recommended same story with a deliberately composed mobile camera if it meets the pitch's quality bar; immediate settled view with an explicit replay option is an alternative. Do not silently preserve the current blanket <768px skip as an assumed requirement.

Reduced motion recommendation: show the settled world immediately, change worlds with an instantaneous swap or a very brief non-spatial dissolve, and disable travel, car motion, parallax, pulsing, card transforms, and scan animations. Preserve all content and both world choices. Keyboard users get the same portal cue and activation with Enter/Space, visible focus, and normal document order.

If renderer initialization fails, use reference-faithful static art for each world behind the same DOM content. The portal button still switches the whole-page theme and static scene. Never show an indefinitely hidden heading, inert CTA, or stale Quattro car in Bleak. A final scene render exported by the art owner is preferable to making the existing crude CSS fallback more elaborate.

## Public preview and link integrity

The inspected production build contains only `/` and `/explorations/first-pass`; dev-server 200s for legacy URLs do not establish working pages. For a bounded pitch, recommend a preview deployment of the homepage and absolute links to the corresponding official live destinations for manual/themes/news/community content, verified individually before sharing. Do not migrate the legacy Ruby/manual build to make a design pitch navigable. Preserve in-page anchors as local. Only expose the exploration route intentionally; no need to expand it.

Preview owner should verify final built output locally, confirm exact download target/current editorial claims from authoritative sources at implementation time, set a deliberate title/description and social preview image, and deploy to the chosen preview hostname once authorized. A discreet footer concept credit can distinguish authorship without placing process details in the main user flow. Do not silently switch the official site's production domain. Exact hosting/account/access and whether a concept credit is desired remain owner decisions.

## Bounded work ownership and dependencies

| Work package | Owned files/output | Depends on | Completion evidence |
| --- | --- | --- | --- |
| Page/theme implementation | `src/routes/index.tsx`, `src/styles/stage-one.css`, homepage-relevant `src/styles/root.css`; theme token source if agreed | Approved content option, copy, world contract, hero safe zones | Both worlds full-page desktop/phone captures; every content section changes theme; no content silently removed |
| Scene/art owner | 3D/static scene assets, camera anchors, portal geometry, car and lighting modules | Approved car end pose, art direction, portrait layout | Reference side-by-side settled renders; camera-safe portal target and copy region; both fallback stills |
| Experience integration owner | `WorldCanvas.tsx`, shared controller and renderer boundary | Agreed events/types and timing; scene bounds API | Intro/skip/reentry recording, bidirectional state trace, keyboard/touch/fallback behavior |
| Preview/verification owner | Link audit, production build preview, capture matrix, metadata/share image | Page and experience integrated | Built-page navigation audit, final URL when authorized, no broken legacy local links |

Do not have page and integration agents simultaneously edit `WorldCanvas.tsx`; page owner consumes the interface and integration owner owns that file. Theme values belong to one token source shared with scene material mapping where appropriate, not copied hex values across files. Root integrator resolves imports/contract changes sequentially.

## Acceptance matrix for the shared spec

- Desktop 1440×900: settled Bleak, settled Quattro, portal hover, portal keyboard focus; include full-page captures of both themes. Also inspect 1920×1080 and 1024×768 for framing/line breaks.
- Mobile 390×844 and 320×568: both settled worlds, portal cue and pressed/transition behavior; short landscape 844×390. No clipped focal portal, no accidental car crop, no horizontal document overflow, no CTA/scene overlap. Car disappearance is accepted only if specified by the agreed departure ending.
- A timed intro recording demonstrates portal entry → car departure → usable website at approximately seven seconds. Capture threshold and settled frame, then reverse and forward portal transitions. Skip at early and late intro stages must converge to the same approved landing state.
- After a portal switch, scroll through directory/videos/footer: backgrounds, text, borders, buttons, and accents follow the committed world. Return to hero without losing the selected world.
- Reduced motion and forced renderer failure: readable initial page, working manual/download, both themes, working keyboard portal action, no stuck intro state.
- Keyboard tab sequence reaches skip/content, navigation, primary actions, and portal with visible focus and no invisible links. Touch target follows portal through viewport resize; scrolling outside it works.
- Reference review evaluates hierarchy, camera/horizon, silhouette/material cohesion, lighting, and negative space side by side. Merely including the same objects or passing overflow checks does not pass visual acceptance.

## Decisions to finish in the owner grill

1. Keep all homepage information with refined layout, or explicitly curate a focused pitch?
2. Should the car remain visible near the sunset in settled Quattro, disappear after departure, or return to a reference-like parked composition? Bleak has no car in every option.
3. Should mobile play the story automatically, or open settled with optional replay? Should repeat visits replay?
4. Approve the dominant canonical wordmark / concise descriptor / Download + Manual hierarchy and proposed full-page Bleak-to-Quattro palette direction.
5. Confirm preview hosting/URL and concept credit. Link correction to official destinations is recommended without broadening to legacy-page implementation.
