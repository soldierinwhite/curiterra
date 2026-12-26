# Depth: how much each learner needs

Status, 26 December 2026: **a plan. None of it is in the game yet.** It answers the owner's question: is there enough on each island to master the idea, without
wearing out those who catch on quickly? The yardstick is free school textbooks and research on practice. Every link is at the end.

**The answer.** Quick learners have enough. Learners who need longer meet the same few exercises over and over. By count, 53 of the 55 islands have too few kinds of
exercise, 14 have fewer than three even on the usual road, and six have no making at all (`log.where`, `log.same`, `nat.body`, `eng.animals`, `eng.colours`, `eng.things`),
which breaks rule 4 in `AGENTS.md`.

**The proposal.** Every island gets extra steps that stay hidden until somebody misses. They are *other* kinds of exercise, not more of the same. If that does not
loosen it, a second film shows the idea with another picture. And Lysa stops kindly for the day before it becomes a slog.

## What is built

Built in December 2026 for the five islands worked out below: `more` with extra steps, doing one together, the second film, variety, an end for today, a week of rest, and stricter gold. Everything hangs on the
list `more`, so the other islands work as before until they get one. `tests.html#extra` holds it to the promises further down.

With the built game, 40 simulated learners of each sort per island: a quick one needs 6 puzzles in the middle, the same as without extra steps, and one in ten needs more than 9, also the same. A slow one needs 16,
at most 5 of one kind in the middle and one in ten more than 6. Everybody got the key.

Not built: a missed review that returns two puzzles later, a missed puzzle that returns after three others (it now comes back when the others have been used), no more of an island on the day its key was won, a key that
fills visibly step by step, and the detailed list of what is there and what is next on the grown-ups' page (it only says what is being practised). A step where nothing can go wrong (`hideit`) does not count as evidence.

## What it does, tried on simulated learners

Five islands, 100 learners of each sort per island. Today → with the proposal. Rerun on 26 December with the same result.

| Learner | Puzzles to gold, middle | One in ten needs more than | Most of one kind, middle | Sent away for a helper key |
|---|---|---|---|---|
| quick | 6 → 7 | 8 → 9 | 4 → 3 | 17 % → 2 % |
| average | 10 → 11 | 15 → 16 | 7 → 5 | 67 % → 34 % |
| slow | 15 → 16 | 23 → 25 | 10 → 5 | 89 % → 71 % |
| very slow | 22 → 23 | 35 → 36 | 16 → 6 | 95 % → 86 % |

This shows less sameness. It does **not** show better learning: a simulated learner gains equally from every puzzle. Only real children can show that. The new rules without
new exercises do too little: across all 55 islands a slow learner would still meet one kind 7 times, and one in ten more than 14 times.

## The standard

| Rule | Why | Where it comes from |
|---|---|---|
| Usual road: 3 to 5 steps of at least 3 different kinds, at least one of them making or doing. This is all a quick child normally meets. Target: gold in about 7 puzzles. | Today 14 islands have fewer than 3 kinds on the usual road, and 6 have no making at all, which breaks rule 4 (log.where, log.same, nat.body, eng.animals, eng.colours, eng.things). Two steps count as different kinds only if the child does something different; bigger numbers or other animals do not count. | Own count from src/packs with a script. Learning-software data: strong starters needed under 4 tries, typical learners 7 to 8 (Hechinger Report on Koedinger and others, reopened). |
| Extra help: 3 to 6 more steps per island in a separate list called `more`. At least one is easier than step 1, at least one bridges the biggest jump, and together they bring at least 3 kinds the usual road lacks. Total: 6 kinds on idea islands (numbers, logic, sounds, reading), 5 on store islands (letters, facts, English). | One in ten slow learners needs about 24 puzzles. At no more than about 5 of a kind, that takes 5 to 6 kinds. The number 6 is my calculation from this, not a figure from a book. | Own simulation. In line with the books: about 8 small tasks per number in South Africa's grade 1 workbook (not reopened). NCETM's pattern page has 14 small steps. |
| Ways of meeting the idea: at least 3 of see, hear, do, symbol. Pure sound islands (rhymes, syllables, first sounds) may have 2, since letters are not allowed there. | The engine changes medium after a miss, which only works if there is another medium to change to. By count, 31 islands have fewer than 3; 3 of those are the excused sound islands. | src/engine.js; own count; docs/PEDAGOGY.md. |
| Enough stuff behind each step: at least 12 different puzzles, or all that exist (there are only 5 ways to see 1 to 5). Word islands: at least 40 words. Never the same puzzle again until the others are used, except a missed one, which returns after three others. | Some steps hold almost nothing: the order of the seasons 1, day and space 2, what a plant needs 2, claims about floating 3. The slowest simulated children got exactly the same puzzle again in 29% of cases on the five islands. With the memory rule it is 7%. | Own count of 400 draws per step; own simulation. |
| Same kind: at most 3 in a row. At most 5 in all while another kind has been met less often. After that the least-used kind comes first. Whatever the key still lacks may always be asked. | A hard stop at 5 blocked some simulated children from the key, so the limit has to give way to what the key needs. The exact numbers are my judgement; no study I found gives a limit for ages 4 to 7. | Own simulation. |
| Explaining again, in this order. (1) The lesson film. (2) First time help opens: Lysa and the child do one extra-help puzzle together; it is not scored. (3) Second time: a second film with ANOTHER PICTURE of the idea. (4) If it still does not loosen: real things at home, on the grown-ups' page. | Doing it together before the second film keeps quick children moving: 37% of them got a second film when it came at the first trigger, 2% when it came at the second. | Own simulation. The US guide on struggling pupils rates systematic instruction and representations as strong evidence, kindergarten to grade 6 (page reopened; it does not itself mention fading). |
| Worked examples that fade: Lysa does everything; then all but the last move; then only the first move; then the child alone. In one-tap puzzles she thinks aloud and takes away wrong answers until two are left. One rung less each time, and back up one rung after a new miss. | Every widget already offers next(), the element to touch next, so this is one general function. Fading is tested mostly on older pupils; for age 4 it is an assumption. | src/play.js. A meta-analysis on worked examples (not reopened). |
| Stop for today: after 8 puzzles without gold on one island in one day (under 5 years) or 10 (from 5). If the last puzzle was missed, one more that the child has managed before comes first. Lysa's lights lead elsewhere until tomorrow. The island stays open if the child wants to go on. | Short and often beats long. One school platform also stops pupils after 10 problems on the same set in a day and lets them continue the next day. | Kai and others 2018. Seabrook and others 2005, ages 5 to 6 . |
| Rest a week: after 3 days on an island with no growth. Then start with the first film and an easy win. The island is never marked as failed. | In an older study about 38% of pupils had not mastered a skill after 10 tries. More of the same is not a cure, but the studies do not show which cure works. The week is my judgement. | Beck and Gong 2013, as reported in Kai and others 2018. |
| Helper key: at once when wrong answers have pointed twice at the same earlier idea. Otherwise after extra help has been tried: 3 misses among the help steps, or 4 misses in the last 5 puzzles. | Today the average simulated child is sent for a helper key in 67% of cases, often when a smaller step would do; with extra help, 34%. The price: a real gap underneath is found after 4 to 8 puzzles instead of 4 to 5, and slightly less often (86 to 97% against 91 to 98%). | Own simulation with a missing need in seven pairs of islands. |
| Gold: as today, plus the last three answers right and at least 4 of the last 5. No gold on an extra-help step. | Imagined children who never learn but know the idea about half the time got gold within 16 puzzles in 80% of cases; now 74%. A small gain, and a quick child pays at most about one puzzle. Real certainty must come from the reviews on later days. | Own simulation, 1,500 runs per case. |
| After gold: no more of it that day. Reviews on days 1, 3, 7, 16, 35 and 90, one puzzle each. Each review uses the kind the child has met least, extra-help steps included, so the quick child meets them too, one at a time. A missed review returns two puzzles later in another kind. Mix look-alike ideas only among keys already held. | Nine problems in one sitting gave no more than three after 1 and 4 weeks. Spreading 10 problems over two sittings a week apart helped greatly after 4 weeks, though not after 1. That was university students. | Rohrer and Taylor 2006, abstract. |
| Show growth: the key fills a little for each step managed, extra-help steps too, and never empties. Never say 'slow', 'easy' or 'extra help' to the child. | Children aged 4 to 6 who saw themselves improve went on more often than those whose results stood still, even when both ended at the same level. | Leonard and others 2022, three experiments, 319 children. |
| Grown-ups' page, for an island tried on two days: 'We are practising Friends of 10. So far: finding empty places. Not yet: the number that is hiding. Try with real things: ten buttons, hide some under your hand. Many ideas need several days.' Swedish: 'Vi övar på Tiokompisar. Det här sitter: hitta tomma platser. Det här övar vi på: talet som gömmer sig. Prova med riktiga saker: tio knappar, göm några under handen. Många idéer behöver flera dagar.' No comparison with other children, no diagnosis. | Says what is there, what is next and one thing to do. The game cannot know why something is hard and should not pretend to. | My judgement; rules 5 and 8 in AGENTS.md. |

## How it would work in the code

One mechanism: a second list of steps, `more`.

```js
{ id: 'num.bond10', steps: [ ...as today... ],
  more: [{ b: 1, g: 'empty', rep: 'see', to: 0 }, { b: 2, g: 'rest', rep: 'do', min: 6, max: 7, to: 0 }, ...] }
```
Same format as a step, plus `to`: the usual step it leads up to. A list of its own is safer than a mark inside `steps`. Gold, gems, placement and the saved step number read only `steps`, so the quick road cannot grow by accident and old saves still work.

**What is remembered per key** (all optional, no new save version needed)
- `h`: help is open
- `hr`, `hm`: right answers in a row and misses while help is open
- `helped`: how many times help has opened
- `c`: how often each kind was met
- `kk`: the last three kinds
- `seen`: the last 40 puzzles
- `day`, `t`, `days`: puzzles today, and days tried
- `rest`: rest until

**Choosing the next puzzle**
1. No key yet and help open: take the extra-help step that is least used, not the same kind as the last one, with `to` at most one above the current step, and of low difficulty.
2. Otherwise the usual step, chosen as today.
3. If that kind has come 3 times in a row, or 5 times in all while another kind has fewer: take the least-used usual step the child has reached, otherwise an extra-help step. Once belief is over .85, only the three-in-a-row limit applies, so the key can never be blocked.
4. Draw up to 12 times until the puzzle is new to this child. What the picture is about counts, not which animal it shows. A missed puzzle keeps its seed and returns after three others.

**After an answer**
- On a usual step: as today. Two misses in a row, or 3 of the last 5, opens help.
- On an extra-help step: belief and practice count, but the ladder does not move and no gold is given. Two right in a row closes help and returns to the step that was hard.
- Help opened the 1st time: one puzzle done together, with fading. The 2nd time: the second film.
- 3 misses in help, or 4 of the last 5: helper key. If nothing underneath is open, stay on `more`; today the engine only resets to step 1.
- Wrong answers that point twice at the same earlier idea go straight to that helper key.

**Stopping**
- `cap` = 8 puzzles a day on one island (under 5 years) or 10, counted when the quest ends.
- `recommend()` skips the island until the next day.
- What Lysa says: 'Nu har vi övat bra i dag. Nyckeln finns kvar här och väntar på dig. Kom, så hittar vi på något annat!' (We have practised well today. The key will wait here for you. Come, let us find something else!) It must be true also when nothing has grown and when the rest lasts a week.
- Next day: an easy win first, then the second film if it has not been shown.
- Three days with no growth: rest seven days.

**Reviews after gold** choose the least-used kind from `steps` and `more`.

**What has to change**
- `engine.js`: `nextStep`, `answer`, `recommend`, the review choice.
- `play.js`: a mode 'with' next to 'demo', built on the widgets' `next()`, and asking for a puzzle not yet seen.
- `film.js`: a second recipe under the name 'num.bond10~2'.
- `core.js`: `KV.load` must check and filter `more` just like `steps`.
- `tests.html`, `tools/tables.py` and the solvers in `verify/` must go through `more` too. Otherwise nothing guards the rule about locked skills there.

**Dusty keys and master keys** come into the engine first (they are finished and tested, and wait to be put in). On an extra-help step a miss must not gather dust, since the key is not held yet.

**Known weakness, today and with the proposal:** a gap two ideas down is rarely found. With `num.count10` missing under `num.bond10`, the right helper came within 40 puzzles in only 8 to 9 % of tries.

## Five islands worked out

### `log.where`

**Now.** 3 steps, 1 kind, 1 medium, no making: hear a sentence and tap the picture. All three steps are identical (36 different pictures). Weakest of the 55 by count, and 14 islands rest on it. For about age 4.

**In the books.** Illustrative Mathematics, kindergarten unit 3, lesson 13 (CC BY 4.0): two activities on place words, 25 minutes, then free choice. The children hear, colour, draw something in a place, build from a friend's description and describe it themselves. Hearing is only the start there; most of it is placing and saying.

| Step | What the child does | Level | Medium | Generator |
|---|---|---|---|---|
| usual | As today: hear 'The cat is under the chair' and tap the right one of three pictures. On, under and beside a chair; on, in and beside a box. | 1 | hear | where (exists) |
| usual | Do as I say: the cat waits beside a chair or box with three glowing places. Lysa says where it should be, and the child drags or taps it there. Replaces today's step 2. Needs one new small widget, 'spot': one picture, three places, next() gives the right place. Guess 1 in 3. | 2 | do | putwhere (new) with the widget spot (new) |
| usual | Sort six small pictures: who is ON and who is UNDER (or on/in, on/beside, under/beside, in/beside). Different animals, and both chair and box, so that the word and not the picture decides. The baskets show an empty chair or box with a star in the right place. Lysa says each sentence. Replaces today's step 3. Uses the existing sort widget. | 3 | see | sortwhere (new) |
| extra help | Easiest start, no place words needed: one picture shows the mouse under the chair. Put the frog in the same place at the chair next to it. Lysa names the place afterwards. | 1 | see | copywhere (new) with spot; to: 0 |
| extra help | Right or wrong: the picture shows the dog on the box. Lysa says 'The dog is in the box. Is that right?' Half the sentences are true. | 2 | hear | iswhere (new, existing yes/no choice); to: 1 |
| extra help | Hide the mouse wherever you like! Then Lysa says where it is: 'The mouse is under the chair.' Every place is right. The child decides and hears the word for what it did itself. | 6 | do | hideit (new) with spot, free; to: 1 |

**Another way to explain it.** First film: a cat plays hide and seek around ONE chair. Second film: ONE place with many things. 'On' wanders through the world: a hat on a head, a bird on a house, a cup on a table, always with the same glowing spot above the thing. Then 'under' in the same way: roots under a tree, a fish under a boat. Last a 'not this one': the cat beside the table is not under it. Done together: Lysa holds the animal over the wrong place, says 'No, that is on' and moves it. At home: 'Put the spoon under the cup.' Swap roles. Leave 'behind' to the films: flat pictures show it badly.

### `num.count5`

**Now.** 4 steps, 3 kinds: how many, give me (twice), is it right. Things lie in rows, on a dice pattern or slightly shaken, never properly spread out or in a ring. 41 islands rest on this one. For about age 4.

**In the books.** South Africa's grade 1 workbook gives each number its own 2 pages with about 8 different small tasks, going from line to rows to circle to scattered (counted by a second reader). Illustrative Mathematics, kindergarten unit 1 (lesson list reopened): 17 lessons, with one on the same quantity in different groups and six on counting collections.

| Step | What the child does | Level | Medium | Generator |
|---|---|---|---|---|
| usual | As today: how many do you see? But let the layout climb with difficulty: a row, two rows, a ring, spread out. A real ring and a wide spread have to be drawn in visuals.js. | 1 | see | howmany (exists) with new layouts |
| usual | As today: put that many in the basket, 1 to 5. | 2 | do | give (exists), max 5 |
| usual | As today: 3 to 5 things out of a larger heap. | 3 | do | give (exists), min 3 max 5 |
| usual | As today: Lysa says 'This is four'. Is that right? | 5 | hear | judge (exists) |
| extra help | Easiest start, no number words: one berry for each friend, 2 to 4 friends. Pairing one to one is what counting rests on. | 2 | do | match (exists), max 4; to: 0 |
| extra help | Drum one beat for each dot, 1 to 4. Hand, sound and number go together, and the child has to stop at the right moment. | 1 | do | clapnum (exists), min 1 max 4; to: 0 |
| extra help | Find just as many: four ducks in a row above; below, three groups of quite other things, spread out, one of them with four. Some wrong groups should take up more room than the right one, so that size does not give the answer. Same group size in another dress, no numerals. | 2 | see | sameas (new, existing choice widget), max 5; to: 1 |
| extra help | They ran about: 'First there were four. Then they ran about. Are there still four?' The picture shows them spread out, half the time with one more or one fewer. Best if the child first sees them run. | 2 | hear | still (new, existing yes/no choice), min 3 max 5; to: 1 |

**Another way to explain it.** First film: a finger points along a row, then the animals mingle and are still as many. Second film: the staircase. An animal climbs, one step for each thing laid down, and Lysa says one number per step. The number at the top is how many. Then a missed thing: the step stays dark and the animal cannot climb. Then a thing counted twice: one step too many, 'Oops, that one already had a number!' The two common mistakes become something you can see. At home: count real stairs, one number per step.

### `sv.first`

**Now.** 3 steps, 2 kinds, 2 media: choose the word that starts the same (twice), and find pairs. All difficulty lies in more letters. The whole reading branch waits behind it (13 islands). For ages 4 to 6.

**In the books.** Skolverket's text for förskoleklass (Alatalo, 2025): every pupil should be secure in finding the first, last and inner sound, in blending and in splitting, by the end of the year. The American extract from Phonemic Awareness in Young Children: listening, rhymes, words, syllables, first and last sounds, single sounds, letters; 15 to 20 minutes a day; short words first. The game tests only the first sound.

| Step | What the child does | Level | Medium | Generator |
|---|---|---|---|---|
| usual | As today: which one starts the same as 'mus'? Sounds S M L R F. | 1 | hear | firstsound (exists) |
| usual | As today, with nine sounds. | 2 | hear | firstsound (exists) |
| usual | As today: find the pairs that start the same. | 3 | do | pairs kind 'sound' (exists) |
| extra help | Easiest start: Lysa says two words slowly, 'mus ... mun'. Do they start the same? Yes or no. Only sounds that can be held (S M L R F), and only words with ONE consonant first (sol, not sko or sten). | 1 | hear | samestart (new, existing yes/no choice), letters SMLRF, plain: true; to: 0 |
| extra help | Who sits with whom? Two baskets with a picture on each, for instance the mouse and the sun. Six words come one at a time and Lysa says each. Put it with the one that starts the same. Two sounds far apart first (M and S). | 2 | do | soundsort (new, existing sort widget), letters SMLRFB; to: 1 |
| extra help | The odd one out: three or four pictures are read aloud, and all but one start the same. Which one starts in another way? | 4 | hear | oddstart (new, existing choice widget, names read aloud); to: 1 |
| extra help | Pack the bag: 'The lion only wants things that start like lejon.' Five pictures, three fit, any order. The child fills the bag and Lysa says all the words in a row. | 6 | do | soundbag (new, existing build widget with free: true, once: true); to: 2 |

**Another way to explain it.** First film: a basket for each sound, filled by animals. Second film: feel it in the mouth. A large mouth on the stage: for M the lips are shut and it hums, for S the teeth are together and air streams out, for L the tongue is up. The child does the same with a hand in front of the mouth. Then 'mmm-us, mmm-åne: the mouth starts the same!' and 'sss-ol: no, now the air is streaming'. Needs a human voice for the single sounds, since a computer voice may say the letter's name; record.html can record them. At home: hold the first sound of names at the dinner table. NEXT ISLAND, not to be crammed in here: 'All the sounds in the word' (last sound, joining and splitting sounds you only hear), between sv.first and sv.blend.

### `sv.blend`

**Now.** 5 steps, 5 kinds, but only 22 words to read, 14 to spell and 4 tasks for own words. Whoever needs many tries learns the pictures by heart instead of blending. No easier start than a whole word. For whoever holds `sv.abc2`.

**In the books.** UFLI kindergarten as reviewed by EdReports: about 13 to 16 words in one blending drill, vowel plus consonant and three-letter words introduced in lesson 5, and earlier letters returning. Rodhe's Swedish reader from 1906: about 630 words and syllables while the consonants are learned (rough count). The game's 22 words are therefore very few.

| Step | What the child does | Level | Medium | Generator |
|---|---|---|---|---|
| usual | As today: read the word, tap the picture. | 1 | symbol | readpic (exists) |
| usual | As today: build the word you see, 2 to 3 letters. | 2 | do | spell (exists) |
| usual | As today: see the picture, find the word. | 3 | symbol | picread (exists) |
| usual | As today: did I spell it right? | 5 | symbol | misspell (exists) |
| usual | As today: which word can you build? Widen it from 4 letter sets to at least 12. | 6 | do | anyword (exists) |
| extra help | Easiest start, two letters: Lysa says 'mi'. Which one says it: MI, MO or SI? Sounds that can be held (S L M R N F) with O A I E U: 30 syllables. First both letters differ, then only one. | 1 | hear | saysit (new, existing choice widget), syllables; to: 0 |
| extra help | One letter is missing: a picture of a sun and _OL. The first letter to begin with, then the last, then any. No wrong letter may make another real word. | 2 | symbol | gapletter (new, existing choice widget), 3 to 4 letters; to: 1 |
| extra help | Match three words with three pictures. The words can be compared with each other, which is a help in itself. | 2 | do | wordpairs (new, existing pairs widget); to: 2 |
| extra help | Change one letter: 'This says sil. Change one letter so that it says mil!' Letter tiles. The words need no picture. A trial list has 61 words in families such as BIL SIL MIL KIL FIL, giving 178 tasks. A Swedish teacher must read the list first; take out RUS. | 3 | do | swap (new, existing build widget, tool: letters); the word list belongs in the locale; to: 2 |
| extra help | Hear a word without a picture and find it among three that differ by one letter: MAL, SAL, TAL. Now guessing from the picture is impossible. | 4 | hear | saysit with from: 'word'; to: 3 |

**Another way to explain it.** First film: letters stand apart and walk closer until they become a word. Second film: the slide. Lysa sits at the top on S and slides without letting go of the sound, 'ssss', down into O, 'sssooo', and lands in L: 'sssoool, sol!' Then a stop: she jumps off between the letters, 's ... o ... l', and falls into the grass; the word broke. Up again, and hold on to the sound all the way. This shows exactly the common trouble, saying each letter without joining them. Then S-I and M-I on a short slide. Human voice recommended. At home: draw a finger slowly under the word and keep the voice going.

### `num.bond10`

**Now.** 4 steps, 4 kinds. Jumps from friends of 5 straight to friends of 10; 6, 7, 8 and 9 are almost absent. No sum with a gap. 18 islands rest on it, among them adding past ten. For about age 6 and up.

**In the books.** Illustrative Mathematics, kindergarten unit 5 (CC BY 4.0): 15 lessons and 21 practice problems, beginning with numbers up to 9 and reaching 10 only in lesson 10. Among the forms: break apart a stick of cubes, find all the ways, empty places on a ten frame (six frames in lesson 12), fingers, hidden cubes, a sum with a gap. EngageNY also puts 6 to 9 in between .

| Step | What the child does | Level | Medium | Generator |
|---|---|---|---|---|
| usual | As today: we need ten, you see seven, how many are hiding? | 1 | see | bond (exists), n 10 |
| usual | As today: fill the basket up to ten. | 2 | do | fillup (exists), n 10 |
| usual | As today: which pair makes ten? | 3 | symbol | whicheq (exists), n 10 |
| usual | As today: make ten your own way. | 6 | do | makesplit (exists), n 10 |
| extra help | Easiest start: a box with ten places, some of them filled. How many are empty? Everything can be seen and counted. | 1 | see | empty (new, existing choice widget and ten-frame picture); to: 0 |
| extra help | Drum the rest, with small numbers: you see four, drum until it makes six. Only 6 and 7. | 2 | do | rest (new, existing drum), min 6 max 7; to: 0 |
| extra help | Find the friends: six cards with dots, match the pairs that together make 7, 8 or 9. The number is said and shown. | 2 | do | friends (new, existing pairs widget), n 7, 8 or 9; to: 1 |
| extra help | Sum with a gap: 5 + ? = 8, for 6 to 9. Lysa reads it: 'Five plus something is eight. What is hiding?' | 3 | symbol | gapsum (new, existing choice widget), min 6 max 9; to: 2 |
| extra help | Drum the rest up to ten. | 2 | do | rest, n 10; to: 2 |
| extra help | Match the friends of ten with numerals only: 7 with 3, 9 with 1, 6 with 4. | 2 | do | friends, n 10, sym: true; to: 3 |

**Another way to explain it.** First film: a box with ten places is filled with eggs, and dots change colour. Second film: a train of ten carriages goes into a tunnel. Three carriages are inside, so you see seven outside. One more goes in: one fewer outside and one more inside, but the train is just as long. The pairs lie as a staircase beside it: 9 and 1, 8 and 2, 7 and 3. The child sees ALL the ways in order and why they hang together, which the first film does not show. Then a short train of seven, to show that it works for every number. At home: ten fingers. Fold some down; how many are standing?

## What each island lacks, in the order to mend them

What is missing, how much rests on it, and the ages 4 to 6 decide the order. Kinds: how many there are of how many are wanted.

1. `log.where` Kinds 1 of 6; core 2 kinds short; 2 media short; no making. Worked out above.
2. `num.count5` Kinds 3 of 6; ring and wide-spread layouts. Worked out above.
3. `sv.first` Kinds 2 of 6; core 1 short. Last sound, blending and splitting need an island of their own. Worked out above.
4. `sv.blend` Kinds 5 of 6; 1 medium short; only 22 words to read and 14 to spell. Worked out above.
5. `num.bond10` Kinds 4 of 6; the friends of 6 to 9. Worked out above.
6. `nat.body` Kinds 2 of 5; core 1 short; 1 medium short; no making; thin store (7, 4 and 3 puzzles). Touch is missing.
7. `num.onemore` Kinds 2 of 6; core 1 short; 1 medium short. One less as its own rung; a number staircase with one hidden step. 32 islands rest on it.
8. `log.path` Kinds 1 of 6; core 2 short; 2 media short. Where does the plan end? The missing arrow; mend a wrong step.
9. `num.see3` Kinds 3 of 6. Match the same amount; pairs. 57 islands rest on it.
10. `log.size` Kinds 1 of 6; core 2 short; 2 media short; only 2 steps.
11. `sv.rhyme` Kinds 3 of 6. Only 21 rhyming words: finish a verse, rhyme or not in a sort, nonsense rhymes.
12. `sv.syll` Kinds 3 of 6. Join heard parts (ba-nan); only 7 words longer than two syllables.
13. `num.share` Kinds 2 of 6; core 1 short; 1 medium short. How many bags of two? What is left over?
14. `nat.homes` Kinds 3 of 5; 1 medium short; thin store (11, 4 and 5 puzzles).
15. `nat.grow` Kinds 3 of 5; thin store (3, 4 and 2 puzzles).
16. `nat.seasons` Kinds 3 of 5; 1 medium short; thin store (4 questions, 1 order).
17. `num.order` Kinds 3 of 6; 1 medium short. Count on aloud from a number.
18. `sv.read4` Kinds 5 of 6; 1 medium short; only 23 words to spell, no small common words. Reuse the new blending kinds.
19. `num.bond5` Kinds 4 of 6. Reuse the new kinds from bond10 with 5.
20. `sv.abc1` Kinds 3 of 5. Seven letters at once; write the letter you hear; remember each letter by itself.
21. `sv.abc2` Kinds 4 of 5. Remember each letter by itself.
22. `sv.abc3` Kinds 3 of 5. Several letters lack enough picture words.
23. `sv.small` Kinds 3 of 5. Small letters are never written.
24. `num.digit5` Kinds 5 of 6. Trace the least practised numeral first.
25. `num.count10` Kinds 5 of 6. Five and some more; ring layout.
26. `num.digit10` Kinds 5 of 6. Trace the least practised numeral first.
27. `num.more` Kinds 2 of 6; core 1 short; 1 medium short. 'Just as many' is never the answer. 58 islands rest on it, but most players will have passed it.
28. `log.sort` Kinds 3 of 6; 1 medium short. Guess my rule; the same pile sorted in two ways.
29. `log.shapes` Kinds 3 of 6. Nearly right shapes: oval, slice, narrow triangle.
30. `log.pattern` Kinds 4 of 6; 1 medium short. Mend the mistake; clap the pattern.
31. `log.pattern2` Kinds 3 of 6; 1 medium short. Same new kinds as log.pattern.
32. `log.path2` Kinds 2 of 6; core 1 short; 1 medium short. Same new kinds as log.path.
33. `num.sub5` Kinds 4 of 6. How many went away? Minus none and minus one.
34. `num.add5` Enough kinds (6 of 6). Lacks only extra help, second film, stories.
35. `num.add10` Enough kinds (6 of 6). Lacks families of sums: +1, doubles, friends of ten.
36. `num.sub10` Kinds 4 of 6. The missing part; sums that belong together.
37. `num.teens` Kinds 5 of 6. Ring ten in a heap; 11 to 15 before 16 to 20.
38. `eng.animals` Kinds 2 of 5; core 1 short; 2 media short; no making. Remember each word by itself.
39. `eng.colours` Kinds 1 of 5; core 2 short; 2 media short; no making; four colours only.
40. `eng.things` Kinds 2 of 5; core 1 short; 2 media short; no making.
41. `eng.numbers` Kinds 2 of 5; core 1 short; 2 media short; 5 and 9 puzzles.
42. `nat.float` Kinds 3 of 5; 1 medium short; thin store (6 questions, 3 claims). Let the thing really fall into the water.
43. `nat.sky` Kinds 3 of 5; 1 medium short; thin store (2 questions, 4 claims).
44. `log.same` Kinds 3 of 6; 1 medium short; no making.
45. `sv.hear` Kinds 4 of 5; one sorting with 10 variants.
46. `nat.animals` Kinds 3 of 5; 1 medium short; 6 sound questions.
47. `sv.sentence` Kinds 2 of 6; core 1 short; 1 medium short; only 36 sentences, one pattern. Moves up as soon as players read words.
48. `sv.readlong` Kinds 4 of 6; 1 medium short. Spelling patterns need islands of their own.
49. `num.to100` Kinds 4 of 6. Build 47 yourself; ten more, ten fewer.
50. `num.skip` Kinds 3 of 6; 1 medium short; first step has a single task.
51. `num.add20` Kinds 4 of 6. Fill the ten and see what is left.
52. `num.sub20` Kinds 4 of 6. Down to ten first; count up from the smaller.
53. `num.mult` Kinds 4 of 6. Make three groups of two; rows and columns.
54. `num.div` Kinds 3 of 6; 1 medium short. How many groups?
55. `num.mult34` Kinds 4 of 6. Same new kinds as num.mult.

## Tests that hold the promise

- #puzzles and #hidden go through `more` as well as `steps`. (Tried in a copy: all steps of the five islands pass both.)
- Every playable island: at least 3 kinds in `steps`, 6 kinds in all (5 for store islands), at least one step with making, at least 3 media (2 for sound islands). Start as a list of what is missing, and turn it into a requirement island by island.
- Every `more` has at least one step with `to: 0`, and every `to` points at a step that exists.
- Store: at least 12 different puzzles per step out of 400 draws, or an explicit `all: true` where no more exist. Another animal does not count as another puzzle.
- Quick simulated child: middle at most 7, one in ten at most 9 puzzles to gold on every pack. This guards the promise that the quick road does not grow.
- Slow simulated child on an island that meets the standard: never more than 3 of the same kind in a row, middle at most 5 and one in ten at most 7 of the same kind.
- Exactly the same puzzle twice: under 5% of puzzles for the average child on islands that meet the standard.
- No dead end: every simulated child reaches gold in the end. (An early version with a hard limit of 5 of a kind kept children from the key; this test catches that.)
- A gap underneath: the right helper key is found on the first try for at least 80% and in the middle after at most 8 puzzles. Today's test with num.onemore under num.add5 must still pass.
- An extra-help step never gives gold, never moves the ladder and never asks for a way of answering that is not yet earned.
- Stop for today: after 8 or 10 puzzles without gold recommend() does not lead back the same day, does lead back the next, and the island still opens if the child goes there.
- A saved game from before the change opens unchanged and keeps every key.
- Every island that meets the standard has a second film (`id~2`) in all 12 versions, with no words that need reading.
- With real children, an adult beside them: note where they sigh, guess or leave, and whether they still know it a week later. That decides the numbers 3, 5, 8 and 10, not the simulation.

## What is uncertain

- The limits (3 in a row, 5 in all, 8 or 10 a day, a week's rest) are judgements. No study was found that sets them for ages 4 to 7. Six and five kinds per island is a calculation.
- Quick learners pay about one puzzle for the stricter gold rule, and it adds only a little certainty. Drop it if every puzzle counts.
- The studies of learning software are mostly about older pupils, and the study of spreading practice was done with university students.
- No Swedish textbook in use today was found to compare with. Most counts come from the USA, England and South Africa.
- The word list for changing one letter (61 words) must be read by a Swedish teacher, and single sounds need a human voice.
- Some pages were read through a tool that summarises, and papers in part, so small details may be wrong. No text was copied from the books; only counts, order and forms were used.

## Sources

- [IM K-5 Math, kindergarten unit 5 (lesson list, practice problems, lesson 12), unit 3 lesson 13, unit 1 lesson list. Illustrative Mathematics, hosted by Kendall Hunt. Kindergarten, about 5-6 years. Year not on the pages I opened (2021)](https://im.kendallhunt.com/K5/teachers/kindergarten/unit-5/lessons.html). Licence: CC BY 4.0, name and logo excluded, some pictures under their own terms. Used for: 15 lessons and 21 problems on taking numbers apart, with 10 only from lesson 10; six frames in lesson 12; place words; counting collections. Confirms the hole at 6 to 9.
- [Läs- och skrivundervisning i förskoleklass, Tarja Alatalo, Högskolan Dalarna, for Skolverket (Lärportalen). File dated December 2025. Förskoleklass, age 6](https://larportalen.skolverket.se/api/resource/P05194015). Licence: Not stated in the parts I read. Used for: Aim for the end of förskoleklass: sounds at the start, end and inside words, blending and splitting.
- [The Elusive Phoneme, extract from Phonemic Awareness in Young Children (Adams, Foorman, Lundberg, Beeler), American Federation of Teachers. Year not seen. About 5-7 years](https://www.aft.org/node/18326). Licence: © American Federation of Teachers, all rights reserved; reprinted by permission of Paul H. Brookes. Used for: Order of sound games, 15 to 20 minutes a day, short words first. The page says nothing about sounds that can be held against stop sounds.
- [Review of UFLI Foundations, kindergarten, gateway one, EdReports, 2025 (from the address). About 5-6 years](https://edreports.org/reports/detail/ufli-ela-k-2-2025/kindergarten/gateway-one). Licence: Not seen. Used for: About 13 to 16 words in a blending drill; vowel-consonant and three-letter words from lesson 5; earlier letters return.
- [Early Years: Pattern, NCETM. Year of writing not stated. Early Years, England](https://www.ncetm.org.uk/classroom-resources/ey-pattern). Licence: No licence stated on the page (footer: 2026 © Etio). Used for: 14 small steps for repeating patterns, among them mending a mistake: a model for small rungs.
- [The myth of the quick learner, Hechinger Report, on Koedinger and others, PNAS 2023. Children and adults](https://hechingerreport.org/proof-points-the-myth-of-the-quick-learner/). Licence: Not stated in what I read. Used for: 7 to 8 tries for a typical learner, under 4 and over 13 for strong and weak starters; 27 data sets, about 7,000 learners. A press report, not the paper.
- [Young Children Calibrate Effort Based on the Trajectory of Their Performance, Leonard, Cordrey, Liu, Mackey, Developmental Psychology 2022. Ages 4-6](https://jlnrd.github.io/Publications/Leonard%20et%20al%202022.pdf). Licence: Copyright APA (reported, not checked). Used for: 319 children, three experiments: seeing oneself improve makes children go on. Basis for the key that fills up.
- [Article by Kai and others on productive persistence and wheel-spinning, 2018. Pupils on an online mathematics platform](https://learninganalytics.upenn.edu/ryanbaker/210-Article%20Text-1526-1-18-20180624_V7.pdf). Licence: Not seen. Used for: About 38% without mastery after 10 tries (Beck and Gong 2013); the platform stops after 10 problems a day; short delays between tries go with getting stuck.
- [Detecting wheel-spinning in a mathematics game (descriptive title), Owen and others, EDM 2019. Preschool and kindergarten](https://learninganalytics.upenn.edu/ryanbaker/EDM2019_paper178.pdf). Licence: Not seen. Used for: 394 children; struggling means 3 failures in the last 5. Supports the trigger for extra help.
- [Assisting Students Struggling with Mathematics, Institute of Education Sciences / WWC, March 2021. Kindergarten to grade 6](https://ies.ed.gov/ncee/wwc/PracticeGuide/26). Licence: Public domain (reported, not checked). Used for: Six recommendations, all rated strong. One is timed activities, which our rules exclude.
- [The effects of overlearning and distributed practice (descriptive title), Rohrer and Taylor 2006, abstract. 216 university students](https://digitalcommons.usf.edu/psy_facpub/1770/). Licence: Not stated. Used for: No gain from 9 instead of 3 problems in one sitting; spreading helped at four weeks.
- [Seabrook, Brown and Solity 2005, on short, frequent phonics sessions. 34 children, 5-6 years](https://www.gwern.net/docs/spaced-repetition/2005-seabrook.pdf). Licence: © John Wiley & Sons (reported, not checked). Used for: colleagues' reading. Supports short and often.
- [Mathematics in English, Grade 1, Book 1 (Rainbow Workbook), Department of Basic Education, South Africa, 2026. About 6-7 years](https://www.education.gov.za/Portals/0/Documents/Manuals/2026%20Workbooks/Maths%20vol%201/grade%201/Num%20eng%20gr1%20vol1%20lowres.pdf). Licence: No open licence; © Department of Basic Education. Count only, copy nothing. Used for: colleagues' count. About 8 small tasks on 2 pages for each number, and layouts from row to scattered.
- [ABC- och läsebok: Första läsåret, Bengt Carl Rodhe, 1906 (Projekt Runeberg). First school year, Sweden](https://runeberg.org/bcrabc/). Licence: Not stated on the page. Used for: colleagues' rough count. Size of the word store.
- [The project itself: src/engine.js, src/generators.js, src/play.js, src/packs/*.js, read on 26 December 2026](src/engine.js). Licence: GPL-3.0-or-later. Used for: All counts of kinds, media, making and stores, and the simulations.
