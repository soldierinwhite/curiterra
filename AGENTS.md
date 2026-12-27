# Building Curiterra

For people and AI agents who add to the game. Everything is plain JavaScript under one global, `KV`, with no
dependencies and no build step while developing.

## Run, check, bundle

| What | How |
|---|---|
| Play | open `index.html`, or `python -m http.server 8417` and visit `http://localhost:8417` |
| Tests | open `tests.html` (add `#graph`, `#hidden`, `#puzzles`, `#extra`, `#texts`, `#lessons`, `#saves`, `#merge`, `#masters`, `#tunes`, `#worlds`, `#world` or `#learners` for one part; `#world,sv` for one language) |
| Verifiers | open `verify.html` (`#answers,sv`, `#help`, `#wrong`, `#visits`, `#visits,hands`, `#stage`, `#laws`, `#laws,dust` for one part) |
| Look at every puzzle as a sheet of pictures | `verify/sheet.html#sv,0` |
| Missing translations | `python build.py --check` |
| One-file game | `python build.py` writes `dist/curiterra.html` |
| Look at one puzzle | in the browser console: `KV.Play.preview('num.add5', 0)` |
| See all lessons as pictures | open `lessons.html` (`#num.add5` for one, `#num,af` for a group in Afrikaans) |
| Photograph the world, or time it | `python tools/shot.py out/x --views home,island,near` (`--time --chip low` for a weak graphics chip) |
| See any exercise in the world | `python tools/shot.py out/x --views task:num.add5/2/7` (the third step, seed 7; `/7/3` after three touches by Lysa) |
| Compare the stage with the panel, on five sizes of screen | `verify.html#stage` (`#stage,same,pick`, `#stage,seen,390x800`), let fingers slide (`#stage,hands`) and turn the screen (`#stage,turn`); needs WebGL |
| Make and check the recorded films | `python tools/voice.py films --lang sv`, then `hear`, `mend` and `pack --use`, then `python build.py --voice` |
| Samples of computer voices | `python tools/voice.py samples`, or a whole scene: `scene --lang sv` (the key stays on the computer of whoever pays) |
| Play the 3D exercise with a mouse, and hear what goes wrong | `python tools/shot.py out/x --views stage:num.count5` (`--size 390x800` for a phone) |
| Hear the tunes | `tools/music.html` |
| Tables of all keys and areas | `python tools/tables.py` writes `data/keys.json` (run it after changing a pack) |
| Redraw the letters | `python tools/font.py` (needs numpy) after changing a stroke in it |
| Let the computer play | load `autoplay.js` in the console, then `autoplay.quest('num.add5', .9)` |

Run all thirteen test parts and `verify.html` before you hand anything over. Why things are built as they are, and what comes next: `docs/ARCHITECTURE.md`.

## Rules that must hold

1. **No locked skills.** A puzzle may only need what its own island teaches or what an earlier key taught: numerals,
   amounts, letters, signs, arrows, hearing first sounds. `tests.html#hidden` enforces this. If you introduce a new
   symbol, add it to the table there.
2. **Ways of answering are earned.** Tapping, listening, sorting, drumming and tracing are free. Number pads, number
   lines, letter tiles and arrows are listed in `KV.TOOLS` with the key they need. New input tools go there too.
   Voice is an extra way in: a misheard answer is never a mistake, and there is no microphone when the instruction
   already says the answer.
3. **Nothing has to be read** before the reading keys. Every instruction is spoken by itself; pictures carry the meaning. Words that would give the answer away are
   not shown (`hide`), but when nobody can hear them they are. A new way of answering is shown by Lysa the first time. `verify.html#visits` enforces this.
4. **A key is earned by making or doing**, not only by recognising. Give each island at least one step from `MAKES`
   in `generators.js`, or `typed: true`.
5. **Mistakes cost nothing.** No timers, lives, lost keys or streaks. Rewards follow learning. Repeated mistakes can make a key dusty (`dusty` in `engine.js`):
   it is still held, doors already used stay open, and a few right answers make it shine.
6. **Children's data stays on the device.** No analytics, accounts or outside requests. Anything that could send something
   asks `KV.may(kind)` first. It is off until a grown-up allows it on that device: online voices, spoken answers. If saves are ever stored elsewhere, they
   are locked on the device first with a key that no server gets (`docs/ACCOUNTS.md`).
7. **Island ids are permanent.** Children's keys are stored under them. Never rename one or use it for another idea. If you
   must rename, split or join islands, list the old ids: `was: ['num.times']`. The keys then move along.
8. **Secular and scientific.** Facts rest on evidence and can name their source; what is uncertain or disputed is said to be so. Religions and
   beliefs are taught as history and culture (what people believe and do, and where), never as truth and never mocked. Values such as kindness
   and fairness are practised and reasoned about, not justified by a belief.
9. **Learning to learn comes first.** The greatest barrier is knowing how to learn, not what to learn. Reading, writing, numeracy, logic, critical
   thinking (finding out, and judging which sources to trust) and social and civic skills are *master keys*: they help in every world. They are
   valued above other keys, and getting better at them is rewarded extra, not only winning them the first time. Whoever holds them should be able to
   make a start in most worlds, so let the journey to a new world rest on master keys wherever that is honest, not on a long chain in one subject.
   The extra reward still follows learning (rule 5): never for time spent, speed or being better than somebody else.
10. **Hands as well as heads.** Practical skills are full branches of the tree, not extras: arts, crafts, repairs, carpentry, plumbing, electrical work,
   building. Such a key is earned by really doing the work away from the screen. The game teaches, plans and checks understanding, and says honestly what
   it has not seen. Nothing with a real risk (mains electricity, power tools, heights, gas, load-bearing work) is released before a qualified person in
   that country has checked it, and what the law reserves for licensed people is taught as knowledge, never as something to do yourself.

## Map of the code

| File | Job |
|---|---|
| `src/core.js` | registry: packs, languages, `KV.t`, `KV.load(lang)` builds and checks the graph |
| `src/words.js`, `src/locales/*.js` | picture words; everything that differs between languages |
| `src/packs/*.js` | the knowledge itself. `atlas.js` holds islands that are charted but not built |
| `src/generators.js` | puzzle generators, `KV.puzzle`, `KV.TOOLS` |
| `src/puzzles/*.js` | puzzle types in files of their own; `steps.js` holds the smaller steps for whoever gets stuck |
| `src/engine.js` | what the learner knows, what comes next, placement, detours, review |
| `src/play.js`, `src/visuals.js`, `src/glyphs.js` | puzzles you touch, their pictures, strokes for tracing |
| `src/stage.js`, `src/stage/*.js` | the stage: exercises played in the world itself with solid things. The first holds what all share (place, camera, pieces, carrying), `stage/kit.js` pieces of models that several kinds use, and each kind has a file of its own |
| `src/solid.js`, `src/looks.js`, `src/things.js` | what stands on the stage: any picture, letter or shape cut out as a solid piece; the plain descriptions of `visuals.js` as solid things; and the real models |
| `src/hands.js`, `src/puzzles/pointer.js`, `src/packs/dator.js` | using a computer: pointing, dragging, scrolling |
| `src/film.js`, `src/lessons/*.js` | spoken lessons with moving pictures |
| `src/places.js`, `src/voices.js` | made by tools: where released islands lie, and which recordings exist |
| `src/physics.js` | what is solid, what rolls, how to walk around things; plain numbers, no drawing |
| `src/gl.js`, `src/shaders.js` | renderer, and what light does: water, grass, sky |
| `src/regions.js`, `src/models.js`, `src/world.js` | how each region looks, the models, the living map (laid out from the graph) |
| `src/music.js` | the tunes and who plays them |
| `src/map.js`, `src/adult.js`, `src/main.js`, `src/sound.js` | idea map, grown-ups' page, flow and profiles, voice and sound |

## Add an island

Add an object to a pack's `nodes` (or `KV.extend('num', [...])` from a new file listed in `index.html` and `tests.html`):

```js
{ id: 'num.half', name: 'Halves', icon: '½', age: 7, needs: ['num.share'],
  home: 'Cut a sandwich in two equal parts.',
  steps: [{ b: 1, g: 'fair', rep: 'see' }, { b: 3, g: 'share', rep: 'do', max: 10 }] }
```

- `needs`: the ideas this one truly rests on, and nothing else. The world, the bridges and the gates follow from it.
- `age`: a typical age, used only as a first guess.
- `steps`: easiest first. `b` is the Bloom level (1 remember … 6 create), `g` the generator, `rep` the medium
  (`see`, `hear`, `do`, `symbol`). Mix media: after a miss the engine switches to another one.
- `master: 'read'` (or `write`, `number`, `logic`, `think`, `social`) marks a master key, rule 9. It grows a leaf for each real improvement after it is won: a new
  level of thinking, still known after 7, 16, 35 and 90 days, used to win a key in another subject. Mark few: at most one in three playable keys, or it means nothing.
- `why` on a step names the earlier idea that a typical wrong answer points at. It drives detours.
- Needs in another language's pack do not exist everywhere. Name the role instead: `read.letters`, `read.words` or
  `read.sentences`. Each reading path marks its own island with `is: 'read.words'`. Where nobody teaches it yet, your island waits
  in the mist. Write `'sv.hear?'` for a need that only counts where that island exists.
- `langs: ['sv']` or `not: ['sv']` on an island gives an idea its own version where cultures differ.
- `wonder: 'pond'` chooses what grows there. Without it, the island's id decides.
- An island without `steps` belongs in `atlas.js` and shows up in mist.

**Extra steps.** `more: [...]` is a second list for whoever gets stuck, in the same format plus `to`: the usual step it leads up to (0 is the first). They open by themselves
after two misses in a row or three among five, and close after two right answers. Nobody is told: it is simply the next puzzle. They never give gold, never move the learner to
another usual step, and quick children do not meet them. An island with `more` also gets practice that varies (at most three of a kind in a row), an end for today, and gold only when the last
three answers were right. Such an island needs an extra step before the first usual one that everybody can use, six kinds of exercise in all, and a second film. `free: true` marks a step
where nothing can go wrong, so that it says nothing about what is known. `tests.html#extra` holds the promises; `docs/DEPTH.md` says why and which islands come next.

`hand: 'pointer'` marks an island that is about the mouse or the touchpad. Where there is none (`KV.pointer`), it is never recommended or used as help, and its host says why.

An island with `key: 'other.id'` is one more place to earn a key that exists already. Progress is saved under the key.

A whole archipelago is `KV.pack({ id, name, colour, biome, icon, nodes })`, with `langs: ['sv']` or `not: ['en']` when
it belongs to certain languages. Wonders, flowers and bridges appear by themselves.
New islands find a free place by themselves. At a release, open `tools/places.html` and copy its text into `src/places.js`,
so that they stay there.

## Add a region or a world

How a place looks is a recipe in `src/regions.js`: colours, a planting plan, its tunes and one thing found only there (`own`). `KV.world` makes a
branch a world of its own, reached by balloon. What must stay the same everywhere and what a region chooses: `docs/DESIGN.md`.

## Verifiers: more than tests

A test tries an example that somebody thought of. `verify.html` does three other things:

- **Answers.** The solvers in `verify/solve-*.js` get only what a child sees and hears (`KV.Eyes.see`), work out the answer in their own way, and are
  compared with the game. They find wrong keys, two right answers, and instructions that do not fit the picture. Add a rule there for each new puzzle type or
  new wording. **Whoever writes the solver should not read the generator**: give the task to another person or agent, and let them ask about unclear puzzles
  instead of guessing what was meant. If the two disagree, ask first whether the child could be right.
- **Visits.** `verify/visits.js` plays whole visits in the real game, 25 times as fast: what is said and shown, when Lysa steps in, what the engine hears, and following Lysa.
- **Laws.** `verify/laws*.js` goes through every case within a stated limit: no dead ends, every island can be won, a key is never lost, an undo gives everything back.
  A broken law prints the shortest story that breaks it. A new rule in `engine.js` needs a law. Laws marked OPEN wait for syncing, see `docs/ACCOUNTS.md`.

## Add scenery that is solid

A model in `models.js` says itself what you bump into, next to the lines that draw it. Everything built from it is then solid
wherever it stands, for walking, for finding the way and for the balls:

```js
well(g) { g.solid(.9, 1.2); g.cyl(.9, .9, 1, 12, '#a99b95'); }      // a round post: radius, height
shed(g) { g.wall(2.4, 2, 2); g.box(2.4, 2, 2, '#a93226'); }         // four walls: width, depth, height; it may be turned
```

`g.spring(r)` bounces the player instead, like the mushrooms. Flowers, grass and anything thinner than a hand have no mark and bend
out of the way (give them `sway`). Plants are kinds in `KV.Build.KINDS`, made once and shown as copies with `KV.Build.plant(g, 'birch', size)`, so many are cheap.
`g.of('leaf', () => ...)` says what something is made of: paint, ground, leaf, rock, lamp, petal, bark, blade, birch. Keep the lanes between a gate, the host and the bridges open; `free(x, z, gap)` in `decor` does that.
`tests.html#world` walks to every host, shell and gate, and leans on the arrow keys for hours to see that nobody gets stuck.

## Add a puzzle type

`KV.puzzleType('name', (p, d, R) => task, { makes, tool })`, in a file in `src/puzzles/`, where `p` is the step, `d` the difficulty 0–1 and `R` the seeded random source.
`makes: true` if the learner makes something, and `tool` if it needs a way of answering from `KV.TOOLS`.
Task types: `pick`, `give`, `build`, `sort`, `path`, `trace`, `line`, `clap`, `type`, `pairs`, `spot` (put somebody in a glowing place), and `pop` (warm-up only). Give every task `say`
and `guess` (the chance of being right by luck), plus `hint`, `help` and `after` where they fit, and `wrong(i, goal)`: what somebody hears who chose the wrong thing ("That is the cow. Look for the cat!"). Wrong answers should be
mistakes a learner would really make. A new task type needs a widget `KV.UI.name = (k, box, api) => ({ next })`, as in `play.js`, whose `next()` returns the
element to touch next; Lysa uses it to demonstrate, to help, and to do one together with somebody who is stuck.

**Where the hand is what is learned** (`aim`, `drag`, `scroll` in `hands.js`) a press beside everything is a slip and gets a tip; only every fourth counts. A finger on the screen is neither right nor
wrong. `show: { t: 'gear', do: 'press' }` draws a mouse and a touchpad side by side, since a browser cannot tell which one is used.

**On the stage.** `KV.Stage.can(k)` decides whether a task is played in the world or on the panel (`KV.UI`), which must always work too: without WebGL there is no stage. Both are the same exercise, and
`verify.html#stage` proves it with the same presses on both. A kind is `KV.Stage.kinds.name = { can, play: (K, k, box, api) => ({ next }) }` in `src/stage/name.js`, where `K` is the kit from `stage.js`:

- `K.add({ look, u, v, h, s })` is a piece that falls down, bounces and lives; `q.go(u, v, h)` lets it fly in a bow, `q.hop()`, `q.shake()`. `u` is to the right, `v` towards the host, `h` up. `K.prop` is something that only stands there,
  `K.table` a table, `K.show(k.show)` what the question shows, on a bench.
- `K.button(q, 'card', name, tap)` lays an unseen button over a piece, with the same class as on the panel, so that Lysa, the keyboard, a screen reader and the verifiers use both in the same way. `q.drag` makes it possible to carry it.
- `S.ask(text)` for what the host says (question, names of choices, what was wrong, thank you), `S.say(text)` for Lysa (counting, hints, showing). See `docs/VOICES.md`.
- What can be carried is also pressed: a finger that slides less than 24 px has pressed. `q.drop` hears that a carry was broken off, `q.loose` marks what is otherwise laid down where it is let go.
- What is right follows from the presses, never from the pictures: nobody may have to wait for a frame, and a computer that draws slowly is no worse at arithmetic.
- `KV.Look.of(v)` gives the solid look of anything a puzzle can show. Words with a model in `things.js` use it, all others are cut out from their picture (`solid.js`), so a new word needs nothing.
  A model stands on y = 0, looks towards +z and is about .6 wide; `alive` says whether it hops, flops or rolls. A `key` must name everything its model depends on.
- `K.half` and `K.near` say how much room is needed; the camera moves back until all of it is seen (`KV.Stage.fit` for a kind that wants to choose the whole view), and on a low screen until it is seen below the words (`K.top`, `K.must`). Work out nothing from the size of the screen that must still hold when it is turned. The table looks for a free spot near the host, and
  the renderer clears away whatever of the island would stick up through it or hide it.
- A new kind also belongs in `CLS` in `verify/stage.js`, so that it is compared with the panel.
- Words and picture must agree: the voice says basket, so it is a basket.
- The islands about the mouse stay flat, because the arrow on a flat screen is what they teach.

## Adding a language

1. `python build.py --new de` creates `src/locales/de.js` with every text to translate. Add it to `index.html` and `tests.html`.
   The start page menu picks it up by itself.
2. Fill in `speech`, `count`, `nums`, `hear`, `tiles`, `wordplay` and the word list (gender, plural, sounds, syllables, rhymes). `a` ("a lion") and `cap` (first letter
   big) are optional, for languages with their own rule.
3. Reading cannot be translated. It needs its own pack, in the order that suits that language, as `sprak.js` does for Swedish.
4. Texts are whole sentences with `{slots}`; never glue words together in code.
5. A native speaker, preferably a teacher, plays it through before it is released.

## Outside material

Use sources as raw input and play them through our own puzzles, so that the feel stays the same. Accept a source only if it

- teaches exactly one key,
- has one of these licences: GPL-3.0-or-later, CC0, public domain, CC BY 4.0 or CC BY-SA 4.0 (never NC or ND, which this
  game's own licence cannot include). Note it on the pack or the island:
  `from: { by: 'Name', licence: 'CC-BY-4.0', source: 'https://...', checked: [{ who, what: 'facts', on: '2027-01' }] }`,
- has been fact-checked,
- works without reading where the island does, and
- has been approved by a native speaker or teacher.

**One exception: computer voices.** The recordings in `src/voice/` may come from a service whose terms do not fit this game's licence, if the owner has agreed, the game works without them, they lie in that
folder only, `src/voice/NOTICE.md` says what may be done with them, and the grown-ups' page says that a computer reads (`made: 'computer'`). Everything else follows the list above.

Then judge it by results: do learners who used it keep the key at the later reviews?

## Add a lesson

A lesson is a little film: Lysa explains one idea out loud while things move on a stage. It plays the first time a
learner starts an island, and again whenever they press the film button. Lessons live in `src/lessons/*.js`:

```js
const { film, say, count, row } = KV.Film;
film('num.add5', [
  say('Two frogs sit on the grass.', row('groda', 2, 68, 14, { x: 24, gap: 17, name: 'a' }), { at: 'a2' }),
  say('Hop, hop! Three more frogs come.', row('groda', 3, 68, 14, { x: 72, gap: 16, name: 'b' }), { at: 'b1' }),
  say('We put them together. That is called adding.', { a1: [0, 18], a2: [0, 34], b1: [0, 50], b2: [0, 66], b3: [0, 82] }),
  count(['a1', 'a2', 'b1', 'b2', 'b3']),
  say('Two plus three is five.', { s: ['=2 + 3 = 5', 50, 28, 11] }),
]);
```

- `say(text, put, opts)` is one beat: one spoken sentence, and where things are while it is said. Things glide to new places.
- `put` maps a name to `[look, x, y, size, {fx, r, w, h, o, z}]`. `x` and `y` are the middle of the thing in percent of the
  stage (y 0 is the top; the ground starts near y 60). `size` is its width in percent of the stage width; the stage is
  100 wide and 62.5 high, so a thing of size 16 is about 26 percent of the height. `0` or a gap keeps the old value,
  and `null` removes the thing. `fx` for one beat: `jump`, `shake`, `spin`, `glow`. `r` turns it in degrees, `o` is
  how solid it is (0 to 1), `w` and `h` are for `ring`.
- Looks: a picture word id from `words.js` (`äpple`); `#🐣` any emoji; `=7` text on a card; `@circle.red` a shape (`circle
  square rect triangle star heart`, `red blue yellow green purple orange white`); `~5` a numeral or letter that writes
  itself (glyphs.js); `dot.blue`; `ring`; `mouse.press`, `pad.press` (also `point`, `hold`, `roll`); `pointer` (the arrow); `basket`; `bag`; `cloak` (hides things); `arrow` (points right, turn with `r`);
  `clap.3`; `ten.4.3` (frames of ten: 4 red, 3 blue); `line.0.10` or `line.0.20.5` (number line with a label every 5;
  a value sits at x = middle - size/2 + size * (value - lo) / (hi - lo)); `grid.4.3`; `me` (the player's animal); `key`.
- `opts`: `at` where Lysa hovers (a name or `[x, y]`), `fresh: true` clears the stage first, `bg` one of `day dusk water
  night space snow plain` (stays until changed), `o: { a: 'katt' }` fills `{a}` with that word in the player's language,
  `en: 'katt'` speaks that word in English after the sentence (for English Bay; a plain word such as `red` works too).
- `row(look, n, y, size, { x, gap, name })` gives n things side by side, named name1, name2 ... `count([names])` says a number
  for each and makes it jump.

**A lesson is a recipe.** Write it as a function and it is cast a little differently each time it plays:

```js
film('num.add5', v => { const w = v.one('groda', 'anka', 'katt'), [a, b] = v.one([[2, 3], [3, 2], [2, 2], [3, 1]]);
  return [
    say('{a} sit on the grass.', row(w, a, 68, 14, { x: 24, gap: 17, name: 'a' }), { o: { a: [a, w] } }), ... ]; });
```

`v.one(...)` picks one, `v.some(2, [...])` picks different ones, `v.n` is the number of this showing. Version 0 takes the
first choice everywhere, so put the clearest example first. There are 12 versions of each recipe, and the tests play all of
them. Slots in `o`: `'katt'` cat, `'katt.a'` a cat, `'katt.the'` the cat, `'katt.s'` cats, `[3, 'katt']` three cats, `3`
three. Only cast words with which the sentence is right in every language, and keep fixed what the story depends on.

**A second film** is called `film('num.add5~2', ...)`. It explains the same idea with another picture, and plays the second time extra help opens on that island; from then on the film
button shows the two in turn. Never say in it that it is easier or that somebody was stuck.

A good lesson teaches the idea, not the buttons. Five to eight sentences of at most twelve words, 20 to 45 seconds. Start
with real things, then a picture of the idea, then the symbol only if this island teaches it. Show a second example or
a "not this one". One new word at most. Say what the learner sees at that moment. The rule about locked skills applies.

**A human voice:** `record.html` lists every lesson line in a language, records it in the browser and saves one
small file for each island, for `src/voice/sv/`. `python build.py --voice` puts them to use, and the game fetches each when the player is on the way there. Lines without a recording use the device's voice.
Today a computer voice, made beforehand, reads the films (`docs/VOICES.md`). It is found by the exact sentence: whoever changes a line in a film runs `films`, `hear` and `pack --use` again, or that line falls back to the device's voice.

**Not built yet:** real video by a teacher in the same frame, and an AI teacher who answers questions.
