# Curiterra

Learning as an open world. Every idea is an island behind a gate, and the gate opens with the keys of the ideas it
rests on: numbers open addition, addition opens multiplication. Win a key and something new grows on the island.

**Play:** https://soldierinwhite.github.io/curiterra/ in a browser with WebGL2, best on a computer. The exercises also fit a
phone held upright, but speed on real phones and tablets has not been tried yet. Or open `index.html` from a copy of this
repository, or share the single file `dist/curiterra.html`. Nothing to install.

- 58 playable ideas in Swedish: numbers, reading, patterns and first programming, nature, first English, using a mouse. 46 in Afrikaans
  and 42 in English, where reading is still to come: it cannot be translated and needs its own path in each language.
- Every idea opens with a short lesson: Lysa explains it out loud while things move on a little stage.
- Answers are more than picking one of four: drag, build, sort, drum, trace, find the way, lay words, and speak, if a grown-up allows it.
- Choose the language at the top of the start page. Each player keeps their own.
- 66 more ideas are charted in the mist, from writing on a keyboard to quantum mechanics.
- Made for children who cannot read: every question is spoken by itself, and new ways of answering are earned like keys. The first time a child
  meets one, Lysa shows how. Where no voice can be heard, the question is written out for whoever sits beside.
- Pointing, dragging and scrolling are islands of their own, where a mouse or a touchpad is at hand. A slip of the hand is no mistake there.
- When a new key opens gates, the camera goes there and shows them opening.
- Exercises are played in the world itself, with things that have weight and shadow: load a train, sort into toy chests, let a frog leap along a brook of numbers,
  write in sand. Without WebGL, and where the mouse itself is what one learns, they are flat.
- Small children need not steer: with the firefly button on, the player follows Lysa to the next place. It starts switched on under the age of seven.
- Lysa the firefly finds the starting place, then keeps puzzles at the right level. If something is too hard, she leads
  the way to the idea underneath it first.
- Whoever learns fast moves on fast. Whoever gets stuck gets extra help: smaller steps in between, one puzzle done together with Lysa, and
  a second film that explains it another way. After much practice in one day the key rests, and other islands wait. The extra help is built for five
  ideas so far, two of them Swedish reading; the plan for the rest is in [docs/DEPTH.md](docs/DEPTH.md).
- Mistakes cost nothing: no timers, lives or streaks. A key is never lost. If something is forgotten it gets dusty, and a few right answers
  make it shine again.
- Reading, numbers and logic are master keys, because they help everywhere, and getting better at them is rewarded again and again. Writing, critical
  thinking and social skills are meant to join them.
- Quiet music that takes turns, and a world that looks its best on a graphics card and adapts to weaker ones.
- Several players on one device, with names if they like, each with their own history, path and restart. Names, answers and history stay on the device.

**For grown-ups:** hold the person button for a moment to see progress, a map through time, tips for home and settings.

**Voice:** the game needs one, because small children cannot read. The films are read by a computer voice that was made beforehand,
in Swedish, English and Afrikaans. For everything else, until people have recorded the lines, it uses the voices on your device, and the
start page says so if there is none for the language. For Swedish on Windows: Settings → Time & language → Speech → Add
voices → Swedish. To lend Lysa your own voice, open `record.html`.

**Look and lettering:** everything you see is drawn by code, including the letters: `python tools/font.py`.

**Lessons at a glance:** `lessons.html` shows every lesson as still pictures with its words, handy for teachers and translators.

**Checked how?** `tests.html` tries every puzzle and lets simulated children play for weeks. `verify.html` goes further: separate solvers work out
each answer from only what a child sees and hears, whole visits are played in the real game, and the rules (no dead ends, no lost keys, help in time) are tried in every case within
stated limits. What only people can judge is still open: real children, native speakers, teachers. If you are one of them, your help is welcome.

Adding islands, lessons, puzzles or languages: [AGENTS.md](AGENTS.md). The thinking behind it: [docs/PEDAGOGY.md](docs/PEDAGOGY.md).
The plan for how it grows: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). How places look and feel: [docs/DESIGN.md](docs/DESIGN.md).
What the tree still lacks, compared with three countries' curricula: [docs/CURRICULA.md](docs/CURRICULA.md).
Every key and what it opens, for looking up: [data/keys.json](data/keys.json).

## Licence

Free for everyone, under the [GNU General Public License, version 3](LICENSE) or any later version. You may play it, share it, change it
and build on it. If you share something built from it, you share its source under the same licence, so that it stays free for the next person.

The recorded voices in `src/voice/` are not under that licence. They are made by a computer and have a [notice of their own](src/voice/NOTICE.md). The game works without them.
