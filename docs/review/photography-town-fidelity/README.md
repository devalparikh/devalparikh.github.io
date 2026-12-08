# Photography town: density and fidelity

Captured from the production build (`npm run build`, served from `./out`) in
headless Chrome at 1440×900 @2x (desktop) and 390×844 @3x (phone).

## Why the town read as sparse

The reference sets buildings wall to wall, edge to edge. Our town was a set of
separate vignettes sitting on bare paper:

1. **Low coverage.** Each district block is mostly open lawn or paving around
   one landmark, and the map was 18 tiles with nothing around them. In the
   overview about two-thirds of the frame was empty paper.
2. **No scale layering.** Everything was 2–4 units tall, so there was no
   foreground → terrace → mid-rise depth.
3. **Bare roofs.** From an aerial camera, roofs are most of what you see, and
   they had almost nothing on them. In the reference, roofs carry most of the
   small detail: units, chimneys, tanks, skylights and gardens.
4. **Empty streets.** There were 5 cars for 18 blocks and no one walking the
   streets.
5. **No lived-in windows.** Every pane was the same teal glass in daylight.

## What changed

- **The districts now sit inside a town** (`town/infill.ts`). Every free lot
  within four blocks is filled: terraced streets to the north and south
  (narrow houses facing every street, with shopfronts and awnings, stoops,
  balconies and window boxes, gardens behind, and street trees and lamps
  on the pavement). A row of mid-rises stands *behind* the map, so it
  adds a skyline without hiding any district. Open sea with moored
  boats lies past the Hawaiian coast, and spruce forest with chalets lies
  beyond the Swiss valley.
- **Rooftop clutter** on the infill: condensers, skylights, vents, chimney
  pots, roof gardens, and water tanks on the mid-rises. Existing houses gain
  chimney pots, and flat roofs gain a condenser.
- **Traffic and crowds:** 42 cars instead of 5, including two more around the
  studio block, plus 192 pedestrians walking the infill pavements (some in
  couples) and two strollers in the studio's print yard.
- **Lived-in windows:** about one pane in five now shows a warm, lamp-lit
  room by day. All of them glow at night, as before.

The original districts, landmarks, palette, ink outlines and camera are
unchanged.

## Performance

| | Before | After |
|---|---|---|
| Draw calls / frame (desktop, incl. shadow pass) | 126 | 158 |
| Triangles / frame (incl. shadow pass) | 2.02M | 2.97M |
| JS per frame, desktop (median) | 5.2 ms | 2.0–3.1 ms |
| JS per frame, phone with 4× CPU throttle (median) | 6.3 ms | 7.2–8.0 ms |
| First draw after load (4× throttle) | 0.75–0.85 s | 0.81–0.83 s |
| Town chunk (gzip) | 198.4 KB | 202.5 KB |
| Reduced motion | one frame, then idle | one frame, then idle |

The frame loop is capped at 30 fps, as before; every run held 30 fps.
The two "after" values are separate runs of the same build. The raw numbers
are in `perf-before.json` and `perf-after.json`.

To keep this cheap:

- All new static scenery draws through its own `fill*` instanced batches.
  A batch that has any moving member re-uploads every matrix each frame, so
  the static infill stays out of those batches.
- After baking, static groups are detached from the scene graph, so the
  per-frame matrix walk visits only what moves. This is why desktop JS per
  frame dropped below the old baseline.
- Infill windows are single quads, and infill trees use a 20-triangle crown
  and a 6-sided trunk.

## Images

- `overview-light.jpg`, `overview-dark.jpg`: full-screen map, before and after
- `hero-desktop-light.jpg`, `hero-desktop-dark.jpg`, `hero-phone-light.jpg`,
  `hero-phone-dark.jpg`: the default hero framing, before and after
- `street-zoom-light.jpg`: one of the new streets, zoomed in (before shows
  bare paper at the same spot), plus `street-zoom-dark.jpg` at night
- `skyline-light.jpg`: the mid-rise row behind the vineyard and Florence
- `street-motion.webp`: about 6 s of the same street with walkers and traffic
