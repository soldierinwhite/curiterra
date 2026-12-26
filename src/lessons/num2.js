// Lessons for the Number Skerries, part two: ten as a helper, jumps on the line, equal groups and sharing.
// Each lesson is a recipe: the numbers are cast anew each time, and the places on the stage follow from the numbers.
'use strict';
(() => {
  const { film, say, row } = KV.Film, J = { fx: 'jump' };
  const list = (n, f) => [...Array(n)].map((_, i) => f(i)), nm = (k, n, from = 1) => list(n, i => k + (from + i)); // nm('a', 3): a1, a2, a3
  const fx = (names, f = 'jump') => Object.fromEntries(names.map(k => [k, [0, , , , { fx: f }]])), gone = names => Object.fromEntries(names.map(k => [k, null]));
  const line = (lo, hi, x0, x1) => n => +(x0 + (x1 - x0) * (n - lo) / (hi - lo)).toFixed(2); // where a number sits on a number line
  // Count in steps while a whole group jumps together: by(2, [['a1', 'b1'], ['a2', 'b2']]) says 2, 4. `from` counts on.
  const by = (step, groups, at, from = 0) => groups.map((g, i) => ({ n: from + step * (i + 1), put: fx([g].flat()), at }));
  // Put a card with the number above each group at the moment it is said.
  const tag = (beats, gap, y) => beats.map((b, i) => ({ ...b, put: { ...b.put, ['c' + (i + 1)]: ['=' + b.n, 50 + (i - (beats.length - 1) / 2) * gap, y, 9] } }));
  // g hops along a number line in steps, from one number to another, and leaves a dot at each landing.
  const hop = (X, from, to, step = 1) => list(Math.abs(to - from) / step, i => from + (i + 1) * step * Math.sign(to - from)).map(n => ({ n, put: { g: [0, X(n), , , J], ['g' + n]: ['dot.yellow', X(n), 66.4, 2.2] }, at: 'g' }));
  // Sit n things, name{first} and on, in the ten frame drawn at x, y with width w, starting in place number `cell`.
  const seat = (look, name, first, n, cell, x, y, w, size, o) => Object.fromEntries(list(n, i => { const c = cell - 1 + i; return [name + (first + i), [look, +(x + (c % 5 - 2) * .2 * w).toFixed(2), +(y + (c < 5 ? -.16 : .16) * w).toFixed(2), size, o]]; }));
  // Into the mouth of the hungry one who sits at x 82.
  const eat = names => Object.fromEntries(names.map((k, i) => [k, [0, 82 + (i - (names.length - 1) / 2) * 5.5, i % 2 ? 78 : 76.5, 5, { z: 3 }]]));

  film('num.bond10', v => { const [w, x] = v.one([['höna', 'ägg'], ['kanin', 'morot'], ['apa', 'banan'], ['häst', 'äpple']]), [p, last] = v.one([[7, 6], [6, 8], [5, 7]]), q = 10 - p, hen = w === 'höna', at = [88, 30], W = w + '.the', sum = n => ({ f: [`ten.${n}.${10 - n}`, 50, 34, 50, { z: 1 }], s: [`=${n} + ${10 - n} = 10`, 56, 74, 9] });
    const open = { h: [w, 13, 70, 16], f: ['ten.0', 50, 34, 50, { z: 1 }] }, more = { h: [0, , , , { fx: 'shake' }], ...row(x, q, 74, 8, { x: 29 + (q - 1) * 5.5, gap: 11, name: 'n' }) }, fill = { r: null, ...seat(0, 'n', 1, q, p + 1, 50, 34, 50), h: [0, , , , J] };
    return [
      hen ? say('The hen has a box with room for ten eggs.', open, { at }) : say('{w} has a box with room for {x}.', open, { at, o: { w: W, x: [10, x] } }),
      say('{x} are in. How many places are empty?', { ...seat(x, 'e', 1, p, 1, 50, 34, 50, 8), r: ['ring', 5 * p + 25, 42, 30, { w: q * 10 + 1, h: 10, z: 3 }] }, { at, o: { x: [p, x] } }),
      hen ? say('{n}! Cluck, cluck, cluck! The hen lays {n} more.', more, { at, o: { n: q } }) : say('{n}! {w} runs to get {n} more.', more, { at, o: { n: q, w: W } }),
      hen ? say('In they roll. Now the box is full!', fill, { at }) : say('In they go. Now the box is full!', fill, { at }),
      say('{a} and {b} make ten. They are friends of ten.', { h: [w, 13, 70, 16], ...sum(p) }, { fresh: true, at, o: { a: p, b: q } }),
      say('One blue turns red. {a} and {b} are friends too!', sum(p + 1), { at, o: { a: p + 1, b: q - 1 } }),
      p === 7 ? say('One more turns red. The friend of nine is a tiny one!', { ...sum(9), h: [0, , , , J] }, { at }) : say('More and more turn red. The friend of nine is a tiny one!', { ...sum(9), h: [0, , , , J] }, { at }),
      say('Here are {n}. Count the empty places to find the friend!', { f: ['ten.' + last], s: ['=' + last] }, { at, o: { n: last } }),
    ]; });
  film('num.add10', v => { const [w, x] = v.one([['igelkott', 'äpple'], ['kanin', 'morot'], ['apa', 'banan'], ['hund', 'ben']]), [p, q] = v.one([[6, 3], [5, 2], [6, 4]]), [few, big] = v.one([[2, 7], [3, 5], [2, 8], [3, 6]]), g = v.one('groda', 'kanin'), X = line(0, 10, 10, 90), at = [60, 40];
    return [
      say('{w} has found {x}.', { h: [w, 90, 70, 15], ...row(x, p, 72, 9, { x: 45, gap: 55 / (p - 1), name: 'a' }) }, { at: [90, 40], o: { w: w + '.the', x: [p, x] } }),
      say('Into the bag they go. {n}!', { b: ['bag', 26, 64, 26, { z: 3 }], s: ['=' + p, 26, 68, 10, { z: 4 }], ...Object.fromEntries(nm('a', p).map(k => [k, [0, 26, 64]])) }, { at, o: { n: p } }),
      say('Oh, {n} more! Must we count from the start?', { h: [0, , , , J], ...row(x, q, 74, 10, { x: q > 3 ? 57.5 : 60, gap: q > 3 ? 10.5 : 12, name: 'n' }) }, { at, o: { n: q } }),
      say('No! The bag has {n}. We just count on.', fx(['b', 's']), { at: 'b', o: { n: p } }),
      by(1, nm('n', q), at, p),
      say('{a} plus {b} is {s}.', { q: [`=${p} + ${q} = ${p + q}`, 50, 21, 11] }, { o: { a: p, b: q, s: p + q } }),
      say('{a} plus {b}. Where should {w} start?', { l: ['line.0.10', 50, 72, 80], g: [g, 10, 59.5, 10], q: [`=${few} + ${big}`, 50, 18, 11] }, { fresh: true, at: 'g', o: { a: few, b: big, w: g + '.the' } }),
      say('On the big number! Then it needs only {n} jumps.', { g: [0, X(big), , , J] }, { at: 'g', o: { n: few } }),
      hop(X, big, big + few),
      say('{a} plus {b} is {s}. What a clever {w}!', { q: [`=${few} + ${big} = ${few + big}`], g: [0, , , , { fx: 'spin' }] }, { at: 'g', o: { a: few, b: big, s: few + big, w: g } }),
    ]; });
  film('num.sub10', v => { const [w, x] = v.one([['björn', 'kaka'], ['apa', 'banan'], ['mus', 'äpple'], ['kanin', 'jordgubbe']]), [n, k] = v.one([[9, 4], [7, 3], [8, 5]]), bg = v.one('day', 'dusk'), g = v.one('groda', 'kanin', 'groda'), r = n - k, X = line(0, 10, 10, 90), at = [86, 20], from14 = (m, y, name, look = x) => row(look, m, y, 10, { x: 14 + (m - 1) * 6.5, gap: 13, name });
    return [
      say('{x}! They smell so good.', { ...from14(r, 26, 'a'), ...from14(k, 48, 'b') }, { at, bg, o: { x: [n, x] } }),
      say('But who is coming? A hungry {w}!', { m: [w, 82, 68, 22] }, { at, o: { w } }),
      say('Munch, munch! {w} eats {x}.', { m: [0, , , , { fx: 'shake' }], ...eat(nm('b', k)) }, { at, o: { w: w + '.the', x: [k, x] } }),
      say('How many are left now?', gone(nm('b', k)), { at }),
      by(1, nm('a', r), at),
      say('{a} minus {b} is {r}.', { q: [`=${n} − ${k} = ${r}`, 37, 76, 9], m: [0, , , , J] }, { at, o: { a: n, b: k, r } }),
      say('{r} left, and {k} eaten. Together that was {n}.', Object.fromEntries(Object.entries(from14(k, 48, 'b')).map(([b, p]) => [b, [...p, { o: .35 }]])), { at, o: { r, k, n } }),
      say('Now {w} stands on {n}. {k} hops back!', { l: ['line.0.10', 50, 72, 80], g: [g, X(n), 59.5, 10], q: [`=${n} − ${k}`, 50, 18, 11] }, { fresh: true, bg, at: 'g', o: { w: g + '.the', n, k } }),
      hop(X, n, r),
      say('It lands on {r} too! Minus goes backwards.', { q: [`=${n} − ${k} = ${r}`], g: [0, , , , { fx: 'spin' }] }, { at: 'g', o: { r } }),
    ]; });
  film('num.teens', v => { const x = v.one('jordgubbe', 'snäcka', 'kaka', 'tomat'), m = v.one(4, 6, 3), n = 10 + m, at = [50, 14], mess = [[14, 40], [30, 34], [46, 42], [62, 33], [78, 42], [90, 58], [22, 57], [38, 60], [54, 59], [70, 60], [12, 75], [32, 80], [56, 78], [78, 78], [90, 80], [44, 80]];
    return [
      say('Oh, so many {x}! What a mess.', Object.fromEntries(mess.slice(0, n).map(([px, y], i) => ['s' + (i + 1), [x, px, y, 7]])), { at: [50, 16], o: { x: x + '.s' } }),
      say('We put ten of them in a box. Now it is full.', { f: ['ten.0', 26, 38, 40, { z: 1 }], ...seat(0, 's', 1, 10, 1, 26, 38, 40), ...seat(0, 's', 11, m, 1, 74, 38, 40) }, { at }),
      say('Ten in the box! Then we just count on.', { r: ['ring', 26, 38, 44, { w: 45, h: 20 }] }, { at }),
      by(1, nm('s', m, 11), at, 10).map((b, i) => ({ ...b, at: [58 + i % 5 * 8, 15] })),
      say('{n}! One full ten, and {m} more.', { r: null, k: ['=1', 26, 74, 13], m: ['=' + m, 74, 74, 13] }, { at, o: { n, m } }),
      say('So we write {n} like this: a one and a {m}.', { k: [0, 41], m: [0, 59] }, { at: [80, 66], o: { n, m } }),
      say('Here come {k} more. Now two boxes are full!', { k: null, m: null, g: ['ten.0', 74, 38, 40, { z: 1 }], ...seat(x, 's', n + 1, 10 - m, m + 1, 74, 38, 40, 7) }, { at, o: { k: 10 - m } }),
      say('Twenty! Two tens, and no loose ones at all.', { k: ['=2', 41, 74, 13], m: ['=0', 59, 74, 13] }, { at: [80, 66] }),
    ]; });
  // Two numbers with the same numerals, such as 47 and 74: a tens and b ones, then the other way round.
  film('num.to100', v => { const w = v.one('uggla', 'hund', 'katt', 'gris'), [a, b] = v.one([[4, 7], [3, 5], [2, 6]]), bg = v.one('day', 'dusk'), n = 10 * a + b, m = 10 * b + a, W = w + '.the', [p, q] = v.n % 4 > 1 ? [74, 26] : [26, 74], mid = [50, 28];
    const street = { a: ['hus', p, 52, 28], b: ['hus', q, 52, 28], p: ['=' + n, p, 17, 9], q: ['=' + m, q, 17, 9] }, thanks = [{ u: [0, 50, 58, , { o: 1, fx: 'jump' }], l: [0, 50, 84] }, { at: mid }];
    return [
      say('A letter for {w} at number {n}!', { l: ['#✉️', 32, 56, 24], n: ['=' + n, 68, 56, 16] }, { at: [50, 18], bg, o: { w: W, n } }),
      say('But look! Both houses have the numerals {a} and {b}.', { l: [0, 50, 82, 12], n: null, ...street }, { at: mid, o: { a, b } }),
      say('What is {n}? First we count the tens.', row('ten.10', a, 34, 16, { x: 41, gap: 18, name: 't' }), { fresh: true, bg, at: [50, 12], o: { n } }),
      by(10, nm('t', a), [50, 12]),
      say('And then {b} loose ones. {n}!', { ['t' + (a + 1)]: ['ten.' + b, 50 + 9 * a, 34, 16], k: ['=' + n, 50, 72, 16] }, { at: [78, 62], o: { b, n } }),
      say('And {m}? {b} tens, but only {a} loose ones.', { ...Object.fromEntries(list(b + 1, i => ['t' + (i + 1), ['ten.' + (i < b ? 10 : a), 23 + 18 * (i % 4), i < 4 ? 26 : 42, 16]])), k: ['=' + m] }, { at: [80, 68], o: { m, a, b } }),
      say('The first numeral tells how many tens there are.', { k: ['=' + b, 39, 72, 16, { fx: 'glow' }], m: ['=' + a, 61, 72, 16] }, { at: [16, 62] }),
      say('So {w} lives here. Knock, knock!', { ...street, a: ['hus', p, 52, 28, { fx: 'shake' }], l: ['#✉️', p, 84, 12], u: [w, p, 58, 18, { o: 0 }] }, { fresh: true, bg, at: mid, o: { w: W } }),
      { uggla: say('Hoo, hoo! A letter! How lovely!', ...thanks), hund: say('Woof, woof! A letter! How lovely!', ...thanks), katt: say('Meow! A letter! How lovely!', ...thanks), gris: say('Oink, oink! A letter! How lovely!', ...thanks) }[w],
    ]; });
  film('num.skip', v => { const x = v.one('sko', 'fot', 'anka', 'kanin'), [p, five, h] = v.one([[4, 'hand', 4], [3, 'stjärna', 3], [5, 'stjärna', 4]]), [g, end] = v.one([['groda', 50], ['häst', 40], ['kanin', 50]]), X = line(0, end, 8, 92), star = five === 'stjärna', at = [50, 16], low = [50, 82], gap = p > 4 ? 18.6 : 23, H = 34 - h * 2.75, bg = star ? 'night' : 'day';
    const mess = Object.fromEntries([[14, 46], [38, 40], [62, 47], [86, 40], [38, 72], [14, 74], [86, 70], [62, 77], [26, 58], [74, 60]].slice(0, 2 * p).map(([px, y], i) => [(i < p ? 'a' : 'b') + (i % p + 1), [x, px, y, 8]])), hands = row(five, h, 54, 17, { gap: H, name: 'h' }), wave = { ['c' + h]: [0, , , , { fx: 'glow' }], ...fx(nm('h', h), 'shake') };
    return [
      x === 'sko' ? say('So many shoes in the hall! How many are there?', mess, { at }) : say('So many {x}! How many are there?', mess, { at, o: { x: x + '.s' } }),
      say('Put them in pairs. Then we can jump by twos!', { ...row(0, p, 68, 8, { x: 45.75, gap, name: 'a' }), ...row(0, p, 68, 8, { x: 54.25, gap, name: 'b' }), ...Object.fromEntries(list(p, i => ['r' + (i + 1), ['ring', 50 + (i - (p - 1) / 2) * gap, 68, 20, { w: gap > 20 ? 20 : 18, h: 11 }]])) }, { at }),
      tag(by(2, list(p, i => ['a' + (i + 1), 'b' + (i + 1)]), at), gap, 42),
      say('{x}! That was quick!', { ['c' + p]: [0, , , , { fx: 'glow' }] }, { at, o: { x: [2 * p, x] } }),
      star ? say('A star has five points. Now we jump by fives!', hands, { fresh: true, bg, at: low }) : say('A hand has five fingers. Now we jump by fives!', hands, { fresh: true, at: low }),
      tag(by(5, nm('h', h), low), H, 24),
      star ? say('Only {x}, but {n} points!', wave, { at: low, o: { x: [h, five], n: 5 * h } }) : say('Only {x}, but {n} fingers!', wave, { at: low, o: { x: [h, five], n: 5 * h } }),
      say('{w} takes giant leaps. It jumps by tens!', { l: [`line.0.${end}.10`, 50, 72, 84], g: [g, 8, 59.5, 10] }, { fresh: true, at: 'g', o: { w: g + '.the' } }),
      hop(X, 0, end, 10),
      end === 50 ? say('Fifty already! Big jumps take you far.', { g: [0, , , , { fx: 'spin' }] }, { at: 'g' }) : say('Forty already! Big jumps take you far.', { g: [0, , , , { fx: 'spin' }] }, { at: 'g' }),
    ]; });
  film('num.add20', v => { const [x, y] = v.one([['groda', 'anka'], ['kanin', 'katt'], ['mus', 'gris'], ['apa', 'panda']]), [p, q] = v.one([[8, 5], [7, 6], [8, 6]]), c = v.one(5, 4, 6), one = c > 5 ? 6 : 1, bg = v.one('day', 'dusk'), e = 10 - p, r = q - e, at = [76, 34], top = [56, 11], up = [50, 11];
    return [
      say('This train car has ten seats. {x} sit down.', { t: ['tåg', 10, 34, 14], f: ['ten.0', 37, 34, 34, { z: 1 }], ...seat(x, 'g', 1, p, 1, 37, 34, 34, 6) }, { at, bg, o: { x: [p, x] } }),
      say('Wait! {x} want to come too.', row(y, q, 72, 9, { x: 88 - (q - 1) * 5.5, gap: 11, name: 'd' }), { at, o: { x: [q, y] } }),
      say('{n} seats are empty. Hop, hop! Now the car is full.', seat(0, 'd', 1, e, p + 1, 37, 34, 34, 6, J), { at, o: { n: e } }),
      say('The other {n} sit in the next car.', { h: ['ten.0', 76, 34, 34, { z: 1 }], ...seat(0, 'd', e + 1, r, 1, 76, 34, 34, 6) }, { at: top, o: { n: r } }),
      say('Ten and {r} is {s}. So {a} plus {b} is {s}!', { s: [`=${p} + ${q} = ${p + q}`, 50, 74, 9], t: [0, , , , J] }, { at: top, o: { r, s: p + q, a: p, b: q } }),
      say('{a} plus {b}. What shall we do first?', { f: ['ten.9', 26, 34, 40, { z: 1 }], ...seat('dot.blue', 'n', 1, c, 1, 74, 34, 40, 7), s: ['=9 + ' + c, 50, 74, 9] }, { fresh: true, at: up, o: { a: 9, b: c } }),
      say('Fill the ten! One dot hops in.', { ['n' + one]: [0, 42, 40.4, , J] }, { at: up }),
      say('Ten, and {r} left over. {s}!', { s: [`=9 + ${c} = ${9 + c}`], ...fx(nm('n', c).filter(k => k !== 'n' + one)) }, { at: up, o: { r: c - 1, s: 9 + c } }),
    ]; });
  film('num.sub20', v => { const [w, x] = v.one([['kanin', 'morot'], ['häst', 'äpple'], ['björn', 'kaka'], ['gris', 'gurka']]), [m, k] = v.one([[3, 6], [2, 5], [4, 6]]), g = v.one('groda', 'kanin'), n = 10 + m, r = k - m, s = n - k, X = line(5, 15, 8, 92), at = [90, 20], G = g + '.the', last = nm('c', r, 11 - r);
    return [
      say('{x}! Ten in the box, and {m} outside.', { f: ['ten.0', 30, 34, 40, { z: 1 }], ...seat(x, 'c', 1, 10, 1, 30, 34, 40, 7), ...row(x, m, 34, 7, { x: 69, gap: m > 3 ? 9 : 10, name: 'n' }) }, { at, o: { x: [n, x], m } }),
      say('{w} wants {k}. First it takes the {m} outside.', { k: [w, 82, 68, 18], ...eat(nm('n', m)) }, { at, o: { w: w + '.the', k, m } }),
      say('Crunch! Ten left. But it wants {r} more.', { ...gone(nm('n', m)), k: [0, , , , J], r: ['ring', 30, 34, 44, { w: 45, h: 20 }] }, { at, o: { r } }),
      say('{s} left! {n} minus {k} is {s}.', { r: null, ...eat(last), q: [`=${n} − ${k} = ${s}`, 36, 76, 8] }, { at, o: { s, n, k } }),
      say('Now {w} stands on {n}. It must go back {k}.', { l: ['line.5.15', 50, 72, 84], g: [g, X(n), 59.5, 10], q: [`=${n} − ${k}`, 50, 18, 10] }, { fresh: true, at: 'g', o: { w: G, n, k } }),
      say('First {m} hops, down to ten.', { r: ['ring', 50, 73, 7.5, { w: 7.5, h: 6, z: 0 }] }, { at: 'g', o: { m } }),
      hop(X, n, 10),
      say('Rest a little on ten. Then {r} more!', fx(['g', 'r'], 'glow'), { at: 'g', o: { r } }),
      hop(X, 10, s),
      say('{s}! It is good to stop at ten.', { q: [`=${n} − ${k} = ${s}`], g: [0, , , , { fx: 'spin' }] }, { at: 'g', o: { s } }),
    ]; });
  film('num.mult', v => { const w = v.one('robot', 'bil', 'tåg', 'raket'), [n, five, h] = v.one([[3, 'hand', 4], [4, 'stjärna', 3], [3, 'stjärna', 4]]), star = five === 'stjärna', three = n === 3, gap = three ? 30 : 23, at = [50 - gap * (three ? .5 : 1), 13], low = [50, 84], toys = o => Object.fromEntries(Object.entries(row(w, n, 32, 16, { gap, name: 'r' })).map(([k, p]) => [k, [...p, o]]));
    const power = { ...row('#🔋', n, 60, 8, { x: 45, gap, name: 'a' }), ...row('#🔋', n, 60, 8, { x: 55, gap, name: 'b' }) }, go = { ...toys({ fx: 'spin' }), ...power, s: [`=${n} × 2 = ${2 * n}`, 50, 84, 8] }, long = { s: [`=${list(n, () => 2).join(' + ')} = ${2 * n}`, 50, 84, 8] }, hands = row(five, h, 58, 17, { gap: 34 - h * 2.75, name: 'h' }), end = { s: [`=${h} × 5 = ${5 * h}`, 50, 24, 10], ...fx(nm('h', h), 'shake') };
    return [
      say('{x} have stopped. Each {w} needs two batteries.', toys({ o: .5 }), { at, o: { x: [n, w], w } }),
      three ? say('Two here, two here, and two here. Three times!', power, { at }) : say('Two here, two here, two here, and two here. Four times!', power, { at }),
      by(2, list(n, i => ['a' + (i + 1), 'b' + (i + 1)]), at),
      three ? say('Two plus two plus two is six. That is long to write!', long, { at }) : say('Two plus two plus two plus two is eight. That is long to write!', long, { at }),
      say('There is a shorter way. Take one plus sign.', { p: ['=+', 50, 44, 20] }, { fresh: true, at: [80, 34] }),
      say('Tip it over a little. Now it is called times!', { p: [0, , , , { r: 45 }] }, { at: [80, 34] }),
      w === 'robot' ? say('{a} times two is {n}. Now the robots wake up!', go, { fresh: true, at, o: { a: n, n: 2 * n } }) : say('{a} times two is {n}. Now they all start again!', go, { fresh: true, at, o: { a: n, n: 2 * n } }),
      star ? say('{x}, with five points on each.', hands, { fresh: true, bg: 'night', at: low, o: { x: [h, five] } }) : say('{x}, with five fingers on each.', hands, { fresh: true, at: low, o: { x: [h, five] } }),
      by(5, nm('h', h), low),
      star ? say('{a} times five is {n}. See how they twinkle!', end, { at: low, o: { a: h, n: 5 * h } }) : say('{a} times five is {n}. Wave to me!', end, { at: low, o: { a: h, n: 5 * h } }),
    ]; });
  // The tray turns a quarter and everything on it follows, so three rows of four become four rows of three.
  film('num.mult34', v => { const x = v.one('kaka', 'jordgubbe', 'tomat', 'morot'), r = v.one(3, 5, 2), n = 4 * r, S = r > 4 ? 32 : 40, d = (S - .7) / 4, at = [84, 24], y4 = i => +(36 + (i - 1.5) * d * 1.6).toFixed(2);
    const all = f => Object.fromEntries(list(n, i => f(Math.floor(i / 4), i % 4)).map(([i, j, p]) => [`t${i}${j}`, p])), rows = list(r, i => list(4, j => `t${i}${j}`)), cols = list(4, j => list(r, i => `t${i}${j}`)), back = cols.slice(2).flat(), ring = y => ['ring', 50, y, 32, { w: r * d + 2.5, h: 2 * d - .7 }];
    const tray = { g: [`grid.4.${r}`, 50, 36, S], ...all((i, j) => [i, j, [x, +(50 + (j - 1.5) * d).toFixed(2), +(36 + (i - (r - 1) / 2) * d * 1.6).toFixed(2), S / 5]]) };
    return [
      x === 'kaka' ? say('Fresh cookies! {r} rows, with four in each.', tray, { at, o: { r } }) : say('Look, {x}! {r} rows, with four in each.', tray, { at, o: { x: x + '.s', r } }),
      by(4, rows, at),
      say('{b} times {a} is {r}.', { s: [`=${r} × 4 = ${n}`, 50, 84, 9] }, { at, o: { b: r, a: 4, r: n } }),
      say('Now we turn the tray. What happens?', { s: null, g: [0, , , , { r: 90 }], ...all((i, j) => [i, j, [0, +(50 - (i - (r - 1) / 2) * d).toFixed(2), y4(j)]]) }, { at }),
      say('Four rows, with {r} in each!', fx(rows.flat(), 'spin'), { at, o: { r } }),
      by(r, cols, at),
      say('Four times {r} is {n} too. No {w} got lost!', { s: [`=4 × ${r} = ${n}`, 50, 84, 9] }, { at, o: { r, n, w: x } }),
      say('Here is a trick: two rows are {x}.', { s: null, q: ring(y4(.5)), ...Object.fromEntries(back.map(k => [k, [0, , , , { o: .25 }]])) }, { at, o: { x: [2 * r, x] } }),
      say('Two more rows, {m} more {w}. {n}!', { u: ring(y4(2.5)), ...Object.fromEntries(back.map(k => [k, [0, , , , { o: 1, fx: 'jump' }]])), s: [`=${2 * r} + ${2 * r} = ${n}`, 50, 84, 9] }, { at, o: { m: 2 * r, w: x + '.s', n } }),
    ]; });
  film('num.div', v => { const [w, x] = v.one([['katt', 'fisk'], ['kanin', 'morot'], ['apa', 'banan'], ['björn', 'kaka']]), e = v.one(5, 4, 3), bg = v.one('day', 'dusk'), n = 2 * e, f = nm('f', n), mid = [50, 48], low = [50, 60], gap = 72 / (e - 1);
    const pile = look => row(look, n, 20, 7, { gap: 8.4, name: 'f' }), two = i => [0, +((i % 2 ? 78 : 22) + (Math.floor(i / 2) - (e - 1) / 2) * 7.6).toFixed(2), 44], deal = (from, to, o) => Object.fromEntries(list(to - from, i => [f[from + i], [...two(from + i), , o]]));
    return [
      say('{x} and two hungry {w}. How do we share fairly?', { ...pile(x), c1: [w, 22, 70, 17], c2: [w, 78, 70, 17] }, { at: mid, bg, o: { x: [n, x], w: w + '.s' } }),
      say('One for you, and one for you.', deal(0, 2, J), { at: mid }),
      say('And so on, until all the {w} are shared out.', deal(2, n), { at: [50, 20], o: { w: x + '.s' } }),
      say('{e} each! {n} divided by two is {e}.', { s: [`=${n} ÷ 2 = ${e}`, 50, 18, 10], ...fx(['c1', 'c2']) }, { at: low, o: { e, n } }),
      say('The line with two dots means divided by.', { s: ['=÷', 50, 20, 14] }, { at: low }),
      say('Does it fit? Two times {e} is {n}. Yes!', { s: [`=2 × ${e} = ${n}`, 50, 18, 10], ...fx(f) }, { at: low, o: { e, n } }),
      say('But now there are {c}! How many {w} for each?', { s: null, ...pile(0), c1: [0, 14, 72, 13], c2: [0, 86, 72, 13], ...Object.fromEntries(list(e - 2, i => ['c' + (i + 3), [w, 14 + gap * (i + 1), 72, 13]])) }, { at: [50, 46], o: { c: [e, w], w: x + '.s' } }),
      say('Only two each! {n} divided by {e} is two.', { ...Object.fromEntries(f.map((k, i) => [k, [0, +(14 + gap * (i % e) + (i < e ? -3.8 : 3.8)).toFixed(2), 48]])), s: [`=${n} ÷ ${e} = 2`, 50, 18, 10] }, { at: [9, 20], o: { n, e } }),
    ]; });
})();
