// Lessons for English Bay. Lysa speaks the child's own language; the English word comes last in the beat.
// The words change from time to time, so a child who watches again meets new ones. In Swedish an animal is "den" here,
// so the animals, clothes and vehicles that are cast must be en-words (not får, bi, lejon, tåg).
'use strict';
(() => {
  const { film, say, row } = KV.Film, en = ids => ids.map(x => KV.lex(x, 'en').sg).join(', '), jump = names => Object.fromEntries(names.map(n => [n, [0, , , , { fx: 'jump' }]]));
  // The same animal can have two names. The third one says something of its own when it comes.
  const VISIT = [['katt', 'ko', 'anka'], ['häst', 'igelkott', 'groda'], ['hund', 'elefant', 'mus'], ['kanin', 'svan', 'gris'], ['uggla', 'björn', 'höna'], ['räv', 'apa', 'fågel']];
  const HOP = say('Hop, hop! And {d}. It is called'), CRY = { anka: say('Quack, quack! And {d}. It is called'), groda: HOP, mus: say('Squeak, squeak! And {d}. It is called'), gris: say('Oink, oink! And {d}. It is called'), höna: say('Cluck, cluck! And {d}. It is called'), fågel: say('Tweet, tweet! And {d}. It is called') };
  const RIDE = [['båt', [20, 46, 28], [44, 46, 30], [40, 50]], ['bil', [82, 66, 26], [48, 66, 28], [48, 46]], ['raket', [20, 26, 26], [36, 54, 30], [60, 67]]]; // where it comes from, where it stops, where the visitor is
  film('eng.animals', v => { const [[c, k, d]] = v.some(1, VISIT), [[by, from, stop, out]] = v.some(1, RIDE), hide = v.one('träd', 'hus', 'gran', 'låda'), sky = v.one('day', 'day', 'dusk', 'day');
    const who = v.one('d', 'k', 'c', 'd'), [x, y, s] = { c: [20, 68, 17], k: [50, 66, 20], d: [80, 69, 15] }[who]; return [
    say('Look, {x}! Who is coming to visit?', { o: [by, ...from] }, { o: { x: by + '.a' }, bg: by === 'båt' ? 'water' : sky, at: [46, 26] }),
    say('It is {c} from England. In English it is called', { o: [0, ...stop], c: [c, ...out, 15, { z: by === 'bil' ? 1 : 3 }] }, { o: { c: c + '.a' }, at: [70, 32], en: c }),
    say('Oops, {c} is hiding behind {t}. Call it!', { o: null, t: [hide, 60, 52, hide === 'gran' ? 38 : 30, { z: 3 }], c: [0, 72, 66, 16, { z: 1 }] }, { o: { c: c + '.the', t: hide + '.the' }, bg: sky, at: [30, 40], en: c }),
    say('There it is! And here comes {k}. It is called', { t: null, c: [0, 20, 68, 17, { fx: 'jump' }], k: [k, 50, 66, 20] }, { o: { k: k + '.a' }, at: 'k', en: k }),
    { ...CRY[d], put: { d: [d, 80, 69, 15, { z: 1 }] }, o: { d: d + '.a' }, at: [80, 38], en: d },
    say('Swish! Somebody is hiding under here. Who can it be?', { m: ['cloak', x, y, s + 9, { z: 3 }] }, { at: [50, 30] }),
    say('Peekaboo! Shout it with me:', { m: null, [who]: [0, , , s + 3, { fx: 'jump' }] }, { at: [x > 50 ? x - 16 : x + 16, 34], en: { c, k, d }[who] }),
    say('The same animals, but now they have two names each! Say:', jump(['c', 'k', 'd']), { at: [50, 28], en: en([c, k, d]) }),
  ]; });
  // The colour appears in the same beat as its English word, so ear and eye meet. Then the balls roll away and the words are needed.
  const LIKE = { red: say('Swoosh! Red like {x}. The magic word is'), blue: say('Swoosh! Blue like {x}. The magic word is'), sea: say('Swoosh! Blue like the sea. The magic word is'), yellow: say('Swoosh! Yellow like {x}. The magic word is'), green: say('Swoosh! Green like {x}. The magic word is') };
  const WHITE = { circle: say('These balls are all white. Shall we do colour magic in English?'), star: say('These stars are all white. Shall we do colour magic in English?'), square: say('These blocks are all white. Shall we do colour magic in English?') };
  film('eng.colours', v => { const C = v.some(4, ['red', 'blue', 'yellow', 'green']), f = v.one('circle', 'star', 'square'), as = { red: v.one('jordgubbe.a', 'tomat.a', 'ros.a'), blue: v.one('våg', 'val.the', 'fisk.the'), yellow: v.one('sol.the', 'banan.a'), green: v.one('groda.a', 'krokodil.a', 'gurka.a') };
    const flip = v.one(0, 100), away = f === 'circle' ? 0 : 14, go = (x, y) => [0, Math.abs(flip - x), y - away]; return [
    { ...WHITE[f], put: row(`@${f}.white`, 4, 68, 15, { gap: 20, name: 'b' }), at: [50, 28] },
    ...C.map((c, i) => ({ ...LIKE[as[c] === 'våg' ? 'sea' : c], put: { ['b' + (i + 1)]: [`@${f}.${c}`, , , , { fx: 'jump' }], ['p' + (i + 1)]: [as[c].split('.')[0], 20 * i + 20, 34, 13] }, o: { x: as[c] }, at: i < 3 ? [20 * i + 40, 36] : [50, 12], en: c })),
    { ...(away ? say('Oh no, now they are all flying away! Point at') : say('Oh no, the balls are rolling away! Point at')), put: { p1: null, p2: null, p3: null, p4: null, b1: go(66, 78), b2: go(18, 46), b3: go(84, 48), b4: go(36, 74) }, at: [50, 26], en: C[0] },
    say('There it is! Can you find this one too:', jump(['b1']), { at: [50, 26], en: C[1] }),
    say('Well done! Now we say all the colours:', { b1: [0, 20, 68], b2: [0, 40, 68, , { fx: 'jump' }], b3: [0, 60, 68], b4: [0, 80, 68] }, { at: [50, 28], en: C.join(', ') }),
  ]; });
  // A staircase where step three is three blocks high, so each word has an amount and a numeral. Either one to five, or on from five to ten.
  const CLIMB = [['groda', 'stjärna'], ['kanin', 'morot'], ['apa', 'banan'], ['hund', 'ben'], ['mus', 'ost'], ['katt', 'fisk'], ['björn', 'jordgubbe']];
  const HOPS = [say('Hop! Now we say'), say('One more hop! That makes'), say('Hop again! Now comes'), say('Phew, that is high! Now comes'), say('One last big hop! That makes')];
  film('eng.numbers', v => { const [[f, s]] = v.some(1, CLIMB), n = v.one(5, 10), end = v.one(0, 1, 2), paint = v.some(5, ['red', 'orange', 'yellow', 'purple', 'blue']), o = { f: f + '.the', s: s + '.the' };
    const [x1, gap, w, me, num, sx] = n > 5 ? [13, 7.9, 7.2, 8, 4.6, 94] : [21, 14.5, 13, 10, 6, 92.5], h = w * .88, x = i => x1 + (i - 1) * gap, on = i => [0, x(i), 82 - i * h - me * .8], word = i => KV.L.en.nums[i], upto = k => [...Array(k)].map((_, i) => i + 1), no = i => ['=' + i, x(i), 90, num];
    const stairs = Object.assign({}, ...upto(n).map(j => row('@rect.' + paint[(j - 1) % 5], n + 1 - j, 82 - (j - .5) * h, w, { x: (x(j) + x(n)) / 2, gap, name: 'v' + j + '_' }))), prize = [s, sx, 10, me - 1], at = [24, 24], to = (n > 5 ? [1, 6, 8] : [1, 2, 3])[end]; return [
    n > 5 ? say('{f} wants {s} and is already up on number', { ...stairs, f: [f, ...on(5).slice(1), me, { z: 3 }], s: prize, ...Object.fromEntries(upto(5).map(i => ['n' + i, no(i)])) }, { o, at, en: 'five' })
      : say('{f} wants {s}. Come, let us count in English!', { ...stairs, f: [f, 7, 74, me, { z: 3 }], s: prize }, { o, at }),
    ...HOPS.map((b, j) => { const i = n - 4 + j; return { ...b, put: { f: [...on(i), , { fx: 'jump' }], ['n' + i]: no(i) }, at, en: word(i) }; }),
    say('{f} got {s}! Count all the steps with me:', { s: [0, sx - 3, 17, , { fx: 'spin' }], ...jump(upto(n).map(i => 'n' + i)) }, { o, at, en: upto(n).map(word).join(', ') }),
    { ...(to > 1 ? say('Whee! {f} slides down to') : say('Whee! {f} slides all the way down to')), put: { f: on(to), s: [0, n > 5 ? 5 : 8, 74], ...jump(['n' + to]) }, o, at: n > 5 ? at : [40, 26], en: word(to) },
  ]; });
  // Teddy only understands English, so the words are needed. The car emoji faces left and drives left; a rocket goes up.
  const COMES = { bil: say('Beep, beep! Here comes a car. It is called'), raket: say('Swoosh! Here comes a rocket. It is called'), cykel: say('Ring, ring! Here comes a bicycle. It is called') };
  film('eng.things', v => { const a = v.one('äpple', 'banan', 'päron', 'kaka', 'ägg', 'tomat'), m = v.one('mjölk', 'ost', 'glass', 'pizza'), s = v.one('sko', 'bok', 'nyckel', 'boll', 'tröja'), b = v.one('bil', 'raket', 'cykel'), up = b === 'raket', bike = b === 'cykel'; return [
    say('Teddy is hungry. But he only understands English!', { n: ['nalle', 22, 64, 24] }, { at: 'n' }),
    say('We want to give him {a}. Then we say', { a: [a, 70, 66, 15] }, { o: { a: a + '.a' }, at: 'a', en: a }),
    say('Yum, thank you! Now he wants {m}. Then we say', { n: [0, , , , { fx: 'jump' }], a: [0, 41, 72, 11], m: [m, 72, 65, 15] }, { o: { m }, at: 'm', en: m }),
    say('But look, what is this? {s}! It is called', { m: [0, 53, 72, 11], s: [s, 77, 67, 16] }, { o: { s: s + '.a' }, at: 's', en: s }),
    say('No, Teddy! That is not a hat. That is a', { n: [0, , , , { fx: 'shake' }], s: [0, 22, 38, 15, { z: 3 }] }, { at: [46, 36], en: s }),
    { ...COMES[b], put: { s: [0, 65, 72, 11], b: [b, 85, 66, 24, { z: 3 }] }, at: [82, 32], en: b },
    { ...(bike ? say('Teddy jumps on, and we pack his things. Say:') : say('Teddy jumps in, and we pack his things. Say:')), put: { n: [0, 85, 45, 15, { z: 1 }], a: [0, 20, 68, 15, { fx: 'jump' }], m: [0, 39, 68, 15, { fx: 'jump' }], s: [0, 58, 68, 15, { fx: 'jump' }] }, at: [39, 34], en: en([a, m, s]) },
    { ...(bike ? say('Bye-bye, Teddy! There he goes on his') : say('Bye-bye, Teddy! There he goes in his')), put: { a: null, m: null, s: null, b: up ? [0, 80, 38] : [0, 24, 66], n: up ? [0, 80, 17] : [0, 24, 45] }, at: up ? [50, 40] : [62, 36], en: b },
  ]; });
})();
