// The music of the world: a few calm tunes that take turns, with silence in between. Written for this game, played by the browser.
// A tune is plain text, so anybody can add one: see TUNES. `score` turns it into notes and knows nothing about sound; `Player` plays them.
'use strict';
(() => {
  const MODES = { major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };
  // Each tune grows out of one small motif. `a` asks a question: eight bars that stop on the dominant. `end` replaces its last four bars
  // and answers it. `b` looks at the motif from another side, holds the highest note and leads back. `c` is a second voice for the last
  // time round: it moves slowly, mostly against the bass, and holds a note over until it has to resolve.
  // key: midi number of the first step of the scale. beats: eighths in a bar. bpm: quarters in a minute.
  // First the chords, then one text for each bar. Chord: 5 is a triad on step 5, 5s has its seventh, 5/7 has step 7 in the bass (5s/7 both).
  // Bar: a number is a step, ' an octave up, , an octave down, - holds the note, . is silence.
  // pluck: which eighths the harp plays, and which note of the chord (0 1 2, 3 is the first an octave up).
  const TUNES = [
    { id: 'jetty', key: 67, mode: 'major', beats: 6, bpm: 88, pluck: [[2, 1], [4, 2]], // a waltz: long, short, short; the bass walks down the stairs
      a: ['1 5/7 6 1/5 4 1/3 2s 5', '3 - - 4 5 -', '5 - - 4 2 -', '1 - - 2 3 -', '5 - - - - -', '6 - - 5 4 -', '5 - - 4 3 -', '4 - - 3 4 -', '2 - - - - .'],
      end: ['4 1/5 5s 1', "6 - - 7 1' -", '5 - - 4 3 -', '4 - - 3 2 -', '1 - - - - -'],
      b: ['6 5 4 1/3 2 5/7 1 5', "3 - 6 - 1' -", '7 - - 6 5 -', '1 - 4 - 6 -', '5 - - 4 5 -', '2 - 4 - 6 -', '5 - - 6 7 -', "2' - 1' - 3 -", '2 - 3 - 4 -'],
      c: ['5 - - - - -', '5 - - - - -', '6 - - - - -', "1' - - - - -", "1' - - - - -", "1' - - - - -", '7 - - - - -', "1' - - - - -"] },
    { id: 'path', key: 62, mode: 'major', beats: 8, bpm: 92, pluck: [[0, 0], [2, 1], [3, 2], [5, 1], [6, 2]], // a walk: three steps and a look around
      a: ['1 4 1/3 5 6 4 2s 5', '1 - 2 3 5 - - -', '6 - - 5 6 - - -', '3 - 4 5 3 - - -', '2 - 1 7, 2 - - -', "1 - 2 3 1' - - -", '4 - 5 6 4 - - -', '4 - 3 2 4 - 3 -', '2 - - - - - . .'],
      end: ['4 1/3 5s 1', "6 - 5 4 1' - - -", '5 - - 4 3 - 1 -', '2 - 3 4 2 - 7, -', '1 - - - - - . .'],
      b: ['6 3 4 1 4 1/3 2s 5', "6 - - - 1' - - -", '7 - - 6 5 - - -', '4 - - - 6 - - -', '5 - - 4 3 - - -', "4 - 5 6 1' - 2' -", "3' - - 2' 1' - 5 -", '6 - 5 4 2 - 4 -', '5 - - - 2 - - -'],
      c: ["3' - - - - - 2' -", "1' - - - - - 2' -", "1' - - - - - - -", '7 - - - - - - -', '6 - - - - - - -', "1' - - - - - - -", "7 - - - - - 2' -", "1' - - - - - - -"] },
    { id: 'dusk', key: 64, mode: 'dorian', beats: 6, bpm: 74, pluck: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 2], [5, 1]], // a boat that rocks; the bright sixth step is the last light
      a: ['1 7/2 4 1/3 3 7/2 4/6 5', '1 - 2 3 - 5', '4 - 3 2 - -', '1 - 2 4 - 6', '5 - - - - -', '7 - 6 5 - 3', '4 - 3 2 - 4', '1 - 2 4 - 3', '2 - - - - .'],
      end: ['3 4 5 1', "7 - 1' 7 - 5", '6 - 5 4 - 6', '7 - 5 2 - 7,', '1 - - - - -'],
      b: ['3 7/2 1 4 3 7 4 5', '5 - - 7 - -', '4 - 5 4 - 2', '3 - - 5 - -', '4 - 3 1 - -', "5 - - 7 - 1'", "2' - - 7 - -", "6 - 7 6 - 1'", '5 - - 2 - -'],
      c: ['5 - - - - -', '7 - - - - -', "1' - - - - -", "1' - - 7 - -", '5 - - - - -', "1' - - - - -", '7 - - - - -', '5 - - - - -'] },
    { id: 'skerries', key: 65, mode: 'lydian', beats: 8, bpm: 72, pluck: [[0, 0], [3, 1], [6, 2]], // wide sea: two slow notes at a time over a bass that lies still
      a: ['1 5/1 2/1 2/1 6 2 5 5', '3 - - - 5 - - -', '7 - - - 5 - - -', '6 - - - 4 - - -', '2 - - - - - . .', '3 - - - 6 - - -', '4 - - - 6 - - -', '7 - - - 5 - - -', '2 - - - - - . .'],
      end: ['6/1 2 5 1', "3 - - - 1' - - -", '6 - - - 4 - - -', '2 - - - 7, - - -', '1 - - - - - . .'],
      b: ['6 5 1/3 2 6 5 2 5', "1' - - 7 6 - - -", '7 - - 6 5 - - -', '5 - - 4 3 - - -', '4 - - - 6 - - -', "1' - - 7 6 - 1' -", "2' - - - 7 - - -", '4 - - 5 6 - - -', '5 - - - 2 - - -'],
      c: ["1' - - - - - - -", "2' - - - - - - -", "2' - - - - - - -", '6 - - - - - - -', '6 - - - - - - -', "2' - - - - - - -", "7 - - - 2' - - -", "1' - - - - - - -"] },
    { id: 'lullaby', key: 63, mode: 'major', beats: 6, bpm: 70, pluck: [[0, 0], [2, 1], [4, 2]], // eyelids that fall, a step lower each time, while the second voice climbs
      a: ['1 5s/7 6/1 4 1/3 2 2s 5', '5 - - - 3 -', '4 - - - 2 -', '3 - - - 1 -', '1 - 4 - 6 -', '3 - - - 5 -', '6 - - - 4 -', '6 - 5 - 4 -', '5 - - - - -'],
      end: ['1/3 4 5s 1', '3 - - - 5 -', "6 - - - 1' -", '4 - 3 - 2 -', '1 - - - - -'],
      b: ['4 1/3 2 1/3 4 3 2s 5', "6 - - - 1' -", "1' - - - 5 -", '6 - - - 4 -', '5 - - - - -', "6 - 1' - 2' -", '7 - - - 5 -', "1' - 6 - 4 -", '2 - - - 4 -'],
      c: ["1' - - - - -", "2' - - - 4' -", "3' - - - - -", "4' - - - - -", "1' - - - - -", "1' - - - - -", '7 - - - - -', "1' - - - - -"] },
    { id: 'rain', key: 60, mode: 'major', beats: 8, bpm: 84, pluck: [[0, 0], [1, 2], [2, 3], [3, 2], [4, 1], [5, 2], [6, 3], [7, 2]], // drops: a falling third again and again, until the last one lands
      a: ['1 6/1 2 5/7 3 6 2s 5', '5 - 3 - - - 4 -', '3 - 1 - - - 2 -', '4 - 2 - - - 3 -', '2 - 7, - - - . .', '5 - 3 - - - 5 -', "6 - 1' - - - 6 -", '4 - 6 - - - 4 -', '5 - - - - - . .'],
      end: ['2s 1/5 5s 1', '6 - 4 - - - 6 -', '5 - 3 - - - 5 -', '4 - 2 - - - 7, -', '1 - - - - - . .'],
      b: ['6 4 1/3 5 6 4 2s 5', "6 - - - 7 - 1' -", "1' - - - 6 - - -", '5 - - - 6 - 5 -', '2 - - - - - . .', "6 - - - 7 - 1' -", "1' - 2' - 1' - 6 -", '4 - - - 6 - 4 -', '5 - - - - - . .'],
      c: ["1' - - - - - - -", "1' - - - - - - -", '6 - - - - - - -', "2' - - - - - - -", "1' - - - - - - -", "1' - - - - - - -", "2' - - - - - - -", "1' - - - - - - -"] },
  ];
  // '5s/7' -> { root: 5, tones: steps of the chord, bass: 7 }
  const chordOf = x => { const [, r, s, b] = /^(\d)(s?)(?:\/(\d))?$/.exec(x), n = +r; return { root: n, tones: s ? [n, n + 2, n + 6] : [n, n + 2, n + 4], all: s ? [n, n + 2, n + 4, n + 6] : [n, n + 2, n + 4], bass: +(b || n) }; };
  // '6 - 1'' -> [{ i: 0, len: 2, k: step counted from 0 }, ...]
  const read = line => { const t = line.split(' '); return t.flatMap((x, i) => { if (x === '-' || x === '.') return []; let len = 1; while (t[i + len] === '-') len++; return [{ i, len, k: parseInt(x) - 1 + (x.includes("'") ? 7 : 0) - (x.includes(',') ? 7 : 0) }]; }); };
  // The eight bars that answer: the first half of the question, then the ending.
  const answer = T => [[...T.a[0].split(' ').slice(0, 4), T.end[0]].join(' '), ...T.a.slice(1, 5), ...T.end.slice(1)];

  // All notes of one tune: { t, len (seconds), n (midi), v (0-1), who }. Each showing breathes a little differently, but the notes stay.
  const score = (T, seed = 0) => {
    const R = KV.rng(T.id + seed), sc = MODES[T.mode], E = 30 / T.bpm, out = [], step = k => T.key + sc[(k % 7 + 7) % 7] + 12 * Math.floor(k / 7), add = (t, len, n, v, who) => out.push({ t: Math.max(0, t + R.range(-.008, .008)), len, n, v: v * R.range(.92, 1.07), who });
    let at = 0, last = null;
    // chords are laid as close to the one before as they can be, so that they flow into each other
    const lay = c => { const base = c.tones.map(k => step(k - 1)).map(n => { while (n > 64) n -= 12; while (n < 53) n += 12; return n; }).sort((a, b) => a - b), all = [base, [base[1], base[2], base[0] + 12], [base[2] - 12, base[0], base[1]]].filter(v => v[0] >= 50 && v[2] <= 69), far = v => last ? v.reduce((s, n, i) => s + Math.abs(n - last[i]), 0) : Math.abs(v[1] - 58); return last = (all.length ? all : [base]).reduce((a, b) => far(b) < far(a) ? b : a); };
    let foot = 43; const back = (x, v, e, busy = 1) => { const c = chordOf(x), n = lay(c), bar = T.beats * e; for (const q of n) add(at, bar * 1.02, q, .34 * v, 'pad'); let low = (step(c.bass - 1) - 38) % 12 + 38; if (Math.abs(low + 12 - foot) < Math.abs(low - foot) && low + 12 < 51) low += 12; foot = low; add(at, bar * .95, low, .55 * v, 'bass'); if (busy) for (const [i, k] of T.pluck) add(at + i * e, 1.5, k === 3 ? n[0] + 24 : n[k] + 12, (i ? .20 : .28) * v, 'harp'); };
    // A phrase of four bars leans forward and lets go; the very last one slows down.
    const part = ([chords, ...bars], v, { who = ['kalimba'], over, slow } = {}) => chords.split(' ').forEach((x, b) => { const e = E * (slow && b > 5 ? b > 6 ? 1.2 : 1.08 : 1), w = v * [.92, 1, 1.07, .94][b % 4]; back(x, w, e);
      for (const { i, len, k } of read(bars[b])) for (const q of who) add(at + i * e, len * e + (q === 'flute' ? .04 : .9), step(k) + (q === 'bell' ? 12 : 0), (i ? .60 : .72) * w * (1 + (k - 3) * .012) * (q === 'bell' ? .26 : 1), q); if (over) for (const { i, len, k } of read(over[b])) add(at + i * e, len * e + .04, step(k), .50 * w, 'flute'); at += T.beats * e; });
    back('1', .7, E, 0); at += T.beats * E; back('1', .8, E); at += T.beats * E;
    part(T.a, .92); part(answer(T), 1, { who: ['kalimba', 'bell'] }); part(T.b, .97, { who: ['flute'] }); part(answer(T), 1, { over: T.c, slow: 1 });
    back('1', .6, E * 1.25, 0); add(at + E, 3, step(4), .22, 'bell'); add(at + E * 3, 4, step(7), .20, 'bell'); at += T.beats * E * 2;
    return { notes: out.sort((a, b) => a.t - b.t), len: at };
  };

  const hz = n => 440 * 2 ** ((n - 69) / 12);
  // The instruments. Each is a few plain waves with a soft beginning and a long end.
  const VOICES = {
    pad: { waves: [['sine', 1, 1], ['triangle', 1.003, .30], ['sine', 2, .10]], up: .55, down: 1.3, hold: 1, gain: .16, wet: .5 },
    bass: { waves: [['sine', 1, 1], ['triangle', 1, .18], ['sine', 2, .45], ['sine', 3, .22]], up: .05, down: .5, hold: .55, gain: .34, wet: .1 },
    harp: { waves: [['sine', 1, 1], ['sine', 2, .22], ['triangle', 1, .16]], up: .006, down: 0, hold: 0, gain: .34, wet: .45 },
    kalimba: { waves: [['sine', 1, 1], ['sine', 2.0, .16], ['sine', 5.4, .035]], up: .007, down: 0, hold: 0, gain: .40, wet: .4 },
    bell: { waves: [['sine', 1, 1], ['sine', 3, .10]], up: .01, down: 0, hold: 0, gain: .30, wet: .7 },
    flute: { waves: [['sine', 1, 1], ['triangle', 1, .22], ['sine', 2, .07]], up: .09, down: .22, hold: .9, gain: .26, wet: .55, sway: 1 },
  };

  class Player {
    // out: where the sound goes. may(): is music wanted right now?
    constructor(ac, out, may) { this.ac = ac; this.may = may; this.dry = ac.createGain(); this.all = ac.createGain(); this.all.connect(out); this.dry.connect(this.all); this.wet = ac.createGain(); this.wet.gain.value = .75; const room = ac.createConvolver(), n = ac.sampleRate * 2.6 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (const c of [0, 1]) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += (Math.random() * 2 - 1 - y) * (.42 - .30 * t); d[i] = y * (1 - t) ** 3.2 * Math.min(1, i / 300); } } room.buffer = b; this.wet.connect(room).connect(this.all); this.round = 0; this.bag = []; }
    // Every tune is heard once before any of them comes back, and never twice in a row.
    // Now and then a tune that likes the place where the player is, never the same twice in a row; else whatever is next in the bag.
    next() { const here = (KV.regions?.[KV.World?.p?.isle?.bio]?.tunes || []).map(id => TUNES.find(T => T.id === id)).filter(T => T && T !== this.tune); this.bag = this.bag.filter(T => T !== this.tune);
      if (this.tune && here.length && Math.random() < .25) return this.tune = here[Math.random() * here.length | 0];
      if (!this.bag.length) { this.bag = TUNES.filter(T => T !== this.tune); for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.tune = this.bag.pop(); }
    start() { clearInterval(this.timer); let S = null, i = 0, t0 = 0, was = 0; this.timer = setInterval(() => { const now = this.ac.currentTime, on = this.may(); if (on !== this.on) this.all.gain.setTargetAtTime((this.on = on) ? 1 : 0, now, on ? .3 : .1); if (S && was && now - was > 1) { t0 += now - was; was = now; } if (!on || this.ac.state !== 'running') { if (S && was) t0 += now - was; was = now; return; } was = now;
        if (!S || now > t0 + S.len + this.rest) { S = score(this.next(), this.round++); i = 0; t0 = now + .15; this.rest = 14 + Math.random() * 14; }
        // notes are handed over a moment before they sound, so that a busy picture never makes the music stumble
        while (i < S.notes.length && t0 + S.notes[i].t < now + 1.2) { const n = S.notes[i++]; if (t0 + n.t > now - .05) this.note(n, Math.max(now, t0 + n.t)); } }, 300); }
    note({ n, len, v, who }, t) { const ac = this.ac, V = VOICES[who], g = ac.createGain(), top = v * V.gain, a = g.gain, wet = ac.createGain(), end = V.hold ? t + Math.max(len, V.up + .05) + V.down : t + Math.max(1.2, len + .4) * (n > 76 ? .9 : 1.25); a.setValueAtTime(0, t); a.linearRampToValueAtTime(top, t + V.up); if (V.hold) { a.setValueAtTime(top, t + V.up); a.linearRampToValueAtTime(top * V.hold, end - V.down); a.setTargetAtTime(0, end - V.down, V.down / 4); } else a.exponentialRampToValueAtTime(top * .002, end);
      let sway; if (V.sway) { sway = ac.createGain(); const l = ac.createOscillator(); l.frequency.value = 4.6; sway.gain.setValueAtTime(0, t); sway.gain.linearRampToValueAtTime(hz(n) * .0045, t + Math.max(.4, len * .8)); l.connect(sway); l.start(t); l.stop(end + .1); }
      for (const [type, k, z] of V.waves) { if (hz(n) * k > 9000) continue; const o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.value = hz(n) * k; q.gain.value = z; if (sway) sway.connect(o.frequency); o.connect(q).connect(g); o.start(t); o.stop(end + .1); } wet.gain.value = V.wet; g.connect(this.dry); g.connect(wet).connect(this.wet); }
  }
  KV.Music = { TUNES, MODES, VOICES, score, chordOf, read, answer, Player };
})();
