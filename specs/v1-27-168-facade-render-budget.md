# v1.27.168: city facade geometry budget

QA113 draw attribution on v1.27.167 identified the instanced window frames and glass panes as approximately 42–43% of submitted world triangles. This increment replaces thin glazing and warm interior light cuboids with a shared front-facing quad and removes the shallow frame backs and horizontal rim faces, retaining their front and lateral relief. Their front face must remain at the same position with the same material, color, instance count and transform. Three-dimensional lateral frame relief, floor cornices, facade recess, signage, traffic, quality modes and gameplay remain intact.

The existing desktop architecture gate also exposed an eleven-call High contribution. At distant subpixel scale only, skip the landmark fine-trim draw using physical viewport height, perspective and conservative proximity bounds. Restore trim at higher resolution; never hide its spires, aperture, glazing or quality group.

## Acceptance

- Glazing and warm lights use two triangles per instance rather than twelve. Frames retain six triangles for the front and two lateral sides.
- A separate paired QA113 comparison restores the legacy box geometry in the private browser fixture and renders both variants with the same seeded city and paused simulation. It must show at least 15% fewer submitted world triangles and no draw-call increase on desktop and mobile, with less than 2% materially changed sampled canvas pixels.
- Existing randomized QA113 material, memory, visibility, architecture draw-increment and shader checks remain unchanged and mandatory. Save the paired screenshots and log absolute counters. The software WebGL backend measures submission cost, not physical-device FPS.
- Full quality, six browser shards and release production gates remain required.
