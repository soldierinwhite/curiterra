# One world, many places

How a new region or world stays part of the same game and is still worth the journey. The kit lives in `src/regions.js`, `src/models.js`,
`src/shaders.js` and `src/style.css`; this page says how to use it.

## What is the same everywhere

A child who has learned one place can play in every other. These come from the kit, and a region cannot change them:

| | Where |
|---|---|
| Light, sky, water, grass that moves, shadows, mist over what is still locked | `shaders.js`, `gl.js` |
| Bridges, gates with key holes, keys, the host who waits on every island, shells, a ball to kick, Lysa and her lights | `models.js`, `world.js` |
| How to walk, tap, answer, listen again, watch a lesson, go home | `play.js`, `world.js`, `main.js` |
| Buttons, cards, letters, sizes and the few colours of the frame around the game | the variables at the top of `style.css` |
| Instruments, sound effects and how a tune is built | `music.js`, `sound.js` |
| Rules: no locked skills, nothing has to be read, mistakes cost nothing, nothing is sent by itself | `AGENTS.md`, guarded by the tests |

## What a region chooses

A recipe of about eight lines, no code. Copy the one that is closest and change it:

```js
KV.region('desert', { grass: ['#d9b36a', '#e3c27d'], rock: ['#d08a5e', '#b06f49', '#8d583c'], path: '#f0dcb0',
  own: 'baobab', tunes: ['dusk', 'path'], plan: [
    [2, 'baobab', { at: [.55, .75], gap: 1.6 }], [4, 'stone', { size: [.4, .9], at: [.5, .9], gap: .7 }],
    [6, 'daisy', { colours: ['#ff9b54', '#ffcf45'], each: 7 }]] });
```

Then `biome: 'desert'` on the pack. `python tools/shot.py out/x --views island:my.id` shows the island called `my.id`.

- **Colours.** Two greens (or sands) close to each other, three shades of one rock, and a path lighter than the grass. The pack's `colour` is for
  gates, signs and keys: it must stand out against the grass, and white text must be readable on it.
- **Plan.** 5 to 8 lines: something tall, something low, a stone, two kinds of flowers in patches. Flowers grow in company. Leave air:
  the island needs room for its host, a wonder and people walking.
- **Tunes.** Two that suit the place. The game plays them a little more often there, never the same twice in a row.

## What is worth the journey

Every region has one thing that is found nowhere else: `own`. Heather in the skerries, mushrooms to bounce on in the birch forest, building blocks on
the shapes, a beehive in the meadow, a telephone box in English Bay. The tests check that each region has one and that nobody else uses it. Good ones
can be touched, or belong to what is taught there. It is a small model in `models.js`: a dozen lines, with `g.solid` or `g.spring` to say what it does.

A world of its own may also have its own light (`light: { sun, disc }`, see `KV.LOOK`): early morning, for example. One surprise at each level is
enough: the island's wonder when the key is won, the region's `own`, the world's light. More than that and it stops being one place.

## Another world

```js
KV.world({ id: 'past', name: 'Long ago', door: 'hist.day', needs: ['num.digit10', 'log.pattern'] });      // a balloon waits on that island
KV.pack({ id: 'rome', world: 'past', biome: 'desert', ... });                              // and this lies over there
```

The keys a journey asks for are master keys (`master` on the island), so that whoever knows how to learn can make a start almost anywhere. If a journey truly
rests on something else, say why: `because: 'You must know ... to understand ...'`. Reading belongs on the islands over there that show text
(`needs: ['read.words']`), not on the journey: then only those wait in a language without a reading path.

- `needs` are the keys of the journey. Every gate over there can also ask for keys from any world.
- An island with `key: 'read.sentences'` gives a key that already exists, so reading can be learned with letters or with history. Whoever
  has it has it everywhere, and progress is saved under the key, not under the island.
- What is known, hats and shells come along. Lysa's lights lead across worlds, by way of the balloon.
- Still to build when the first world comes: a landing place that looks different from home, and a map that shows several worlds.

## New ways to answer, and services such as AI

They plug in at one place each, so that they look and behave alike in every region:

- **A way to answer:** `KV.TOOLS` (with the key that gives it) and one widget in `KV.UI`. No region has an input of its own.
- **Anything that reaches the internet:** `KV.service({ id, name, about, ready, cannot })`. The grown-ups' page then shows a switch and says in plain
  words what is sent. It is off from the start, and code asks `KV.may(id)` before every use. The game must be complete without it.
