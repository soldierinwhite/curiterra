// Lessons for the Number Skerries. One idea each, in the order a child meets it. Each is a recipe that is cast anew
// every time (see AGENTS.md). Version 0 takes the first choice everywhere. The nouns next to "one" are chosen so that
// Swedish en/ett fits.
'use strict';
(() => {
  const { film, say, count, row } = KV.Film, J = { fx: 'jump' }, DAYS = ['day', 'dusk', 'day'];
  // name1, name2 ... each of them with these options, and all of them jumping.
  const names = (k, n, from = 1) => [...Array(n)].map((_, i) => k + (from + i)), each = (o, ...list) => Object.fromEntries(list.flat().map(k => [k, [0, , , , o]])), jump = (...list) => each(J, ...list);
  // n things put or moved to the spots [[x, y], ...], called name1, name2 ...
  const put = (name, spots, look = 0, size, o) => Object.fromEntries(spots.map(([x, y], i) => [name + (i + 1), [look, +x.toFixed(2), +y.toFixed(2), size, o]]));
  // n of the same thing on top of each other, from y and up, called name1, name2, ...
  const stack = (look, n, x, y, size, step, name) => put(name, [...Array(n)].map((_, i) => [x, y - i * step]), look, size);
  // n things spread out in the crown of a tree of size s at x, y.
  const crown = (look, n, x, y, s, size, name) => put(name, [[-5, -12], [4.5, -15], [0, -5.5], [-6.5, -1], [6.5, -2]].slice(0, n).map(([a, b]) => [x + a * s / 30, y + b * s / 30]), look, size);
  // One number said while a thing hops to a new place.
  const hop = (n, name, x, y, at = name) => ({ n, put: { [name]: [0, x, y, , J] }, at });
  // Count 1, 2, 3 ... while a whole group jumps for each number.
  const groups = (list, at) => list.map((g, i) => ({ n: i + 1, put: jump(g), at }));
  // Count in a row with Lysa at height y, straight above or below each thing, so that she never covers the next one.
  const over = (names, x, gap, y, from = 1) => count(names, from).map((b, i) => ({ ...b, at: [x + gap * i, y] }));

  film('num.more', v => {
    const w = v.one('äpple', 'fågel', 'päron', 'fjäril'), [a, b] = v.one([[2, 4], [3, 1], [2, 5], [4, 2], [1, 3], [5, 3]]), few = Math.min(a, b), most = Math.max(a, b);
    const x = i => 50 + (i - (most - 1) / 2) * 17, line = n => [...Array(n)].map((_, i) => i), pair = i => ({ ['r' + (i + 1)]: ['ring', x(i), 50, 14, { w: 14, h: 44 }], ...jump('a' + (i + 1), 'b' + (i + 1)) }), up = a > b;
    return [
      say('Look! Two trees with {w}.', { t1: ['träd', 27, 44, 30], t2: ['träd', 73, 44, 30], ...crown(w, a, 27, 44, 30, 6, 'a'), ...crown(w, b, 73, 44, 30, 6, 'b') }, { at: [50, 22], bg: v.one(DAYS), o: { w: w + '.s' } }),
      say('Which tree has more {w}? Let us make pairs!', { t1: null, t2: null, ...put('a', line(a).map(i => [x(i), 32]), w, 11), ...put('b', line(b).map(i => [x(i), 68]), w, 11) }, { at: [50, 10], o: { w: w + '.s' } }),
      say('These two are friends.', pair(0), { at: [x(0), 10] }),
      line(few - 1).map(i => say('These two are friends too.', pair(i + 1), { at: [x(i + 1), 10] })),
      say('But these have no friend. So here there are more!', jump(names(up ? 'a' : 'b', most - few, few + 1)), { at: [(x(few) + x(most - 1)) / 2, up ? 58 : 42] }),
      up ? say('And down here there are fewer.', jump(names('b', few)), { at: [x(few), 68] }) : say('And up here there are fewer.', jump(names('a', few)), { at: [x(few), 32] }),
    ];
  });
  film('num.see3', v => {
    const [m, k] = v.one([['mus', 'katt'], ['kanin', 'räv'], ['hund', 'apa'], ['gris', 'ko']]), n = v.one(3, 2, 3), j = 5 - n, [c, d] = v.one([['red', 'blue'], ['purple', 'orange'], ['green', 'red']]);
    return [
      say('Shh! Somebody is hiding under the blanket.', { c: ['cloak', 50, 56, 50, { z: 3 }], ...put('m', n > 2 ? [[36.5, 58], [50, 58], [63.5, 58]] : [[43, 58], [57, 58]], m, 12, { o: 0 }) }, { at: [14, 40] }),
      say('Peekaboo! {m}! You can see it right away.', { c: null, ...put('m', Array(n).fill([]).map((_, i) => [50 + (i - (n - 1) / 2) * 13.5, 58]), 0, undefined, { o: 1, ...J }) }, { at: [50, 22], o: { m: [n, m] } }),
      say('They run around. There are still {n}!', put('m', n > 2 ? [[24, 76], [50, 48], [76, 74]] : [[74, 76], [28, 54]]), { at: [50, 18], o: { n } }),
      say('Three dots in a row. Three dots like a little mountain.', { p: ['@square.white', 26, 54, 32, { z: 1 }], q: ['@square.white', 74, 54, 32, { z: 1 }], ...row('dot.' + c, 3, 54, 7, { x: 26, gap: 9, name: 'a' }), ...put('b', [[74, 44], [67, 64], [81, 64]], 'dot.' + d, 7) }, { fresh: true, at: [50, 16] }),
      say('And here? Two and two. That makes four!', { q: null, b1: null, b2: null, b3: null, p: [0, 50, 54], ...put('a', [[43, 44], [43, 64], [57, 44], [57, 64]], 'dot.' + c, 7), r1: ['ring', 43, 54, 11, { w: 11, h: 23 }], r2: ['ring', 57, 54, 11, { w: 11, h: 23 }] }, { at: [76, 34] }),
      say('Now look really fast!', row(k, j, 58, j > 2 ? 12 : 16, { gap: j > 2 ? 13.5 : 18, name: 'k' }), { fresh: true, at: [14, 24] }),
      say('Oops, they hid! How many {k} did you see?', { c: ['cloak', 50, 56, 50, { z: 3 }], ...each({ o: 0 }, names('k', j)) }, { at: [14, 40], o: { k: k + '.s' } }),
      say('{k}! You knew it without counting.', { c: null, ...each({ o: 1, ...J }, names('k', j)) }, { at: [50, 22], o: { k: [j, k] } }),
    ];
  });
  film('num.count5', v => {
    const [w, fly] = v.one([['anka'], ['raket', 1], ['fisk'], ['delfin'], ['fjäril', 1], ['svan']]), n = v.one(4, 5, 3, 4, 5), gap = n > 4 ? 17 : 19, x = 50 - (n - 1) / 2 * gap, all = names('a', n), o = { w: w + '.s', one: w, all: [n, w], n }, at = [50, fly ? 14 : 20];
    // A finger wanders along the row, so that the child sees what "one at a time" means. Whoever flies is higher up.
    const up = fly ? 12 : 0, start = { ...row(w, n, 62 - up, 14, { gap, name: 'a' }), f: ['#👇', 94, 41 - up, 9, { o: 0, z: 3 }] }, about = { r: null, ...put('a', [[72, 80], [24, 60], [46, 82], [60, 58], [88, 60]].slice(0, n).map(([x, y]) => [x, y - up * 1.5])) }, high = 17 - up / 2;
    return [
      fly ? say('How many {w} are flying? Let us count!', start, { at, o }) : say('How many {w} are swimming? Let us count!', start, { bg: 'water', at, o }),
      say('Point at one {one} at a time.', { f: [0, x, , , { o: 1 }], a1: [0, , , , J] }, { at: [x, high], o }),
      over(all, x, gap, high).map((b, i) => ({ ...b, put: { ...b.put, f: [0, x + gap * i] } })),
      say('The last number tells how many. {all}!', { f: null, r: ['ring', 50, 62 - up, 80, { w: gap * (n - 1) + 24, h: 24 }] }, { at, o }),
      fly ? say('Now they fly around. Are there still {n}?', about, { at, o }) : say('Now they swim around. Are there still {n}?', about, { at, o }),
      say('Yes! It does not matter where they are.', jump(all), { at }),
    ];
  });
  film('num.digit5', v => {
    const w = v.one('kaka', 'jordgubbe', 'morot', 'päron'), [n, lie] = v.one([[3, 4], [2, 5], [4, 3]]), m = v.one('mus', 'katt', 'groda', 'hund', 'kanin'), o = { all: [n, w], n, lie, m }, K = names('k', n), C = v.one([['red', 'blue', 'yellow', 'purple', 'orange'], ['green', 'orange', 'blue', 'red', 'purple']]);
    return [
      say('Look, {all}. Yummy!', { b: ['låda', 76, 57, 32, { z: 3 }], ...row(w, n, 66, 12, { x: 30, gap: 14, name: 'k' }) }, { at: [30, 34], o }),
      say('We hide them in the box. Now nobody can see them!', { ...put('k', K.map(() => [76, 57]), 0, undefined, { o: 0 }), b: [0, , , , { fx: 'shake' }] }, { at: [50, 40] }),
      say('So we write on the box. This says {n}.', { n: ['~' + n, 76, 62, 15, { z: 4 }] }, { at: [52, 58], o }),
      say('Now everyone knows what is inside. {all}!', put('k', K.map((_, i) => [(n > 3 ? 73 : 76) + (i - (n - 1) / 2) * (n > 3 ? 12.5 : 14), 19]), 0, undefined, { o: 1, ...J }), { at: [40, 30], o }),
      say('These are called numerals. Each one tells how many.', Object.assign({}, ...C.map((c, i) => ({ ['n' + (i + 1)]: ['=' + (i + 1), 18 + 16 * i, 20, 9], ...stack('dot.' + c, i + 1, 18 + 16 * i, 86, 6, 10.2, 'abcde'[i]) }))), { fresh: true, at: [18, 58] }),
      groups(C.map((_, i) => ['n' + (i + 1), ...names('abcde'[i], i + 1)]), [18, 58]),
      say('This box says {lie}. Let us peek inside!', { b: ['låda', 50, 62, 34], n: ['=' + lie, 50, 68, 11, { z: 4 }], m: [m, 50, 56, 13, { o: 0, z: 1 }] }, { fresh: true, at: [24, 40], o }),
      say('Only one {m}! Then the box has to say one.', { m: [0, 50, 22, , { o: 1, ...J }], n: ['=1', , , , { fx: 'glow' }] }, { at: [24, 40], o }),
    ];
  });
  film('num.count10', v => {
    const [m, c] = v.one([['höna', '#🐥'], ['gris', '#🐖'], ['hund', '#🐕'], ['kanin', '#🐇'], ['mus', '#🐁']]), t = v.one('träd', 'hus', 'sten', 'gran'), up = names('c', 5), down = names('c', 4, 6);
    const start = { h: [m, 12, 60, 17], t: [t, 87, 52, 22], ...put('c', [[30, 50], [44, 53], [58, 50], [26, 70], [40, 71], [54, 69], [69, 72], [33, 89], [61, 89]], c, 9) }, how = { at: [30, 24], bg: v.one(DAYS), o: { m } };
    return [
      m === 'höna' ? say('Mother Hen has ten chicks. Are they all here?', start, how) : say('Mother {m} has ten little ones. Are they all here?', start, how),
      say('They run all over! We put them in rows.', put('c', [...up, ...down].map((_, i) => [27 + 10.5 * (i % 5), i < 5 ? 46 : 70])), { at: [48, 24] }),
      over(up, 27, 10.5, 27), over(down, 27, 10.5, 88, 6),
      say('Only nine? Then one is missing!', { h: [0, , , , { fx: 'shake' }] }, { at: [26, 26] }),
      say('Peekaboo! There it is, behind {t}.', { c10: [c, /träd|gran/.test(t) ? 79.5 : 75.5, 62, 9, { z: 1, ...J }] }, { at: [66, 24], o: { t: t + '.the' } }),
      say('Come here, little one! After nine comes ten.', { c10: [0, 69, 70, , { z: 2, ...J }] }, { at: [82, 86] }),
      say('Ten! Five up here, and five down there.', { r1: ['ring', 48, 46, 55, { w: 55, h: 12.5 }], r2: ['ring', 48, 70, 55, { w: 55, h: 12.5 }], h: [0, , , , J] }, { at: [48, 24] }),
    ];
  });
  // Eight stays a snowman: that picture is the memory hook.
  film('num.digit10', v => {
    const w = v.one('bi', 'jordgubbe', 'fjäril', 'kaka', 'fisk'), m = v.one('mus', 'katt', 'apa', 'gris'), M = names('m', 7);
    return [
      say('{w}! The six has a big round tummy.', { ...row(w, 3, 26, 11, { x: 30, gap: 14, name: 'a' }), ...row(w, 3, 48, 11, { x: 30, gap: 14, name: 'b' }), n: ['~6', 76, 46, 30] }, { at: [56, 13], o: { w: [6, w] } }),
      say('Hop! The six stands on its head. Now it is nine!', { n: [0, , , , { r: 180 }], ...row(w, 3, 70, 11, { x: 30, gap: 14, name: 'c' }) }, { at: [56, 13] }),
      say('{w}! The nine has a big round head.', { n: null, m: ['~9', 76, 46, 30], ...jump(names('a', 3), names('b', 3), names('c', 3)) }, { at: [56, 13], o: { w: [9, w] } }),
      say('Eight snowballs! The eight looks like a snowman.', { s: ['#⛄', 32, 42, 28], n: ['~8', 66, 42, 28], ...row('dot.white', 8, 84, 8, { gap: 11, name: 'd' }) }, { fresh: true, bg: 'night', at: [88, 24] }),
      say('{m}! The seven has a roof and a slide.', { n: ['~7', 50, 44, 30], ...put('m', [17, 28, 39, 61, 72, 83].map(x => [x, 86]), m, 9), m7: [m, 57, 18, 9, { z: 3 }] }, { fresh: true, bg: 'day', at: [22, 30], o: { m: [7, m] } }),
      say('Whee! One {m} goes down the slide.', { m7: [0, 50, 86] }, { at: [22, 30], o: { m } }),
      say('They all run home. None left! That is zero.', { n: null, h: ['hus', 18, 52, 24], z: ['~0', 54, 42, 28], ...put('m', M.map(() => [18, 58]), 0, undefined, { o: 0 }) }, { at: [78, 26] }),
      say('A one jumps in before the zero. Now it says ten!', { h: null, ...Object.fromEntries(M.map(k => [k, null])), e: ['~1', 24, 42, 28], t: ['ten.10', 84, 42, 26] }, { at: [84, 18] }),
    ];
  });
  film('num.order', v => {
    const f = v.one('groda', 'kanin', 'fågel', 'katt'), [a, b, h] = v.one([[3, 8, 6], [2, 7, 5], [4, 9, 7]]), from = v.one(3, 5, 4), x = n => 10 + 8 * n, mix = v.one([[3, 1, 5, 2, 4], [2, 5, 1, 4, 3], [4, 2, 5, 3, 1], [5, 3, 1, 4, 2]]), to = [...Array(from)].map((_, i) => from - i);
    return [
      say('Oh dear! The numbers are all mixed up.', Object.fromEntries(mix.map((n, i) => ['n' + n, ['=' + n, 16 + 17 * i, i % 2 ? 42 : 64, 11, { r: [-12, 8, -6, 14, -9][i] }]])), { at: [50, 22] }),
      say('Each one finds its place: one, two, three, four, five.', put('n', mix.map((_, i) => [18 + 16 * i, 56]), 0, undefined, { r: 0 }), { at: [50, 22] }),
      say('This is the number line. {f} hops from number to number.', { l: ['line.0.10', 50, 74, 80], f: [f, 10, 58, 10] }, { fresh: true, at: [30, 34], o: { f: f + '.the' } }),
      [...Array(a)].map((_, i) => hop(i + 1, 'f', x(i + 1), 58)),
      say('Here is {a}. Far away is {b}. {b} is more!', { a: ['ten.' + a, 34, 30, 26], s: ['stjärna', x(b), 58, 10], b: ['ten.' + b, 74, 30, 26] }, { at: [54, 18], o: { a, b } }),
      say('Someone is hiding between {a} and {b}. Who can it be?', { a: null, b: null, s: null, f: [0, x(h - 1), 58], c: ['cloak', x(h), 75, 7.5, { z: 4 }] }, { at: [x(h) + 6, 44], o: { a: h - 1, b: h + 1 } }),
      say('{n}! {n} always lives between {a} and {b}.', { c: null, f: [0, x(h), 58, , J] }, { at: 'f', o: { n: h, a: h - 1, b: h + 1 } }),
      say('Now backwards, like a rocket! Count along.', { f: [0, x(from), 58], k: ['raket', 78, 44, 18] }, { at: [50, 26] }),
      to.map(n => hop(n, 'f', x(n), 58)),
      say('Zero! Blast off!', { f: [0, 10, 58, , J], k: [0, 88, 18] }, { at: [50, 26] }),
    ];
  });
  film('num.onemore', v => {
    const n = v.one(4, 3, 5, 2), m = v.one('mus', 'katt', 'apa', 'björn', 'panda'), p = v.one('äpple', 'ägg', 'päron'), q = v.one(5, 6, 4, 7), g = Math.min(13, 65 / q), z = Math.min(11, g - .8), L = [82, 34], C = [...v.some(6, ['red', 'yellow', 'blue', 'green', 'orange', 'purple']), 'red'], y = i => 88 - 12 * i, o = { a: n, b: n + 1, c: n + 2, m: m + '.the', p: [q, p], q: q + 1 };
    const block = i => ({ ['t' + (i + 1)]: ['@square.' + C[i % 6], 34, y(i), 7], n: ['=' + (i + 1), 66, 56, 18, J] }), step = i => hop(i, 'm', 22 + 8 * i, 72 - 12 * i, L);
    return [
      say('We are building a tower. {a} blocks high!', Object.assign({}, ...C.slice(0, n).map((_, i) => block(i))), { at: [16, y(n)], o }),
      say('One more on top. Now there are {b}!', block(n), { at: [16, y(n)], o }),
      say('And one more. After {b} comes {c}!', block(n + 1), { at: [16, y(n + 1)], o }),
      say('Oops, one falls off! One less than {c} is {b}.', { ['t' + (n + 2)]: [0, 14, 88, , { r: -90 }], n: ['=' + (n + 1), , , , J] }, { at: [16, Math.min(y(n), 52)], o }),
      say('Look, stairs! Every step is one block higher.', Object.assign({}, ...[0, 1, 2, 3, 4].map(i => ({ ...stack('@square.' + C[i], i + 1, 30 + 8 * i, 72, 7, 12, 'abcde'[i]), ['n' + (i + 1)]: ['=' + (i + 1), 30 + 8 * i, 88, 5] }))), { fresh: true, at: L }),
      say('{m} climbs up. One more every time!', { m: [m, 20, 71, 8] }, { at: L, o }),
      [1, 2, 3, 4, 5].map(step),
      say('And down again. One less every time!', { m: [0, , , , { fx: 'spin' }] }, { at: L }),
      [4, 3, 2, 1].map(step),
      say('{p}, and one more. Just say the next number: {q}!', { ...put('p', [...Array(q)].map((_, i) => [11 + g * i, 68]), p, z), last: [p, 84, 68, z], n: ['=' + (q + 1), 50, 28, 14] }, { fresh: true, at: [84, 44], o }),
    ];
  });
  film('num.add5', v => {
    const [w, tip] = v.one([['groda'], ['mus', 1], ['kanin'], ['katt', 1], ['fågel'], ['igelkott', 1]]), [a, b] = v.one([[2, 3], [3, 2], [2, 2], [4, 1]]), n = a + b, x = i => 50 + (i - (n - 1) / 2) * 16, A = names('a', a), B = names('b', b), o = { a: [a, w], b, w: b > 1 ? w + '.s' : w, x: a, n };
    const come = put('b', B.map((_, i) => [x(a + i) + 6, 68]), w, 14), at = [x(a + (b - 1) / 2) + 6, 38];
    return [
      say('{a} sit on the grass.', put('a', A.map((_, i) => [x(i) - 6, 68]), w, 14), { at: [x((a - 1) / 2) - 6, 38], bg: v.one(DAYS), o }),
      b < 2 ? say('Look! One more {w} comes.', come, { at, o }) : tip ? say('Tip, tap! {b} more {w} come.', come, { at, o }) : say('Hop, hop! {b} more {w} come.', come, { at, o }),
      say('We put them together. That is called adding.', { ...put('a', A.map((_, i) => [x(i), 68])), ...put('b', B.map((_, i) => [x(a + i), 68])), r: ['ring', 50, 68, 90, { w: 16 * n + 14, h: 24 }] }, { at: [50, 34] }),
      over([...A, ...B], x(0), 16, 38),
      say('{x} plus {b} is {n}.', { s: [`=${a} + ${b} = ${n}`, 50, 28, 11] }, { at: [84, 24], o }),
      say('This little cross is called plus. It means: put together.', { s: null, r: null, p: ['=+', 50, 30, 20] }, { at: [71, 20] }),
    ];
  });
  film('num.bond5', v => {
    const w = v.one('kanin', 'groda', 'apa', 'hund'), [p, q, r, see] = v.one([[3, 2, 1, 3], [2, 3, 4, 2], [3, 2, 4, 2]]), K = names('k', 5), mid = k => [14 + 6.25 * (k - 1), 82.5 - 6.25 * (4 - k)], low = [54, 30], side = [90, 25], sum = k => [`=${k} + ${5 - k} = 5`, 50, 25, 10], say2 = k => ({ a: k, b: 5 - k });
    // k of them here and the rest over there; those that change place (now j here) jump.
    const part = (k, j) => ({ ...Object.fromEntries(K.map((id, i) => [id, [0, i < k ? 14 + 12.5 * i : 32.5 + 12.5 * i, , , (i < k) !== (i < j) ? J : undefined]])), r1: ['ring', mid(k)[0], 66, 9, { w: 12.5 * k + 3, h: 22 }], r2: ['ring', mid(k)[1], 66, 9, { w: 12.5 * (5 - k) + 3, h: 22 }] });
    return [
      say('Here live five {w}. They love to hop!', row(w, 5, 66, 11, { gap: 13, name: 'k' }), { at: [50, 30], bg: v.one('day', 'dusk'), o: { w: w + '.s' } }),
      say('Hop! {a} stay here, and {b} go over there.', part(p, 5), { at: low, o: say2(p) }),
      say('{a} plus {b} is five. They are friends of five!', { s: sum(p) }, { at: side, o: say2(p) }),
      say('Another hop! {a} here and {b} there. Still five!', { ...part(q, p), s: sum(q) }, { at: side, o: say2(q) }),
      r < 2 ? say('And now? One here and four there. Still five!', { ...part(r, q), s: sum(r) }, { at: side }) : say('And now? Four here and one there. Still five!', { ...part(r, q), s: sum(r) }, { at: side }),
      say('Now some of them hide. You only see {a}.', { ...part(see, r), s: null, r1: null, r2: null, c: ['cloak', mid(see)[1], see < 3 ? 58 : 66, 12.5 * (5 - see) + 16, { z: 3 }] }, { at: [mid(see)[0], 34], o: say2(see) }),
      say('{a} needs a friend to make five. How many are hiding?', { c: [0, , , , { fx: 'shake' }] }, { at: [mid(see)[0], 34], o: say2(see) }),
      say('{b}! {a} and {b} make five, every time.', { c: null, ...jump(K.slice(see)), s: sum(see) }, { at: side, o: say2(see) }),
    ];
  });
  film('num.sub5', v => {
    const [m, f] = v.one([['apa', 'banan'], ['kanin', 'morot'], ['häst', 'äpple'], ['mus', 'kaka']]), [n, k] = v.one([[5, 2], [4, 2], [5, 3]]), left = n - k, [d, t] = v.one([['fågel', 3], ['uggla', 4], ['fjäril', 3], ['fågel', 4], ['uggla', 3]]), gone = names('b', k, left + 1), o = { all: [n, f], m, k, n, left, birds: [t, d], t, t1: t - 1 };
    return [
      say('{all}! And here comes a hungry {m}.', { ...put('b', [...Array(n)].map((_, i) => [11 + 12.5 * i, 68]), f, 11), m: [m, 84, 58, 23] }, { at: [36, 34], o }),
      say('Munch, munch! It eats {k} of them.', { ...Object.fromEntries(gone.map((id, i) => [id, [0, 84 + (i - (k - 1) / 2) * (k > 2 ? 10 : 12), 70, , { z: 3 }]])), m: [0, , , , { fx: 'shake' }] }, { at: [60, 34], o }),
      say('Those {k} are gone. How many are left?', { ...Object.fromEntries(gone.map(id => [id, null])), r: ['ring', 11 + 6.25 * (left - 1), 68, 40, { w: 12.5 * left + 2.5, h: 22 }] }, { at: [56, 50], o }),
      over(names('b', left), 11, 12.5, 41),
      say('{n} minus {k} is {left}.', { s: [`=${n} − ${k} = ${left}`, 48, 25, 11] }, { at: [92, 22], o }),
      say('This little line is called minus. It means: take away.', { s: null, r: null, p: ['=−', 50, 28, 20] }, { at: [71, 20] }),
      say('{birds} sit in the tree.', { t: ['träd', 78, 50, 36], ...crown(d, t, 78, 50, 36, 7.5, 'd') }, { fresh: true, at: [48, 24], o }),
      say('One flies away! {t} minus one is {t1}.', { d1: [0, 20, 18, , J], s: [`=${t} − 1 = ${t - 1}`, 31, 56, 9] }, { at: [48, 24], o }),
    ];
  });
  // Six stays, so that it can be shared by two and then by three.
  film('num.share', v => {
    const [pals, c, w] = v.one([[['björn', 'kanin'], 'räv', 'jordgubbe'], [['hund', 'katt'], 'mus', 'kaka'], [['apa', 'elefant'], 'panda', 'banan'], [['robot', 'nalle'], 'docka', 'boll'], [['ko', 'häst'], 'gris', 'morot']]), [a, b] = v.some(2, pals), at = [50, 34], o = { a: a + '.the', b: b + '.the', c: c + '.the', w: [6, w] };
    const pile = [[40.5, 62], [50, 62], [59.5, 62], [40.5, 80], [50, 80], [59.5, 80]];
    return [
      say('{a} and {b} have found {w}.', { b: [a, 20.5, 32, 18], k: [b, 79.5, 32, 18], ...put('s', pile, w, 9) }, { at, bg: v.one(DAYS), o }),
      say('{a} takes five! {b} gets only one. Is that fair?', { ...put('s', [[10, 62], [20.5, 62], [31, 62], [15, 80], [26, 80], [79.5, 62]]), k: [0, , , , { fx: 'shake' }] }, { at, o }),
      say('No! Put them all back. We share one at a time.', put('s', pile), { at }),
      say('One for you, and one for you.', { s1: [0, 10, 62], s3: [0, 90, 62] }, { at }),
      say('One for you, and one for you.', { s4: [0, 20.5, 62], s6: [0, 79.5, 62] }, { at }),
      say('And one more each. Now we have shared them all!', { s2: [0, 31, 62], s5: [0, 69, 62] }, { at }),
      say('Three for {a}, three for {b}. Now it is fair!', { r1: ['ring', 20.5, 62, 34, { w: 34, h: 16 }], r2: ['ring', 79.5, 62, 34, { w: 34, h: 16 }], ...jump('b', 'k') }, { at, o }),
      say('Here comes {c}! One from you, and one from you.', { r1: null, r2: null, f: [c, 50, 32, 18], b: [0, 18], k: [0, 82], s1: [0, 12.5], s4: [0, 23.5], s2: [0, 44.5], s5: [0, 55.5], s6: [0, 76.5], s3: [0, 87.5] }, { at: [34, 16], o }),
      say('Now everyone has two!', { ...Object.fromEntries([18, 50, 82].map((x, i) => ['r' + (i + 1), ['ring', x, 62, 26, { w: 26, h: 16 }]])), ...jump('b', 'f', 'k') }, { at: [34, 16] }),
    ];
  });
})();
