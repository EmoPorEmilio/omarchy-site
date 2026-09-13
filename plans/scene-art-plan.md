# Scene art plan — reference fidelity rework

Status: planning input for the active grill/spec, 2026-09-06. This is not implementation authorization. Only this planning document was written by this task.

## Authority and open decisions

Confirmed user requirements, relayed by the interview owner:

- A publicly shareable pitch for the Omarchy homepage designer role; production readiness is not the primary acceptance standard.
- Retain Bleak → canonical Omarchy logo portal → Quattro, matching the supplied artwork as much as possible.
- A fast intro, roughly seven seconds in total: cross the portal, then the car drives toward the sunset, then the website settles.
- Repeatable travel in both directions; hover makes the portal's click affordance apparent and click triggers traversal.
- The whole site's color theme follows the world, with a meaningful car/no-car distinction.
- Blender MCP and Astra medium planning agents are authorized. No implementation yet.

Pending interview decisions: the car's exact final fate, the portal's resting placement, and any mobile-specific storytelling changes. Do not turn proposed solutions below into confirmed requirements. Historical no-Blender/no-GLTF rules and old voxel/draw-call ceilings are not current user constraints.

## Evidence inspected

Read `plans/project-understanding.md`, `design/homepage-dual-world-architecture-plan.md`, and the geometry/material/runtime sources listed below. Visually opened the actual images, not only their filenames:

- `design/homepage-reference.png` and `homepage-reference-off.png`: Bleak massing and low-light reference.
- `design/homepage-reference-loading.png`, `homepage-reference-2.png`, `homepage-reference-3.png` (READY), and `homepage-reference-4.png`: activation, aperture, beacon, and portal lighting references.
- `design/quattro-car-reference.png`: Quattro art, car, road, sky, depth, and composition authority. Its fake telemetry and interface remain separate product decisions.
- `output/playwright/understanding-2026-09-06-desktop.png` and `understanding-2026-09-06-mobile.png`: current implementation evidence.

The two fresh captures show Quattro, so current Bleak visual quality was not independently verified in a fresh held capture by this planning task. Bleak recommendations use the actual reference and inspected construction code; capture Bleak before changing it.

## Principal visual diagnosis

The largest gap is the scene's hierarchy and lighting, followed by connected massing. It is not a missing-object problem. The desktop already contains the inventory, but reads as a steeply viewed model covered in separated, harshly lit blocks. The reference reads as a low, cinematic diorama with cohesive masses, substantial objects, localized colored illumination, and depth beyond its foreground island. The mobile capture magnifies the road and cuts off most of the car, while losing the horizon and landmark. More voxel detail alone will amplify these problems.

| Area | Reference evidence and present gap | Recommended art work |
| --- | --- | --- |
| Bleak ground | Dark tiled floor dissolves into black; central terrace is broad and weighty, with clear risers and sparse debris. Reference keeps surrounding formations subordinate. Current generator uses a deterministic broken floor, stacked slabs, and formations, which is a useful starting point. | Match terrace proportions and screen footprint first. Author the floor's outside silhouette and local rubble instead of allowing random gaps to determine every contour. Preserve broad quiet areas and dark contact creases. |
| Bleak portal | Portal stands upright as the dominant architectural silhouette, with visible side thickness, restrained seams, and a genuinely open center. READY adds focused lime spill along aperture/terraces. | Preserve canonical SVG occupancy. Adjust bevel, seam width, thickness, and podium relationship; do not redraw the symbol to imitate incidental inaccuracies in the reference. Match off/ready exposure without flattening the stone into emissive green. |
| Quattro terrain | Reference has a thick but low foreground island, contiguous tile surfaces, restrained broken edges, and a clear road receding between shoulders. Current capture is a broad, elongated slab whose empty road dominates. | Rebalance road width against car width; sculpt a compact foreground island, irregular side silhouette, raised curb, and connected shoulder clusters. Extend scenic depth past the island with lower-contrast terrain. |
| Horizon | Reference shows multiple receding jagged ranges, a low sun, and a luminous channel leading into distant darkness. Current sun looks like a bright upright token at the end of a short slab; mountains are discrete front-facing stepped constructions. | Build layered mountain masses with side depth and varied peaks; stage near, middle, far ranges with decreasing contrast. Seat the sun into a horizon band and add restrained warm haze/reflection under it. Keep a navigable road continuation for the driving shot. |
| Clouds | Reference has cohesive stepped cloud volumes: violet upper faces, pink/orange undersides, distinct large and small clusters. Current capture has disconnected horizontal strips/blocks. | Author closed, overlapping cloud masses, vary silhouette and scale, and establish actual underside lighting or baked tint. Remove accidental gaps and checkerboard highlights. |
| Trees | Reference foreground tree has a substantial stepped crown, short visible trunk, teal/olive shadow faces, and warm edge accents. Current tree is tall and thin with a striped/checkered crown. | Lower crown placement, thicken trunk, connect crown volumes, and use coherent per-face material/lighting variation rather than alternating color assignments. Keep smaller shrubs in authored groups. |
| Landmark | Reference's sign is a heavy, block-framed structure on two substantial supports, seated into the shoulder. Current sign is visually thin, peripheral, and close to the right crop. | Build a thick frame with readable front/side planes, convincing feet, and contact shadow. Move it into the composition. Use canonical Omarchy art, not the current hand-authored approximate wordmark matrix. Exact board copy is pending content scope. |
| Car | Reference rear three-quarter view clearly separates cabin, roof, sloping glass, haunches, squared trunk, rear lamps, bumper, and wheels. Current capture gives a small dark roof-dominant shape with weak wheel/side readability. | Correct hero view and proportions before adding detail. Build the broad low body, distinct cabin, rear geometry, wheel openings, readable wheel faces, and two red rear lamps. Give body planes violet highlights and retain nearly black glass. |
| Materials/light | Reference is dark overall but readable through broad gradients, edge catches, contact shadow, sunset spill, and magenta reflection. Current capture has uniformly sharp orange highlights and granular surfaces. | Tune exposure and light direction with neutral surfaces first; then restore scoped palettes. Add controlled bevel response, contact shading, and selective glow. Reduce high-frequency bump and alternating surface colors. |
| Composition | Reference Quattro art sits to the right of a quiet text field, with car lower-left within the art, tree left, sign right, and sun near its depth axis. Current camera looks much more steeply downward; mobile loses the scene's identity. | Author desktop and portrait compositions explicitly. Fit anchors in a reserved scene region; do not solve text avoidance by aiming far below or outside the artwork. Lock composition before asset detailing. |

## Shared spatial and asset contracts

Recommendations to settle before work is delegated:

1. Keep one scene/camera runtime and two environment roots unless a tested rendering need justifies changing it. Retain shared physical portal identity and actual plane crossing. Art modules may use instancing, authored meshes, or imported GLB behind the same world contract.
2. One layout owner publishes world transforms, the portal plane/normal, actual traversable aperture bounds, road surface height, road centerline/tangent, sunset axis, car start/departure/terminal anchors, camera poses, landmark footprint, and DOM-safe screen regions. Treat today's coordinates as baseline data, not fixed artistic constraints.
3. Use Y-up runtime coordinates and explicitly document each asset's local forward axis, unit scale, origin, bounds, ground contact, and parent transform. Existing car geometry has rear lamps toward local +Z and headlights toward -Z; preserve or deliberately migrate this convention once.
4. Export car geometry in local coordinates. A single `carRoot` owns whole-car translation/rotation. Separate wheel pivots, lamp attachment points, and contact-shadow anchor stay local to it. Body/glass/trim materials remain distinct. The existing `quattroCarRoot` is already a useful seam; do not rebuild the car from world positions each frame.
5. The car animation consumes a path and progress and exposes a deterministic pose; it does not own camera, world state, or DOM theme. Wheel travel derives from distance along the road if visible enough to matter. Departure must be real translation toward the horizon, with consistent scale and road contact.
6. The world/traversal owner decides car presence and reset policy, including skipped intro and repeated travel. Art supplies states and visibility hooks; do not bake disappearance or permanent parking into the asset before the interview resolves it.
7. Maintain distinct atmosphere/material profiles for both worlds. Publish the current world/transition progress to the DOM theme owner. A shared semantic theme contract covers page background, text, borders, link/accent, focus, and controls, rather than changing canvas colors alone.
8. Keep a clear approach corridor on both portal faces. Resting portal placement must permit discovery and click targeting in both compositions. Do not simply leave it behind the final camera. If relocation is chosen, explicitly resolve how physical continuity and return travel work before polishing that shot.

## Asset pipeline choice

Preferred recommendation: a hybrid authored pipeline. Use Blender for silhouette-critical car/landmark/cloud assemblies and optional terrain kit authoring, while retaining runtime scene assembly, canonical portal geometry, instancing where useful, and procedural effects. Export portable GLB assets, plus source `.blend` files and reproducible export instructions. Blender's value is fast visual authoring and controllable bevel/normal/UV work; it does not automatically make the runtime image match the reference.

No Blender tool was present in this task's direct `ALL_TOOLS` name/description search. This is not proof that Blender is absent from the user's computer or that a discoverable connector cannot be loaded. Before promising this pipeline, the orchestrator should discover the available MCP tools and confirm an actual usable Blender session. Do not install or claim successful connection as part of this planning task.

When available, the Blender spike should produce one car silhouette and one lit tile/cloud sample, export them, and verify appearance in the actual runtime renderer. Validate scale, pivots, material channels, normals, color management, and texture paths before modeling the whole scene. A polished Blender render without runtime parity does not pass.

If MCP is unavailable but local Blender is installed and callable, scripted Blender Python/batch export is a practical alternative within user authorization. If Blender itself is unavailable, use the existing local-coordinate procedural pipeline with an authored block-placement description and reusable beveled block geometry. Hand-compose silhouettes, remove excessive inter-block gaps, and add deliberate shading; do not preserve the current procedural patterns merely because they already exist. This fallback supports the same art and motion contracts.

Avoid requiring a giant baked single mesh: the car, portal, scene roots, and any moving pieces must remain separate. Avoid using the full reference image as a background masquerading as traversable 3D. A runtime-generated still of an approved frame is a reasonable renderer-failure fallback, subject to final experience scope.

## Lighting and rendering work order

Current `voxel-batch.ts` uses plain `BoxGeometry`; `stage-one-world.ts` explicitly disables key-light shadow casting. Materials reuse a small procedural noise texture as both bump and roughness. These choices help explain absent soft edge catches/contact depth and excessive surface noise; a renderer spike should establish the replacement before adding detail everywhere.

Recommended order: neutral-value composition → broad key/fill/rim separation → shadow/contact method → material response → colored local spill → glow/haze → fine texture. Test a small beveled instanced block, baked AO/vertex contact tint for static assemblies, and a bounded real-time shadow for the moving car and important architecture. If a shadow feature is not reliable across the selected renderers, retain static contact shading plus a car-local soft contact patch. Never bake the departing car's shadow into the road.

Use selective emission/glow so lamps and sun illuminate nearby surfaces visually without bleaching the whole scene. A limited bloom pass is an option, not a user requirement; confirm renderer compatibility and actual benefit in the spike. Keep clouds cool on top and warm below; road reflections should form localized bands, not cover every exposed tile in orange. Optimize only after reference fidelity is demonstrable, based on measured target-device playback, load time, and image quality; the historical 8k voxel/30-draw figures are not acceptance gates.

## Narrow tasks and dependency order

The following are future assignments, not permission to implement during the grill. Each owner returns its artifact, held frames, known issues, and only changes its assigned files. The integration owner owns edits to shared runtime/director/controller files so geometry agents do not compete there. Exact new filenames are proposed and can be finalized in the spec.

| Task | Owned scope | Inputs/dependencies | Reviewable output |
| --- | --- | --- | --- |
| A. Art/layout contract | Reference annotation, spatial anchors, camera poses, scene-safe regions; `world-layout.ts` / Quattro layout constants under one owner | Interview decision on resting portal; car terminal alternatives can remain labeled | Desktop and portrait clay frames with portal, car proxy, island, sun, and landmark; forward/reverse corridor views |
| B. Rendering/pipeline spike | Small isolated sample scene and export recipe; no final world art | A's scale assumptions; actual Blender/tool discovery | Runtime bevel/contact-shadow/light sample, one imported or procedural car proxy, renderer comparison and measured costs |
| C. Bleak massing | Bleak environment source only, preferably a separated `bleak-world.ts`; no canonical portal regeneration changes | A approved anchor contract; B block/material seam | Off and ready clay/lit frames with broad podium and quiet floor; reverse approach clear |
| D. Quattro ground/horizon | Terrain, curbs, road, distant layers, sun location; `quattro-world.ts` or extracted terrain module | A road/hero/sunset contract; B geometry seam | Wide clay frame, depth-layer frame, and unobstructed driving corridor |
| E. Quattro props | Clouds, tree/shrub kit, landmark assets in separate modules or asset directory | A footprints and camera; B chosen pipeline | Individual turntables/orthographic silhouettes plus integrated proxy-position captures |
| F. Car asset | `quattro-car.ts` or car asset directory, local bounds/pivots/lamps, material groups | A scale/path orientation; B export/runtime choice | Rear three-quarter silhouette, front/side views, neutral and colored hero crops, wheels/ground contact |
| G. Lighting integration | World material profiles, lighting/effects, contact/shadow setup; shared file changes by integration owner | C/D/E/F geometry at stable scale | Matched Bleak off/ready and Quattro lit frames, grayscale comparison, runtime renderer parity notes |
| H. Motion handoff | Car pose API and scene anchors delivered to traversal/camera owner; no competing timeline implementation | A portal placement, F movable asset, D road; terminal-car decision | Approximately seven-second forward storyboard and deterministic poses; reverse and repeated-travel car-presence contract |
| I. Responsive art/fallback | Portrait camera/art arrangement, quality adaptation, approved still/fallback assets | G accepted compositions; H state contract | Desktop/phone settled worlds, departure frames, hover portal frame, usable fallback |

A and B lead. Once contracts are stable, C, D, E, and F can run independently with proxy assets, subject to available agent slots. G integrates after their silhouettes pass. H can be planned alongside asset work but should bind final paths only after ground and camera stabilize. I is designed during A and verified after G/H. Any anchor change is proposed to the layout owner and redistributed, never silently hardcoded in an asset.

## Acceptance frames and review method

Use deterministic capture state, fixed viewport, fixed seed, and the same runtime renderer for comparisons. First capture at the reference aspect ratio (1672×941) and current baseline (1440×900), then portrait (390×844, with a compact-phone sanity check). Show the artwork cropped independently as well as inside the real DOM, because layout and art can hide each other's defects.

Required art review frames:

1. Bleak off: canonical portal silhouette, podium proportions, floor edge, beacon placement, restrained value range.
2. Bleak ready: same camera/massing; localized lime aperture and ground spill, legible dark materials, center remains traversable.
3. Portal before/at/after crossing in both directions: physical aperture clearance, no near-plane clipping, believable opposite-side preview and geometry visibility.
4. Quattro reveal with car: rear three-quarter body and wheels readable, island/road proportion, sign/tree positions, connected cloud shapes, layered sunset horizon.
5. Car mid-departure and terminal pose: road contact, scale decreases into depth, sunsetward movement is legible. Terminal pose remains conditional until interview resolution.
6. Settled Bleak and Quattro, including their portal resting/hover state: recognizable different worlds, intended car/no-car distinction, whole-page theme correspondence.
7. Portrait versions of settled and key moving-car frames: intentional scene hierarchy rather than an enlarged desktop crop. A car intended to be visible must not be clipped as in the current mobile capture.

For each static gate, compare silhouette and object bounding boxes, grayscale value hierarchy, depth overlap, and material/light response separately. The acceptance question is whether the reference's defining relationships survive, not whether the scene merely contains the same nouns. Canonical branding takes precedence when the illustrative reference deviates from the actual logo. Exact pixel identity is not a plausible requirement for a single raster reference with a new traversable camera, but high perceptual fidelity is the correct target.

A draft timing allocation for discussion is 0–1.2s Bleak activation, 1.2–2.7s approach/crossing, 2.7–3.5s Quattro reveal, 3.5–6.2s drive toward sunset, 6.2–7.0s settle. This is a recommendation, not an approved choreography. Compress events around one clear motion per beat; do not squeeze the existing 18.2-second sequence uniformly into seven seconds. The final traversal owner should resolve input locking, reverse-trip duration, car reset, skip, and reduced-motion behavior with the interview specification.

## Outstanding choices that materially affect art

- Car endpoint: fully departs out of view, remains small near sunset, or resolves to a parked visible pose. Each has a different final hero hierarchy and replay reset requirement.
- Resting portal placement in Quattro: visible roadside structure, landmark integration, or another authored composition. This changes the landmark and both camera paths; do not finalize either independently.
- Whether mobile includes the full short intro or a different authored presentation. Regardless, its settled scene must remain coherent.
- Whether the landmark remains a board or becomes the return portal. Both can be planned with proxies; finished modeling should wait for that choice.

These questions do not block reference annotation, asset/pipeline validation, canonical-logo checking, car silhouette studies, or shared contract drafting. They do block final resting frames and committed traversal choreography.
