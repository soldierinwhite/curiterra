# Making the world beautiful

> **Rounds 1 to 5 are built** (26 December 2026): room, light, lawn, sea and trees. Rounds 6 (homes and shores) and 7 (air and small life) are left.
> Sections 1 and 2 describe the world as it was *before*, and why it was changed. How it works now:
>
> - `gl.js` draws into a float picture with 2 or 4 samples, adds bloom and finishes with one curve. `GL.LEVELS` holds three levels, chosen by the
>   chip's name and lowered when frames are slow (`main.js`). Without float pictures the same shaders draw straight to the canvas (`DIRECT`).
> - `shaders.js` holds all light. What a surface is made of is a number on each corner (`g.of('leaf', ...)` in `models.js`).
> - Plants are made once in a few shapes (`KV.Build.KINDS`) and shown as copies of 12 numbers each. Grass is thinned out with distance.
> - Each island has a floor map (where people walk, where it is dark beside a wall) that both the ground and the grass read. The whole
>   archipelago has one map with the distance to the coast, which the sea reads for shallows and foam.
> - Look and measure with `python tools/shot.py` (`--time --chip low|high`). Let a built-in chip rest between runs: a hot one is a third slower.
>
> **Never read the shadow picture in a vertex shader.** It crashed the graphics driver here (context lost before the first frame) [measured].

A plan for whoever builds it. Target: a computer's browser, static files, plain WebGL2, no libraries. Tablets later. How sure each statement is:
**[read]** in the code, **[measured]** on 26 Dec 2026, **[guess]** to be tested. Our code was being changed while this was written (physics arrived),
so look things up by function name, not line number. The technique source is [mabamba](https://github.com/soldierinwhite/mabamba) (three.js). It aims
for realism; we do not. We take how it is made, never what it shows.

## 1. Where we are

One frame in `GL.frame` [read]: a 2048² shadow map, then models, sea, sky and glowing points straight to the canvas. Each shader applies its own
`tone()`. A model is loose triangles of 40 bytes per corner: place, normal, colour, sway.

Why it looks plain, most important first:
- **Bare ground.** `Build.ground` is a flat disc at height 1 with soft colour patches, and `decor` adds 16 tufts of 4 blades. In play the camera looks
  down about 36°, so lawn and sea fill the picture. Both are nearly empty.
- **Flat light.** The sun `[.55,.72,.42]` stands behind the camera in play and on the title, so we mostly see lit sides. The title paints a sun
  *ahead* of us (in `KFS`, fixed to the screen) while shadows fall towards it.
- **Things float.** There is no darkening where a wall, trunk or stone meets the grass. The shadow is the only contact.
- **Toy shapes.** `round` and `birch` are 5 balls, `pine` 3 cones, `cottage` boxes with a one-piece roof. One colour per part; the only surface detail
  is one noise (`uDet`), the same on grass, wall and rock.
- **The sea ignores the coast.** `WFS` measures distance to 28 circles, but coasts wobble, so foam rings miss the shore. Water is opaque: no visible
  sea bed, and it reflects only two fixed colours.
- **A seam at the horizon.** Sea and models go through `haze` and `tone`, the sky does not: grey-mauve sea meets peach sky.
- **Nothing shines.** Colours are cut off at 1 on the canvas, so a glowing key is just a paler key.

Time goes to the wrong places [measured; 1902×984, graphics-chip time in ms; one run on a busy computer, up to 42 on Intel, left out]:

| | GTX 1650 | Intel UHD 630 |
|---|---|---|
| Whole frame now (title, home) | 1.9–2.7 | 12–22 |
| Shadow pass / sea and sky alone | 0.5 / 0.8–1.0 | about 2 / 5.4–6.7 |
| **Saved** by skipping what is off screen | 0.5–0.7 | **3.3–7.2** |
| Added: float picture, 4 samples / 2 samples | 0.2–0.5 / 0.2 | 3.6–5.5 / 1.1–2.8 |
| Added: bloom from half size, 5 levels | 0.2–0.3 | 1.9–2.6 |
| Added: finishing pass / half-size contact shading, 10 taps, no blur | 0.1–0.4 / 0.3–0.4 | 1.3–1.6 / 1.2–1.8 |
| Added: 30,000 drawn grass blades (150,000 triangles) | 1.5–1.9 | 4.6–6.3 |

At home we send 226 models and 469,000 triangles; only 51 models and 186,000 triangles are in view. `frustum` in `world.js` is a circle of 125 units.
Two thirds of all corners are duplicates. One `bigflower` has 3,312 triangles, one `folk` 7,272.

## 2. What to take, best value first

**0. Make room (no visible change; do it first).**
- Done on 26 Dec 2026: bounding balls and the test against the picture and the light's box (`sides`, `sees` in `gl.js`). Left: indexes, packed corners,
  copies and lower `fine`.
- How: `GL.mesh` stores a bounding ball, merges equal corners into an index, and packs a corner into 24 bytes (place 3 floats; normal as 3 signed
  bytes plus material number; colour and sway as 4 bytes; 4 spare bytes for baked shade and leafiness). From 46 MB to about 12 MB. In `frame`, test
  each ball against the 6 planes of `vp`; for the shadow pass test against the light's box instead, or shadows of things just off screen vanish. Add
  `GL.many(mesh, data)`: `drawArraysInstanced` or `drawElementsInstanced` with place+size and turn, tint, seed per copy.
- Where: `gl.js`; `carpet`, flowers, trees in `decor`. Lower `fine` for `bigflower` and `folk`, or keep a coarse copy beyond 30 units.
- Risk: `tests.html#world` replaces `GL.mesh` with a stub and reads `hard`. Keep `mesh(geo)` as the one door and `Geo` free of GL.

**1. Light, colour and finish.** *Seen: warm side light, long soft shadows, clean bright colours, keys that truly glow.*
- Sun: try `[.78,.60,.18]`: from the right, slightly in front, so shadows cross the screen and gates facing us are not black. Put sun, sky, haze,
  shadow tint and exposure in one table, as mabamba's `palette.js` does by hour. One hour of the day is enough.
- Picture: draw into a multisampled `R11F_G11F_B10F` renderbuffer (needs `EXT_color_buffer_float`), `blitFramebuffer` to a texture, then one
  full-screen triangle to the canvas. Create the canvas with `antialias:false`. Remove `tone()` from every shader. `KFS` and `PFS` colours were chosen
  for the screen, so convert them to linear (`pow(c, 2.2)`).
- Finish: `c = scene + .08*bloom`; exposure; curve; `c *= mix(shadowTint, lightTint, smoothstep(.12,.72,luma))`; at most 12% vignette; encode; ±½/255
  noise against banding. Mabamba's AgX curve is made for film and greys our paint. Use a curve that leaves colours below about .76 alone (Khronos "PBR
  Neutral"), so gates still match their DOM signs.
- Bloom: 13-tap halving, tent-filter doubling, added together. Only light above 1.0 enters, so white walls stay crisp. Give keys and lanterns 2–3.
  Start at quarter size on small chips (about a quarter of the pixels, so about ¼ of the cost [guess]).
- Shadows: `frame` moves the light box in whole units, not whole texels, so edges should crawl as you walk [guess from the code]. Project its centre
  on the light's two axes and round to `68/2048`. Fade out over the last tenth of the box instead of `return 1.`
- Risk: no float support means the present direct path; keep it. The float picture costs Intel chips most: use 2 samples there.

**2. A lawn, and things that stand on it.** *Seen: soft swaying grass, trodden paths, dark contact under every wall and trunk.*
- Ground map: for each island draw one 256² RGBA8 texture on the graphics chip when it comes near (one quad, inputs: radius, coast, the `hard` list).
  R path, G contact shade, B moss and flower tint, A wetness by the shore. Contact shade from the solids the models already declare: `1 -
  .5*exp(-gap/.45)`, multiplied over the posts and walls. The ground shader reads it by local x, z.
- Grass: tufts of 3 blades, 3 triangles each, as copies. About 2,500 on an island and 6,000 at home, only where R is low. Height .15–.35, lower near
  paths. **Use the ground's normal and the ground's colour at the root**, slightly lighter tips: it then reads as a soft lawn, not as spikes. No grass
  shadows, but it receives them. Thin it out with distance by seed, as mabamba does.
- Where: a grass shader in `gl.js` (copy the `uWho` bending from `VS`, children part the grass as they walk), placing in `decor`.
- Cost: 54,000 triangles at home, so roughly +2 ms on Intel and +0.7 on the GTX [guess, scaled from the table].
- Risk: grass can hide shells, mushrooms, balls and flowers. Leave a bare ring of .6 around them and around the host.

**3. A sea that belongs to the shore.** *Seen: pale green shallows, granite going down into the water, foam hugging every bay.*
- Shore map: one 1024² RG8 texture for the whole archipelago (98 islands over about 590×630 units, so .6 units a texel). R = distance to the real
  coast, `(q-1.07)*r*coast(a)` with `q` as in `env.ground`; G = depth, from `Build.slope`, going on down to 4. It replaces the 28-circle loop, which
  costs Intel 0.4–1.9 ms.
- Waves: bake one 512² RGBA16F tile once: 48 waves with whole-number periods, slope in RG, slope² in B, soft noise in A, with mipmaps. Read it at four
  scales (2.3, 6.1, 19 and 71 units) drifting with the wind. It replaces the hash noise. B restores the roughness that mipmaps lose, so far water
  glitters softly instead of flickering. Calm near land: scale by `smoothstep(1.,8.,shore)`.
- Colour: `path = depth/max(V.y,.25)`, `tr = exp(-1.6*path)`, `F = .02+.98*(1-dot(n,V))^5`. Blend with `(ONE, SRC_ALPHA)`: colour = body and turquoise
  shallows `*(1-tr)` + sky `*F` + sun glint, alpha = `tr*(1-F)`. This is mabamba's light version: no copy of the picture needed. Clear the canvas to
  the deep-sea colour first. Keep our two drawn foam lines, now at .35 and 1.3 from the coast.
- Risk: the rock mesh ends at −1.6, so `tr` must be near 0 there. Water needs a colour distinct from blue packs and doors.

**4. Trees made of leaves.** *Seen: airy birches, layered spruces, crowns with light inside and a leafy edge.*
- Mabamba covers crowns with cut-out leaf cards. Its own contract warns that such overdraw is the biggest cost on built-in graphics. For a storybook,
  use **solid little leaves**: a dark inner ball with 140–220 folded leaves of 2 triangles, about the 900 a tree has now.
- The trick that matters is the light normal: `normalize(.55*(p-puff)/r + .8*(p-crown)/R + (0,.34,0))` plus a little noise, so hundreds of leaves
  shade as one soft mass. Bake shade into the colour: .4 low and inside, 1.1 at the top and outside.
- Sun through leaves: add `sun*b*vec3(1.25,1.15,.42)*(.16*clamp(.4-.6*N·L) + .42*pow(max(dot(-V,L),0),5))` where leafiness is set.
- Spruce: 6–7 drooping skirts with a jagged hem and light tips. Birch: bent trunk, thin limbs. Bend trunks along a curve; add `tube(points, radius)`
  and `loft` to `Geo`. Make 3–4 variants of each kind and place copies with different turn, size and tint.
- Risk: noisy crowns. Leaves should be .28–.42 wide. In play one unit is about 48 pixels at 720p, so smaller ones shimmer.

**5. Surfaces and better buildings.** *Seen: painted boards, tiled roofs, lichen on granite, warm windows.*
- Bake a `TEXTURE_2D_ARRAY`, 512², about 6 layers, once at start: boards, roof, granite, bark, plaster, cloth. RGB = change of colour around mid grey,
  so paint still comes from the model; A = height for a small bump. The noise must repeat: wrap its grid with `mod`. Boards are noise stretched 24:2,
  52:4 and 110:9; granite is cell noise plus spots. Mipmaps, anisotropy 8.
- No texture coordinates needed: project along the largest axis of the *model's* normal, at the *model's* place, so nothing swims when it moves. The
  material number picks the layer; 0 = plain, for animals, gates, keys and toys.
- Shape beats texture: roofs with thickness and overhang, boards, frames, steps, porch, chimney, cut or rounded corners that catch light. Skip any
  detail under .04 units: it is less than 2 pixels.
- Risk: footprints. Keep `wall` and `solid` in step with the new shape and leave doors where `W.tap` expects them.

**6. Air, sky and small life.** *Seen: depth between islands, slow clouds, smoke from chimneys, butterflies.*
- One `hazeColor(direction)` used by sky, sea and models closes the seam: `mix(horizon, glow, .34c²+.42c⁸+.24c²⁴)`, `c = max(dot(dir,sun),0)`. Amount
  `1-exp(-density*path)`, thicker near the water (exponential in height). In play things are 15–45 units away, so keep it light.
- Sky: bake once into a 1024×256 float panorama (across = compass, up = √height, more pixels near the horizon), soft painted clouds and a sun where
  the light comes from. Play and wide-screen quests do not show the sky at all, only the title does. Mabamba's marched clouds are not worth it here.
  Add 2–3 low bluish island silhouettes at the horizon.
- Life: smoke, pollen, butterflies, gulls moved entirely in the vertex shader from one seed each. Cheap [guess], and very alive.
- Risk: haze must never look like the white mist that means "locked". Keep that mist whiter, lower and only on its island.

**7. Only if there is time left.** Half-size contact shading (needs a blur, and must skip the dotted window that opens around the player). A mirrored
view of the world in the sea on the *title only*: in play, water reflects 3% at the middle of the picture and 22% at the top.

**Leave out:** blurred backgrounds (children need everything sharp), automatic exposure, light shafts, film grain, three.js-style environment maps,
photographed far trees (our islands are too few and too near), a water simulation.

## 3. Our own look

A Nordic archipelago in a picture book, late on a summer afternoon that never quite ends.
- **Shapes:** round, a little crooked, generous. No thin spikes, no perfect circles or straight lines in nature. Big, medium, small on each island.
- **Land:** warm pink-grey granite in smooth slabs worn by ice, with cracks, orange and pale lichen, and a dark band at the water line. Shores
  alternate: slab, pebble beach, reeds, a small jetty with a rowing boat. Heather, thrift and blueberry between stones.
- **Buildings:** Falu red, ochre and white with white corners; tiled, tar-black or grass-covered roofs; boathouses on posts; light in windows.
- **Trees:** birch, wind-bent pine, spruce, rowan with berries. The key tree is an old oak, the largest and most detailed thing in the world.
- **Each archipelago keeps its own palette** (`regions.js`), so a child knows where they are by colour alone.
- **Readability comes first.** Nature is mid-bright and moderately coloured. Full colour, near-white and glow belong to gates, keys, signs, hosts and
  Lysa. Gates stay plain, flat paint without texture, on trodden ground with nothing tall within 2 units. Locked means mist.
- **Calm:** wind and water move slowly; nothing blinks. During a quest the world behind the host is quieter than the puzzle.

## 4. Build order

Before round 1, make a way to look: a page `shots.html` and `tools/shot.py` with six fixed views, saved before and after every round: `title`, `home`,
`island` (`num.more`), `far` (a bridge with locked islands behind), `quest`, `shapes` (a pale `shapes` island). A scratch version of this worked: load
`index.html`, build a fresh `KV.Engine`, pretend the first 24 ideas are won, call `W.frame(1/30)` 90 times, then headless Chrome with `--screenshot
--virtual-time-budget=9000`. Chip time: `EXT_disjoint_timer_query_webgl2` without the virtual clock. On this computer `--force_low_power_gpu` picks
the Intel chip and `--force_high_performance_gpu` the GTX, so both ends can be tested here. Take several runs and compare low values: Intel times
varied by half between runs.

| Round | Contents | Done when |
|---|---|---|
| 1 Room | item 0 | pictures look the same as before; Intel at least 3 ms faster at `title` and `home` |
| 2 Light | item 1, and `hazeColor` from item 6 | no seam at the horizon; title shadows agree with the sun; keys glow, walls do not; pack colours match the signs |
| 3 Lawn | item 2 | every trunk, wall and stone sits on the ground; shells easy to spot; walking parts the grass |
| 4 Sea | item 3 | foam follows bays in `island`; rock visible under water; no shimmer in a 10-second walk |
| 5 Trees | item 4 | crowns read as trees at 320×180; not more triangles in view than after round 1 plus the lawn |
| 6 Homes and shores | item 5, shore types from section 3 | `#world` test passes with the new footprints; doors and gates still work by tapping |
| 7 Air | rest of item 6; then item 7 if time allows | title is worth a poster; frame time within budget |

Every round, before it is handed over:
1. All parts of `tests.html`, `python build.py`, and the file in `dist/` played for a minute. New files go in `index.html` and `tests.html`.
2. The six views on both chips, no console errors. **Budget at 1080p [our goal]: GTX 1650 under 6 ms; Intel UHD 630 under 16 ms at the low setting.**
3. The squint test: shrink each view to 320×180, then make it grey. Gate, key, host, player and path must still be found at once.

Settings: three levels in one table (`samples`, `bloom size`, `grass share`, `shadow size`, `resolution cap`), chosen by chip name and corrected by
the slow-frame counter in `main.js`, which today only lowers resolution. Allow `?q=0..2` by hand. Drop grass and bloom before sharpness.

Open questions: exact sun angle, sea colours and curve must be judged by eye on the six views; the numbers here are starting points. Replace each
[guess] by a measurement as rounds are finished. Shader start-up time was not measured.
