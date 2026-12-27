# How Curiterra is built to grow

The game should be able to grow from 55 playable ideas to thousands, in any language, with parts made by many people, without
breaking what a child has already earned. This page says which promises hold, where new things plug in, and what we do when each
expansion starts. How to add an island, a lesson or a language is in [AGENTS.md](../AGENTS.md).

## Promises that never break

After the first release these are settled. Tests guard each of them (`tests.html#saves`, `#graph`, `#hidden`).

| Promise | How it is kept |
|---|---|
| A key is never lost | Progress is stored under the key, which has the id of its own island. An id is permanent. A renamed, split or joined island lists its old ids in `was`, and the keys move along |
| Every old save opens | All saves and backups pass through `KV.Engine.open`, which checks them, upgrades them step by step (`V`, `UP`) and never crashes |
| Children find their way | Released islands keep their place (`src/places.js`). A new island takes the first free spot and moves nobody |
| What grew stays | The wonder on an island follows from the island's own id, not from its place in a list |
| No locked skill is needed | Needs may name a role, such as `read.sentences`. Where a language has no island for it yet, the idea waits in the mist |
| Nothing leaves the device by itself | Everything that could send something asks `KV.may(kind)` first. It is off until a grown-up allows it on that device |
| The game stays free | Code under GPL-3.0-or-later. Material from elsewhere carries `from: { by, licence, source }`, and only listed licences are accepted. Computer voices are the one exception, beside the game with a notice of their own (`src/voice/NOTICE.md`) |

## The layers

Knowledge, the learner and the world rules know nothing about the screen. That is what lets us test them alone, and replace the
drawing or the learning model without touching the rest.

1. **Knowledge** (`packs/`, `locales/`, `words.js`, `lessons/`): plain data that registers itself. It never mentions the screen.
2. **Learner** (`engine.js`): what somebody knows and what comes next. No screen, no storage, and the clock is passed in.
3. **Puzzles** (`generators.js` makes a task, `play.js` shows it). A task is plain data; it gives the learner layer `ok`, `guess` and `why`.
4. **World rules** (`physics.js`, and the walking in `world.js`): works with `env = { inside, edge, solids, ground }`.
5. **Drawing** (`gl.js`, `shaders.js`, `models.js`, `regions.js`): `GL.frame` takes a list of things to draw.
6. **Flow and people** (`main.js`, `map.js`, `adult.js`, `sound.js`): profiles, screens, voice.

## Where new things plug in

| New thing | Goes in | Shared files to touch |
|---|---|---|
| Island, subject | `KV.pack`, `KV.extend` | the script lists in `index.html`, `tests.html`, `lessons.html` and `record.html` |
| Lesson | `film(id, v => [...])` | the same |
| Puzzle type | `KV.puzzleType(name, fn, { makes, tool })`, and `KV.UI[name]` for a new kind of task | `index.html`, `tests.html` |
| Way of answering | `KV.TOOLS`, with the role or island that gives it | `generators.js` |
| Language | `python build.py --new de` | the script lists |
| Reading path for a language | its own pack with `langs`, and `is: 'read.letters'` and so on | none |
| Human voice | one file per island and language, fetched when the lesson opens | none (`build.py --voice` writes the index) |
| Region (how an archipelago looks) | `KV.region`, a recipe; see [DESIGN.md](DESIGN.md) | `regions.js` |
| Master key | `master` on the island, one of `KV.STRANDS`; a new strand needs a sentence in `SKILL` in `play.js` | none |
| World of its own | `KV.world`, and `world` on its packs | none |
| Another place to earn a key | `key: 'its.id'` on an island | none |
| Tune | `KV.Music.TUNES`; `tests.html#tunes` checks the craft | `music.js` |
| Something that reaches the internet | `KV.service`; the grown-ups' page makes the switch | none |
| Scenery | a model with `g.solid`, `g.wall` or `g.spring` | `models.js` |

## What we do when each expansion starts

We build these when they are needed and not before. Each has a known first step.

**More reading, writing and comprehension**
- Let an island say what it teaches: `teaches: { letters: 'SATPIN' }`. The test for locked skills then works for every language, not only Swedish.
- Afrikaans and English get their own reading paths, in the order that suits those languages, made with a teacher.
- Writing by hand builds on the tracing widget. Free writing is a step with many good answers (next point).

**Kindness, social skills and virtues**
- Add `open: true` on a step for tasks with many good answers. Taking part counts; no answer is marked as the one a good person gives.
- Teach noticing, taking another's view and making things right again. An island can already have a version per culture with `langs` and `not`.
- Let a family hide a subject.

**Listening and research**
- Listening is a puzzle type with sound from `KV.Sound.say`, or a recording with its source in `from`.
- Knowledge that may change gets a date and a source beside it. A list of old dates tells us what to check before a release.

**Teenagers and adults**
- Placement already reaches as far as the islands that can be played. Add ages 11 to 17 to the first question, more questions for adults, and adult learners to the simulated classes.
- A new subject may say `near: 'nat.matter'`, which decides where its bridge starts. The home island has room for about eight bridges per ring.

**An AI teacher**
- One file, `teacher.js`, with one function that builds everything that is sent: language, age band, the idea, the question and what was tried. Never a name, a history or an id.
- Behind `KV.may('teacher')`. A family's key lives in the device settings, so no backup can hold it. The grown-ups' page shows exactly what was last sent.
- It only gives extra hints. The game is complete without it. A key paid for by a sponsor needs a small server and is a separate decision.

**More languages**
- Word forms by reference: puzzles pass `'katt.s'` as lessons already do, so that languages with cases can ask for the form they need.
- A command that rewords an English sentence and carries its translations along. Until then: never edit an English sentence that has translations by hand.
- Scripts written right to left: sums and maps already stay left to right. Test the whole game with a mirrored made-up language before the first one.
- Load only the chosen language (see "Loading in parts"). A language is about 115 KB for 55 islands.

**Hundreds of islands**
- Split making an island's shape from sending it to the graphics card, and free islands far away. Plants are drawn as copies already.
- Large branches become worlds of their own (next point), so that no single map has to hold everything.
- Gather many keys in the tree and flowers at home into larger ones, from about 160 keys.

**Loading in parts** (asked for by the owner on 26 December 2026; not built)

Today everything is fetched at the start: 0.8 MB, 0.3 MB packed. That is fine for 55 islands. An island costs about 5 KB in one language (its place in the
tree, its lesson, its texts), so 5,000 islands would be about 25 MB and must not all be loaded. The knowledge tree is big, the engine is not: 0.5 MB
whatever we add.

| Part | Holds | Loaded |
|---|---|---|
| **The map** | id, name, icon, age, needs, area, world, `master`, version of its package. No steps, lessons or texts. About 0.2 KB an island | always; paths, gates, the guide and placement need the whole tree |
| **A region package** | steps, puzzle types of its own, lessons, texts in one language, its recipe and models | when somebody comes near; the neighbours are fetched ahead |
| **Voices, film** | one file an island and language | when the lesson opens (built already for voices) |
| **The engine** | rules, puzzles, drawing, sound | always |

- One door for all loading: `KV.need(package)` returns a promise. In a browser it fetches, in an app it reads from the disk first and downloads what is missing. No other code
  knows where files come from, so the web, Windows, Mac and phones share everything else.
- A package says its version, size, licence and a checksum. It is only data and puzzle types that passed our tests; a package that fails its check is not opened.
- What must work with a region that is not loaded: reviews (a due key may belong to a region far away: fetch before Lysa suggests it, otherwise suggest another), saved games
  (they hold ids only), the grown-ups' page, gates, and `below`/`above` in the engine, which come from the map.
- What is far away is let go again: its shapes on the graphics card first, then its lessons. Keep the regions visited last for playing offline.
- An app ships with the engine, the map and the first region, and fetches the rest when somebody travels there. A family can also choose "bring everything" before a journey.
- Budget to test against: first picture within 0.5 MB packed, a region within 0.3 MB packed without voices, and no more memory with 5,000 islands than with 500.
- **First step, when the next region is built:** split `KV.pack` into the map part and the rest with `build.py`, so that authors still write one file. Second: load only the
  chosen language. Third: regions on demand. A test with a made-up tree of 5,000 islands comes first of all and shows what gets slow.

**Several worlds** (the structure is there and tested on a made-up world, `tests.html#worlds`; no world is built)
- What exists: each world has its own layout and map, a journey by balloon with keys it needs, gates that ask for keys from anywhere, one key
  that can be earned in several places, and lights that lead across worlds. Old saves open unchanged: a player without a world is at home.
- The keys of the journey are added to every island over there, so the ordinary rules decide what is open, what is suggested and what is a detour.
- First steps with the first real world: a landing place of its own instead of a second home, a map that shows all worlds, and loading a world's
  files only when somebody travels there.
- When a key has two places, one of them is its home and gives it its id. Never move the home.

**Accounts and storage:** see [ACCOUNTS.md](ACCOUNTS.md).

**Installing, and playing offline**
- Publish through a GitHub Action that runs the tests and gives every file a version in its address. Only then add a service worker, or old and new files could mix.
- An installed game on an iPad has its own storage. Ask the family to move over with a backup file.

**Faster languages (Rust, C++)**
- Walking and balls cost about 0.2 ms per frame, so there is nothing to win there today. The time goes to the graphics card and to making islands.
- When a measurement asks for it, `physics.js` and the shape making are the parts to move first. Both have a small, plain interface.

## Decisions that are still open

- **The web address.** Saved games belong to the address they were made at. If families start at one address and we move to another, they have to move each player with a backup file.
- **Who approves** facts, teaching and each language. The place to record it is ready: `from: { checked: [...] }`.
