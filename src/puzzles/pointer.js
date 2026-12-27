// Using a mouse or a touchpad: pointing, dragging and scrolling. The widgets for these tasks are in src/hands.js.
// The picture of what the hand does (`show`) stands there from the start: if it came later, the field would move away under the arrow.
// Everything lies in a field: x and y are the middle of a thing in percent of it, and s is how wide it is in percent of the width.
'use strict';
(() => {
  const t = KV.t, G = KV.puzzleType, pic = id => ({ t: 'pic', id }), gear = what => ({ t: 'gear', do: what }), low = (a, b, d) => a + (b - a) * d;
  const WHO = ['katt', 'hund', 'groda', 'kanin', 'ko', 'gris', 'anka', 'apa', 'igelkott', 'elefant'], TOYS = ['boll', 'nalle', 'bil', 'docka', 'robot', 'bok', 'äpple', 'banan', 'päron'], TO = ['låda', 'hus', 'båt', 'träd', 'stol'];
  // n places for things that are s wide, side by side or in two rows, so that nothing covers anything else. A field is 8 by 5: what is s wide is 1.6 s high there.
  // `y` is from where to where they may reach: on the grass by default, so that nobody hangs in the sky.
  const lay = (n, s, R, { x = [5, 95], y = [32, 98] } = {}) => { const c = n > 4 ? 3 : n * s <= x[1] - x[0] ? n : 2, r = Math.ceil(n / c), w = (x[1] - x[0]) / c, h = (y[1] - y[0]) / r, up = s * .8;
    return R.shuffle([...Array(c * r)].map((_, i) => { const lo = y[0] + h * (i / c | 0) + up, hi = lo + h - 2 * up; return [x[0] + w * (i % c + .5) + (R.f() - .5) * .6 * Math.max(0, w - s), hi > lo ? lo + R.f() * (hi - lo) : (lo + hi) / 2]; })).slice(0, n).map(p => p.map(v => +v.toFixed(1))); };
  // The hand did right, but it is the wrong one: say what that is, and what to look for. (The hint is about the hand.)
  const other = (a, b) => t('That is {a}. Look for {b}!', { a: KV.a(a), b: KV.def(b) });
  const some = (l, n, R) => { const out = []; for (const w of R.shuffle([...l])) if (out.length < n && out.every(KV.unlike(w))) out.push(w); return out; };

  // ---- pointing ------------------------------------------------------------------------------
  // The arrow alone: nothing is pressed. A star lights up when the arrow has rested on it for a moment.
  G('aimover', (p, d, R) => { const n = R.int(2, d > .5 ? 5 : 3), s = Math.round(low(20, 11, d)); return { type: 'aim', how: 'over', night: true, guess: .3, say: t('Put the arrow on every star. Then they light up!'), hint: t('Move the arrow slowly, and let it rest on the star.'), show: gear('point'),
    things: lay(n, s, R, { y: [4, 66] }).map(([x, y]) => ({ v: pic('stjärna'), x, y, s, want: true })) }; });
  // The arrow and the button. Another animal is a wrong answer; a press beside everything is only a slip.
  G('aimclick', (p, d, R) => { const l = some(WHO, d > .5 ? 5 : 3, R), s = Math.round(low(22, l.length > 3 ? 11 : 14, d)); return { type: 'aim', how: 'press', guess: 1 / l.length, say: t('Put the arrow on {a} and press!', { a: KV.def(l[0]) }), hint: t('First the arrow, then the button. Press once!'), wrong: i => other(l[i], l[0]), show: gear('press'),
    things: lay(l.length, s, R).map(([x, y], i) => ({ v: pic(l[i]), x, y, s, want: i === 0 })) }; });
  // Every heap of earth, one after the other: the garden is made by whoever presses.
  G('aimplant', (p, d, R) => { const n = R.int(3, d > .5 ? 6 : 4), s = Math.round(low(19, 11, d)), f = R.shuffle(['blomma', 'ros', 'svamp', 'gran']); return { type: 'aim', how: 'press', guess: .1, say: t('Press every pile of earth, and something will grow there!'), hint: t('First the arrow, then the button. Press once!'), show: gear('press'), after: t('What a lovely garden you made!'),
    things: lay(n, s, R).map(([x, y], i) => ({ v: { t: 'heap' }, to: pic(f[i % f.length]), x, y, s, want: true })) }; }, { makes: true });

  // ---- dragging ------------------------------------------------------------------------------
  const HOLD = () => t('Press the button down and keep it down while you drag. Let go when you are there.');
  G('dragto', (p, d, R) => { const a = R.pick([...WHO, ...TOYS]), b = R.pick(TO), left = R.f() < .5, s = Math.round(low(18, 12, d)), y = () => R.int(28, 72), far = low(26, 12, d);
    return { type: 'drag', guess: .2, say: t('Drag {a} to {b}. Keep the button down all the way!', { a: KV.def(a), b: KV.def(b) }), hint: HOLD(), show: gear('hold'), things: [{ v: pic(a), x: Math.round(left ? far : 100 - far), y: y(), s, to: 0 }], goals: [{ v: pic(b), x: Math.round(left ? 100 - far : far), y: y(), s: Math.round(low(30, 22, d)) }] }; });
  G('dragwhere', (p, d, R) => { const a = R.pick([...WHO, ...TOYS]), g = R.sample(TO, d > .5 ? 4 : 3), s = Math.round(low(17, 12, d)), w = R.int(0, g.length - 1);
    return { type: 'drag', guess: 1 / g.length, say: t('Drag {a} to {b}.', { a: KV.def(a), b: KV.def(g[w]) }), hint: HOLD(), wrong: (i, j) => other(g[j], g[w]), show: gear('hold'), things: [{ v: pic(a), x: 50, y: 78, s, to: w }], goals: g.map((q, i) => ({ v: pic(q), x: Math.round((i + .5) / g.length * 88 + 6), y: 27, s: 20 })) }; });
  // Everything of one kind goes along, and the rest stays where it is.
  G('dragtidy', (p, d, R) => { const [a, ...no] = some(TOYS, 3, R), b = R.pick(['låda', 'båt']), n = d > .5 ? 3 : 2, s = Math.round(low(15, 11, d)), all = R.shuffle([...Array(n).fill(a), ...no.slice(0, d > .3 ? 2 : 1)]), at = lay(all.length, s, R, { x: [3, 64] });
    return { type: 'drag', guess: .1, say: t('Drag all the {things} to {b}. Leave the rest where they are!', { things: KV.pl(a), b: KV.def(b) }), hint: HOLD(), wrong: () => t('Only the {things} go there.', { things: KV.pl(a) }), show: gear('hold'), after: t('Now it is tidy here!'), things: all.map((q, i) => ({ v: pic(q), x: at[i][0], y: at[i][1], s, ...(q === a ? { to: 0 } : {}) })), goals: [{ v: pic(b), x: 81, y: 52, s: 30 }] }; }, { makes: true });
  // A picture of one's own. Whatever is dragged out onto the grass belongs there, wherever it is.
  G('dragscene', (p, d, R) => { const l = [...some(WHO, 3, R), ...R.sample(['träd', 'hus', 'blomma', 'sol', 'boll', 'båt', 'svamp', 'bil'], 3)]; return { type: 'drag', open: 2, guess: .3, say: t('Make a picture of your own! Drag things out onto the grass. Press the big tick when you are done.'), hint: HOLD(), show: gear('hold'), after: t('What a picture! Tell somebody about it.'),
    things: l.map((q, i) => ({ v: pic(q), x: 9, y: Math.round((i + .5) / l.length * 90 + 5), s: 10 })), goals: [] }; }, { makes: true });

  // ---- scrolling -----------------------------------------------------------------------------
  // A tall picture behind a low window: `tall` windows high, `from` is where the window stands at the start (0 top, 1 bottom). y is counted in percent of the whole picture.
  // `order`: which things are pressed, one after the other. The first of them is never to be seen at the start.
  const UP = ['fågel', 'apa', 'fjäril', 'bi'], MID = ['katt', 'uggla', 'orm', 'björn', 'löv'], DOWN = ['igelkott', 'groda', 'räv', 'kanin'] /* not the mouse: here that is the thing under the hand */, ROLL = () => t('Roll the wheel on the mouse, or slide two fingers on the touchpad.');
  const tower = (R, d, up, mid, down) => { if (up === 'fågel') mid = mid.map(m => m === 'uggla' ? MID.find(x => x !== m && !mid.includes(x)) : m); /* an owl is a bird too */ const tall = d > .5 ? 5 : 3, at = [[10, up, 34], [36.5, mid[0], 31], [51, mid[1], 72], [65.5, mid[2], 34], [92, down, 50]] /* on the branches of the tree in hands.js */, use = tall > 3 ? at : [at[0], at[2], at[4]]; return { tall, things: use.map(([y, id, x]) => ({ v: pic(id), x: x + R.int(-3, 3) * (y === 10 || y === 92 ? 3 : 1), y, s: 15 })) }; };
  G('scrolldown', (p, d, R) => { const down = R.pick(DOWN), k = tower(R, d, R.pick(UP), some(MID, 3, R), down); return { type: 'scroll', ...k, from: 0, order: [k.things.length - 1], guess: .2, wrong: i => other(k.things[i].v.id, down), say: t('{A} lives at the very bottom. Scroll down and press it!', { A: KV.cap(KV.def(down)) }), hint: ROLL(), show: gear('roll') }; });
  // Up or down? The window stands in the middle, and only looking tells.
  G('scrollfind', (p, d, R) => { const up = R.pick(UP), down = R.pick(DOWN), k = tower(R, d, up, some(MID, 3, R), down), top = R.f() < .5; return { type: 'scroll', ...k, from: .5, order: [top ? 0 : k.things.length - 1], guess: .2, wrong: i => other(k.things[i].v.id, top ? up : down), say: t('Find {a} and press it! Is it higher up or further down?', { a: KV.def(top ? up : down) }), hint: ROLL(), show: gear('roll') }; });
  // Down for a thing and up again with it.
  G('scrollfetch', (p, d, R) => { const who = R.pick(['apa', 'fågel']), a = R.pick(['äpple', 'banan', 'jordgubbe', 'päron']), k = tower(R, d, who, some(MID, 3, R), a); return { type: 'scroll', ...k, from: 0, order: [k.things.length - 1, 0], guess: .1, then: t('Good! Now go up again to {a}, and press!', { a: KV.def(who) }), wrong: (i, step) => other(k.things[i].v.id, step ? who : a), say: t('{A} is hungry. Fetch {b} from the very bottom. Then go up again and press {a}!', { A: KV.cap(KV.def(who)), b: KV.def(a), a: KV.def(who) }), hint: ROLL(), show: gear('roll'), after: t('Yum! Thank you for your help.') }; }, { makes: true });
})();
