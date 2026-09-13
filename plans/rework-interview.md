# Omarchy design pitch — interview

Status: owner accepted the recommendations and authorized implementation on
2026-09-06. Final decisions are in [rework-spec.md](./rework-spec.md).

## Confirmed direction

- The project is a design pitch to help the owner get the Omarchy homepage
  designer role.
- It must be polished enough to share publicly. Full production readiness is
  not required for this deliverable.
- The owner likes the existing overall direction and some aspects of the work.
- The intro is too long. The requested sequence is a quick portal entry, the
  car driving toward the sunset, then the website revealed, in roughly seven
  seconds overall. This does not establish a request to shorten the page.
- The experience needs a repeatable, bidirectional portal journey between Bleak
  and Quattro, returning to either world.
- Changing worlds should change the website's color theme and its scene,
  including car in Quattro versus no car in Bleak.
- The current visualization is far below the reference material and needs
  substantial visual refinement. Match the supplied references as closely as
  possible, rather than loosely borrowing their mood.
- At rest, hovering the portal signals that it can be entered; clicking it
  triggers traversal. The interaction works in both worlds.
- The owner explicitly permits Blender MCP and asks for a detailed execution
  plan using Astra agents at medium effort. The currently exposed tool catalog
  has no Blender tools; asset work must account for that session limitation.

## Open decisions — next round

Questions 6–8 have been sent; answers are pending:

6. After driving toward the sunset, does the car remain visible farther down
   the road, leave entirely, or return to a foreground position? Recommendation:
   remain visible farther down the road, preserving the Quattro identity.
7. Should the whole homepage be redesigned, the hero/world switch be the focus,
   or the page become one screen? Recommendation: redesign the complete page
   while retaining useful content.
8. Should phones have both worlds with simpler motion, the full cinematic, or
   static artwork and theme switching? Recommendation: both worlds with simpler
   motion and a separately composed portrait view.

## Later branches

After these answers, resolve initial/repeat-visit behavior, recurring car motion,
reverse-journey timing, page visibility during repeat travel, and today's public
sharing deliverable. Use the reference material to propose typography, palette,
camera and composition details rather than asking the owner to design them.
Ask only decisions
whose prerequisites are settled; inspect the project for factual answers.

## Proposed approach — not yet accepted

- Make each world an excellent static landing composition before tuning motion.
- Give visitors a clear way to activate the portal from either side.
- Treat composition, lighting, materials, and car silhouette as the principal
  visual work, with implementation budgets serving the pitch's target devices.
- Consolidate the final decisions into one implementation spec after the interview.

Baseline: [project-understanding.md](./project-understanding.md).

Specialist planning: [scene art](./scene-art-plan.md),
[portal motion](./portal-motion-plan.md), [page and themes](./page-theme-plan.md),
and [public pitch review](./pitch-review-plan.md). These are draft recommendations;
the consolidated spec and owner decisions take precedence.

The [orchestration draft](./rework-orchestration-plan.md) consolidates these into
four execution waves, named file ownership, shared contracts and acceptance
evidence, with up to three Astra medium workers alongside the root integrator.
