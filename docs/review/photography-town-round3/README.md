# Studio Deval · town review, round 3

[Main at 91733a0f](https://github.com/devalparikh/devalparikh.github.io/commit/91733a0f571ce04b110c17c1459a05fb958e6074) is on the left in each pair. The right side shows [the implementation at ebed9a18](https://github.com/devalparikh/devalparikh.github.io/commit/ebed9a18df0cb7e5c1799835fc5af28dfe19b74d). The stills use the two production exports in Chrome at 1440 × 900 (2×) and 390 × 844 (3×, touch). WebGL caps both at 1.75×. The hero is the actual page opening. Detail views use the fullscreen canvas with the same camera pose on each side and the animation clock held at zero. A local capture hook exposed the camera for those stills only. Files are scaled down for review.

## What to look for

- **Wheels.** The cleanup after instancing kept each moving root but detached its unmarked descendants. The wheel matrices stayed at their construction positions as the chassis drove away. Cleanup now keeps the hierarchy below each moving root, including the tram bogie, the utility vehicles and the hubs on the detailed cars.
- **DC.** The person in the Reflecting Pool was the vineyard station wagon's passenger. The passenger's body parts stayed at world zero while their parent went to the stop. The same hierarchy fix puts them at the car. The pool also has stone coping, ripples and a wider path at the photographer's walking height.
- **Places.** These are compressed streetscapes. The Capitol shares a block with the Lincoln Memorial, the Seine splits around Notre-Dame, and the campanile looks over patterned paving beside the gondola. Florence gets a second piazza, Lucerne a covered river crossing, and the Kona marina a lava point with thatched roofs.
- **People.** Articulated figures can turn, sit and work with their hands again. A tapered silhouette replaces the octagonal shirt. The simpler sidewalk figures now have arms, shoes, hair and faces. Their reverse route used a different perimeter for wrapping and for movement, producing a jump each lap.
- **Overall.** The camera starts slightly closer to the studio and its rooftop lettering has more contrast. The four day and night fallback prints have been refreshed. The hero still yields vertical scrolling to the page.

## Smoothness

Cars and walkers follow straight sections connected by tangent arcs so they keep their speed through turns. Idle animation targets 30 Hz with a running deadline. Camera input can draw immediately. The renderer skips routes and instances beyond the camera and a margin for cast shadows. When a lot returns to view, its actors take their current poses from the shared clock. Each material's moving instances occupy the front of the buffer, so steady frames can upload just that range.

**Neither build reached the 30 fps target on this software renderer.** The revised hero submitted 60% fewer triangles on desktop and 76% fewer on the simulated phone. Median draw intervals fell in each pair. The desktop callback p95 worsened from 96.1 to 110.8 ms. Heavy, varying CPU contention on the VM makes the magnitude of the timing differences unreliable. Physical iPhone performance remains unverified.

| View | Build | Draw interval ms, median / p95 | Callback ms, median / p95 | Calls | Triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Desktop | main | 6,948.5 / 12,585.9 | 19.8 / 96.1 | 175 | 2,985,310 |
| Desktop | Round 3 | 4,457.4 / 7,845.4 | 16.2 / 110.8 | 141 | 1,206,010 |
| Phone | main | 1,689.5 / 6,195.6 | 30.6 / 84.3 | 161 | 2,961,690 |
| Phone | Round 3 | 788.6 / 2,919.2 | 24.7 / 79.6 | 114 | 712,164 |

Median draw intervals in each round, in milliseconds, show how much the host load varied.

| View | Build | First | Second | Third |
| --- | --- | ---: | ---: | ---: |
| Desktop | main | 6,084.8 | 8,172.4 | 7,164.8 |
| Desktop | Round 3 | 5,659.0 | 4,078.0 | 1,850.9 |
| Phone | main | 1,767.4 | 3,633.7 | 980.2 |
| Phone | Round 3 | 769.4 | 2,560.9 | 576.9 |

The lazy town chunk grew from 202,508 to 206,641 bytes with gzip. The morning hero poster shrank from 119,954 to 103,192 bytes. Review images stay outside the exported site.

**How to read the measurements.** Chrome 151 on this Linux VM used ANGLE SwiftShader for WebGL. The phone preset adds touch, mobile layout and 4× CPU throttling. Both builds used the default daytime hero with motion enabled, no input, separate fresh contexts, local export files and no capture hook. For each viewport the three rounds ran main → round 3, round 3 → main, then main → round 3. Each run recorded 16 draws. The table pools 12 samples per run after four warm-up draws, 36 per build and viewport. P95 uses nearest rank. Draw counts and triangle counts are medians. The benchmark process ended after saving 11 runs. A fresh Chrome process completed the final round 3 phone sample with the same settings.

- **Interval** measures elapsed time between the starts of consecutive animation callbacks that issued WebGL draws, including time waiting for the browser to schedule the next frame.
- **Callback** measures wall time inside that callback, including JS and WebGL submission. This can include driver waits and excludes asynchronous GPU work. The interval column captures the cadence of draws.
- The [raw observations](perf-runs.json) are in execution order. Each draw stores `[start ms since navigation, callback ms, draw calls, triangles]`. The counts include the shadow pass. Time values are rounded to 0.1 ms.

## Checks

The production export, lint, typecheck, and 76 tests passed (9 map, 6 navigation, 22 notes, 33 writing, 6 exported writing). Tests exercise nested wheel and passenger transforms after pruning, static colours and positions across culling, and speed and heading on both sides of route joins. With reduced motion enabled the desktop hero issued zero further draws over an 850 ms idle sample after startup. Keyboard zoom, Home, fullscreen entry and exit, and day/night changes worked.

On a physical iPhone, check the sign at first paint, page scroll over the hero, and a pinch, pan and twist from the studio to the far blocks. Watch for dropped frames or scenery appearing late during a quick change of direction.

## Before and after

### Georgetown · opening view

![Studio Deval above the shop row before and after on desktop](hero-desktop.webp)

![Studio Deval above the shop row before and after on phone](hero-phone.webp)

### Traffic · Kona shoreline

![The black Jeep and its two visible wheels before and after on desktop](wheels-desktop.webp)

![The black Jeep and its two visible wheels before and after on phone](wheels-phone.webp)

### DC · Reflecting Pool

![The passenger in the pool on main and the clear water in round 3 before and after on desktop](water-desktop.webp)

![The passenger in the pool on main and the clear water in round 3 before and after on phone](water-phone.webp)

### Georgetown · print yard

![The printers and shoppers facing their work and their routes before and after on desktop](people-desktop.webp)

![The printers and shoppers facing their work and their routes before and after on phone](people-phone.webp)

### Terrace · sidewalk

![Pedestrians with shoes and articulated arms before and after on desktop](street-desktop.webp)

![Pedestrians with shoes and articulated arms before and after on phone](street-phone.webp)

### Washington · National Mall

![The Capitol, the Lincoln Memorial and the Washington Monument before and after on desktop](dc-desktop.webp)

![The Capitol, the Lincoln Memorial and the Washington Monument before and after on phone](dc-phone.webp)

### Paris · Île de la Cité

![Notre-Dame with its rose window, paired towers and flying buttresses before and after on desktop](paris-desktop.webp)

![Notre-Dame with its rose window, paired towers and flying buttresses before and after on phone](paris-phone.webp)

### Venice · Piazza San Marco

![The brick campanile, paving bands and domes of St Mark’s before and after on desktop](venice-desktop.webp)

![The brick campanile, paving bands and domes of St Mark’s before and after on phone](venice-phone.webp)

### Florence · Piazza della Signoria

![Palazzo Vecchio by the market and Duomo before and after on desktop](florence-desktop.webp)

![Palazzo Vecchio by the market and Duomo before and after on phone](florence-phone.webp)

### Lucerne · Reuss

![Chapel Bridge and the octagonal Water Tower beside the railway before and after on desktop](swiss-desktop.webp)

![Chapel Bridge and the octagonal Water Tower beside the railway before and after on phone](swiss-phone.webp)

### Kailua-Kona · Kamakahonu

![The thatched hale of Ahuʻena on a basalt point before and after on desktop](kona-desktop.webp)

![The thatched hale of Ahuʻena on a basalt point before and after on phone](kona-phone.webp)
