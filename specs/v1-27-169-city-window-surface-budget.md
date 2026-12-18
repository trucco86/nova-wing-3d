# v1.27.169: front window surface budget

## Goal

Reduce submitted city geometry without changing the visible facade layout or
the established City40 draw-call gate.

## Contract

- Base, cool and amber front-facing window batches share one two-triangle
  surface geometry.
- Subpixel front glazing and trim on the distant skyline landmark omit hidden
  box faces so the unchanged QA114 3% budget remains valid against the smaller
  city baseline.
- QA114 keeps its established maximum of ten added calls: four merged batches
  for each of the two districts plus two visible distant-landmark batches.
- Corridor-facing side windows remain volumetric boxes to preserve lateral
  parallax during flight.
- Instance transforms, counts, colors, materials and draw-call counts stay
  unchanged.
- The paired seeded High-profile benchmark must reduce submitted triangles by
  at least 15%, must not increase calls and must keep materially changed pixels
  below 2% on desktop and mobile.
- Software-rendered browser evidence is valid for geometry and pixel budgets,
  not as a physical-GPU FPS claim.
