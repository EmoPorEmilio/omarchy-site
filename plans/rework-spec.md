# Omarchy pitch — implementation spec

Accepted for implementation on 2026-09-06: the owner accepted the proposed
recommendations and asked to proceed. This supersedes pending-status language
in the earlier interview and specialist planning artifacts.

- Complete homepage redesign, retaining useful content and official destinations.
- Close visual fidelity to supplied Barrens and Quattro references; canonical
  Omarchy logo/wordmark; composed voxel dioramas with cohesive shapes and depth.
- Fresh visits show the readable homepage in The Barrens without automatic
  animation. The first trip into Quattro starts only when the visitor enters
  the portal. Manual trips take approximately 3.6 seconds.
- Car remains visible farther along the road at rest in Quattro; no car in The Barrens.
- Portal remains visible in both worlds. Hover/focus advertises entry; click,
  keyboard or tap triggers a repeatable trip and matching whole-page colors.
- Both worlds on mobile with simpler motion and a dedicated composition.
- A polished public design pitch, without expanding into a production platform
  or migration of all legacy pages.
- Astra agents at medium effort and Blender MCP are authorized.

Latest owner revisions: remember the last world across visits and tabs. All
visits arrive settled; the old 6.7-second opening remains a development preview
only. Forward travel includes an abbreviated car departure with its reset
hidden before crossing; reverse travel never makes it drive backward. Reduced
motion settles directly. Renderer failure uses authored stills and keeps page
navigation and world switching usable. Crawlers bypass the renderer, and the
initial HTML contains all copy, links, metadata, and a visible Barrens still.
The initial SVG loader covers GPU preparation; repeat journeys reuse warmed
scene resources and never show it again. The Barrens uses low saturation and
dark distance fog; Quattro uses vivid scenery and layered sunset gradients.

The existing Solid/TanStack/Three runtime is retained. One deterministic
experience controller drives scene, car and page theme. Scene and asset owners
consume shared spatial coordinates; root integrates camera/lighting/runtime.
Blender 5.2.1 LTS was confirmed live on Windows through its official MCP
extension. `scripts/blender-bridge.py` bridges WSL to that localhost connection.
Source art and exported runtime assets remain separate and reproducible.

Execution ownership and review criteria follow
[rework-orchestration-plan.md](./rework-orchestration-plan.md). The owner authorized
redeployment to the existing Cloudflare preview and chose to keep the framework
migration visible in the redesign diff against the synchronized GitHub fork.
