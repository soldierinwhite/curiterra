# Work in progress

What is being done right now, what was decided on the way, and what is left. Kept up to date so that anybody, person or AI, can carry on
from here. Last change: 27 December 2026. When something is finished and described elsewhere, remove it from this page.

## This round (live since 27 December 2026 at https://soldierinwhite.github.io/curiterra/; ask the owner before pushing to `main`)

- [x] **Light, water, trees and grass** (rounds 1 to 5 of [GRAPHICS.md](GRAPHICS.md)): `src/shaders.js` is new, `gl.js`, `models.js` and `world.js` are rewritten in part.
      Look with `python tools/shot.py out/x`, time with `--time --chip low|high`.
- [x] **Fast enough on weaker chips**: three levels in `GL.LEVELS`, chosen by chip name, lowered when frames are slow.
- [x] **"The frog is on the box" was unclear** (reported by players): the pictures of on, in, under and beside are redrawn in `visuals.js`.
- [x] **Music**: six tunes with question, answer and a second voice, `src/music.js`. The craft is checked by `tests.html#tunes`; nobody has heard
      them yet. Listen in `tools/music.html`.
- [x] **Names for players**, optional. **Table of all keys and areas**: `data/keys.json`.
- [x] **Structure for many worlds and shared keys**, no new worlds. **One building kit for regions**: `src/regions.js`, [DESIGN.md](DESIGN.md).
- [x] **Accounts prepared, not connected**: [ACCOUNTS.md](ACCOUNTS.md) says what is chosen, why, and what only the owner can do.
- [x] **Curricula compared**: [CURRICULA.md](CURRICULA.md) lists 55 missing ideas that at least two countries ask for, eight to build first, branches
      beyond school, and a way to handle movement without watching the child.
- [x] **Master keys in the game**: 21 keys carry the mark `master` (10 can be played in Swedish). Getting better at one after it is won grows a green leaf on
      it: a new kind of thinking, remembering at a later review, or using it to win a key in another subject. Read the reasons in
      [PEDAGOGY.md](PEDAGOGY.md). Nothing to play yet in the strands writing, finding out and judging, and social skills: see "Build first".
- [x] **Dusty keys** (asked for by the owner): repeated mistakes on a won key, not made up for by right answers, make it dusty; time alone never does. A new
      door opens only when at least two thirds of the keys it needs shine. The key is kept, a door once used stays open, and three right answers are always enough.
      On simulated children: a dusty key on 1 day in 100 for those who keep what they learn, on 4 days in 10 for those who forget much.
- [x] **Verifiers**, not only tests: `verify.html`. Solvers that see only what a child sees and hears answer every kind of puzzle, and laws go through every
      case of the learning engine. They found double answers, sums wider than their cards, wrong Swedish, and islands that could never give gold.
- [x] **Extra help on five islands** (`log.where`, `num.count5`, `sv.first`, `sv.blend`, `num.bond10`): smaller steps that open only for whoever gets stuck, one done
      together, a second film with another picture, practice that varies, and an end for today. What is built and what is not: [DEPTH.md](DEPTH.md). Held by
      `tests.html#extra`. Not yet tried by a child, and the Swedish word families need a teacher's eye.
- [x] **For the smallest** (asked for by the owner): the player can follow Lysa without steering (`KV.follow` in `main.js`, on from the start under seven); a way of answering
      that is new is shown before it is asked for; a question that gets no answer is repeated twice; and a question that cannot be heard is written out.
- [x] **Small screens**: pictures shrink until an exercise fits (`fit` in `play.js`), tried at 390 x 664. Speed on real phones and tablets is not tried.
- [x] **24 bugs planted by somebody who had not seen the checks**: 19 noticed at first. `verify.html#visits` and two more tests were made for the other five.
- [ ] **The other islands** get the same, in the order of the list in [DEPTH.md](DEPTH.md). Without `more` an island works as before.
- [x] Independent review of all this: 67 confirmed findings, all mended except what waits for sync (clocks of two devices, noted in ACCOUNTS.md) and the
      journey button on the map, which belongs to the first new world. New tests hold most of them in place.

## On this computer, not live (wait for the owner's yes before pushing)

- [x] **Computer islands** `dig.point`, `dig.drag`, `dig.scroll` (asked for by the owner), playable with a mouse or a touchpad, nine puzzles and three films. On a tablet they are left out of
      Lysa's suggestions, and the host says why. Pictures show mouse and touchpad side by side, since a browser cannot tell them apart. Solved by somebody who had not
      read the generator: 600 of 600 in each language. Not tried by a child.
- [x] **Doors before shells** (the owner: the counter made shells seem more important than they are). The counter is gone from the screen. After a new key the camera goes to
      each gate it opened, up to three; a press goes on, Escape ends it.
- [x] **A sample of exercises with depth and movement** (the owner: "very b-grade, 2 dimensionality, no animation"): `give` is played in the world, `stage.js` and `things.js`. Things
      drop onto a table, hop, flop and roll, are thrown or carried into a basket and counted aloud. Tried from 390 x 800 to 1366 x 768 and faster than the ordinary view on a weak chip.
      The owner approved the look, and then the other kinds followed:
- [x] **Every kind of exercise in the world** (`src/stage/`): picking, giving, a train to load, number stones and a slate, toy chests to sort in, pairs, a path of tiles, a brook with lily pads as number line,
      places in, on and under, a drum, letters in a sand tray, and bubbles for the very first minute. Any picture word, letter or shape is cut out as a solid piece (`solid.js`, `looks.js`), so new words need
      nothing. The flat panel stays for computers without WebGL and for the islands about the mouse. `verify.html#stage` plays both with the same presses and looks at every button on five sizes of screen.
      On a weak chip an exercise takes 9 to 13 ms a picture, less than the island itself (15). Not tried by a child, or with a finger on a real telephone or tablet.
- [x] **Four reviews of these exercises**, by readers who had not built them, each followed by somebody who tried to prove the findings wrong: 27 of 28 held and are mended, the last one eased. The worst: ten boxes drawn
      where there were seven, a help picture that lay over the answers, a telephone lying down where the question hid what it was about, and a press that did nothing when the finger slid a little.
      `verify.html#stage,seen`, `#stage,hands` and `#stage,turn` keep watch over them now.
- [x] **Different speakers**: the host of an island asks and answers, Lysa explains and helps. Until there are recordings, the device's own voices are made deeper or lighter.
- [x] **Voices compared**: [VOICES.md](VOICES.md). The Swedish cast and its settings are approved by the owner. English and Afrikaans samples are made and wait for the owner's choice. Nothing is made in bulk before a yes.
- [x] **Unsolved problems are off the map** (the owner: too early, the tree is far from the edge of what is known). See "Kept for the edge" below.

## Kept for the edge

Islands about what nobody knows yet belong where the tree reaches the edge of human knowledge, and are out of `atlas.js` until its branches get there. Their ids stay reserved: never use them for something else.

| Id | About | Comes back when |
|---|---|---|
| `num.riemann` | the Riemann hypothesis | the way there is built: primes, complex numbers, analysis. Reported as proved in November 2026 and checked by computer, while the review goes on ([overview](https://en.wikipedia.org/wiki/Alp%C3%B6ge's_proof_of_the_Riemann_hypothesis), [Lean community](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/)): look up where it stands before writing a word |
| `code.pnp` | P and NP | algorithms and how long they take can be played |
| `nat.mind` | what consciousness is | the brain and the senses can be played |
| `phy.grav` | gravity and quantum physics together | both can be played, each for itself |

That something is not known, and how people find out, can be taught early all the same, with small questions.

## Decided by the owner

- Free for everybody, GPL-3.0-or-later. Children play in Swedish; some cannot read.
- Music has to bear hours of listening: calm, connected, several tunes.
- Worlds are for later. Only the structure now, and nothing may break saved games.
- Tablets later; first a beautiful world on a computer.
- The curricula of Sweden, South Africa and Britain guide what the tree should hold; later those of the other OECD countries. Subjects that schools
  have no time for, such as philosophy, belong in the tree too.
- Always secular and scientific (rule 8 in [AGENTS.md](../AGENTS.md)).
- Master keys: critical thinking and sources, reading, writing, numeracy, logic, social and civic skills are valued highest, are rewarded extra when a
  learner improves in them, and open a start in most worlds (rule 9 in [AGENTS.md](../AGENTS.md)).
- Practical and vocational skills are a long-term goal, equal to the academic ones: arts, crafts, handiwork, repairs, carpentry, plumbing, electrical work,
  building (rule 10 in [AGENTS.md](../AGENTS.md)). Still to work out: who can vouch for a key at vocational level, and what each country allows.
- **Finding the way to a vocation.** In the long run the tree maps the world's knowledge, and asks of every skill what it truly rests on. Then it can
  be read backwards: choose a vocation, and the lights show the way there from the keys one already holds. Today only a subject can be chosen as a path
  (`path` in `engine.js`); a goal would be a list of keys, and the way there everything beneath them. The map is never finished and says what is uncertain.
- **Keeping the most doors open.** A second path for whoever does not know yet what they want to become: which key, learned now, opens the most new ones,
  across as many subjects as possible? The tree can count that (`below` on every island, and how many archipelagos it reaches). The lights lean on it a
  little already; as a path of its own it would lead. Master keys should come out near the top, which is a good test of both ideas.
- **Names workshop** (open, the owner decides; nobody is renamed before that). Lysa is Swedish for "to shine", chosen by Claude for the firefly who lights the way.
  - *Minerva*, the owner's idea, after Hegel's owl of Minerva that flies at dusk: for Lysa herself, or for a second character, a wise owl who comes
    out in the evening and asks "how do you know that?" (critical thinking and sources). As a figure from Roman stories, not as a belief (rule 8).
  - The hosts on the islands have no names yet. A good name can be said by a four-year-old and works in Swedish, English and Afrikaans.
- **Lysa as a personal guide.** A mechanic of its own: she looks ahead from the keys somebody holds, sees which single missing key will hold up the most
  later on, and suggests it before it becomes a wall. If the learner is stuck on it, she suggests another way round or something else for a while. She says
  why in one spoken sentence, and shows it in the world. Always a suggestion: the learner can ignore it, and what they love counts too (`recommend()` in
  `engine.js` is where it belongs). Try it on the simulated children first: fewer dead ends, without everybody walking the same way.
- **Privacy from the start:** whatever is stored outside the device is locked first, with a key only the family has ([ACCOUNTS.md](ACCOUNTS.md)). Open: family code
  without e-mail (proposed) or e-mail login as well.
- Physical skills belong in the tree. How to judge them fairly without filming children is still to be worked out.
- New regions are made from one shared kit, so that they never feel like another product, and each has something of its own to discover.

- **Dust, not loss.** Keys may go dusty from repeated mistakes, never from time, and too many dusty keys hold a new door shut.
- **A spoken introduction** with glimpses of far places, and a name better than Keyworld: **Curiterra**, chosen 26 December 2026. Storyboard, order of work and how the name was found in [INTRO.md](INTRO.md). Not built.
- **Cheap wins for now.** There is no capital: free tiers and simple solutions first, as long as they are safe.
- **Large content is loaded in parts**, so that regions can be fetched when needed, also in a later app for Mac, Windows or phones
  ("Loading in parts" in [ARCHITECTURE.md](ARCHITECTURE.md)). Not built.
- **Depth** ([DEPTH.md](DEPTH.md)). Quick learners are not held up, slow ones get smaller steps and another explanation instead of more of the same, and good free school
  textbooks are the yardstick for how much and what kind of practice a topic needs.

## Build first

Islands that the master keys lack, chosen with [CURRICULA.md](CURRICULA.md):

1. `talk.story` Listen and tell again (reading, all languages, 4.5)
2. `lrn.sure` Sure or unsure (thinking, 4.5)
3. `soc.feel` Feelings, then `soc.others` How do others feel? (social)
4. `med.see` How did you find out?, then `med.check` Look for yourself, then `med.who` (thinking)
5. `log.notthere`, `soc.solve`, `sv.note`
6. The keyboard, after `dig.point`: finding letters, writing one's name

First, with real children: after a leaf, ask "what happened to the key, and why?". If the answer is never "because I ...", change the sentence, not the effect.

## Afterwards

- Graphics rounds 6 and 7: homes and shores, air and small life.
- More listening, reading, writing and comprehension. Kindness and social skills. Reading paths for Afrikaans and English.
- A web address of its own before families start for real: saved games belong to the address where they were made.
