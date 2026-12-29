# City 2.8 | Horizontal maglev with continuous route

## Problem

The former overhead train moved only from x=-75 to x=+75, then wrapped instantly. Its guideway was 266 units long, so the vehicle visibly appeared, crossed a short section and reset while still in view. The two other trains also used longitudinal tracks, which did not read as a coherent left-to-right city transit system.

## Route design

- Two parallel horizontal guideways run on the world X axis at z=-345 and z=-385, y=59.
- Each guideway spans 920 units, from x=-460 to x=+460, with overlapping 20-unit segments.
- Physical portal gantries anchor both ends. The track and portals sit outside the default 16:9 camera frustum.
- NOVA TRANSIT station is reoriented to the horizontal route, with two elevated platforms beside the paired tracks rather than beside the retired longitudinal line.
- The eastbound train starts at x=-518 and moves toward +X. The westbound train starts at x=+518 and moves toward -X. Their noses face their direction of travel.
- Each three-car train is 108 units long. The route resets only after the complete train has cleared the guideway and camera view.
- The two lanes remain separated in depth; Medium shows the eastbound train and High enables both, preserving the existing quality policy.

## Runtime contract

- Route position is a pure deterministic function of world travel distance.
- Pause freezes both trains; reset restores the portal start positions.
- City tile cloning preserves the route and staggers the far tile.
- Trains, rails and portal structures are visual-only. No new colliders, damage or flight restrictions.
- Ground traffic, aerial craft, road layout and combat logic remain unchanged.

## Acceptance

- [ ] Node tests prove opposing directions, continuous motion while on the guideway, off-screen wrap and stable reset values.
- [ ] Playwright captures the live WebGL route in desktop and mobile.
- [ ] The train enters progressively from the edge, stays aligned with both rails and exits through the opposite portal.
- [ ] No runtime errors; city draw calls remain below 1,000.
- [ ] Human review confirms the route reads as one continuous transit system and does not intersect buildings or the flight corridor.
- [ ] Physical-device frame-time/FPS check remains required before merge.
