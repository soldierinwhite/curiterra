# Work in progress

What is being done right now, what was decided on the way, and what is left. Kept up to date so that anybody, person or AI, can carry on
from here. Last change: 26 December 2026. When something is finished and described elsewhere, remove it from this page.

## This round (not on the live page yet: ask the owner before pushing to `main`)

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
- [ ] **Master keys in the game**: mark them, reward improvement extra, and check that they open the worlds. Not built yet.
- [x] Independent review of all this: 67 confirmed findings, all mended except what waits for sync (clocks of two devices, noted in ACCOUNTS.md) and the
      journey button on the map, which belongs to the first new world. New tests hold most of them in place.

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

## Afterwards

- Graphics rounds 6 and 7: homes and shores, air and small life.
- More listening, reading, writing and comprehension. Kindness and social skills. Reading paths for Afrikaans and English. Human voices.
- A web address of its own before families start for real: saved games belong to the address where they were made.
