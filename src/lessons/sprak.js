// Lessons for the Letter Forest. Swedish only: the Swedish line is the real one, the English key describes it.
// First listening (words, rhymes, syllables, first sounds), then letters, then words and sentences.
// Every lesson is a recipe: the words change, the idea stays. So each cast must hold in Swedish: true rhymes, true first
// sounds, as many claps as syllables, only letters that are taught. Words that take "den" are used where a line says "den".
'use strict';
(() => {
  const { film, say, count, row } = KV.Film;
  // Good words that the picture dictionary lacks: word -> emoji.
  const MORE = { is: '🧊', ris: '🍚', ekorre: '🐿️', ufo: '🛸', macka: '🥪', arm: '💪', nos: '🐽', mor: '👩', far: '👨', skatt: '💰', skål: '🥣', kål: '🥬', mur: '🧱' };
  const pic = w => MORE[w] ? '#' + MORE[w] : w, hop = { fx: 'jump' }, wobble = { fx: 'shake' };
  const CALL = { katt: 'mjau', ko: 'muu', gris: 'nöff', hund: 'vov', anka: 'kvack', uggla: 'hoho' };
  const PARTS = { krokodil: 'kro ko dil', elefant: 'e le fant', paraply: 'pa ra ply', igelkott: 'i gel kott', jordgubbe: 'jord gub be', ananas: 'a na nas' };
  const parts = w => PARTS[w].split(' '), spoken = w => parts(w).join(', '), long = c => c.toLowerCase().repeat(3), slow = w => w[0] + w[0] + w;
  // Pieces of text side by side, whatever their lengths: { a: ['=kro', x, y, size], ... } around the middle x.
  const line = (names, list, y, s, gap, x = 50) => { const w = list.map(t => s * (.62 * t.length + .7)); let at = x - (w.reduce((a, b) => a + b + gap)) / 2; return Object.fromEntries(list.map((t, i) => { const mid = at + w[i] / 2; at += w[i] + gap; return [names[i], ['=' + t, +mid.toFixed(1), y, s]]; })); };

  // Ears find things before eyes do, and a word points at one thing.
  film('sv.hear', v => {
    const c = v.one('katt', 'ko', 'gris', 'hund', 'anka', 'uggla'), [a, b, d] = v.some(3, ['boll', 'hund', 'blomma', 'bil', 'kanin', 'klocka', 'raket', 'fisk', 'hatt', 'nalle', 'snäcka', 'groda']);
    const [e, s] = v.one([['äpple', 'sko'], ['banan', 'lampa'], ['nyckel', 'morot'], ['glass', 'stol'], ['ost', 'cykel']]), [from, to] = v.one([[22, 78], [78, 22]]);
    return [
      say('Hush! Somebody is hiding. Open your ears!', { k: ['cloak', 56, 60, 32], o: ['öra', 18, 60, 16] }, { at: [36, 24] }),
      say('{s}!', { k: [0, , , , wobble], o: [0, , , , hop] }, { at: [36, 24], o: { s: `${CALL[c]}, ${CALL[c]}` } }),
      say('{c}! Your ears heard it before your eyes saw it.', { k: null, c: [c, 56, 60, 28], o: [0, , , , hop] }, { at: [36, 24], o: { c: c + '.the' } }),
      say('Words work the same way. I say one, and you look.', { c: null, o: null, a: [a, from, 66, 18], b: [b, 50, 66, 18], d: [d, to, 66, 18] }, { at: [50, 24] }),
      say('Oops, they swap places! Listen carefully: {a}!', { a: [0, to], d: [0, from] }, { at: [50, 24], o: { a } }),
      say('There! {a} hopped when it heard its name.', { a: [0, , , , hop], r: ['ring', to, 66, 24, { w: 24, h: 24 }] }, { at: [50, 24], o: { a: a + '.the' } }),
      say('Now I say {a}! No, no, that is {b}!', { s: [s, 50, 66, 22] }, { fresh: true, at: [50, 24], o: { a: e, b: s + '.a' } }),
      say('There is {a}! Listen first, and then look.', { s: [0, 20, 72], e: [e, 60, 60, 26] }, { at: [36, 24], o: { a: e + '.the' } }),
    ];
  });
  // Rhyme: the ends sound alike. The cat's shoe is the example that does not fit.
  film('sv.rhyme', v => {
    const [c, h, s, k] = v.one([['katt', 'hatt', 'sko', 'ko'], ['krokodil', 'bil', 'gran', 'svan'], ['ko', 'sko', 'hatt', 'katt'], ['docka', 'klocka', 'bil', 'krokodil'], ['svan', 'gran', 'klocka', 'docka']]);
    const [m, u, y] = v.one([['mus', 'hus', 75], ['tand', 'hand', 68], ['svan', 'gran', 66], ['krokodil', 'bil', 49]].filter(p => p[0] !== c && p[0] !== k));
    return [
      say('Look, {a}! And here comes {b}.', { c: [c, 36, 68, 22], h: [h, 78, 30, 14] }, { at: [56, 20], o: { a: c + '.a', b: h + '.a' } }),
      say('Hop! {b} lands on {a}.', { h: [0, 36, 43, , hop] }, { at: [56, 20], o: { a: c + '.the', b: h + '.the' } }),
      say('Listen: {a}, {b}! They sound the same at the end.', { c: [0, , , , hop], h: [0, , , , hop] }, { at: [56, 20], o: { a: c, b: h } }),
      say('That is called a rhyme. {a} in {b} rhymes too!', { c: [0, 20], h: [0, 20], u: [u, 68, 58, 34], m: [m, 68, y, 10, { z: 3 }] }, { at: [44, 20], o: { a: m + '.a', b: u + '.a' } }),
      say('Now {c} tries {d}. But {a}, {b}, no, that does not rhyme!', { u: null, m: null, c: [0, 36, , , wobble], h: [0, 12, 80, 12], s: [s, 36, 43, 14] }, { at: [56, 20], o: { c: c + '.the', d: s + '.a', a: c, b: s } }),
      say('{m}! Somebody else wants {s}.', { k: [k, 76, 66, 26] }, { at: [56, 20], o: { m: CALL[k] || 'hallå', s: s + '.the' } }),
      say('Do you hear it: {a}, {b}! That is a rhyme!', { s: [0, 76, k === 'svan' ? 43 : 38, , hop], k: [0, , , , hop] }, { at: [56, 20], o: { a: k, b: s } }),
      say('{a} has {b}, and {c} has {d}!', { h: [0, 36, 43, 14], c: [0, , , , hop], k: [0, , , , hop], s: [0, , , , hop] }, { at: [56, 20], o: { a: c + '.the', b: h, c: k + '.the', d: s } }),
    ];
  });
  // Syllables: a word has parts, one clap each. A huge thing can have a tiny word. (All the long words here have three parts.)
  film('sv.syll', v => {
    const w = v.one('krokodil', 'elefant', 'paraply', 'igelkott', 'jordgubbe'), big = v.one('val', 'björn', 'sol', 'gran'), a = v.one(['ananas', 'igelkott', 'jordgubbe'].filter(x => x !== w));
    const p3 = { p1: [0, , , , hop], p2: [0, , , , hop], p3: [0, , , , hop] };
    return [
      say('Did you know that words can be clapped? Listen: {a}!', { w: [w, 50, 66, 28] }, { at: [20, 24], o: { a: w } }),
      say('{s}!', { w: [0, , , , hop], ...row('clap.1', 3, 26, 9, { gap: 13, name: 'p' }) }, { at: [20, 24], o: { s: spoken(w) } }),
      count(['p1', 'p2', 'p3']).map(b => ({ ...b, at: [20, 24] })),
      say('Every part gets one clap. A part like that is a syllable.', p3, { at: [20, 24] }),
      say('{b} is enormous! But the word is short: {a}.', { v: [big, 28, 60, 44], q: ['clap.1', 28, 12, 8] }, { fresh: true, bg: { val: 'water', sol: 'dusk' }[big] || 'day', at: [62, 22], o: { a: big, b: big + '.the' } }),
      say('{a} is small, but the word is long: {s}!', { a: [a, 78, 72, 14], ...row('clap.1', 3, 46, 8, { x: 78, gap: 11, name: 'p' }) }, { at: [62, 22], o: { a: a + '.the', s: spoken(a) } }),
      say('So do not be fooled by the size. Clap and listen!', { q: [0, , , , hop], ...p3 }, { at: [62, 22] }),
      say('Now clap your own name! How many claps is it?', { m: ['me', 50, 64, 30], h1: ['#👏', 22, 48, 14], h2: ['#👏', 78, 48, 14] }, { fresh: true, at: [50, 18] }),
    ];
  });
  // First sounds: an animal collects everything that starts with its own sound.
  film('sv.first', v => {
    const [o, s, x, w] = v.one([['orm', 'sol', 'sax', 'svamp'], ['tiger', 'ros', 'robot', 'raket'], ['ko', 'morot', 'mjölk', 'måne'], ['igelkott', 'fot', 'fisk', 'fjäril'], ['orm', 'sko', 'sten', 'snäcka']]);
    const [m, n] = v.one([['mus', 'måne'], ['fisk', 'fågel'], ['lejon', 'lampa'], ['nalle', 'nyckel'], ['räv', 'robot'], ['val', 'våg'], ['nalle', 'nyckel']].filter(p => p[0][0] !== s[0])), z = long(s[0]), z2 = long(m[0]);
    const [bg, y] = { måne: ['night', 32], våg: ['water', 62], fågel: ['water', 26] }[n] || ['dusk', 62];
    return [
      say('{o} says {z}. That is the best sound it knows.', { o: [o, 20, 66, 24] }, { at: [44, 24], o: { o: o + '.the', z } }),
      say('Here is {a}. Listen to how it starts: {b}!', { s: [s, 72, 28, 20] }, { at: [44, 24], o: { a: s + '.a', b: slow(s) } }),
      say('{z}! That is the sound of {o}. Into the basket!', { k: ['basket', 72, 74, 40], s: [0, 72, 52, 16, { z: 0 }], o: [0, , , , hop] }, { at: [44, 24], o: { o: o + '.the', z } }),
      say('{a}! {b}! They start with {z} too.', { s: [0, 59, 54, 12], x: [x, 72, 54, 12, { z: 0 }], v: [w, 85, 54, 12, { z: 0 }] }, { at: [44, 24], o: { a: slow(x), b: slow(w), z } }),
      say('And {m}? {a}. No, that starts with {z}!', { m: [m, 43, 76, 15] }, { at: [44, 24], o: { m: m + '.the', a: slow(m), z: z2 } }),
      say('{a}! It starts just like {b}. {m} got a friend!', { o: null, k: null, s: null, x: null, v: null, m: [0, 34, 68, 22, hop], n: [n, 68, y, 24] }, { bg, at: [18, 22], o: { a: slow(n), b: m, m: m + '.the' } }),
      say('Say your own name slowly. Which sound do you hear first?', { i: ['me', 40, 62, 30], e: ['öra', 76, 52, 16] }, { fresh: true, at: [18, 22] }),
    ];
  });
  // S O L A M I R: a letter is a sound you can see. The snake and the round mouth stay: they look like their letters.
  film('sv.abc1', v => {
    const m = v.one('mjölk', 'morot', 'macka'), a = v.one('apa', 'anka', 'ananas'), l = v.one('lejon', 'lampa', 'löv', 'lås'), i = v.one('igelkott', 'is'), r = v.one('robot', 'ros', 'räv', 'raket', 'regn');
    const big = c => ['~' + c, 66, 56, 28], done = (c, x) => ['=' + c, x, 16, 8];
    return [
      say('Here is a snake. What does it say? Sss!', { o: ['orm', 28, 64, 26] }, { at: [50, 20] }),
      say('This is S. It winds like the snake and says sss.', { S: ['~S', 70, 54, 28], o: [0, , , , hop] }, { at: [48, 20] }),
      say('A letter is a sound that you can see!', { o: null, S: [0, 50, , , hop], e: ['öra', 18, 54, 16], y: ['öga', 82, 54, 16] }, { at: [50, 14] }),
      say('Say O! Your mouth gets round, just like the letter.', { e: null, y: null, S: done('S', 11), O: big('O'), f: ['#😮', 28, 60, 24] }, { at: [86, 18] }),
      say('Mmm, says M. Just like you when {a} is good!', { f: null, O: done('O', 25), M: big('M'), k: [pic(m), 28, 60, 24] }, { at: [86, 18], o: { a: m === 'macka' ? 'mackan' : m + '.the' } }),
      a === 'apa' ? say('The monkey shouts aaa! This is A, as in {a}.', { k: null, M: done('M', 39), A: big('A'), d: [a, 28, 60, 24] }, { at: [86, 18], o: { a } })
        : say('You say aaa when you yawn! This is A, as in {a}.', { k: null, M: done('M', 39), A: big('A'), w: ['#🥱', 28, 46, 20], d: [a, 28, 80, 16] }, { at: [86, 18], o: { a } }),
      say('L as in {a}, I as in {b}, R as in {c}.', { w: null, d: null, A: done('A', 53), L: ['~L', 24, 46, 18], I: ['~I', 50, 46, 18], R: ['~R', 76, 46, 18], l: [l, 24, 79, 15], i: [pic(i), 50, 79, 15], r: [r, 76, 79, 15] }, { at: [86, 18], o: { a: l, b: i, c: r } }),
      say('Now the whole gang is here! Which letter do you like best?', { l: null, i: null, r: null, ...Object.fromEntries(v.some(7, [...'SOLAMIR']).map((c, j) => [c, ['=' + c, 11 + 13 * j, 56, 9, hop]])) }, { at: [50, 20] }),
    ];
  });
  // E B T K N U H F: the first sound of a word shows which letter it belongs to.
  film('sv.abc2', v => {
    const b = v.one('boll', 'bil', 'banan', 'båt', 'björn'), t = v.one('tåg', 'tiger', 'tomat', 'tröja'), f = v.one('fisk', 'fågel', 'fot', 'får', 'fjäril'), [p, q] = v.one([['B', 'F'], ['T', 'F'], ['B', 'T']]);
    const e = v.one('elefant', 'ekorre'), k = v.one('katt', 'kanin', 'kaka', 'krokodil', 'klocka'), n = v.one('nalle', 'nyckel', 'näsa'), u = v.one('uggla', 'ufo'), h = v.one('hund', 'hatt', 'häst', 'hus', 'höna');
    const X = { B: 20, T: 50, F: 80 }, both = fx => ({ [p.toLowerCase()]: [0, , , , fx], [q.toLowerCase()]: [0, , , , fx] });
    return [
      say('Here is {a}. Which sound do you hear first?', { b: [b, 50, 64, 26] }, { at: [50, 20], o: { a: b + '.a' } }),
      say('The word {a} starts with B. Look, B has two round tummies!', { b: [0, 32, 66, 22, hop], B: ['~B', 66, 52, 28] }, { at: [44, 18], o: { a: b } }),
      say('The word {a} starts with T. T has one leg and a long roof.', { b: [0, 20, 78, 15], B: [0, 20, 44, 20], t: [t, 50, 78, 15], T: ['~T', 50, 44, 20] }, { at: [82, 30], o: { a: t } }),
      say('{a}! It starts with F. F holds out two arms.', { f: [f, 80, 78, 15], F: ['~F', 80, 44, 20] }, { at: [35, 14], o: { a: slow(f) } }),
      say('Oops! Now two letters landed in the wrong place.', { [p]: [0, X[q]], [q]: [0, X[p]], ...both(wobble) }, { at: [35, 14] }),
      say('Listen to how the word starts, and they find home again.', { [p]: [0, X[p]], [q]: [0, X[q]], ...both(hop) }, { at: [35, 14] }),
      say('E as in {a}, K as in {b}, N as in {c}.', { E: ['~E', 14, 39, 15], K: ['~K', 32, 39, 15], N: ['~N', 50, 39, 15], e: [pic(e), 14, 72, 14], k: [k, 32, 72, 14], n: [n, 50, 72, 14] }, { fresh: true, at: [77, 34], o: { a: e, b: k, c: n } }),
      say('And then U as in {a} and H as in {b}. Welcome, everyone!', { U: ['~U', 68, 39, 15], H: ['~H', 86, 39, 15], u: [pic(u), 68, 72, 14], h: [h, 86, 72, 14], e: [0, , , , hop], k: [0, , , , hop], n: [0, , , , hop] }, { at: [50, 13], o: { a: u, b: h } }),
    ];
  });
  // Å Ä Ö and more: a ring or two dots make a new letter with a new sound.
  film('sv.abc3', v => {
    const å = v.one('båt', 'tåg', 'lås', 'får', 'låda'), ä = v.one('äpple', 'ägg', 'räv'), ö = v.one('öga', 'höna', 'löv'), dot = 'dot.' + v.one('blue', 'red', 'green', 'purple');
    const d = v.one('docka', 'delfin', 'dörr'), g = v.one('gris', 'groda', 'glass', 'gurka', 'gran'), p = v.one('päron', 'panda', 'pizza', 'paraply');
    return [
      say('You already know A. Look, here comes a little ring!', { l: ['~A', 38, 58, 28], r: ['ring', 78, 22, 9, { w: 9, h: 9, z: 3 }] }, { at: [12, 24] }),
      say('Plop! Now it is a new letter: Å, as in {a}.', { l: ['~Å'], r: [0, 38, 43], p: [å, 78, 62, 24] }, { at: [12, 24], o: { a: å } }),
      say('With two dots it is Ä, as in {a}.', { l: ['~Ä'], r: null, p: [ä] }, { at: [12, 24], o: { a: ä } }),
      say('O can have dots too. Then it is Ö, as in {a}.', { l: ['~Ö'], p: [ö] }, { at: [12, 24], o: { a: ö } }),
      say('Oops, the dots flew away! Now it is O again.', { l: ['~O'], p: null, d1: [dot, 68, 34, 7], d2: [dot, 82, 22, 7] }, { at: [12, 24] }),
      say('Å, Ä and Ö live at the very end of the alphabet.', { l: null, d1: null, d2: null, a1: ['~Å', 24, 56, 22], a2: ['~Ä', 50, 56, 22], a3: ['~Ö', 76, 56, 22] }, { at: [50, 18] }),
      say('D as in {a}, G as in {b}, P as in {c}.', { D: ['~D', 22, 42, 18], G: ['~G', 50, 42, 18], P: ['~P', 78, 42, 18], d: [d, 22, 78, 15], g: [g, 50, 78, 15], p: [p, 78, 78, 15] }, { fresh: true, at: [50, 13], o: { a: d, b: g, c: p } }),
      say('And here are J, V and Y. And the rare ones: C, X and Z!', { d: null, g: null, p: null, D: ['=D', 10, 38, 8], G: ['=G', 26, 38, 8], P: ['=P', 58, 38, 8], J: ['~J', 42, 38, 13], V: ['~V', 74, 38, 13], Y: ['~Y', 90, 38, 13], C: ['~C', 34, 72, 13], X: ['~X', 50, 72, 13], Z: ['~Z', 66, 72, 13] }, { at: [50, 13] }),
    ];
  });
  // Small letters: they may look different and still belong together, like a hen and her chick.
  film('sv.small', v => {
    const S = v.one('S', 'O', 'V'), A = v.one('A', 'R', 'E', 'N'), s = S.toLowerCase(), a = A.toLowerCase(), [h, k, kid] = v.one([['höna', '#🐤', 'kycklingen'], ['fjäril', '#🐛', 'larven'], ['träd', '#🌱', 'plantan']]);
    const [R, B] = v.one(['RB', 'DG', 'HT', 'FL', 'GB', 'DL'].filter(x => !x.includes(A))), r = R.toLowerCase(), b = B.toLowerCase(), some = v.one('rema', 'dosk', 'lutn', 'bify');
    return [
      say('Here is big {a}. And here is its little friend.', { B: ['=' + S, 34, 56, 22], s: ['=' + s, 78, 60, 16] }, { at: [56, 18], o: { a: S } }),
      say('They look the same. And both of them say {z}!', { B: [0, , , , hop], s: [0, 62, , , hop] }, { at: [56, 18], o: { z: long(S) } }),
      say('But look at {a}! Little {b} looks completely different.', { B: ['=' + A], s: ['=' + a, 74] }, { at: [56, 18], o: { a: A, b: a } }),
      say('{a} and {b} look different too. But they belong together!', { B: [0, 34, 26, 12], s: [0, 72, 28, 10], h: [h, 34, 70, 24], k: [k, 72, 76, 15] }, { at: [54, 20], o: { a: h + '.the', b: kid } }),
      say('Big {a} and little {b} belong together. Both of them say {z}!', { h: null, k: null, r: ['ring', 46, 56, 62, { w: 62, h: 38 }], B: [0, 34, 56, 22], s: [0, 62, 60, 16] }, { at: [86, 24], o: { a: A, b: a, z: long(A) } }),
      say('In books, almost all the letters are small.', { b: ['bok', 50, 72, 30], ...Object.fromEntries([[18, 44], [36, 28], [64, 28], [82, 44]].map(([x, y], i) => ['a' + i, ['=' + some[i], x, y, 7]])) }, { fresh: true, at: [50, 16] }),
      say('Big {a} and little {b}. Big {c} and little {d}. Everyone has a friend!', { R: ['=' + R, 18, 54, 15], r: ['=' + r, 37, 57, 11], B: ['=' + B, 64, 54, 15], b: ['=' + b, 83, 57, 11] }, { fresh: true, at: [50, 18], o: { a: R, b: r, c: B, d: b } }),
    ];
  });
  // Blending: sounds move closer until they are a word. Only sounds that can be held (no k or t) are pulled together.
  // [word, one letter changed, where the first thing goes, the new things, the joke]
  const SWAP = [
    ['MUS', 'HUS', [80, 75, 10, { z: 3 }], { h: ['hus', 80, 58, 32] }, say('Change M to H, and it says {a}! Now the mouse has a home.')],
    ['ORM', 'ARM', [74, 74, 22], { h: ['#💪', 87, 50, 16] }, say('Change O to A, and it says {a}! Now the snake has an arm!')],
    ['ROS', 'NOS', [70, 72, 20], { h: ['#🐽', 86, 52, 20] }, say('Change R to N, and it says {a}! Now somebody can smell the rose.')],
    ['MOR', 'KOR', [80, 46, 20], { h: ['ko', 71, 80, 16], h2: ['ko', 89, 80, 16] }, say('Change M to K, and it says {a}! Now mother has two cows.')],
  ];
  film('sv.blend', v => {
    const [m, n, to, more, end] = v.one(SWAP), w = v.one(['SOL', 'ROS', 'RIS', 'ORM', 'FAR', 'MUR'].filter(x => x !== m)), snd = x => [...x].map(long);
    const apart = (names, x) => Object.fromEntries([...x].map((c, i) => [names[i], ['=' + c, 14 + 36 * i, 58, 16]]));
    return [
      say('Here are three letters, standing far apart.', apart('abc', w), { at: [32, 22] }),
      say('They say their sounds: {s}.', { a: [0, , , , hop], b: [0, , , , hop], c: [0, , , , hop] }, { at: [32, 22], o: { s: snd(w).join(', ') } }),
      say('Now they walk closer to each other: {s}.', { a: [0, 27], c: [0, 73] }, { at: [32, 22], o: { s: snd(w).join('') } }),
      say('Really close: {a}! It turned into a word!', { a: null, b: null, c: null, w: ['=' + w, 50, 66, 18], p: [pic(w.toLowerCase()), 50, 24, 20] }, { at: [20, 24], o: { a: w.toLowerCase() } }),
      say('When the sounds hold hands, you can hear the word.', { w: [0, , , , hop], p: [0, , , , { fx: w === 'SOL' ? 'spin' : 'jump' }] }, { at: [20, 24] }),
      say('One more! {s}.', { w: null, p: null, ...apart('def', m) }, { at: [32, 22], o: { s: snd(m).join(', ') } }),
      say('Pull them together: {s}, {a}!', { d: null, e: null, f: null, w: ['=' + m, 34, 62, 18], m: [pic(m.toLowerCase()), 80, 66, 22] }, { at: [60, 20], o: { s: snd(m).join(''), a: m.toLowerCase() } }),
      { ...end, put: { w: ['=' + n, , , , hop], m: [0, ...to], ...more }, at: [52, 20], o: { a: n.toLowerCase() } },
    ];
  });
  // Short words: the word tells you what is there before you see it, and every letter matters.
  film('sv.read4', v => {
    const w = v.one('räv', 'val', 'mus', 'orm', 'får'), note = ['=' + w, 28, 58, 14];
    const [full, the, a, cry] = v.one([['sko', 'skon', 'en ko', 'muu'], ['skatt', 'skatten', 'en katt', 'mjau'], ['gris', 'grisen', 'ris', 'hoppsan'], ['skål', 'skålen', 'kål', 'hoppsan']]), rest = full.slice(1), size = full.length > 4 ? 12 : 14;
    return [
      say('Somebody is hiding! But look, there is a note.', { k: ['cloak', 76, 58, 34], w: note }, { bg: w === 'val' ? 'water' : 'day', at: [52, 20] }),
      say('We sound it out: {s}.', { w: null, ...Object.fromEntries([...w].map((c, i) => ['l' + i, ['=' + c, 11 + 17 * i, 58, 12]])), k: [0, , , , wobble] }, { at: [52, 20], o: { s: [...w].map(long).join(', ') } }),
      say('It makes {a}! The note says {a}.', { l0: null, l1: null, l2: null, w: note, k: [0, , , , wobble] }, { at: [52, 20], o: { a: w } }),
      say('Yes, there is {a}! The word was right.', { k: null, p: [w, 74, 60, 30], w: [0, , , , hop] }, { at: [52, 20], o: { a: w + '.the' } }),
      say('And here it says {a}.', { w: ['=' + full, 28, 60, size], p: [pic(full), 74, 62, 26] }, { fresh: true, at: [52, 20], o: { a: full } }),
      say('Oh, {s} ran away! What does it say now?', { w: null, s: ['=' + full[0], 13, 24, 10], q: ['=' + rest, 33, 60, size], p: [0, , , , wobble] }, { at: [52, 20], o: { s: full[0] } }),
      say('It says {a}! {b} turned into {c}. {d}!', { p: [pic(rest), 74, 62, 30, hop], q: [0, , , , hop] }, { at: [52, 20], o: { a: rest, b: the, c: a, d: cry } }),
      say('Every letter matters. So read the whole word!', { s: null, q: null, w: ['=' + full, 28, 60, size], p: [0, 74, 68, 26], h: [pic(full), 74, 39, 13] }, { at: [52, 20] }),
    ];
  });
  // Long words: short pieces in a row, and sometimes two whole words stuck together.
  // [two words, their pictures, the picture of both together, the silly question]
  const GLUED = [
    [['jord', 'gubbe'], { d: ['#🟫', 25, 78, 20], g: ['#🌱', 25, 56, 11], m: ['#👴', 72, 72, 22] }, 'jordgubbe', say('Soil and old man! Does an old man live in the soil?')],
    [['sol', 'ros'], { d: ['sol', 25, 72, 22], m: ['ros', 72, 72, 22] }, '#🌻', say('Sun and rose! Does a rose grow on the sun?')],
    [['flod', 'häst'], { d: ['#🏞️', 25, 72, 22], m: ['häst', 72, 72, 22] }, '#🦛', say('River and horse! Is it a horse that lives in the river?')],
    [['fot', 'boll'], { d: ['fot', 25, 72, 22], m: ['@circle.red', 72, 72, 18] }, 'boll', say('Foot and ball! Is it a ball with feet?')],
    [['sköld', 'padda'], { d: ['#🛡️', 25, 72, 22], m: ['groda', 72, 72, 22] }, '#🐢', say('Shield and toad! Is it a toad with a shield?')],
  ];
  film('sv.readlong', v => {
    const [two, pics, both, ask] = v.one(GLUED), [w, cry] = v.one([['krokodil', 'haps'], ['elefant', 'tut'], ['paraply', 'plopp'], ['ananas', 'mums']]), ps = parts(w), glued = two.join('');
    const cut = line('abc', ps, 54, 11, 4.3), off = o => Object.fromEntries(Object.keys(o).map(k => [k, null]));
    return [
      say('Oh, what a long word! Must we read it all at once?', { w: ['=' + w, 50, 54, 12] }, { at: [50, 22] }),
      say('Of course not! We cut it into small pieces.', { w: null, ...cut }, { at: [35, 22] }),
      say('{s}. Small pieces are easy to read!', { a: [0, , 46, , hop], b: [0, , 56, , hop], c: [0, , 66, , hop] }, { at: [66, 22], o: { s: spoken(w) } }),
      say('And now all together: {a}! {b}!', { a: null, b: null, c: null, w: ['=' + w, 50, 24, 12], p: [w, 50, 70, 32] }, { at: [82, 58], o: { a: w, b: cry } }),
      say('Some long words are two words stuck together.', { w: ['=' + glued, 50, 54, 11] }, { fresh: true, at: [50, 22] }),
      { ...ask, put: { w: null, a: ['=' + two[0], 25, 30, 10], b: ['=' + two[1], 72, 30, 10], ...pics }, at: [48, 56] },
      say('No, silly! It is a {a}!', { a: null, b: null, ...off(pics), w: ['=' + glued, 50, 24, 11], p: [both, 50, 70, 28] }, { at: [82, 58], o: { a: glued } }),
      say('A long word is just small pieces in a row.', { ...line('abc', ps, 34, 8, 2.5, 51), m: [w, 91, 34, 13], ...line('dg', two, 72, 8, 2.5, 51), p: [both, 91, 72, 13] }, { fresh: true, at: [10, 54] }),
    ];
  });
  // Sentences: words in a row tell something, and one small word changes the whole picture.
  film('sv.sentence', v => {
    const [m, h] = v.one([['mus', 'hatt'], ['katt', 'stol'], ['boll', 'låda'], ['groda', 'sten'], ['nyckel', 'bok']]), [p, q] = v.one([['på', 'under'], ['under', 'på']]);
    const A = KV.cap(KV.def(m)), H = KV.def(h) + '.', o = { a: m + '.the', b: h + '.the' }, one = line('abcd', [A, 'är', p, H], 24, 5.5, 2.5), two = line('abed', [A, 'är', q, H], 24, 5.5, 2.5);
    // Who is where: large on the stage, or smaller around another middle, as in the film inside the head. Things on a book lie on its pages.
    const place = (x, X = 50, Y = 66, k = 1) => { const f = (look, y, s, z) => [look, X, +(Y + (y - 66) * k).toFixed(1), +(s * k).toFixed(1), { z }]; return x === 'på' ? { h: f(h, 76, 24, 2), m: f(m, h === 'bok' ? 70 : 49, 14, 3) } : { h: f(h, 60, 24, 3), m: f(m, 85, 13, 2) }; };
    const flat = { r: 0 }, tip = [[70, 32, 12], [24, 72, -20], [56, 68, 15], [30, 36, -10]];
    return [
      say('Oh dear, the words are lying in a jumble!', Object.fromEntries(Object.entries(one).map(([k, a], i) => [k, [a[0], tip[i][0], tip[i][1], 5.5, { r: tip[i][2] }]])), { at: [84, 70] }),
      say('In a row they tell us something. That is called a sentence.', Object.fromEntries(Object.entries(one).map(([k, a]) => [k, [...a, flat]])), { at: [50, 58] }),
      say('Now we read! {a} is {p} {b}.', place(p), { at: [20, 60], o: { ...o, p } }),
      say('Look closely! We change just one tiny word.', { ...two, c: [0, 84, 62, , { r: 20, fx: 'jump' }] }, { at: [20, 60] }),
      say('{a} is {p} {b}! Can you see it?', { c: null, ...place(q) }, { at: [20, 60], o: { ...o, p: q } }),
      say('A sentence starts with a big letter and ends with a dot.', { a: [0, , , , hop], d: [0, , , , hop], M: ['=' + A[0], two.a[1], 50, 12], p: ['=.', two.d[1], 50, 12] }, { at: [20, 84] }),
      say('When you read, you get a film inside your head!', { i: ['me', 28, 68, 28], t: ['ring', 72, 40, 44, { w: 44, h: 36 }], o: ['@circle.white', 45, 48, 4], ...place(q, 72, 42, .7) }, { fresh: true, at: [14, 24] }),
    ];
  });
})();
