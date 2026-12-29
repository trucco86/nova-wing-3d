# Phase 1 | Coherent urban environment and recognizable destruction

## Goal

Replace the generic, disconnected structures and anonymous falling props in Stage 1 with a coherent futuristic transit district. Preserve the approved maglev bridges as a visual anchor. Every other large structure must have an understandable urban purpose and relationship to the rail network, road system, skyline, or flight corridor.

This is a visual/gameplay quality change, not a lighting-only pass.

## Art direction

- Core identity: a dense, operational futuristic city under attack, with a legible elevated maglev corridor.
- Keep the existing maglev bridges and their train route. Do not redesign the approved bridge silhouette without evidence that it is broken.
- Remove or redesign arbitrary skybridges, disconnected slabs, floating frames, and structural shapes that do not read as stations, towers, transit infrastructure, roads, or connected buildings.
- Organize architecture into readable clusters: station/concourse, connected towers, service platforms, road/air-traffic layer, and skyline landmarks.
- Keep the central flight corridor readable and gameplay-safe. Do not add decorative geometry that obscures threats or creates unfair collision.

## Destruction set pieces

Replace anonymous falling debris with recognizable authored objects, staged as distinct events:

1. **Broken maglev guideway:** two parallel rails, sleepers/cross-members, support beam, torn cables and warning lights. The silhouette must read as railway infrastructure during a short pass.
2. **Derailing train:** a recognizable carriage with nose, window band, roof, undercarriage and levitation/guideway details. Show the relationship between the carriage and broken track. Reuse the established train design language.
3. **Building collapse:** large facade sections with window grids, exterior cladding, exposed structural ribs and distinguishable floor slabs. Avoid a pile of identical boxes.
4. **Air vehicle wreck:** preserve the hovercar concept but make its cockpit, hull, thrusters and flight surfaces readable at gameplay distance.

Each set piece needs its own motion, collision envelope, sound cue and impact treatment. Generic dust/sparks may support the event, but must not be the primary identity of the falling object.

## Gameplay and performance constraints

- Collision must match visible geometry; hidden meshes must never leave phantom hitboxes.
- Keep hazards readable with adequate telegraphing and fair dodge windows.
- Preserve the approved right-side safe lane for the train encounter unless a new route is explicitly tested.
- Reuse geometry/materials and instancing where appropriate. Avoid per-frame allocations and uncontrolled draw-call growth.
- Maintain mobile performance budgets for Medium and High quality.
- Do not regress the maglev route endpoints, train clearance, launch handoff, HUD, camera modes, or other stages.

## Acceptance criteria

- A player can identify each falling object by silhouette before impact: rail/guideway, train carriage, building section, or hovercar.
- No major structure appears disconnected or arbitrary when viewed in the stage flight direction.
- Train and track read as one physical system, not unrelated props.
- Building debris visibly retains architectural cues such as windows, floor slabs, facade panels or exposed supports.
- Collision bounds track visible geometry and remain fair in the playable corridor.
- Desktop and mobile screenshots/video cover the full destruction sequence and at least one Medium and one High quality pass.
- Node tests, lint, repository invariants, build reproducibility and browser tests pass on the final SHA.
- Human visual homologation is required before merge or production release.

## Scope control

Implement on this dedicated branch and open a draft PR. Do not merge, publish, or deploy to production. Keep the existing Stage 1 lighting candidate isolated until this art-direction work is reviewed.
