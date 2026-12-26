// Lessons for Pattern Island. One idea each, in the order a child meets it.
// Every lesson is a recipe: v casts it a little differently each time it plays, and version 0 is the clearest one.
'use strict';
(() => {
  const { film, say, count } = KV.Film, jump = { fx: 'jump' }, shake = { fx: 'shake' }, r2 = n => +n.toFixed(2);
  // Some castings bring their own sentence; put(sentence, stage, opts) shows it like any other beat.
  const put = (line, stage, opts) => ({ ...line, put: stage, ...opts });
  // n things side by side that take turns as in looks: name1, name2, ... The first stands at x. from: how many stand there already.
  const seq = (name, looks, n, x, gap, y, size, from = 0) => Object.fromEntries([...Array(n)].map((_, i) => [name + (from + i + 1), [looks[(from + i) % looks.length], r2(x + i * gap), y, size]]));
  // The same small change for many things: all('jump', 'a1', 'a2').
  const all = (fx, ...names) => Object.fromEntries(names.map(n => [n, [0, , , , { fx }]]));

  // A lost shoe finds its twin. Then: which of three is the odd one?
  film('log.same', v => {
    const [a, h, f, noise] = v.one([
      ['sko', 'hatt', 'fisk', say('Blub, blub! {f} is not a {a}.')],
      ['bil', 'tåg', 'gris', say('Oink, oink! {f} is not a {a}.')],
      ['vante', 'tröja', 'groda', say('Ribbit, ribbit! {f} is not a {a}.')],
      ['kaka', 'pizza', 'ko', say('Moo, moo! {f} is not a {a}.')],
      ['banan', 'gurka', 'anka', say('Quack, quack! {f} is not a {a}.')]]);
    const [odd, two, found] = v.one([
      ['blue', 'red', say('The blue one! These two are the same. Both are red.')],
      ['yellow', 'purple', say('The yellow one! These two are the same. Both are purple.')],
      ['red', 'yellow', say('The red one! These two are the same. Both are yellow.')],
      ['orange', 'blue', say('The orange one! These two are the same. Both are blue.')]]);
    const at = v.one(1, 0, 2), [look, s] = v.one([['dot.', 'boll.s'], ['@star.', 'stjärna.s']]), ball = [0, 1, 2].map(i => [look + (i === at ? odd : two), 24 + 26 * i, 64, 17]), [l, r] = [0, 1, 2].filter(i => i !== at), pair = /sko|vante/.test(a);
    return [
      put(pair ? say('{a}! But where is the other one?') : say('Look, {a}! Where is one just like it?'), { m: ['me', 18, 66, 16], a: [a, 44, 68, 17] }, { at: [44, 30], o: { a: a + '.a' } }),
      say('Is this one the same? No, that is {h}!', { h: [h, 76, 66, 17, shake] }, { at: [60, 34], o: { h: h + '.a' } }),
      put(noise, { h: null, f: [f, 76, 66, 17, shake] }, { at: [60, 34], o: { f: f + '.a', a } }),
      say('Here! This one is exactly the same.', { f: null, b: [a, 66, 68, 17] }, { at: [84, 36] }),
      say('Two the same! They belong together.', { r: ['ring', 55, 68, 44, { w: 46, h: 24 }], ...all('jump', 'a', 'b', 'm') }, { at: [55, 28] }),
      say('Now three {s}. One of them is different. Which one?', { d0: ball[0], d1: ball[1], d2: ball[2] }, { fresh: true, at: [50, 24], o: { s } }),
      put(found, { ['d' + at]: [0, 50, 27, , jump], ['d' + l]: [0, 38, 74], ['d' + r]: [0, 62, 74], r: ['ring', 50, 74, 48, { w: 50, h: 26 }] }, { at: [72, 24] }),
    ]; });

  // The same blocks, tidied in two ways. (Never red with green: some children cannot tell them apart.)
  film('log.sort', v => {
    const [one, here] = v.one([
      ['red', say('All the red ones go here. Plop, plop!')],
      ['yellow', say('All the yellow ones go here. Plop, plop!')],
      ['green', say('All the green ones go here. Plop, plop!')]]);
    const [two, there] = v.one([
      ['blue', say('And the blue ones there. Now they are sorted by colour!')],
      ['purple', say('And the purple ones there. Now they are sorted by colour!')]]);
    const [f, g] = v.one([['circle', 'square'], ['star', 'heart'], ['circle', 'triangle'], ['circle', 'rect']]), stars = f === 'star', b = (f, c) => `@${f}.${c}`;
    return [
      say('Oh, what a mess! Blocks everywhere!', { a: [b(f, one), 20, 36, 13], b: [b(g, two), 41, 70, 13, { r: 20 }], c: [b(f, two), 60, 34, 13], d: [b(g, one), 80, 68, 13, { r: -25 }] }, { at: [40, 32] }),
      say('Here are two baskets. One for each colour.', { a: [0, 20, 28], b: [0, 40, 28, , { r: 0 }], c: [0, 60, 28], d: [0, 80, 28, , { r: 0 }], k1: ['basket', 26, 80, 36, { z: 3 }], k2: ['basket', 74, 80, 36, { z: 3 }], m1: ['dot.' + one, 26, 83, 6, { z: 4 }], m2: ['dot.' + two, 74, 83, 6, { z: 4 }] }, { at: [50, 62] }),
      put(here, { a: [0, 18, 60], d: [0, 34, 60] }, { at: [50, 60] }),
      put(there, { b: [0, 66, 60], c: [0, 82, 60] }, { at: [50, 30] }),
      say('Out they come again! Can we sort another way?', { m1: null, m2: null, a: [0, 20, 28], b: [0, 40, 28], c: [0, 60, 28], d: [0, 80, 28] }, { at: [50, 62] }),
      put(stars ? say('Now the stars go here.') : say('Now the round ones go here.'), { m1: [b(f, 'white'), 26, 83, 7, { z: 4 }], a: [0, 18, 60], c: [0, 34, 60] }, { at: [50, 60] }),
      put(stars ? say('And the hearts go there.') : say('And the ones with corners go there.'), { m2: [b(g, 'white'), 74, 83, 6.5, { z: 4 }], b: [0, 66, 60], d: [0, 82, 60] }, { at: [50, 60] }),
      say('The same blocks, but now they are sorted by shape!', all('jump', 'a', 'b', 'c', 'd'), { at: [50, 24] }),
    ]; });

  // Three shapes say hello and turn into something: a house in the sun, a rocket, a clown or an ice cream.
  film('log.shapes', v => {
    const me = ['me', 72, 77, 15, jump], turn = { r: 0 };
    const [plan, built, ta, da] = v.one([
      [say('Now we build. Square at the bottom, triangle on top!'), say('Look, a house! The door is a rectangle. And the circle is the sun.'),
        { q: [0, 42, 73, 22], t: [0, 42, 38, 30, turn] }, { o: ['@rect.yellow', 42, 80, 11, { r: 90, z: 3 }], c: [0, 82, 24, 16], m: me }],
      [say('Now we build. Square at the bottom, triangle on top!'), say('Look, a rocket! The window is a circle. And the fire is a rectangle.'),
        { q: [0, 42, 62, 22], t: [0, 42, 31, 24, turn] }, { c: [0, 42, 62, 12, { z: 3 }], o: ['@rect.orange', 42, 87, 12, { r: 90, z: 1 }], m: me }],
      [say('Now we build. First the square, then the circle, and the triangle on top!'), say('Look, a clown! The mouth is a rectangle. And the hat is a triangle.'),
        { q: [0, 42, 82, 18], c: [0, 42, 55, 18], t: [0, 42, 33.5, 16, turn] }, { o: ['@rect.white', 42, 61, 8, { z: 3 }], e1: ['dot.blue', 38.8, 51, 2.4, { z: 3 }], e2: ['dot.blue', 45.2, 51, 2.4, { z: 3 }], m: me }],
      [say('Now we build. Triangle at the bottom, circle on top!'), say('Look, an ice cream! The wafer is a rectangle.'),
        { q: [0, 72, 82, 15], t: [0, 42, 72, 24, { z: 3 }], c: [0, 42, 46, 20] }, { o: ['@rect.red', 49, 30, 14, { r: -62, z: 1 }], m: ['me', 72, 60, 15, jump] }]]);
    const [c, q, t, d] = v.one([['yellow', 'red', 'blue', 'yellow'], ['orange', 'blue', 'green', 'yellow'], ['yellow', 'purple', 'orange', 'blue']]), roll = v.one('boll', '#🍊', '#🏀', 'kaka', 'äpple');
    return [
      say('This is a circle. It is round and has no corners.', { c: ['@circle.' + c, 18, 66, 18] }, { at: [38, 46] }),
      say('Whee! Round things can roll.', { c: [0, 82, 66], w: [roll, 57, 69, 14, { fx: 'spin' }] }, { at: [60, 38] }),
      say('Here is a square. All its sides are the same length.', { w: null, q: ['@square.' + q, 36, 66, 18] }, { at: [54, 40] }),
      say('Can it roll? Thud! No, the corners are in the way.', { q: [0, 54, , , { r: 90 }] }, { at: [38, 36] }),
      say('And this is a triangle. Let us count the corners!', { t: ['@triangle.' + t, 20, 60, 24], d1: ['dot.' + d, 20, 43.9, 5], d2: ['dot.' + d, 30.6, 74.6, 5], d3: ['dot.' + d, 9.4, 74.6, 5] }, { at: [38, 34] }),
      count(['d1', 'd2', 'd3']).map(b => ({ ...b, at: [38, 34] })),
      say('Oops, now it stands on its head! It is still a triangle.', { d1: null, d2: null, d3: null, t: [0, , , , { r: 180 }] }, { at: [40, 32] }),
      put(plan, ta, { at: [68, 34] }),
      put(built, da, { at: [12, 40] }),
    ]; });

  // Big and small depend on who stands beside you.
  film('log.size', v => {
    const [b, m, e] = v.one([['björn', 'mus', 'elefant'], ['katt', 'groda', 'häst'], ['apa', 'fjäril', 'tiger'], ['räv', 'bi', 'björn'], ['hund', 'igelkott', 'ko']]), small = v.one(1, 0), bg = v.one('day', 'day', 'dusk', 'dusk');
    return [
      say('Here is {b}. Is it big?', { b: [b, 56, 63.6, 18] }, { bg, at: [76, 44], o: { b: b + '.a' } }),
      say('Look, {a}! Beside {m} {b} is big.', { m: [m, 82, 71.6, 8], b: [0, , , , jump] }, { at: [82, 44], o: { a: m + '.a', m: m + '.the', b: b + '.the' } }),
      say('Here comes {e}. Oh! Now {b} looks small.', { e: [e, 22, 55, 32] }, { at: [58, 34], o: { e: e + '.a', b: b + '.the' } }),
      say('Let us stand in line. Smallest first!', { m: [0, 10, 71.6, , jump], e: [0, 36], b: [0, 68] }, { at: [10, 46] }),
      say('Then comes {b}. It is bigger.', { b: [0, 28, , , jump], e: [0, 62] }, { at: [28, 34], o: { b: b + '.the' } }),
      say('And last comes {e}. It is the biggest!', { e: [0, , , , jump] }, { at: [86, 34], o: { e: e + '.the' } }),
      say('Now the other way round! Biggest first and smallest last.', { e: [0, 22], b: [0, 56], m: [0, 82] }, { at: [68, 30] }),
      small ? say('And you? Beside {m} you are really big!', { e: null, b: null, y: ['me', 40, 62, 20], m: [0, 64, , , jump] }, { at: [78, 42], o: { m: m + '.the' } })
        : say('And you? Beside {e} you are small!', { m: null, b: null, y: ['me', 66, 67, 14, jump], e: [0, 34] }, { at: [82, 40], o: { e: e + '.the' } }),
    ]; });

  // Hide and seek.
  film('log.where', v => {
    const w = v.one('katt', 'kanin', 'apa', 'mus', 'hund'), [t, ty, tx] = v.one([['träd', 50, 66], ['hus', 54, 70], ['gran', 50, 62], ['sten', 60, 68]]), k = w + '.the', o = { k };
    const [box, bx, look, into] = v.one([
      ['basket', 74, say('Look, a basket! What do you think {k} will do?'), say('It jumps in! Now {k} is in the basket.')],
      ['bag', 74, say('Look, a bag! What do you think {k} will do?'), say('It jumps in! Now {k} is in the bag.')]]);
    return [
      say('{k} wants to play hide and seek. Close your eyes!', { s: ['stol', 58, 56, 38], k: [w, 24, 72, 14, jump] }, { bg: v.one('day', 'dusk'), at: [24, 36], o }),
      say('Now look! Where is {k}? There, under the chair!', { k: [0, 58, 69, 11] }, { at: [32, 60], o }),
      say('Hop! Now {k} is on the chair.', { k: [0, 58, 43, 14] }, { at: [32, 34], o }),
      say('And now? Now {k} is next to the chair.', { k: [0, 26, 73, 14] }, { at: [26, 40], o }),
      put(look, { s: null, b: [box, 62, bx, box === 'bag' ? 26 : 36, { z: 3 }] }, { at: [62, 36], o }),
      put(into, { k: [0, 62, box === 'bag' ? 59 : 58] }, { at: [84, 40], o }),
      say('Now {k} runs away. Where did it go?', { b: null, t: [t, 50, ty, 42], k: [0, 50, ty - 4, 13, { z: 1 }] }, { at: [16, 40], o }),
      say('Peekaboo! {k} is behind {t}.', { k: [0, tx, 60] }, { at: [86, 34], o: { k, t: t + '.the' } }),
    ]; });

  // A parade shows the rule: the same bit again and again.
  film('log.pattern', v => {
    const [a, b, noise] = v.one([
      ['anka', 'gris', say('Quack, quack! {a}, of course. And then {b}!')],
      ['ko', 'höna', say('Moo, moo! {a}, of course. And then {b}!')],
      ['får', 'häst', say('Baa, baa! {a}, of course. And then {b}!')],
      ['groda', 'kanin', say('Ribbit, ribbit! {a}, of course. And then {b}!')],
      ['hund', 'katt', say('Woof, woof! {a}, of course. And then {b}!')]]);
    const [c, d] = v.one([['dot.red', 'dot.yellow'], ['äpple', 'banan'], ['bil', 'tåg'], ['sol', 'måne']]), ball = c === 'dot.red', o = { a: a + '.a', b: b + '.a' }, p = [a, b], ring = x => ['ring', x, 68, 29, { w: 29, h: 18 }];
    return [
      say('A parade! First comes {a}, then {b}.', seq('p', p, 2, 12.5, 15, 68, 13), { at: [46, 42], o }),
      say('Then {a} again. And {b} again!', seq('p', p, 2, 42.5, 15, 68, 13, 2), { at: [74, 42], o }),
      say('{a}, {b}, {a}, {b}, again and again. That is a pattern!', { r1: ring(20), r2: ring(50) }, { at: [36, 32], o: { a, b } }),
      say('Someone is hiding! Who do you think comes next?', { q: ['cloak', 72.5, 68, 13, shake] }, { at: [72.5, 36] }),
      put(noise, { q: null, ...seq('p', p, 2, 72.5, 15, 68, 13, 4), r3: ring(80) }, { at: [64, 32], o }),
      put(ball ? say('Red, yellow, red, red? Oops, something is wrong!') : say('{a}, {b}, {a}, {a}? Oops, something is wrong!'), { ...seq('b', [c, d], 3, 12.5, 15, 60, 13), x: [c, 57.5, 60, 13, shake] }, { fresh: true, at: [57.5, 32], o: { a: c, b: d } }),
      put(ball ? say('A yellow one should be there. Now it is right!') : say('It should be {b}. Now it is right!'), { x: [0, 86, 24], b4: [d, 57.5, 60, 13] }, { at: [57.5, 32], o: { b: d + '.a' } }),
      put(ball ? say('Red, yellow, red, yellow. You can go on and on!') : say('{a}, {b}, {a}, {b}. You can go on and on!'), { x: [0, 72.5, 60], b6: [d, 87.5, 60, 13], ...all('jump', 'b1', 'b2', 'b3', 'b4') }, { at: [50, 28], o: { a: c, b: d } }),
    ]; });

  // A dance with a longer bit, then three things in turn.
  film('log.pattern2', v => {
    const C = '#👏', S = 'fot', [dance, first, again, answer] = v.one([
      [[C, S, S], say('Clap, stomp, stomp! You do it too!'), say('Once more. Clap, stomp, stomp!'), say('We clap! And then stomp, stomp again.')],
      [['ko', 'får', 'får'], say('Moo, baa, baa! You do it too!'), say('Once more. Moo, baa, baa!'), say('We say moo! And then baa, baa again.')],
      [[C, C, S], say('Clap, clap, stomp! You do it too!'), say('Once more. Clap, clap, stomp!'), say('We clap! Then we clap again, and stomp.')],
      [[S, C, C], say('Stomp, clap, clap! You do it too!'), say('Once more. Stomp, clap, clap!'), say('We stomp! And then clap, clap again.')]]);
    const three = v.one([['@circle.red', '@square.blue', '@triangle.yellow'], ['sol', 'måne', 'stjärna'], ['tåg', 'bil', 'båt'], ['@circle.green', '@square.orange', '@triangle.purple'], ['äpple', 'banan', 'morot']]), shape = three[0][0] === '@', h = v.one(1, 2), [a, b, c] = three;
    const second = seq('s', three, 3, 57.5, 15, 64, 13, 3), hid = 's' + (h + 4), x = second[hid][1], ring = (x, w, h) => ['ring', x, 66, w, { w, h }];
    return [
      put(first, seq('a', dance, 3, 12.5, 15, 66, 13), { at: [62, 40] }),
      put(again, seq('a', dance, 3, 57.5, 15, 66, 13, 3), { at: [50, 34] }),
      say('This bit comes again and again.', { r1: ring(27.5, 44, 20), r2: ring(72.5, 44, 20) }, { at: [50, 30] }),
      say('Now the bit starts again. What do we do first?', { ...seq('a', dance, 6, 10, 10, 66, 8.5), r1: ring(20, 29.5, 14), r2: ring(50, 29.5, 14), q: ['cloak', 70, 66, 9.5, shake] }, { at: [70, 38] }),
      put(answer, { q: null, ...seq('a', dance, 3, 70, 10, 66, 8.5, 6), r3: ring(80, 29.5, 14) }, { at: [80, 38] }),
      put(shape ? say('Here is a trickier pattern: circle, square, triangle!') : say('Here is a trickier pattern: {a}, {b}, {c}!'), seq('s', three, 3, 12.5, 15, 64, 13), { fresh: true, at: [62, 38], o: { a, b, c } }),
      say('Then it starts again. But who is hiding there?', { ...second, [hid]: null, q: ['cloak', x, 64, 13, shake] }, { at: [x, 32] }),
      put(!shape ? say('{b}! It always comes after {a}.') : h === 1 ? say('The square! It always comes after the circle.') : say('The triangle! It always comes after the square.'), { q: null, [hid]: second[hid], ['s' + (h + 1)]: [0, , , , jump], r1: ['ring', 27.5, 64, 44, { w: 44, h: 20 }], r2: ['ring', 72.5, 64, 44, { w: 44, h: 20 }] }, { at: [50, 30], o: { b: three[h] + '.the', a: three[h - 1] + '.the' } }),
    ]; });

  // Arrows above, hops below: one arrow is one step. The second time the way bends, left or right, down or up.
  film('log.path', v => {
    const [k, c] = v.one([['kanin', 'morot'], ['apa', 'banan'], ['mus', 'kaka'], ['hund', 'ben'], ['björn', 'jordgubbe']]), [dx, dy] = v.one([[1, 1], [-1, 1], [1, -1], [-1, -1]]), down = dy > 0;
    const x = i => r2(50 + dx * (i - 1.5) * 12.825), y = i => r2(62 + dy * (i - 1) * 20.52), side = { r: dx > 0 ? 0 : 180 }, turn = { r: dy * 90 }, o = { c: c + '.a' };
    return [
      say('{k} is hungry. But {c} is far away!', { g: ['grid.4.1', 50, 68, 72], k: [k, 23.26, 68, 13], c: [c, 76.74, 68, 12] }, { at: [50, 34], o: { k: k + '.the', c: c + '.the' } }),
      say('An arrow shows the way. One arrow, one hop!', { a1: ['arrow', 34, 26, 12], k: [0, 41.09, , , jump] }, { at: [16, 28] }),
      say('Another arrow, another hop!', { a2: ['arrow', 50, 26, 12], k: [0, 58.91, , , jump] }, { at: [16, 28] }),
      say('And one more. Munch, munch, yum!', { a3: ['arrow', 66, 26, 12], k: [0, 76.74, , , jump], c: [0, 76.74, 76, 6, { z: 3 }] }, { at: [84, 34] }),
      put(down ? say('Look, {c} again! But now it is down there. Which way?') : say('Look, {c} again! But now it is up there. Which way?'), { g: ['grid.4.3', 50, 62, 52], k: [k, x(0), y(0), 10], c: [c, x(2), y(2), 9.5] }, { fresh: true, at: [84, 66], o }),
      say('First sideways. Hop, hop!', { b1: ['arrow', 33.5, 14, 9, side], b2: ['arrow', 44.5, 14, 9, side], k: [0, x(2), , , jump] }, { at: [14, 24] }),
      put(down ? say('Then the arrows point down. Hop, hop! Yum!') : say('Then the arrows point up. Hop, hop! Yum!'), { b3: ['arrow', 55.5, 14, 9, turn], b4: ['arrow', 66.5, 14, 9, turn], k: [0, , y(2), , jump], c: [0, , r2(y(2) + 5.5), 5, { z: 3 }] }, { at: [84, 34] }),
      say('Look at the arrows. They show the whole way!', all('glow', 'b1', 'b2', 'b3', 'b4'), { at: [84, 24] }),
    ]; });

  // Straight on is not always best: think first, go round, compare. The short way is above or below, to the right or left.
  film('log.path2', v => {
    const [h, b, c] = v.one([['hund', 'ben', 'krokodil'], ['mus', 'kaka', 'katt'], ['kanin', 'morot', 'räv'], ['apa', 'banan', 'tiger'], ['gris', 'äpple', 'orm']]), [dx, dy] = v.one([[1, 1], [1, -1], [-1, 1], [-1, -1]]), up = dy > 0;
    // Columns 0 to 3 from start to goal; rows count from the short way: 0 there, 1 straight ahead, 3 the long way round.
    const x = i => r2(50 + dx * (i - 1.5) * 10.827), y = i => r2(62 + dy * (i - 1.5) * 17.32), arrow = (i, r) => ['arrow', 31 + 9.5 * i, 13, 8, { r }], on = dx > 0 ? 0 : 180;
    const dots = (name, look, s, cells) => Object.fromEntries(cells.map(([i, j], n) => [name + (n + 1), [look, x(i), y(j), s]]));
    return [
      say('{h} wants {b}. But {c} is in the way!', { g: ['grid.4.4', 50, 62, 44], h: [h, x(0), y(1), 8.5], c: [c, x(2), y(1), 9], s: ['sten', x(2), y(2), 8], b: [b, x(3), y(1), 8] }, { at: [82, 40], o: { h: h + '.the', b: b + '.the', c: c + '.a' } }),
      say('Straight ahead? Snap! No, that will not work.', { x1: arrow(0, on), x2: arrow(1, on), h: [0, x(1)], c: [0, , , , shake] }, { at: [14, 30] }),
      say('Back again! We must go around. Let us think first.', { x1: null, x2: null, h: [0, x(0)] }, { at: [16, 50] }),
      put(up ? say('Up first. The way is free there!') : say('Down first. The way is free there!'), { p1: arrow(0, -90 * dy), h: [0, , y(0)] }, { at: [16, 36] }),
      say('Then tiptoe past. Shh, shh!', { p2: arrow(1, on), p3: arrow(2, on), p4: arrow(3, on), h: [0, x(3)] }, { at: [84, 36] }),
      put(up ? say('And down again. Yum, {b}!') : say('And up again. Yum, {b}!'), { p5: arrow(4, 90 * dy), h: [0, , y(1), , jump], b: [0, , r2(y(1) + 5.66), 5, { z: 3 }] }, { at: [84, 40], o: { b: b + '.a' } }),
      say('You can walk this way too. But it is longer!', dots('l', 'dot.blue', 4, [[0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2]]), { at: [18, up ? 72 : 48] }),
      put(up ? say('The way up there was the shortest. Good thinking!') : say('The way down there was the shortest. Good thinking!'), { ...dots('u', 'dot.yellow', 5, [[0, 0], [1, 0], [2, 0], [3, 0]]), h: [0, , , , jump] }, { at: [84, up ? 34 : 60] }),
    ]; });
})();
