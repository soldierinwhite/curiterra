// Second films: the same idea in another picture, for a child who has seen the first film and wants to see more.
// Calmer and in smaller steps, with one "not this one". Registered under the island's id with ~2 after it.
// Each is a recipe like the others (see AGENTS.md); version 0 is the clearest.
'use strict';
(() => {
  const { film, say } = KV.Film, J = { fx: 'jump' }, shake = { fx: 'shake' }, r2 = n => +n.toFixed(2);
  const list = (n, f) => [...Array(n)].map((_, i) => f(i)), each = (n, f) => Object.fromEntries(list(n, f).flat(1)); // each(3, i => [[name, thing], ...])

  // Counting is climbing: one thing, one step, one number. A thing left out or counted twice shows in the stairs.
  film('num.count5~2', v => {
    const [m, w] = v.one([['mus', 'kaka'], ['kanin', 'morot'], ['hund', 'boll'], ['groda', 'blomma'], ['apa', 'jordgubbe'], ['katt', 'boll']]), n = v.one(4, 5, 3, 5), k = v.one(4, 3), miss = v.one(2, 1), at = [14, 24];
    const X = (i, n) => 56 + (i - (n - 1) / 2) * 13, Y = i => r2(72 - 10.6 * i), on = (i, n) => [0, X(i, n), r2(Y(i) - 13.4), , J];
    const step = (i, n, lit) => [['s' + i, [lit ? '@rect.yellow' : '@rect.white', X(i, n), Y(i), 12, { o: lit ? 1 : .7, ...(lit && { fx: 'glow' }) }]]], thing = (i, n) => [['k' + i, [w, X(i, n), 89, 9]]];
    const climb = (i, n) => ({ n: i + 1, put: { ...Object.fromEntries(step(i, n, 1)), ['k' + i]: [0, , , , J], m: on(i, n) }, at }), o = { m: m + '.the', w, one: w + '.the', all: [n, w], n };
    return [
      say('Here are some stairs. {m} wants to climb up.', { ...each(n, i => step(i, n)), m: [m, 10, 84, 11] }, { at, o }),
      say('One {w}, one step. Now we count!', each(n, i => thing(i, n)), { at, o }),
      list(n, i => climb(i, n)),
      say('{m} got to {n}. So there are {all}!', { r: ['ring', 56, 89, 60, { w: 13 * n, h: 12 }], m: [0, , , , J] }, { at, o }),
      say('Oops, we forgot one {w}! Its step does not shine.', { ...each(k, i => [...step(i, k, i !== miss), ...thing(i, k)]), ['k' + miss]: [w, X(miss, k), 89, 9, shake], m: [m, ...on(miss - 1, k).slice(1, 3), 11] }, { fresh: true, at, o }),
      say('{m} cannot go on. So we count {one} too.', { ['k' + miss]: [0, , , , J], m: [0, , , , shake] }, { at, o }),
      list(k - miss, i => climb(miss + i, k)),
      say('And if we count one {w} twice?', { k0: [0, , , , shake] }, { at, o }),
      { n: k + 1, put: { ['s' + k]: ['@rect.yellow', X(k, k), Y(k), 12, { o: 1, fx: 'glow' }], k0: [0, , , , J], m: on(k, k) }, at },
      say('Oops, one step too many! There is no {w} there.', { r: ['ring', X(k, k), 89, 10, { w: 11, h: 11 }], m: [0, , , , shake] }, { at, o }),
      say('One step for every {w}. Now it is right: {all}!', { ['s' + k]: null, r: null, ...each(k, i => [['k' + i, [0, , , , J]]]), m: on(k - 1, k) }, { at, o: { w, all: [k, w] } }),
    ];
  });

  // A train of ten goes into a tunnel: one more inside, one fewer outside, and still ten. The pairs become a staircase.
  film('num.bond10~2', v => {
    const car = v.one('#🚃', '#🚋'), bg = v.one('day', 'dusk'), a = v.one(4, 3, 5), b = 10 - a, at = [88, 62], low = 86;
    // i carriages inside: they wait behind the mountain, the others stand in line from its foot.
    const train = i => each(10, j => [['c' + j, [car, j < i ? 20 : r2(39.5 + 6.3 * (j - i)), low, 5.8, { z: 1 }]]]);
    // A row of the staircase: purple dots are inside, yellow dots are outside, always side by side.
    const row = (i, y, out = 10 - i, k = i) => ({ ...each(i, j => [[`g${k}_${j}`, ['dot.purple', r2(24.7 + 5.4 * j), y, 4.4]]]), ['d' + k]: ['clap.' + out, r2(22 + 5.4 * i + 2.7 * out), y, 3.9], ['q' + k]: [`=${i} + ${out}`, 88, y, 4.7] });
    const hill = { h: ['#⛰️', 18, 69, 37, { z: 3 }], v: ['@circle.orange', 28, low - 3, 14, { z: 4 }], u: ['#⚫', 28, low - 3, 12, { z: 5 }], e: ['tåg', 18, low - 1, 8, { z: 1 }] }, y = i => r2(11.5 * i - 4);
    return [
      say('Here comes a train with ten carriages.', { e: ['tåg', 9, low - 2, 10], ...each(10, j => [['c' + j, [car, r2(19 + 8 * j), low, 6.8]]]) }, { bg, at: [50, 50] }),
      say('Into the tunnel! One carriage is inside, and nine are outside.', { ...hill, ...train(1), ...row(1, y(1)) }, { at }),
      list(2, i => say(i ? 'And one more. {a} inside and {b} outside. Still ten!' : 'One more goes in. {a} inside and {b} outside.', { ...train(i + 2), ...row(i + 2, y(i + 2)) }, { at, o: { a: i + 2, b: 8 - i } })),
      say('It becomes a staircase! One more inside, one fewer outside.', { ...train(4), ...row(4, y(4)) }, { at }),
      say('Now you see {b} carriages outside. How many are in the tunnel?', { ...hill, ...train(a) }, { fresh: true, bg, at: [60, 50], o: { b } }),
      say('Is it {x}? No, {x} and {b} make only {s}.', { ...row(a - 1, 30, b, 0), r: ['ring', 73.3, 30, 6, { w: 6, h: 6 }] }, { at: [60, 56], o: { x: a - 1, b, s: 9 } }),
      say('{a}! {a} and {b} make ten. Out comes the whole train!', { h: null, u: null, v: null, r: null, ...row(a, 30, b, 0), e: [0, 9, low - 2, 10], ...each(10, j => [['c' + j, [0, r2(19 + 8 * j), , 6.8, { ...J, z: 2 }]]]) }, { at: [14, 30], o: { a, b } }),
    ];
  });

  // The word stays and the things change: the same shining place, first on, then under. Beside is not under.
  film('log.where~2', v => {
    const [a, k] = v.one([['katt', 'mus'], ['hund', 'kanin'], ['apa', 'katt'], ['räv', 'hund'], ['kanin', 'apa']]), b = v.one('fågel', 'uggla'), h = v.one('hus', 'sten', 'bil'), [t, u] = v.one([['boll', 'låda'], ['nalle', 'låda'], ['kaka', 'låda']]);
    const [m, p] = v.one([['kanin', 'paraply'], ['mus', 'svamp'], ['katt', 'träd']]), f = v.one('fisk', 'delfin'), T = '.the', top = ['ring', 50, 36, 20, { w: 19, h: 19 }], low = ['ring', 50, 73, 18, { w: 18, h: 17, z: 3 }], at = [18, 26];
    return [
      say('{a} has a hat. The hat is on its head.', { r: top, a: [a, 50, 67, 26], t: ['hatt', 50, 41, 14] }, { at, o: { a: a + T } }),
      say('And here? {b} is on {h}.', { r: top, h: [h, 50, 69, 30], t: [b, 50, h === 'bil' ? 49 : 41, 13, J] }, { fresh: true, at, o: { b: b + T, h: h + T } }),
      say('{b} is on {h}. On means on top!', { r: top, h: [u, 50, 69, 28], t: [t, 50, 42, 14, J] }, { fresh: true, at, o: { b: t + T, h: u + T } }),
      say('Look here, under {p}! Who is coming?', { r: low, h: [p, 50, 45, 44], m: [m, 14, 80, 14, { z: 4 }] }, { fresh: true, at, o: { p: p + T } }),
      say('{m} runs there. Now it is under {p}!', { m: [0, 50, 73, , J] }, { at, o: { m: m + T, p: p + T } }),
      say('And {f} is under {b}.', { r: low, h: ['båt', 50, 34, 32], m: [f, 50, 73, 14, { ...J, z: 4 }] }, { fresh: true, bg: 'water', at, o: { f: f + T, b: 'båt.the' } }),
      say('Is {k} under the chair? No, it is next to it.', { s: ['stol', 58, 56, 42], r: ['ring', 58, 74, 14, { w: 14, h: 14, z: 3 }], k: [k, 24, 76, 13, { z: 4 }] }, { fresh: true, at, o: { k: k + T } }),
      say('Now it creeps in. Now {k} is under the chair!', { k: [0, 58, 74, 11, J] }, { at, o: { k: k + T } }),
    ];
  });

  // ---- only in Swedish ----------------------------------------------------------------------------------------
  const MORE = { soffa: '🛋️', säl: '🦭', sallad: '🥗', macka: '🥪', is: '🧊', ris: '🍚', nos: '🐽', mor: '👩', far: '👨', mur: '🧱' }, pic = w => MORE[w] ? '#' + MORE[w] : w;
  const long = c => c.toLowerCase().repeat(3), slow = w => w[0] + w[0] + w;

  // The first sound is something the mouth does: shut lips for M, air on the hand for S. Whole words, no loose sounds.
  film('sv.first~2', v => {
    const [a, c, x1] = v.one([['mus', 'måne', 'morot'], ['måne', 'macka', 'mus'], ['morot', 'mus', 'mun'], ['macka', 'mun', 'måne']]), [s, x2] = v.one([['sol', 'sax'], ['soffa', 'sol'], ['säl', 'soffa'], ['sax', 'sallad'], ['sallad', 'säl']]);
    const shut = v.one(0, 1), x = shut ? x1 : x2, at = [50, 18], M = ['#🙂', 26, 52, 30], S = ['#😬', 26, 52, 30], air = { p: ['#💨', 48, 62, 13], h: ['hand', 63, 60, 14] };
    return [
      say('Put a finger on your lips and say {a}: {b}.', { f: M, e: ['#👈', 34, 59, 13, { z: 3 }], a: [pic(a), 74, 56, 24] }, { at, o: { a, b: slow(a) } }),
      say('Your lips are shut when you start! {b}.', { f: [0, , , , { fx: 'glow' }], a: [0, , , , J] }, { at, o: { b: slow(a) } }),
      say('Say {c}: {b}. Shut lips again! It starts the same.', { a: [0, 62, 66, 18], c: [pic(c), 85, 66, 18] }, { at, o: { c, b: slow(c) } }),
      say('Hold your hand by your mouth. Say {s}: {b}.', { f: S, h: ['hand', 63, 60, 14], s: [pic(s), 84, 58, 20] }, { fresh: true, at, o: { s, b: slow(s) } }),
      say('Now the lips are open. Do you feel the air?', { ...air, f: [0, , , , { fx: 'glow' }] }, { at }),
      say('{a}, {s}. Do they start the same? No!', { f: ['#🙂', 32, 42, 18], a: [pic(a), 32, 78, 15, shake], g: ['#😬', 68, 42, 18], s: [pic(s), 68, 78, 15, shake] }, { fresh: true, at, o: { a, s } }),
      say('Now say {x}: {b}. What does your mouth do?', { x: [pic(x), 50, 78, 15, J] }, { at, o: { x, b: slow(x) } }),
      shut ? say('The lips are shut! {x} starts just like {a}.', { x: [0, 15, , , J], a: [0, , , , J], f: [0, , , , { fx: 'glow' }] }, { at, o: { x, a } })
        : say('The air streams out! {x} starts just like {a}.', { x: [0, 85, , , J], s: [0, , , , J], g: [0, , , , { fx: 'glow' }] }, { at, o: { x, a: s } }),
    ];
  });

  // Blending is a slide: hold on to the sound all the way down. Whoever jumps off between the letters breaks the word.
  film('sv.blend~2', v => {
    const [w, x] = v.one([['SOL', 'IS'], ['ROS', 'IS'], ['RIS', 'SOL'], ['MUS', 'ROS'], ['FAR', 'IS'], ['MUR', 'SOL']]), at = [88, 16], L = w.toLowerCase(), N = x.toLowerCase();
    // The slide goes down to the right; letter i sits on it and the player's animal rides just above.
    const X = i => 18 + 24 * i, Y = i => 42 + 18 * i, letters = u => each(u.length, i => [['l' + i, ['=' + u[i], X(i), Y(i), 11, { r: 0 }]]]), ride = i => [0, X(i), Y(i) - 23], snd = (u, n = u.length) => [...u.slice(0, n)].map(long);
    const slide = n => each(n * 2 - 1, i => [['r' + i, ['@rect.blue', r2(X(.56 * i - .1)), r2(Y(.56 * i - .1) + 7), 15.5, { r: 25, z: 1 }]]]), up = { m: ['me', X(0), Y(0) - 23, 11] };
    return [
      say('Here is a slide with three letters on it.', { ...slide(3), ...letters(w), ...up }, { at }),
      say('We start at the top: {s}.', { l0: [0, , , , { fx: 'glow' }] }, { at, o: { s: snd(w, 1)[0] } }),
      say('Do not let go of the sound! On we slide: {s}.', { m: ride(1), l1: [0, , , , { fx: 'glow' }] }, { at, o: { s: snd(w, 2).join('') } }),
      say('All the way down: {s}. {a}!', { m: ride(2), l2: [0, , , , { fx: 'glow' }], p: [pic(L), 88, 74, 18] }, { at, o: { s: snd(w).join(''), a: L } }),
      say('What if we stop at every letter: {s}. Thud!', { p: null, m: [0, 26, 86, , { r: 90 }], ...each(3, i => [['l' + i, [0, X(i) + 8 * i, Y(i) - 4 * i, , { ...shake, r: [-12, 10, -8][i] }]]]) }, { at, o: { s: snd(w).join(', ') } }),
      say('Then the word breaks, and nobody hears what it is.', { q: ['#❓', 88, 40, 10], m: [...ride(0), , { r: 0 }] }, { at }),
      say('Hold on to the sound all the way down: {s}. {a}!', { q: null, ...letters(w), m: [...ride(2), , J], p: [pic(L), 88, 74, 18] }, { at, o: { s: snd(w).join(''), a: L } }),
      say('And now this word: {s}. {a}!', { ...slide(x.length), ...letters(x), m: ['me', ...ride(x.length - 1).slice(1), 11, J], p: [pic(N), 88, 74, 18] }, { fresh: true, at, o: { s: snd(x).join(''), a: N } }),
    ];
  });
})();
