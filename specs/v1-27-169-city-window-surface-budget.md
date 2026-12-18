# v1.27.169: front window surface budget

## Goal

Reduce submitted city geometry without changing the visible facade layout or
the established City40 draw-call gate.

## Contract

- Base, cool and amber front-facing window batches share one two-triangle
  surface geometry.
- Corridor-facing side windows remain volumetric boxes to preserve lateral
  parallax during flight.
- Instance transforms, counts, colors, materials and draw-call counts stay
  unchanged.
- The paired seeded High-profile benchmark must reduce submitted triangles by
  at least 15%, must not increase calls and must keep materially changed pixels
  below 2% on desktop and mobile.
- Software-rendered browser evidence is valid for geometry and pixel budgets,
  not as a physical-GPU FPS claim.
