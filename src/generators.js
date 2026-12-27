// Puzzle generators. Each takes (params, difficulty 0..1, R) and returns a task the player can touch.
// Task types: pick, give, build, sort, path. See AGENTS.md. Every number and picture is made fresh.
'use strict';
(() => {
  const G = KV.gen, t = KV.t, W = KV.W, cap = KV.cap;
  const txt = s => ({ t: 'text', s: String(s) }), pic = id => ({ t: 'pic', id }), eq = (...p) => ({ t: 'eq', p: p.map(String) });
  const dots = (n, item, arr, o) => ({ t: 'dots', n, item, arr: arr || 'scatter', ...o });
  const row = (...items) => ({ t: 'row', items }), shape = (k, c, o) => ({ t: 'shape', k, c, ...o });
  const upto = (lo, hi, d, R) => { const top = Math.max(lo, Math.round(lo + (hi - lo) * Math.min(1, .45 + d * .6))); return R.int(lo, top); };
  const thing = R => R.pick(KV.COUNT);
  // Wrong answers that sit close to the right one, so guessing never looks like knowing.
  const near = (n, lo, hi, k, R, must = []) => {
    const out = [...new Set(must)].filter(x => x !== n && x >= lo && x <= hi).slice(0, k);
    const rest = []; for (let i = lo; i <= hi; i++) if (i !== n && !out.includes(i)) rest.push([Math.abs(i - n) + R.f() * 2, i]);
    rest.sort((a, b) => a[0] - b[0]); while (out.length < k && rest.length) out.push(rest.shift()[1]); return out;
  };
  const pick = (say, show, right, wrong, R, o) => { const opts = R.shuffle([{ v: right, ok: true }, ...wrong.map(w => w.v ? w : { v: w })]); return { type: 'pick', say, show, opts, guess: 1 / opts.length, ...o }; };
  const numPick = (say, show, n, lo, hi, d, R, o = {}) => pick(say, show, txt(n), near(n, lo, hi, d < .3 ? 2 : 3, R, o.must).map(txt), R, o);
  const yes = (say, show, truth, R, o) => ({ type: 'pick', say, show, guess: .5, opts: [{ v: { t: 'yes' }, ok: truth, say: t('Right') }, { v: { t: 'no' }, ok: !truth, say: t('Wrong') }], ...o });

  // ---- quantity and counting ------------------------------------------------------------------
  G.more = (p, d, R) => { const it = thing(R), max = p.max, gap = d > .6 ? 1 : d > .3 ? 2 : 3, a = R.int(1, max - gap), b = Math.min(max, a + gap), few = p.few && R.f() < .5;
    return pick(few ? t('Which has the fewest?') : t('Which has the most?'), null, dots(few ? a : b, it), [dots(few ? b : a, it)], R,
      { hint: t('Count them one by one.'), after: t('{b} is more than {a}.', { b, a }) }); };
  G.howmany = (p, d, R) => { const lo = p.min || 1, n = upto(lo, p.max, d, R), it = thing(R), o = near(n, lo, p.max, p.max < 4 ? 2 : d < .3 ? 2 : 3, R);
    const say = t('How many {things} do you see?', { things: KV.pl(it) }), show = dots(n, it, p.arr, { tap: true, flash: p.flash });
    return pick(say, show, p.as === 'dots' ? dots(n, 'dot', 'dice') : txt(n), o.map(x => p.as === 'dots' ? dots(x, 'dot', 'dice') : txt(x)), R,
      { hint: t('Touch each one and count.'), after: String(n) }); };
  G.give = (p, d, R) => { const n = upto(p.min || 1, p.max, d, R), it = thing(R);
    return { type: 'give', say: t('I need some things! Put {things} in the basket.', { things: KV.cnt(n, it) }), item: it, pool: Math.min(p.max + 3, n + 4), baskets: [{ want: n }], guess: .1,
      hint: t('Count out loud. Stop at {n}.', { n }), help: dots(n, it, 'line'), after: t('{n}! Thank you!', { n }) }; };
  // One each, by pairing up: no number words needed.
  G.match = (p, d, R) => { const n = upto(2, p.max, d, R), who = R.pick(['katt', 'hund', 'groda', 'björn', 'mus']), it = thing(R);
    return { type: 'give', share: true, say: t('Everyone wants one! Put {one} in the basket for each friend.', { one: KV.cnt(1, it) }), show: dots(n, who, 'line'), item: it, pool: n + 3, baskets: [{ want: n }], guess: .12, hint: t('Point at a friend, put one in. Then the next friend.'), after: t('Now everyone has one!') }; };
  G.findnum = (p, d, R) => { const lo = p.min ?? 1, n = R.int(lo, p.max); return numPick(t('Find the number {n}.', { n }), { t: 'ear' }, n, lo, p.max, d, R, { hint: n > 20 ? t('The first numeral tells how many tens there are.') : t('{n} is this many.', { n }), help: n > 20 ? null : dots(n, 'dot', 'ten'), hide: true }); };
  G.numdots = (p, d, R) => { const lo = p.min || 1, n = upto(lo, p.max, d, R), it = thing(R); return pick(t('Which group matches the number?'), txt(n), dots(n, it, 'line'), near(n, lo, p.max, 2, R).map(x => dots(x, it, 'line')), R, { hint: t('That is a {n}. Count to {n}.', { n }), after: String(n) }); };
  G.ordernum = (p, d, R) => { const k = p.k || (d > .5 ? 5 : 4), st = p.step || 1, a = R.int(p.min ?? 1, Math.max(p.min ?? 1, p.max - (k - 1) * st)), s = [...Array(k)].map((_, i) => a + i * st), back = p.back && R.f() < .5; if (back) s.reverse();
    return { type: 'build', say: back ? t('Count backwards! Start with the biggest.') : t('Put the numbers in order. Start with the smallest.'), slots: s.map(txt), tiles: R.shuffle(s.map(txt)), guess: .08, hint: t('Start with {x}.', { x: s[0] }), after: s.join(', ') }; };
  G.missing = (p, d, R) => { const st = p.step || 1, k = 5, a = p.step ? st * R.int(0, Math.max(0, Math.floor(p.max / st) - k + 1)) : R.int(p.min ?? 0, Math.max(0, p.max - k + 1)), s = [...Array(k)].map((_, i) => a + i * st), h = d < .4 ? R.int(2, 4) : R.int(0, 4);
    return numPick(t('Which number is missing?'), row(...s.map((x, i) => i === h ? { t: 'gap' } : txt(x))), s[h], 0, p.max + (p.step ? st : 0), d, R, { must: st > 1 ? [s[h] - 1, s[h] + 1] : [], hint: st > 1 ? t('Jump {st} at a time.', { st }) : t('Count from the start.'), after: s.join(', ') }); };
  G.onemore = (p, d, R) => { const less = p.less && R.f() < .5, n = less ? upto(2, p.max, d, R) : upto(1, p.max - 1, d, R), it = thing(R), r = less ? n - 1 : n + 1;
    return numPick(less ? t('You see {n}. Then {one} goes away. How many are left?', { n, one: KV.cnt(1, it) }) : t('You see {n}. Then {one} comes along. How many now?', { n, one: KV.cnt(1, it) }), dots(n, it, 'line', { tap: true, plus: less ? 0 : 1, cross: less ? 1 : 0 }), r, 0, p.max, d, R, { must: [n], why: { [n]: p.why }, after: String(r) }); };

  // ---- parts and wholes, adding, taking away -----------------------------------------------------
  G.bond = (p, d, R) => { const n = p.n || R.int(Math.min(3, p.max), p.max), a = R.int(1, n - 1), it = thing(R);
    return numPick(t('We need {n}. You see {a}. How many are hiding?', { n, a }), { t: 'hide', a, n, item: it }, n - a, 0, n, d, R, { must: [a], hint: t('Count on from {a} to {n}.', { a, n }), help: dots(n, 'dot', 'ten', { split: a }), after: t('{a} and {x} make {n}.', { a, x: n - a, n }) }); };
  G.fillup = (p, d, R) => { const n = p.n || upto(3, p.max, d, R), a = R.int(1, n - 1), it = thing(R);
    return { type: 'give', say: t('The basket holds {a}. Add more to make {n}.', { a, n }), item: it, pool: Math.min(10, n - a + 3), baskets: [{ want: n, has: a }], guess: .12, hint: t('Count everything in the basket. Make {n}.', { n }), after: t('{a} plus {x} is {n}.', { a, x: n - a, n }) }; };
  G.add = (p, d, R) => { const s = Math.max(p.min || 2, upto(3, p.max, d, R)), a = R.int(Math.max(1, s - 10), Math.min(10, s - 1)), b = s - a, it = thing(R);
    const show = p.see ? { t: 'groups', g: [a, b], op: '+', item: it, tap: true } : eq(a, '+', b, '=', '?');
    return numPick(p.see ? t('{things} and {b} more. How many?', { things: KV.cnt(a, it), b }) : t('What is {a} plus {b}?', { a, b }), show, s, 1, p.max, d, R, { must: [Math.max(a, b), s - 1], why: { [a]: p.why, [b]: p.why }, hint: t('Start at {x} and count on {x2}.', { x: Math.max(a, b), x2: Math.min(a, b) }), help: { t: 'groups', g: [a, b], op: '+', item: 'dot' }, after: t('{a} plus {b} is {s}.', { a, b, s }) }); };
  // Typical wrong answers and the idea they point at. The right answer never points anywhere.
  const slip = (r, why, ...l) => Object.fromEntries(l.filter(x => x !== r).map(x => [x, why]));
  G.sub = (p, d, R) => { const a = upto(Math.max(3, (p.min || 2)), p.max, d, R), b = R.int(1, Math.min(a - 1, 9)), r = a - b, it = thing(R);
    const show = p.see ? dots(a, it, 'line', { cross: b, tap: true }) : eq(a, '−', b, '=', '?');
    return numPick(p.see ? t('There were {a}. {b} went away. How many are left?', { a, b }) : t('What is {a} minus {b}?', { a, b }), show, r, 0, p.max, d, R, { must: [b, r + 1], why: slip(r, p.why, b, r + 1), hint: t('Start at {a} and step back {b}.', { a, b }), help: dots(a, 'dot', 'ten', { cross: b }), after: t('{a} minus {b} is {r}.', { a, b, r }) }); };
  // One off, but never beyond the numbers this island knows.
  const wrongBy = (r, R, max) => r >= max ? r - 1 : Math.max(0, r + R.pick([-1, 1])) || r + 1;
  // Evaluate: a forest friend claims something. Is it true?
  G.judge = (p, d, R) => { const truth = R.f() < .5; let show, claim, r, a, b;
    if (p.op === '+') { r = upto(3, p.max, d, R); a = R.int(Math.max(1, r - 10), Math.min(10, r - 1)); b = r - a; const c = truth ? r : wrongBy(r, R, p.max); show = eq(a, '+', b, '=', c); claim = t('{a} plus {b} is {c}', { a, b, c }); r = t('{a} plus {b} is {r}.', { a, b, r }); }
    else if (p.op === '-') { a = upto(3, p.max, d, R); b = R.int(1, Math.min(9, a - 1)); r = a - b; const c = truth ? r : wrongBy(r, R, p.max); show = eq(a, '−', b, '=', c); claim = t('{a} minus {b} is {c}', { a, b, c }); r = t('{a} minus {b} is {r}.', { a, b, r }); }
    else if (p.op === '×') { a = R.pick(p.tables); b = R.int(1, 5); r = a * b; const c = truth ? r : r + R.pick([-1, 1, a]); show = eq(b, '×', a, '=', c); claim = t('{b} times {a} is {c}', { b, a, c }); r = t('{b} times {a} is {r}.', { b, a, r }); }
    else { a = upto(p.min || 2, p.max, d, R); const c = truth ? a : wrongBy(a, R, p.max); show = dots(a, thing(R), 'line', { tap: true }); claim = t('this is {c}', { c }); r = t('It is {a}.', { a }); }
    return yes(t('I think: {claim}. Am I right?', { claim }), show, truth, R, { hint: t('Check it yourself.'), after: r }); };
  // Analyse: which of these make the same amount?
  G.whicheq = (p, d, R) => { const n = p.n || upto(4, p.max, d, R), mk = q => { const a = R.int(1, q - 1); return eq(a, '+', q - a); };
    return pick(t('Which pair makes {n}?', { n }), txt(n), mk(n), n < (p.n || p.max) ? [mk(n - 1), mk(n + 1)] : n > 3 ? [mk(n - 1), mk(n - 2)] : [mk(n - 1)], R, { hint: t('Add up each pair.') }); };
  // Create: any way that works is right, and the child decides which.
  G.makesplit = (p, d, R) => { const n = p.n || R.int(3, p.max), [a, b] = R.pick([['jordgubbe', 'banan'], ['äpple', 'päron'], ['groda', 'fisk'], ['stjärna', 'måne']]);
    return { type: 'build', free: true, say: t('Make {n} your own way. Mix them however you like!', { n }), slots: Array(n).fill(null), tiles: [pic(a), pic(b)], guess: .3,
      check: s => new Set(s).size === 2, hint: t('Use some of each.'), after: s => { const x = s.filter(i => i === 0).length; return t('{x} and {x2} make {n}. That was your way!', { x, x2: n - x, n }); } }; };
  G.tens = (p, d, R) => { const n = R.int(p.min || 11, p.max); return numPick(t('How many dots? A full frame is 10.'), dots(n, 'dot', 'ten'), n, p.min || 10, p.max, d, R, { must: [n - 10, n + 10, +String(n).split('').reverse().join('')], hint: n > 20 ? t('Count the full frames first: 10, 20, 30.') : t('10, then count on.'), after: String(n) }); };

  // ---- groups, multiplying, sharing -------------------------------------------------------------
  G.groups = (p, d, R) => { const a = R.pick(p.tables), b = R.int(2, d > .5 ? 5 : 3), it = thing(R), r = a * b;
    return numPick(p.see ? t('{b} bags with {a} in each. How many altogether?', { b, a }) : t('What is {b} times {a}?', { b, a }), p.see ? { t: 'groups', g: Array(b).fill(a), item: it, bag: true, tap: true } : eq(b, '×', a, '=', '?'), r, 1, 5 * Math.max(...p.tables), d, R,
      { must: [a + b, r - a, r + a], why: slip(r, p.why, a + b), hint: t('Jump by {a}: {x}.', { a, x: [...Array(b)].map((_, i) => a * (i + 1)).join(', ') }), help: { t: 'groups', g: Array(b).fill(a), item: 'dot', bag: true }, after: t('{b} times {a} is {r}.', { b, a, r }) }); };
  G.sameadd = (p, d, R) => { const a = R.pick(p.tables), b = R.int(a === 2 ? 3 : 2, 4); return pick(t('Which makes just as many?'), eq(b, '×', a), eq(...Array(b).fill(a).flatMap((x, i) => i ? ['+', x] : [x])), [eq(b, '+', a), eq(...Array(b + 1).fill(a).flatMap((x, i) => i ? ['+', x] : [x]))], R, { hint: t('{b} lots of {a}.', { b, a }) }); };
  G.share = (p, d, R) => { const k = d > .5 ? R.int(2, 3) : 2, e = R.int(1, Math.max(2, Math.floor(p.max / k))), it = thing(R), n = k * e;
    return { type: 'give', share: true, say: t('Share out {things} so everyone gets the same. Nothing may be left over.', { things: KV.cnt(n, it) }), item: it, pool: n, baskets: Array(k).fill(0).map(() => ({ want: e })), guess: .1, hint: t('Give one to each, then one more each.'), after: t('{n} shared by {k} is {e}.', { n, k, e }) }; };
  G.div = (p, d, R) => { const b = R.pick(p.by || [2]), r = R.int(1, d > .5 ? 5 : 4), a = b * r; return numPick(t('What is {a} divided by {b}?', { a, b }), eq(a, '÷', b, '=', '?'), r, 1, 10, d, R, { must: [b, a - b], why: slip(r, p.why, b, a - b), hint: t('Split {a} into {b} equal piles.', { a, b }), help: { t: 'groups', g: Array(b).fill(r), item: 'dot', bag: true }, after: t('{a} divided by {b} is {r}.', { a, b, r }) }); };
  G.fair = (p, d, R) => { const truth = R.f() < .5, k = R.int(2, 3), e = R.int(2, 4), g = Array(k).fill(e); if (!truth) g[R.int(0, k - 1)] += R.pick([-1, 1]); return yes(t('Is this shared fairly?'), { t: 'groups', g, item: thing(R), bag: true, tap: true }, truth, R, { hint: t('Count each bag.') }); };

  // ---- shape, pattern, order, code ----------------------------------------------------------------
  const SH = { circle: 'Where is the circle?', square: 'Where is the square?', triangle: 'Where is the triangle?', rect: 'Where is the rectangle?', star: 'Where is the star?', heart: 'Where is the heart?' };
  const CO = { red: 'Find the red one.', blue: 'Find the blue one.', yellow: 'Find the yellow one.', green: 'Find the green one.' };
  const sk = Object.keys(SH), ck = Object.keys(CO);
  G.same = (p, d, R) => { const [k1, k2, k3] = R.sample(sk, 3), [c1, c2] = R.sample(ck, 2), hard = d > .4; return pick(t('Find one exactly the same.'), shape(k1, c1), shape(k1, c1), hard ? [shape(k1, c2), shape(k2, c1), shape(k2, c2)] : [shape(k2, c2), shape(k3, c2)], R, { hint: t('Look at both shape and colour.') }); };
  G.colour = (p, d, R) => { const c = R.sample(ck, d > .4 ? 4 : 3), k = R.pick(sk); return pick(t(CO[c[0]]), { t: 'ear' }, shape(k, c[0]), c.slice(1).map(x => shape(k, x)), R, {}); };
  G.shapename = (p, d, R) => { const set = d > .4 ? sk : ['circle', 'square', 'triangle', 'star'], k = R.sample(set, d > .3 ? 4 : 3), c = R.pick(ck); if (k[0] === 'rect') k.splice(1, 9, ...R.sample(set.filter(x => x !== 'rect' && x !== 'square'), k.length - 1)); /* a square is a rectangle too */ return pick(t(SH[k[0]]), { t: 'ear' }, shape(k[0], c, { r: d > .5 ? R.int(-25, 25) : 0 }), k.slice(1).map(x => shape(x, d > .5 ? c : R.pick(ck))), R, { hint: { circle: t('A circle is perfectly round.'), square: t('A square has four equal sides.'), triangle: t('A triangle has three corners.'), rect: t('A rectangle has two long and two short sides.'), star: t('A star has points.'), heart: t('A heart has two bumps.') }[k[0]] }); };
  // The same shape after a turn, a resize or a new colour.
  G.turned = (p, d, R) => { const [k, ...o] = R.sample(['square', 'triangle', 'rect', 'star', 'heart', 'circle'], d > .5 ? 4 : 3), cs = R.shuffle(ck), r = () => R.pick([-35, -20, 20, 35]); return pick(t('Find the same shape. It may have turned or changed colour!'), shape(k, cs[0]), shape(k, cs[1], { r: r() }), o.map((x, i) => shape(x, cs[(i + (d > .4 ? 0 : 2)) % 4], { r: r() })), R, { hint: t('Look at the edges, not the colour.') }); };
  G.odd = (p, d, R) => { if (p.words) { const [a, b] = R.sample(['mat', 'fordon', 'kropp', 'kläder', 'djur'], 2), food = a === 'mat' || b === 'mat', own = (q, no) => KV.tag(q).filter(w => !w.tags.includes(no) && !(food && w.id === 'fisk')) /* a fish is food too */, x = R.sample(own(a, b), 3), y = R.pick(own(b, a));
      return pick(t('Which one does not belong?'), null, pic(y.id), x.map(w => pic(w.id)), R, { hint: t('Three of them are the same kind of thing.') }); }
    const [k1, k2] = R.sample(sk, 2), [c1, c2] = R.sample(ck, 2), byC = R.f() < .5; return pick(t('Which one is different?'), null, byC ? shape(k1, c2) : shape(k2, c1), Array(3).fill(0).map(() => shape(k1, c1)), R, { hint: t('Look closely at shape and colour.') }); };
  G.sortshape = (p, d, R) => { const by = p.by || 'colour', [c1, c2] = R.sample(ck, 2), [k1, k2] = R.sample(sk, 2), items = [...Array(6)].map((_, i) => ({ v: shape(by === 'colour' ? R.pick(sk) : (i % 2 ? k2 : k1), by === 'colour' ? (i % 2 ? c2 : c1) : R.pick(ck)), bin: i % 2 }));
    return { type: 'sort', say: by === 'colour' ? t('Sort by colour.') : t('Sort by shape.'), bins: by === 'colour' ? [{ t: 'blob', c: c1 }, { t: 'blob', c: c2 }] : [shape(k1, 'white'), shape(k2, 'white')], items: R.shuffle(items), guess: .1 }; };
  G.pattern = (p, d, R) => { const forms = p.forms || (d > .6 ? ['ABB', 'AAB', 'ABC'] : d > .3 ? ['AB', 'ABB'] : ['AB']), f = R.pick(forms), pool = p.see === 'pic' ? R.sample(KV.COUNT, 3).map(pic) : R.sample(sk, 3).map((k, i) => shape(k, R.shuffle(ck)[i])), len = f.length * 2 + (f.length < 3 ? 2 : 1), s = [...Array(len)].map((_, i) => pool['ABC'.indexOf(f[i % f.length])]);
    const h = p.mid ? R.int(1, len - 2) : len - 1, used = pool.slice(0, new Set(f).size), extra = used.length < 3 ? [pool[2]] : [];
    return pick(p.mid ? t('What is missing in the pattern?') : t('What comes next?'), row(...s.map((x, i) => i === h ? { t: 'gap' } : x)), s[h], [...used, ...extra].filter(x => x !== s[h]), R, { hint: t('Say the pattern out loud from the start.') }); };
  G.patternbuild = (p, d, R) => { const f = d > .5 ? R.pick(['ABB', 'ABC']) : 'AB', it = R.sample(KV.COUNT, 3), s = [...Array(f.length * 2)].map((_, i) => pic(it['ABC'.indexOf(f[i % f.length])]));
    return { type: 'build', reuse: true, say: t('Build the same pattern.'), show: row(...s), slots: s, tiles: R.shuffle(it.slice(0, new Set(f).size).map(pic)), guess: .05 }; };
  G.patternmake = (p, d, R) => { const it = R.sample(KV.COUNT, 3); return { type: 'build', free: true, say: t('Invent your own repeating pattern!'), slots: Array(6).fill(null), tiles: it.map(pic), guess: .15,
    check: s => new Set(s).size > 1 && [2, 3].some(k => s.every((x, i) => x === s[i % k])), hint: t('Pick two or three. Then do exactly the same again.'), after: () => t('What a lovely pattern!') }; };
  G.sizeorder = (p, d, R) => { const k = d > .5 ? 5 : d > .2 ? 4 : 3, it = R.pick(['björn', 'fisk', 'gran', 'boll', 'hus']), down = R.f() < .4, s = [...Array(k)].map((_, i) => ({ t: 'pic', id: it, z: .4 + .6 * i / (k - 1) })); if (down) s.reverse(); return { type: 'build', say: down ? t('Put in order. Biggest first!') : t('Put in order. Smallest first!'), slots: s, tiles: R.shuffle(s), guess: .1 }; };
  const relOf = (r, a, b) => cap(t({ on: '{a} is on {b}.', under: '{a} is under {b}.', beside: '{a} is next to {b}.', in: '{a} is in {b}.' }[r], { a: KV.def(a), b: KV.def(b) }));
  G.where = (p, d, R) => { const a = R.pick(['katt', 'mus', 'hund', 'groda', 'boll', 'uggla']), box = R.f() < .5, b = box ? 'låda' : 'stol', rs = box ? ['on', 'in', 'beside'] : ['on', 'under', 'beside'], r = R.pick(rs), s = relOf(r, a, b);
    if (p.read) return pick(t('Read the sentence. Which picture fits?'), { t: 'word', s }, { t: 'scene', r, a, b }, rs.filter(x => x !== r).slice(0, 2).map(x => ({ t: 'scene', r: x, a, b })), R, { hint: s, after: s });
    return pick(t('Find the picture. {s}', { s }), { t: 'ear' }, { t: 'scene', r, a, b }, rs.filter(x => x !== r).map(x => ({ t: 'scene', r: x, a, b })), R, { hint: s }); };

  // Algorithmic thinking: plan a route. "fix" starts from a plan with one wrong step.
  G.path = (p, d, R) => { const w = p.w || 4, h = p.h || 3, want = Math.round(p.min + (p.max - p.min) * d), D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let tries = 0; tries < 400; tries++) { const walls = new Set(), start = [R.int(0, w - 1), R.int(0, h - 1)], goal = [R.int(0, w - 1), R.int(0, h - 1)];
      for (let i = 0; i < (p.walls || 0); i++) walls.add(R.int(0, w - 1) + ',' + R.int(0, h - 1));
      if (walls.has(start + '') || walls.has(goal + '')) continue;
      const from = { [start + '']: '' }, q = [start]; while (q.length) { const c = q.shift(); D.forEach((v, i) => { const m = [c[0] + v[0], c[1] + v[1]], k = m + ''; if (m[0] < 0 || m[1] < 0 || m[0] >= w || m[1] >= h || walls.has(k) || k in from) return; from[k] = from[c + ''] + i; q.push(m); }); }
      const best = from[goal + '']; if (!best || (best.length !== want && tries < 300) || best.length < 1) continue;
      let pre = ''; if (p.fix) { const i = R.int(0, best.length - 1); pre = best.slice(0, i) + ((+best[i] + R.int(1, 3)) % 4) + best.slice(i + 1); }
      return { type: 'path', say: p.fix ? t('One step in the plan is wrong. Can you fix it?') : p.short ? t('Find the shortest way to the key!') : t('Show the way to the key. Place the arrows, then press go!'), w, h, walls: [...walls], start, goal, pre, max: p.short ? best.length : best.length + 4, best, guess: .05, hint: t('Trace it with your finger, one step at a time.') }; }
    return G.path({ ...p, walls: 0, min: 2, max: 3 }, 0, R); };

  // ---- words, sounds, letters, reading ---------------------------------------------------------------
  // These work for any alphabetic language: words, sounds and rhymes come from the locale's lexicon.
  const letters = p => [...p.letters], starts = L => KV.words(w => w.s === L), written = L => starts(L).filter(w => up(w.sg[0]) === L), up = s => s.toLocaleUpperCase(KV.lang), say2 = (s, f) => [{ s: t('Find:') + ' ' }, { s, lang: f }];
  G.hear = (p, d, R) => { const all = p.tag ? KV.tag(...p.tag.split(' ')) : KV.words(), w = R.pick(all), ws = [w, ...R.sample(all.filter(x => KV.unlike(w.id)(x.id)), d > .4 ? 3 : 2)], f = p.foreign, name = f ? KV.lex(w.id, f).sg : w.sg;
    return pick(f ? say2(name, f) : t('Find {thing}.', { thing: w.def }), { t: 'ear' }, pic(w.id), ws.slice(1).map(x => pic(x.id)), R, { hint: [{ s: name, lang: f }], after: [{ s: cap(name) + '!', lang: f }] }); };
  G.hearnum = (p, d, R) => { const n = R.int(1, p.max), f = p.foreign; return pick(say2(String(n), f), { t: 'ear' }, txt(n), near(n, 1, p.max, d < .4 ? 2 : 3, R).map(txt), R, { quiet: true, hint: [{ s: [...Array(n)].map((_, i) => i + 1).join(', '), lang: f }], help: dots(n, 'dot', 'ten') }); };
  G.hearcolour = (p, d, R) => { const c = R.sample(ck, d > .4 ? 4 : 3), k = R.pick(sk), f = p.foreign, s = t(CO[c[0]], null, f); return pick([{ s, lang: f }], { t: 'ear' }, shape(k, c[0]), c.slice(1).map(x => shape(k, x)), R, { hint: [{ s, lang: f }] }); };
  G.sayit = (p, d, R) => { const all = KV.tag(...p.tag.split(' ')), w = R.pick(all), truth = R.f() < .5, x = truth ? w : R.pick(all.filter(q => KV.unlike(w.id)(q.id))), f = p.foreign, s = KV.lex(x.id, f).sg;
    return yes([{ s: t('I say:') + ' ' }, { s, lang: f }, { s: '. ' + t('Is that right?') }], pic(w.id), truth, R, { hint: [{ s, lang: f }], after: [{ s: KV.lex(w.id, f).sg, lang: f }] }); };
  const rhymers = () => { const n = {}; KV.words(w => w.rim).forEach(w => n[w.rim] = (n[w.rim] || 0) + 1); return KV.words(w => n[w.rim] > 1); };
  G.rhyme = (p, d, R) => { const r = rhymers(), a = R.pick(r), b = R.pick(r.filter(w => w.rim === a.rim && w !== a)), o = R.sample(r.filter(w => w.rim !== a.rim), d > .4 ? 3 : 2);
    if (p.judge) { const truth = R.f() < .5, x = truth ? b : o[0]; return yes(t('Do {a} and {b} rhyme?', { a: a.sg, b: x.sg }), row(pic(a.id), pic(x.id)), truth, R, { hint: `${a.sg}, ${x.sg}.` }); }
    return pick(t('What rhymes with {a}?', { a: a.sg }), pic(a.id), pic(b.id), o.map(w => pic(w.id)), R, { names: true, hint: t('{a}, {b}. Hear it? They sound the same at the end.', { a: a.sg, b: b.sg }), after: t('{a} and {b}!', { a: cap(a.sg), b: b.sg }) }); };
  G.syll = (p, d, R) => { const w = R.pick(KV.words(w => w.syl <= (d > .4 ? 4 : 3))); return pick(t('Clap the word {word}. How many claps?', { word: w.sg }), { t: 'pic', id: w.id, clap: true }, { t: 'claps', n: w.syl }, near(w.syl, 1, 4, 2, R).map(n => ({ t: 'claps', n })), R, { hint: t('Say it slowly and clap: {word}.', { word: w.sg }), after: `${cap(w.sg)}: ${w.syl}.` }); };
  G.syllsort = (p, d, R) => { const long = d > .5 ? 2 : 3, f = (n, bin) => R.sample(KV.words(w => w.syl === n), 3).map(w => ({ v: pic(w.id), bin, say: w.sg })); return { type: 'sort', say: t('Short word or long word? Listen and sort.'), bins: [{ t: 'claps', n: 1 }, { t: 'claps', n: long }], items: R.shuffle([...f(1, 0), ...f(long, 1)]), guess: .1 }; };
  G.firstsound = (p, d, R) => { const set = letters(p).filter(L => starts(L).length > 1), [L, ...o] = R.sample(set, d > .4 ? 4 : 3), [a, b] = R.sample(starts(L), 2);
    return pick(t('What starts with the same sound as {a}?', { a: a.sg }), pic(a.id), pic(b.id), o.map(x => pic(R.pick(starts(x)).id)), R, { names: true, hint: t('Listen to the start: {a}, {b}.', { a: a.sg, b: b.sg }), after: t('{a} and {b} start the same!', { a: cap(a.sg), b: b.sg }) }); };
  G.findletter = (p, d, R) => { const [L, ...o] = R.sample(letters(p), d > .4 ? 4 : 3), w = R.pick(written(L)), c = x => txt(p.low ? x.toLocaleLowerCase(KV.lang) : x); return pick(w ? t('Find the letter {L}, as in {word}.', { L, word: w.sg }) : t('Find the letter {L}.', { L }), w ? pic(w.id) : { t: 'ear' }, c(L), o.map(c), R, { quiet: true, hide: true, after: L }); };
  G.letterpic = (p, d, R) => { const set = letters(p).filter(L => written(L).length), [L, ...o] = R.sample(set, 3); return pick(t('What starts with this letter?'), txt(L), pic(R.pick(written(L)).id), o.map(x => pic(R.pick(written(x)).id)), R, { names: true, hint: t('This is the letter {L}.', { L }), after: `${L}!` }); };
  G.casepair = (p, d, R) => { const low = x => txt(x.toLocaleLowerCase(KV.lang)), [L, ...o] = R.sample(letters(p), d > .4 ? 4 : 3); return pick(t('Find the small friend of the big letter.'), txt(L), low(L), o.map(low), R, { hint: t('This is the letter {L}.', { L }), after: L }); };
  G.lettersort = (p, d, R) => { const [a, b] = R.sample(letters(p).filter(L => written(L).length >= 3), 2), f = (L, bin) => R.sample(written(L), 3).map(w => ({ v: pic(w.id), bin, say: w.sg })); return { type: 'sort', say: t('Does the word start with {a} or {b}?', { a, b }), bins: [txt(a), txt(b)], items: R.shuffle([...f(a, 0), ...f(b, 1)]), guess: .1 }; };
  const readable = p => KV.words(w => w.sg.length >= p.min && w.sg.length <= p.max && /^\p{L}+$/u.test(w.sg) && (!p.letters || [...up(w.sg)].every(c => p.letters.includes(c))));
  const others = (w, all, near, R) => { const o = R.shuffle(all.filter(x => x !== w && x.sg !== w.sg)); return (near ? o.sort((a, b) => (b.sg[0] === w.sg[0]) - (a.sg[0] === w.sg[0])) : o).slice(0, 2); };
  const decoys = (s, n, R, p) => R.sample([...KV.L[KV.lang].tiles].filter(c => !s.includes(c) && (!p.letters || p.letters.includes(c))), n);
  G.readpic = (p, d, R) => { const all = readable(p), w = R.pick(all); return pick(t('Read the word. Which picture is it?'), { t: 'word', s: up(w.sg) }, pic(w.id), others(w, all, d > .5, R).map(x => pic(x.id)), R, { hint: t('The first letter is {L}. Slide on to the next sound without stopping.', { L: up(w.sg[0]) }), after: cap(w.sg) + '!' }); };
  G.picread = (p, d, R) => { const all = readable(p), w = R.pick(all); return pick(t('Which word goes with the picture?'), pic(w.id), { t: 'word', s: p.caps ? up(w.sg) : w.sg }, others(w, all, d > .4, R).map(x => ({ t: 'word', s: p.caps ? up(x.sg) : x.sg })), R, { quiet: true, hint: t('{word}. Which letter does it start with?', { word: cap(w.sg) }), after: cap(w.sg) + '!' }); };
  G.spell = (p, d, R) => { const w = R.pick(readable(p)), s = [...up(w.sg)]; return { type: 'build', say: t('Build the word {word}.', { word: w.sg }), show: pic(w.id), slots: s.map(txt), tiles: R.shuffle([...s, ...(d > .3 ? decoys(s, 2, R, p) : [])].map(txt)), guess: .04, hint: t('It starts with {L}.', { L: s[0] }), help: { t: 'word', s: s.join('') }, after: cap(w.sg) + '!' }; };
  G.misspell = (p, d, R) => { const w = R.pick(readable(p)), truth = R.f() < .5, s = [...up(w.sg)]; if (!truth) s[R.int(0, s.length - 1)] = decoys(s, 1, R, p)[0]; return yes(t('I wrote {word}. Did I get it right?', { word: w.sg }), row(pic(w.id), { t: 'word', s: s.join('') }), truth, R, { hint: t('Sound out one letter at a time.'), after: t('This is how it is spelled: {letters}.', { letters: [...up(w.sg)].join(', ') }) }); };
  G.anyword = (p, d, R) => { const { sets, ok } = KV.L[KV.lang].wordplay, set = [...R.pick(sets.filter(s => !p.letters || [...s].every(c => p.letters.includes(c))))], good = ok.find(w => [...w].every(c => set.includes(c)) && new Set(w).size === w.length), word = s => s.map(i => set[i]).join('');
    return { type: 'build', free: true, once: true, say: t('Which word can you build? You decide!'), slots: Array(3).fill(null), tiles: set.map(txt), guess: .1, check: s => ok.includes(word(s)), hint: t('Try starting with {L}.', { L: good[0] }), after: s => t('{word}! You wrote a word!', { word: cap(word(s).toLocaleLowerCase(KV.lang)) }) }; };
  G.story = (p, d, R) => { const ws = R.sample(KV.tag('djur', 'mat', 'fordon', 'leksak'), 7); return { type: 'build', free: true, once: true, say: t('Choose three things and we will make a story!'), slots: Array(3).fill(null), tiles: ws.map(w => pic(w.id)), guess: .5, check: () => true, after: s => { const [a, b, c] = s.map(i => ws[i]), o = { a: KV.a(a), b: KV.a(b), c: KV.a(c), theA: KV.def(a), theB: KV.def(b), theC: KV.def(c) };
    return R.pick([t('Once upon a time there was {a} looking for {b}. Under {theB} lay {c}, fast asleep. How do you think it ends?', o), t('One morning {theA} found {b} in the forest. Look, cried {theC}, that is mine! What do you think happened next?', o)]); } }; };

  // ---- doing it by hand: writing, placing, clapping, matching -----------------------------------------------
  G.trace = (p, d, R) => { const L = R.pick([...p.set]); return { type: 'trace', glyph: L, say: /\d/.test(L) ? t('Write the number {L} with your finger.', { L }) : t('Write the letter {L} with your finger.', { L }), guess: .1, faint: d > .6, hint: t('Start at the glowing dot and follow the path.'), after: L }; };
  G.place = (p, d, R) => { const lo = p.min || 0, n = R.int(lo + 1, p.max - (d < .4 ? 0 : 1)); return { type: 'line', lo, hi: p.max, want: n, every: d < .4 ? 1 : p.max > 10 ? 5 : p.max, say: t('Help the frog jump to {n}.', { n }), guess: .12, hint: t('Count the steps from {lo}.', { lo }), after: String(n) }; };
  G.clapword = (p, d, R) => { const w = R.pick(KV.words(w => w.syl && w.syl <= (d > .4 ? 4 : 3))); return { type: 'clap', n: w.syl, show: pic(w.id), say: t('Tap the drum once for each part of {word}.', { word: w.sg }), guess: .2, hint: t('Say it slowly and clap: {word}.', { word: w.sg }), after: `${cap(w.sg)}: ${w.syl}.` }; };
  G.clapnum = (p, d, R) => { const n = upto(p.min || 2, p.max, d, R); return { type: 'clap', n, show: dots(n, 'dot', 'dice'), say: t('Tap the drum {n} times.', { n }), guess: .15, hint: t('Count out loud. Stop at {n}.', { n }), after: String(n) }; };
  G.pairs = (p, d, R) => { const k = d > .5 ? 4 : 3; let a;
    if (p.kind === 'rhyme') a = R.sample([...new Set(rhymers().map(w => w.rim))], k).map(r => R.sample(KV.words(w => w.rim === r), 2).map(w => ({ v: pic(w.id), say: w.sg })));
    else if (p.kind === 'sound') a = R.sample(letters(p).filter(L => starts(L).length > 1), k).map(L => R.sample(starts(L), 2).map(w => ({ v: pic(w.id), say: w.sg })));
    else if (p.kind === 'case') a = R.sample(letters(p), k).map(L => [{ v: txt(L) }, { v: txt(L.toLocaleLowerCase(KV.lang)) }]);
    else if (p.kind === 'twin') a = R.sample(letters(p), k).map(L => [{ v: txt(L), say: L }, { v: { ...txt(L), alt: 1 }, say: L }]);
    else a = R.sample([...Array(p.max)].map((_, i) => i + 1), k).map(n => [{ v: txt(n) }, { v: dots(n, 'dot', 'dice') }]);
    return { type: 'pairs', pairs: a, guess: .12, say: { rhyme: t('Find the pairs that rhyme.'), sound: t('Find the pairs that start with the same sound.'), case: t('Match each big letter with its small friend.'), twin: t('Find the letters that are the same. They are dressed a little differently!') }[p.kind] || t('Match each number with the right amount.') }; };

  // ---- facts, categories, sequences: data-driven, for any subject ----------------------------------------
  const vis = v => typeof v === 'string' ? (W[v] ? pic(v) : v.startsWith('#') ? { t: 'emoji', s: v.slice(1) } : txt(/\p{L}{2}/u.test(v) ? t(v) : v)) : v;
  G.fact = (p, d, R) => { const f = R.pick(p.facts), o = R.sample(f.no || p.pool.filter(x => ![].concat(f.yes).includes(x)), d > .4 ? 3 : 2); return pick(t(f.q), f.show ? vis(f.show) : null, vis(R.pick([].concat(f.yes))), o.map(vis), R, { hint: f.hint && t(f.hint), after: f.after && t(f.after) }); };
  G.claim = (p, d, R) => { const [say, truth, show, after] = R.pick(p.claims); return yes(cap(t(say)) + ' ' + t('Is that true?'), show ? vis(show) : null, truth, R, { after: after && t(after) }); };
  G.group = (p, d, R) => { const k = p.k || 3; return { type: 'sort', say: t(p.say), bins: p.bins.map(vis), items: R.shuffle([0, 1].flatMap(b => R.sample(p.sets[b], k).map(x => ({ v: vis(x), bin: b })))), guess: .1, after: p.after && t(p.after) }; };
  G.sequence = (p, d, R) => { const s = R.pick(p.seqs); return { type: 'build', say: t(p.say), slots: s.map(vis), tiles: R.shuffle(s.map(vis)), guess: 1 / [1, 1, 2, 6, 24][Math.min(4, s.length)], hint: t(p.hint) }; };

  // One kind of exercise: what the learner does, and with what. Bigger numbers or other animals do not make another kind.
  KV.kindOf = s => [s.g, s.typed && 'type', s.see === true && 'see', s.read && 'read', s.judge && 'judge', s.kind, s.op && s.op !== 'n' && s.op, typeof s.by === 'string' && s.by, s.mid && 'mid', s.fix && 'fix', s.words && 'words', s.from, s.sym && 'sym'].filter(Boolean).join(':');
  // What a puzzle is about, as a short name: another animal or another order of the cards does not make it another puzzle.
  KV.sig = k => { const bare = v => Array.isArray(v) ? v.map(bare) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([q]) => q !== 'item' && q !== 'tap' && (q !== 'r' || v.t === 'scene')).map(([q, x]) => [q, bare(x)])) : v, j = v => JSON.stringify(bare(v ?? null)), all = l => l.map(j).sort().join();
    const s = k.type + (k.show?.t === 'ear' ? '' : j(k.show)) + (k.opts ? j(k.opts.find(o => o.ok).v) + (k.opts.length < 3 ? j(k.say) : '') : k.things ? j(k.say) + j(k.things.map(o => [o.v, Math.round(o.x / 9), Math.round(o.y / 9)])) : k.type === 'spot' ? k.on + k.want + k.who : k.want !== undefined ? k.want : k.baskets ? j(k.baskets) : k.glyph || (k.n !== undefined ? k.n : k.free ? j(k.say) + all(k.tiles) : k.slots ? j(k.slots) : k.items ? all(k.items.map(x => x.v)) : k.pairs ? all(k.pairs.map(p => all(p.map(x => x.v)))) : k.best ? j([k.start, k.goal, k.walls]) : ''));
    let h = 5381; for (let i = 0; i < s.length; i++) h = h * 33 + s.charCodeAt(i) >>> 0; return h.toString(36); };

  // One door into all puzzles. `typed: true` on any number puzzle swaps the choices for a number pad.
  const HANDS = new Set('give build sort path trace line clap type pairs spot aim drag scroll'.split(' '));
  // `tools` are the ways of answering this learner has earned; with them, number choices sometimes become typing.
  KV.puzzle = (step, d, R, tools = []) => { const k = G[step.g](step, d, R), num = o => o.v.t === 'text' && /^\d+$/.test(o.v.s), want = k.type === 'pick' && k.opts.find(o => o.ok).v.s;
    const extra = !step.typed && !step.foreign && step.b > 1 && d > .5 && want && k.opts.every(num) && tools.includes('pad') && R.f() < .5;
    if ((step.typed || extra) && k.type === 'pick') { k.type = 'type'; k.want = k.opts.find(o => o.ok).v.s; delete k.opts; k.guess = .04; k.pad = step.pad || 9; }
    return k; };
  // Ways of answering are keys too. Listening, tapping, sorting, drumming and tracing are there from the start; the rest
  // is earned. An island may use the tool it teaches. The engine never offers a step whose tool is still locked.
  KV.TOOLS = [{ id: 'pad5', needs: 'num.digit5', name: 'Number keys 1 to 5', icon: '1–5' }, { id: 'pad', needs: 'num.digit10', name: 'The number pad', icon: '123' }, { id: 'line', needs: 'num.digit10', name: 'The number line', icon: '0–10' }, { id: 'letters', needs: 'read.letters', name: 'Letter tiles', icon: 'ABC' }, { id: 'arrows', needs: 'log.path', name: 'Arrow blocks', icon: '→↑' }];
  // The island that gives a tool in this language, or nothing.
  KV.toolFrom = id => { const n = KV.TOOLS.find(t => t.id === id).needs; return KV.nodes[n] ? n : KV.roles[n]; };
  // A puzzle type in a file of its own says about itself whether it is making and which tool it needs.
  // KV.puzzleType('dictate', (p, d, R) => task, { makes: true, tool: 'letters' })
  KV.clash = []; KV.puzzleType = (name, fn, { makes, tool } = {}) => { if (G[name]) KV.clash.push(name); else G[name] = Object.assign(fn, { makes, tool }); };
  KV.toolOf = step => G[step.g]?.tool || (step.typed ? (step.pad === 5 ? 'pad5' : 'pad') : { path: 'arrows', place: 'line', spell: 'letters', anyword: 'letters' }[step.g] || null);
  // Does this step ask the learner to make or do something, rather than recognise it?
  const MAKES = new Set('give match ordernum fillup makesplit share sortshape patternbuild patternmake sizeorder path syllsort lettersort spell anyword story trace place clapword clapnum pairs group sequence'.split(' '));
  KV.makes = step => !!step.typed || MAKES.has(step.g) || !!G[step.g]?.makes; KV.isHands = k => HANDS.has(k.type);
})();
