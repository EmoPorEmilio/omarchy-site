# Portal motion plan — proposal, 2026-09-06

Planning artifact only. No implementation is authorized by this document. The
owner's pending interview decisions override every recommendation below.

## Outcome and decisions

Confirmed: retain Bleak, Quattro, and the canonical physical Omarchy logo portal;
enter the world quickly; show the car driving toward the sunset; reveal the
website; support repeatable travel in both directions; advertise reentry on
hover; change both scene and website theme with the world. This is a public
design pitch, so convincing composition and movement take priority over a broad
production feature set. The proposed opening budget is approximately seven
seconds or less, measured from the first rendered cinematic frame to fully
visible, usable hero content. Loading time is measured separately and must not
be hidden inside that claim.

Pending owner decisions: final Quattro car disposition (small in the distance,
parked in a composed endpoint, or gone); initial/repeat-visit policy; reverse
journey duration; mobile cinematic policy; how much copy remains during
intentional travel. Suggested timings and endpoint car behavior below are
recommendations, not decisions already obtained.

## Findings from the current implementation

- `portal-controller.ts` has one 18.2-second forward timeline. Its five initial
  states consume 5.7 seconds before camera entry starts, and `Revealing` alone
  consumes 8.6 seconds. `startIntro` always begins at Dormant and `skipToLanding`
  always resolves to the sole Landing state. There is no settled Bleak endpoint,
  destination request, or reverse trajectory.
- `applyVisuals` explicitly hides both portal mesh and effects in Landing.
  Merely adding a click handler cannot make reentry possible. Both endpoint
  compositions need the actual portal visible, reachable by the camera, and
  distinct from Quattro's separate billboard logo.
- `world-director.ts` equates PortalOut/Revealing/Landing with Quattro and derives
  the threshold from global camera Z. This encodes the present forward route,
  rather than a direction-independent portal plane.
- `WorldCanvas.tsx` marks the scene wrapper `aria-hidden`; `.world-layer` has
  `pointer-events: none` and negative stacking. That is appropriate for decorative
  pixels but supplies neither a portal target nor keyboard/touch activation.
- The car is already assembled under `quattroCarRoot`, so whole-car travel can
  animate its transform without rewriting voxel geometry every frame. That root
  currently has only a fixed position `(2.8, -2.45, -14.5)`, yaw `-0.28`, and
  scale `1.15`. Tire voxels share a batch; convincing independent wheel rotation
  would require separate wheel pivots if close shots make it necessary.
- Camera paths contain world-space constants independent of Quattro's named
  anchors. Quattro has arrival/hero/horizon anchors, but no road path, portal
  approach contract, or endpoint visibility bounds.
- Copy is initially shown, then hidden/inert only during Entering, PortalOut,
  and the first 82% of Revealing. Thus the current hero appears, disappears after
  5.7 seconds, and reappears near the end. The skip control follows this same
  partial active window. Website colors are partly keyed to world phase, while
  many downstream sections retain fixed Quattro accents.
- Existing animation run IDs and visibility pause/resume are useful safeguards.
  Keep their guarantees while replacing the one-way timeline. There is no
  repeat-visit storage policy today.

## Recommended opening choreography

First make both settled compositions excellent. Then construct the camera route
between them; compressing all current holds by one multiplier will retain the
wrong rhythm.

| Approximate time | Shot and action | DOM behavior |
| --- | --- | --- |
| 0–0.35 s | Readable canonical portal in Bleak; a single restrained activation cue; forward movement begins almost immediately. | Brand and skip available. Hero starts in its intended intro presentation, avoiding show/hide flash. |
| 0.35–1.65 s | One deliberate approach and physical threshold crossing. A warm destination preview grows through/around the threshold. | No status-message sequence or fake loading beats. |
| 1.65–2.35 s | Clear the frame into Quattro and acquire a rear three-quarter view of the car and sunset road. | Theme has committed at the crossing; scene supplies the reveal. |
| 2.35–5.30 s | Car accelerates away along the road toward the sunset. Camera eases into the authored homepage composition instead of making an extra orbit. | Preserve clear space for forthcoming content. |
| 5.30–6.70 s | Complete camera settling and the approved car ending; retain a visible physical portal. | Hero reveals once, over roughly 0.5–0.7 s, and becomes usable before the budget ends. |

The car can begin moving during the arrival shot for continuity. Its distance
must visibly increase relative to road landmarks: moving the camera alone is
not a drive. Recommended endpoint candidate: car remains a small, legible part
of Quattro after moving away, with the portal separately framed for reentry.
Owner approval is required before treating that disposition as final.

Recommended repeat journeys are roughly 3–4.5 seconds, with no startup ritual.
Quattro→Bleak: acknowledge activation, approach the same physical threshold from
the Quattro side, cross, settle into Bleak, restore hero presentation. Bleak→Quattro
uses the same passage and may abbreviate the car beat. Do not literally reverse
the car's animation or make it drive backward. Exact reverse timing and whether
the car beat repeats remain pending.

## State and synchronization contract

Use two terminal states and a destination-bearing transition:

```text
Boot → Intro(Bleak → Quattro) → Settled(Quattro)
Boot → Settled(initialWorld)                         [skip policy]
Settled(Bleak) → Travel(Bleak → Quattro) → Settled(Quattro)
Settled(Quattro) → Travel(Quattro → Bleak) → Settled(Bleak)

Travel / Intro phases: Approach → Crossing → Arrival → Settle
```

One controller snapshot should carry `mode`, `from`, `to`, `phase`, normalized
progress, `committedWorld`, `themeBlend`, `contentVisibility`, and `busy`.
Hover/focus are interaction presentation, not new travel states. Consumers must
not independently infer the destination from old state names or timers.

`committedWorld` changes once when the camera crosses the portal plane, then is
stable until another intentional crossing. Use oriented signed distance
`dot(cameraPosition - portalCenter, portalNormal)` and authored crossing
direction, rather than camera Z alone. Keep the crossing segment monotonic
through the threshold band to avoid phase chatter. Blend atmosphere and theme
from the same normalized band; commit labels and target-world button names at
the same event. Clamp the band to exact values at endpoints. A skip invokes
the same destination-settle operation atomically, including theme, car, camera,
portal, visibility, copy, and focus.

Give the page a semantic `data-world="bleak|quattro"` plus optional transition
blend. The entire agreed page uses theme tokens for surfaces, text, borders,
accents and focus rings, not just the hero background. Keep transient
`threshold` diagnostic state separate from the committed website theme. Fixed
brand artwork can retain approved colors. Theme interpolation must not leave
copy illegible; discrete token commit is acceptable where interpolation harms
contrast.

## Scene contracts before camera implementation

| Contract | Required output |
| --- | --- |
| Portal | One canonical logo source; shared transform, center, oriented plane, safe traversable aperture/corridor, approach and exit anchors on both sides, hit-test bounds. No newly invented logo geometry. |
| Worlds | Bleak and Quattro roots, atmosphere presets, preview/full visibility groups, settled pose per viewport, content-safe screen regions. Both settled poses show the physical portal at an actionable size. |
| Camera | Paths expressed relative to shared anchors; continuous position, target/orientation and FOV; exact endpoint poses; no clipping through logo solids, car or terrain. Arrival/exit frames join without a snap. |
| Car | Local-space model, named root, forward axis, wheel-contact height, optional wheel pivots; world-space road spline with start/end and tangent; approved settled transform/visibility. Transform is a deterministic function of beat progress. |
| Road/sunset | Road centerline and driveable width/elevation agree with wheels and camera; sunset direction is an explicit target. Do not infer travel direction from the car's current yaw. |

The current global origin and negative-Z Quattro layout may remain if the
composition supports the shared threshold. Do not solve portal visibility by
teleporting it between frames or adding an unrelated decorative logo button.
If the settled Quattro viewpoint puts the portal behind the camera, revise the
layout/pose first. Preview visibility must not expose an obvious second island
or abrupt geometry pop. A full portal-rendering pipeline is not required by this
plan; choose the simplest visually convincing treatment after blocking shots.

Settled endpoints are deterministic: camera and car have exact transforms, the
correct world and whole-page theme are active, content is readable, and reentry
works. Optional idle motion cannot move the target out from under the pointer.
On a later Quattro entry, any car reset happens while Quattro is hidden, never
as a visible teleport. If the settled car must be reset to a foreground start,
the shot must keep it hidden until the entry beat justifies its appearance.

## Interaction and interruption

- Keep canvas pixels decorative to assistive technology. Add one semantic DOM
  portal button outside the `aria-hidden` wrapper, associated with a projected
  portal hit region. The accessible name is “Enter Bleak” or “Enter Quattro”.
  A visible focus ring and brief destination label accompany the physical portal.
- Desktop hover/focus gives a restrained glow/edge lift and pointer cue in
  roughly 120–180 ms. No camera movement on hover. Leaving restores idle styling.
- Listen in a hero interaction layer that does not intercept links, buttons,
  selection, or scrolling. Raycast against a dedicated portal proxy/aperture
  using host-relative coordinates, check world visibility and occlusion, and
  filter DOM controls first. The semantic button and physical hit dispatch the
  same action; deduplicate a single gesture so it cannot start two journeys.
  Do not enable an indiscriminate fullscreen canvas click target.
- Keyboard Enter/Space activates through the DOM button. Touch uses one tap,
  never requires hover, and has a comfortably sized target (recommend at least
  44 CSS px). A drag/scroll is not activation. If the projected portal is too
  small or offscreen at a narrow viewport, use a visible, nearby labeled button
  and revise composition rather than silently losing access.
- While traveling, ignore new travel requests; do not queue opposite trips.
  Reflect busy state with `aria-disabled` while retaining focus. A skip/end-
  journey control resolves to the requested destination. Keep focus on the
  trigger when possible; if a hidden/inert region contained focus, move it to
  the journey control and restore to the portal button on arrival. Never trap
  focus or hide focused controls without a replacement.
- One animation owner/run token governs travel. Hidden tabs pause logical time;
  resume continues the same journey. Disposal cancels all work/listeners.
  Resize recomputes framing without restarting travel or resetting the car;
  significant layout changes can resolve to the destination if necessary.
- Reduced motion settles directly, or uses a very brief opacity transition
  without camera travel. Changing that preference mid-trip settles immediately.
  Renderer failure preserves readable content and a coherent destination theme;
  the same DOM control may switch static world presentations without pretending
  that physical camera travel occurred. No persistent intro preference is
  introduced until the owner chooses initial/repeat policy.

## Dependency-aware implementation assignments after agreement

These are proposed roles for the authorized Astra medium agent team, not agents
started by this artifact. With four slots, the owner/integrator plus up to three
workers can operate concurrently.

1. **Integrator / choreography owner:** resolve pending interview decisions;
   freeze portal/world/car contracts, named shots, target viewports and capture
   beats. Own `stage-one-world.ts` integration and final timing. Other agents
   supply changes through their owned modules rather than competing on this file.
2. **Scene and car artist:** own `quattro-world.ts`, `quattro-car.ts`, relevant
   scene assets and agreed Bleak layout changes. Use authorized Blender MCP if
   it materially improves the approved reference result. First deliver two
   endpoint compositions, shared anchor transforms and road/car motion bounds.
   Then refine materials/geometry against captures. No renderer rewrite by
   default and no independent camera choreography.
3. **Motion controller engineer:** after contracts are frozen, own
   `portal-controller.ts` and `world-director.ts`; implement deterministic
   bidirectional timeline evaluation, threshold commit, atomic settling, pause,
   skip and run invalidation. Work against placeholder anchors while art is
   refined; validate final routes once scene positions freeze.
4. **DOM/theme interaction engineer:** in parallel after snapshot/API agreement,
   own `WorldCanvas.tsx`, agreed route integration and `stage-one.css`; implement
   portal button, pointer/raycast integration boundary, focus/skip behavior,
   whole-page theme tokens and copy reveal. Coordinate hit-region projection
   with integrator; do not attach a second animation loop.

After integration, assign an available agent an independent visual/behavioral
review. Review artifact findings feed the owning agent; the integrator makes
one final storyboard/timing pass. Implementation starts only after the owner
accepts the consolidated specification.

## Acceptance scenarios and narrow verification

1. Capture opening at approximately 0, 0.8, 1.7, 2.5, 4.5 and 6.7 seconds plus
   settled state. Portal identity reads, crossing is physical, car advances
   toward the sunset, content reveals once, and the proposed ≤7-second active
   timeline budget is met. Record frame readiness separately from asset loading.
2. From Quattro, hover/focus the visible portal, activate, arrive in Bleak with
   no car and its full website theme. Activate again and arrive in Quattro.
   Repeat three complete cycles: no dead controls, endpoint drift, duplicate
   loops, visible car reset, or palette left behind.
3. One deterministic controller test covers both directions and skip before/
   after crossing: exactly one commit, exact destination endpoint, matching
   world/theme/content/car state. Sample the crossing corridor for continuity
   and safe plane traversal, rather than snapshotting implementation internals.
4. One behavioral browser flow combines rapid repeated activation, skip,
   hide/resume, and resize. Assert only one journey exists, destination remains
   correct, and controls recover. Reduced-motion activation reaches the same
   stable endpoint without spatial travel.
5. Keyboard-only and touch checks reach both worlds. Hero links and scrolling
   continue to work outside the portal region. Focus remains visible, the
   accessible destination label is correct, and no input needs hover first.
6. Review desktop and phone endpoint captures, plus at least one actual motion
   recording: both portal and approved car disposition compose properly, hero
   copy remains readable, and road/camera motion avoids occlusion or clipping.
   Still-image checks alone cannot establish convincing motion.
7. Run the existing typecheck/build and logo integrity check once integrated.
   Force renderer fallback once to confirm content/theme/control coherence.
   Avoid expanding this pitch into a general production test program.
