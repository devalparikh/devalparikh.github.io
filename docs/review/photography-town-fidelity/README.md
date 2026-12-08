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

The original districts, landmarks, palette and ink outlines are unchanged.

### Round 2: hero framing and posters

- **The hero opens wider.** The default camera pulls back 2× on landscape
  screens and 1.75× on portrait screens, so the page opens on the studio
  within its neighbourhood rather than on the shop row alone. On landscape
  screens it also aims about 4.5 units north of the studio, so the new terraces
  and the vineyard rise behind it while the sign stays in the middle of the
  frame. Portrait screens are too narrow for that offset and aim at the studio
  itself. Zooming in still reaches the old close-up (the zoom limit scales
  with the pull-back). Until the visitor moves the camera, a resize re-aims
  it, which also covers reduced motion, where the tour never runs. The camera
  angle, tour drift and full-screen view are unchanged.
- **Posters refreshed.** `public/img/town/{morning,night,overview-morning,overview-night}.webp`
  are the stills shown before WebGL starts and on devices without it. They
  were rendered from this production build at their original sizes
  (1360×544 and 1360×850), so the swap to the live scene no longer jumps
  from the old sparse town.
- **Generated manifests restored.** A local build had rewritten
  `src/content/photos.generated.json` and `previews.generated.json`. Both are
  back to `main` in their own commit.

## Performance

Headless Chrome on the production build. "Phone" is a 390×844 viewport with
the CPU throttled 4×. Each column is three runs interleaved with the other
builds; the raw numbers are in `perf-runs.json`.

| | Before (`main`) | Round 1 | Round 2 (wider hero) |
|---|---|---|---|
| Draw calls per frame, desktop | 126 | 158 | 175 |
| Triangles per frame (incl. shadow pass) | 2.02M | 2.97M | 2.99M |
| JS per frame, desktop (median) | 5.1–6.2 ms | 5.6–5.7 ms | 2.4–5.9 ms |
| JS per frame, phone (median) | 6.6–8.0 ms | 7.2–9.9 ms | 8.0–8.6 ms |
| First draw, phone | 0.72–0.79 s | 0.81–0.90 s | 0.80–0.88 s |
| Town chunk (gzip) | 198.4 KB | 202.5 KB | 202.6 KB |
| Reduced motion | one frame, then idle | same | same |

Every run held the existing 30 fps cap. The wider hero adds draw calls,
because more of the ordinary meshes (signs, ground) are in frame and so are
not culled. Triangles barely move, because the instanced batches are never
culled anyway. Phone cost is within round 1's range, so shadows on the outer
forest and sea are left on.

**Corrections to round 1.** The round 1 table gave desktop JS as 2.0–3.1 ms
and said it dropped below the baseline. Interleaved runs show those were low
outliers: all three builds sit around 5–6 ms on desktop. The round 1 report
also listed `test:notes` as "22/02"; the correct result is 22/22 passing.

To keep this cheap:

- All new static scenery draws through its own `fill*` instanced batches.
  A batch that has any moving member re-uploads every matrix each frame, so
  the static infill stays out of those batches.
- After baking, static groups are detached from the scene graph, so the
  per-frame matrix walk visits only what moves. This brought phone JS per
  frame back from 12.8 ms in an early version to the range above.
- Infill windows are single quads, and infill trees use a 20-triangle crown
  and a 6-sided trunk.

## Images

- `overview-light.jpg`, `overview-dark.jpg`: full-screen map, before and after
- `hero-desktop-light.jpg`, `hero-desktop-dark.jpg`, `hero-phone-light.jpg`,
  `hero-phone-dark.jpg`: the default hero framing, before (`main`) and after
  (round 2's wider camera)
- `street-zoom-light.jpg`: one of the new streets, zoomed in (before shows
  bare paper at the same spot), plus `street-zoom-dark.jpg` at night
- `skyline-light.jpg`: the mid-rise row behind the vineyard and Florence
- `street-motion.webp`: about 6 s of the same street with walkers and traffic
