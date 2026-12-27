// What surrounds a puzzle: `help` checks hints, helping pictures and what Lysa says afterwards; `wrong` checks that wrong answers are refused.
// The solvers show that the right answer is right. Here is the rest: what a child hears after a miss and after a success, and what happens
// to every other answer. The rules are written from what the sentences say, not from how the puzzles are made.
'use strict';
KV.around = {};
(() => {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sorted = l => [...l].map(Number).sort((a, b) => a - b), low = s => String(s).toLowerCase(), count = (s, r) => (s.match(r) || []).length, langs = ['sv', 'en', 'af'];
  // One line for each kind of breach: how many cases and the first one.
  const tally = () => { const by = new Map(); return { hit(what, eg) { const b = by.get(what); if (b) b.n++; else by.set(what, { n: 1, eg: eg() }); }, tell(fail) { for (const [w, b] of by) fail(`${w}: ${b.n} cases. First: ${b.eg}`); } }; };
  // Every step of every island that can be played, and after them the extra ones for whoever gets stuck (`more`), with every way of answering earned,
  // from easiest to hardest. The same puzzles every time. The extra ones are few and draw on many words, so they are made three times as often.
  const stepsOf = n => [...n.steps, ...n.more || []];
  function* each(lang, times) { KV.load(lang); const tools = KV.TOOLS.map(t => t.id); for (const id of KV.order) { const n = KV.nodes[id]; if (!n.outline) for (const [i, step] of stepsOf(n).entries()) for (let j = 0, all = i < n.steps.length ? times : 3 * times; j < all; j++) yield { lang, id, i, j, n, step, where: `${id} ${i < n.steps.length ? 'step ' + i : 'extra step ' + (i - n.steps.length)} (${step.g})`, make: () => KV.puzzle(step, all < 2 ? .5 : j / (all - 1), KV.rng(7919 * j + 131 * i + 17 * id.length + id.charCodeAt(id.length - 1)), tools) }; } }

  // ---- Which sentence is it? ---------------------------------------------------------------------------------------------------------------
  // A puzzle holds finished, translated text. To know the English sentence and what was put into its slots, the same puzzle is made twice: once
  // as the child gets it, and once while every translation is replaced by a label: \1 number of the sentence \2 slot \2 slot \3. KV.t fills the
  // slots of a label as it fills those of a translation, also when one sentence stands inside another, so no code in the game has to change.
  const labels = [], number = new Map(), slotsOf = s => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]))];
  const label = (lang, s) => { const k = lang + s; if (!number.has(k)) number.set(k, labels.push({ key: s, lang, slots: slotsOf(s) }) - 1); const i = number.get(k); return `\x01${i}${labels[i].slots.map(x => `\x02{${x}}`).join('')}\x03`; };
  const labelled = f => { const old = Object.entries(KV.L).map(([l, L]) => [l, L, L.msg]); for (const [l, L] of old) L.msg = new Proxy({}, { get: (_, s) => label(l, s) }); try { return f(); } finally { for (const [, L, m] of old) L.msg = m; } };
  // Text with labels becomes a list of plain strings and sentences { key, o, lang }. A slot with nothing but plain text in it is that text.
  const read = s => { let i = 0; const go = () => { const out = []; let lit = ''; const end = () => { if (lit) out.push(lit); lit = ''; };
    while (i < s.length && s[i] !== '\x02' && s[i] !== '\x03') if (s[i] !== '\x01') lit += s[i++]; else { end(); i++; let n = ''; while (s[i] !== '\x02' && s[i] !== '\x03') n += s[i++]; const { key, lang, slots } = labels[+n], o = {}; for (const x of slots) { i++; const v = go(); o[x] = v.length > 1 || typeof v[0] === 'object' ? v : v[0] ?? ''; } i++; out.push({ key, lang, o }); }
    end(); return out; }; return go(); };
  // What is said: text, or pieces that may be in another language. As one list, and as the child hears it.
  const parts = x => !x ? [] : Array.isArray(x) ? x.flatMap(p => read(p.s).map(q => typeof q === 'string' ? { raw: q, lang: p.lang } : q)) : read(x).map(q => typeof q === 'string' ? { raw: q } : q), heard = x => !x ? '' : Array.isArray(x) ? x.map(p => p.s).join('') : String(x);

  // ---- What the puzzle itself shows ----------------------------------------------------------------------------------------------------------
  const worth = v => !v ? null : v.t === 'text' ? /^\d+$/.test(v.s) ? +v.s : null : v.t === 'dots' ? v.n : v.t === 'claps' ? v.n : v.t === 'eq' ? (([a, op, b]) => reckon(+a, op, +b))(v.p) : null;
  const reckon = (a, op, b) => op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b, OPS = { plus: '+', and: '+', minus: '−', times: '×', 'divided by': '÷', 'shared by': '÷' };
  // The sum that a puzzle is about, read from its picture or its baskets. `part`: what is asked for is the part that is missing, and `whole` is what the question says it makes.
  const ROOM = 'The box has room for ten. How many places are empty?';
  const sumOf = (k, num, ask) => { const s = k.show, part = s?.t === 'hide' || s?.t === 'eq' && s.p[2] === '?' || ask.key === ROOM, whole = !part && k.type !== 'clap' ? undefined : ask.key === ROOM ? 10 : ask.o?.n && +ask.o.n; const [a, op, b] = s?.t === 'dots' && k.type === 'clap' ? [s.n, '+', k.n] : ask.key === ROOM ? [s.n, '+', num] : s?.t === 'eq' ? [+s.p[0], s.p[1], part ? num : +s.p[2]] : s?.t === 'groups' ? s.op ? [s.g[0], '+', s.g[1]] : [s.g.length, '×', s.g[0]] : s?.t === 'dots' && s.cross ? [s.n, '−', s.cross] : s?.t === 'hide' ? [s.a, '+', num] : k.type === 'give' ? k.share ? [k.pool, '÷', k.baskets.length] : [k.baskets[0].has || 0, '+', k.baskets[0].want - (k.baskets[0].has || 0)] : []; return { a, op, b, r: op && reckon(a, op, b), part, whole }; };
  // A helping picture is judged by what is drawn: things, things with a red stroke, things in the other colour, bags, and red strokes where nothing lies.
  const drawn = v => { if (v.t === 'word') return { word: v.s }; const h = KV.vis(v), things = s => count(s, /class="(dot|pic)"/g); return { n: things(h), crossed: count(h, /class="(it|alt)? x"[^>]*><(i|span) class="(dot|pic)"/g), strokesOnNothing: count(h, /class="(it|alt)? x"[^>]*><\/span>/g), other: count(h, /class="alt[^"]*"><i class="dot"/g), bags: h.split('class="grp').slice(1).map(things) }; };
  const sg = (id, lang) => KV.lex(id, lang).sg, up = s => s.toLocaleUpperCase(KV.lang), small = s => s.toLocaleLowerCase(KV.lang), clapsIn = w => count(small(w), /[aeiouyåäö]/g); // in these Swedish words every vowel is a syllable
  // Rhyme, as the ear has it: the same from the last vowel on. That is enough for the words in the game, where no longer ending differs.
  const ending = w => small(w).match(/[aeiouyåäö]+[^aeiouyåäö]*$/)?.[0];
  const facts = (k, c) => { const good = k.opts?.find(o => o.ok), right = good ? good.v : k.type === 'type' ? { t: 'text', s: k.want } : null, num = worth(right), ask = parts(k.say)[0] || {}; return { ...c, k, show: k.show, right, num, opts: k.opts?.map(o => o.v) || [], ask, sum: sumOf(k, num, ask) }; };

  // ---- Where somebody is, as it is drawn --------------------------------------------------------------------------------------------------------
  // The picture is laid out off the screen and measured, on a sheet of 100 by 98: the furniture, the broadest part of it (the seat or the lid), and whoever is there.
  const measure = html => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;left:-900px;top:0'; e.innerHTML = html; const svg = e.querySelector('svg'); svg.style.cssText = 'width:100px;height:98px;display:block'; document.body.append(e);
    const o = svg.getBoundingClientRect(), wood = [...svg.querySelectorAll('path')].map(p => { const r = p.getBoundingClientRect(); return { p, l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top }; }), t = svg.querySelector('text'), all = (f, k) => f(...wood.map(w => w[k])); e.remove();
    const F = { l: all(Math.min, 'l'), r: all(Math.max, 'r'), t: all(Math.min, 't'), b: all(Math.max, 'b') }, top = wood.reduce((a, b) => b.r - b.l > a.r - a.l ? b : a); let who = null;
    if (t) { const k = +t.getAttribute('font-size'), x = +t.getAttribute('x'), feet = +t.getAttribute('y') + k * .11; who = { s: t.textContent, k, x, feet, head: feet - k, front: wood.some(w => t.compareDocumentPosition(w.p) & 4 && w.l < x - k * .4 && w.r > x + k * .4 && w.t > feet - k * .85 && w.t < feet && w.b > feet) }; }
    return { F, top, who }; };
  // The word a child would use: beside is on the ground with air between; in is with something as wide as the body in front of it, but not in front of the head; on is with the feet on the seat or lid; under is on the ground below the seat.
  const place = ({ F, top, who: w }) => { if (!w) return null; const ground = w.feet > F.b - 4, over = w.x > F.l && w.x < F.r; return [['beside', ground && (w.x + w.k * .4 < F.l || w.x - w.k * .4 > F.r)], ['in', over && w.front], ['on', over && !w.front && Math.abs(w.feet - top.t) < 7], ['under', over && !w.front && ground && w.head > top.b - 2]].filter(x => x[1]).map(x => x[0]).join(' and ') || 'nowhere'; };
  // The same for the middle of a place that glows while nobody is there: above the seat or lid, below the seat, on the side of the box, or next to it near the ground.
  const glows = ({ F, top }, x, y, chair) => x < 0 || x > 100 || y < 0 || y > 98 ? 'nowhere' : x < F.l || x > F.r ? y > (F.t + F.b) / 2 ? 'beside' : 'nowhere' : y < top.t ? 'on' : y > top.b && y < F.b + 2 ? chair ? 'under' : 'in' : 'nowhere';
  // Every picture in a puzzle, also those inside a row, and the wide ones that a spot draws: empty, and with somebody in each of its places.
  const pictured = k => [k.show, ...[k.opts, k.items, ...k.pairs || []].flatMap(l => (l || []).map(o => o.v)), ...k.bins || [], ...k.tiles || [], ...k.type === 'spot' ? [undefined, ...k.places].map(r => ({ t: 'scene', b: k.on, a: k.who, r, wide: true })) : []].filter(Boolean).flatMap(v => v.t === 'row' ? v.items : v);
  // What is wrong with a picture, or nothing. Dots: as many as it says, all of them apart and inside, and a ring is round.
  const amiss = v => { if (v.t === 'dots') { const h = KV.vis(v), d = drawn(v), at = [...h.matchAll(/class="it" style="left:([\d.]+)%;top:([\d.]+)%"/g)].map(m => [+m[1], +m[2]]), off = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (d.n !== v.n + (v.plus ? 1 : 0)) return `shows ${d.n} things and not ${v.n}`; if (d.crossed !== (v.cross || 0)) return `crosses out ${d.crossed} and not ${v.cross || 0}`; if (v.arr !== 'ring' && v.arr !== 'spread') return;
      if (at.length !== v.n) return `places ${at.length} things and not ${v.n}`; if (at.some(p => p.some(x => x < 11 || x > 89))) return 'lets things stick out'; if (at.some((p, i) => at.slice(0, i).some(q => off(p, q) < 22))) return 'lets things lie on top of each other'; // a thing is 22 % of the yard, see style.css
      if (v.arr === 'ring' && v.n > 1 && at.some(p => Math.abs(off(p, [50, 50]) - off(at[0], [50, 50])) > .5)) return 'is not a ring'; }
    if (v.t === 'scene') { const m = measure(KV.vis(v)), is = place(m), mid = m => (m.F.l + m.F.r) / 2, bare = v.wide && v.r && measure(KV.vis({ ...v, r: undefined }));
      if (bare && (Math.abs(mid(bare) - mid(m)) > 1 || Math.abs(bare.F.b - m.F.b) > 1)) return `moves the furniture by ${Math.round(mid(m) - mid(bare))} of 100 when somebody comes`;
      if (is !== (v.r || null)) return `shows somebody ${is}`; if (m.who && m.who.s !== KV.W[v.a].pic) return 'shows somebody else'; if (m.F.l < -5 || m.F.r > 105) return 'does not fit on its sheet'; } }; // the tip of a flap may be cut off

  // ---- When each sentence is true --------------------------------------------------------------------------------------------------------------
  // English sentence: (what was put in the slots, the puzzle) => true or false. A sentence without slots can still stand in the wrong place.
  // Which scene a sentence such as "The cat is on the box" speaks of: the card it goes with, the one to look at, the one that comes about, the one to find, or the one shown.
  const scene = q => q.part === 'card' ? q.card : q.k.type === 'spot' ? q.part === 'hint' && q.show || { r: q.row ?? q.k.want, a: q.k.who, b: q.k.on } : q.right?.t === 'scene' ? q.right : q.show;
  const PUT = { 'Put {a} on {b}!': 'on', 'Put {a} under {b}!': 'under', 'Put {a} next to {b}!': 'beside', 'Put {a} in {b}!': 'in' };
  const PLACE = { '{a} is on {b}.': 'on', '{a} is under {b}.': 'under', '{a} is next to {b}.': 'beside', '{a} is in {b}.': 'in' }, called = (id, s) => low(KV.def(id)) === low(s), tells = (said, v) => said.key in PLACE && PLACE[said.key] === v.r && called(v.a, said.o.a) && called(v.b, said.o.b);
  // First sounds. A row shows the two words that are asked about; when sorting, the first picture of each box.
  const sound = id => KV.W[id].s, startsLike = (id, v) => !!sound(id) && sound(id) === sound(v.id), two = q => q.show?.t === 'row' ? q.show.items.map(v => v.id) : q.k.type === 'sort' ? q.k.bins.map(v => v.id) : q.show ? [q.show.id, q.right.id] : null, named = (o, ids) => low(o.a) === low(sg(ids[0])) && low(o.b) === low(sg(ids[1]));
  // What the ear hears in the short words that change one letter: a letter is one sound, but K and G are soft before E I Y Ä Ö, a vowel is long or short, and O in MOL is an Å.
  // A word that nobody has listened to is not in the list, and then the sentence about its sounds is not taken for true.
  const LONG = new Set('SOL BIL SIL MIL KIL FIL HAL BAL MAL SAL TAL MAT HAT FAT HUS MUS LUS BUS BEN SEN REN LEN SUR HUR TUR LUR KUR BUR MUR ROT BOT FOT SOT MOT LOK BOK KOK TAK SAK TAM ROS KOS SOL BOR RIS RAS MUL KUL FUL HEL BAR LEK MER MOR HAR MOL'.split(' ')), SHORT = new Set('RAM LAM KAM MUN MAN TOM'.split(' '));
  const sounds = w => LONG.has(w) || SHORT.has(w) ? [...w].map((c, i) => /[KG]/.test(c) && /[EIYÄÖ]/.test(w[i + 1]) ? 'soft ' + c : /[AEIOUYÅÄÖ]/.test(c) ? (SHORT.has(w) ? 'short ' : 'long ') + (w === 'MOL' ? 'Å' : c) : c) : [], differ = (a, b) => a.length === b.length ? [...a].flatMap((x, i) => x === b[i] ? [] : [i]) : [];
  const inBox = (h, empty) => count(h, empty ? /<span class=""><\/span>/g : /<span class="">/g), missing = q => q.show.items.filter(v => v.t === 'text').map(v => v.s), rowPic = q => sg(q.show.items[0].id), allWords = q => q.k.pairs.flat().map(c => c.v).filter(v => v.t === 'word');
  const full = q => q.show.items.map(x => x.t === 'gap' ? q.num : worth(x)), jump = q => { const l = full(q); return l[1] - l[0]; }, picName = q => sg(q.show.id), here = (key, q, o) => tells({ key, o }, scene(q));
  const formOf = k => q => q.right.t === 'shape' && q.right.k === k, letter = (o, q) => o.L === up(q.show.s), kinds = q => new Set(q.k.tiles.map(t => t.id)).size, wordIs = (o, q) => low(o.word) === low(picName(q));
  const SAID = {
    // amounts
    'Count them one by one.': (o, q) => q.opts.every(v => v.t === 'dots'),
    '{b} is more than {a}.': (o, q) => +o.b > +o.a && same(sorted([o.a, o.b]), sorted(q.opts.map(worth))),
    'Touch each one and count.': (o, q) => q.show.t === 'dots' && q.show.tap && (q.right.t === 'yes' || q.right.t === 'no' || q.show.n === q.num),
    'Find the group with just as many.': (o, q) => q.opts.every(v => v.t === 'dots' && v.item === q.opts[0].item && v.item !== q.show.item) && new Set(q.opts.map(v => v.arr)).size === q.opts.length, // other things, and no group lies like another
    'Count here first. Then count the groups.': (o, q) => q.show.t === 'dots' && q.show.tap && q.opts.every(v => v.t === 'dots'), // "here" is the picture above, and it counts along
    'There were {n}. Then they ran about. Perhaps one more came, or one went home. Are there still {n}?': (o, q) => +o.n > 0 && KV.vis(q.show).includes('class="yard"'), // they do not stand in a row
    'Count out loud. Stop at {n}.': (o, q) => +o.n === (q.k.type === 'clap' ? q.k.n : q.k.baskets[0].want),
    '{n}! Thank you!': (o, q) => +o.n === q.k.baskets[0].want,
    'Point at a friend, put one in. Then the next friend.': (o, q) => q.show.n === q.k.baskets[0].want, 'Now everyone has one!': (o, q) => q.show.n === q.k.baskets[0].want,
    '{n} is this many.': (o, q) => +o.n === q.num && !!q.k.help && q.k.help.n === q.num, // "this" is the helping picture
    'The first numeral tells how many tens there are.': (o, q) => q.num >= 10 && q.num < 100,
    'That is a {n}. Count to {n}.': (o, q) => +o.n === worth(q.show) && +o.n === q.num,
    // rows of numbers
    'Start with {x}.': (o, q) => +o.x === (/backwards/.test(q.ask.key) ? Math.max : Math.min)(...q.k.tiles.map(worth)),
    'Jump {st} at a time.': (o, q) => +o.st === jump(q) && jump(q) > 1, 'Count from the start.': (o, q) => jump(q) === 1,
    'Count the steps from {lo}.': (o, q) => +o.lo === q.k.lo,
    // sums
    'Count on from {a} to {n}.': (o, q) => +o.a === q.sum.a && +o.n === q.sum.whole && +o.a < +o.n, 'You have {a} already. Say {b} on the first beat. Stop at {n}.': (o, q) => +o.a === drawn(q.show).n && +o.b === +o.a + 1 && +o.n === +q.ask.o.n && +o.b < +o.n,
    'You have {a} already. Only one is missing.': (o, q) => +o.a === drawn(q.show).n && +o.a + 1 === +q.ask.o.n, 'You have {a} already. How many more to make {n}?': (o, q) => q.sum.op === '+' && +o.a === q.sum.a && +o.n === q.sum.whole && +o.a < +o.n,
    'The box has room for ten. How many places are empty?': (o, q) => q.show.arr === 'ten' && q.show.item === 'dot' && inBox(KV.vis(q.show)) === 10, 'Count the empty places.': (o, q) => inBox(KV.vis(q.show), true) === q.num,
    'You see {a}. Drum the rest, so that it makes {n}.': (o, q) => +o.a === drawn(q.show).n && +o.a < +o.n && inBox(KV.vis(q.show)) === +o.n /* the empty places are the rest */, '{a} plus something is {n}. What is hiding?': (o, q) => same(q.show.p, [o.a, '+', '?', '=', o.n]),
    'Take one card. How many more to make {n}?': (o, q) => o.n === q.ask.o.n && q.k.pairs.flat().every(c => worth(c.v) > 0 && worth(c.v) < +o.n), // on every card something is missing
    'Count everything in the basket. Make {n}.': (o, q) => +o.n === q.k.baskets[0].want,
    'Start at {x} and count on {x2}.': (o, q) => q.sum.op === '+' && +o.x >= +o.x2 && same(sorted([o.x, o.x2]), sorted([q.sum.a, q.sum.b])), // from the bigger one: fewer steps to count
    'Start at {a} and step back {b}.': (o, q) => q.sum.op === '−' && +o.a === q.sum.a && +o.b === q.sum.b && o.a - o.b === q.num,
    'Check it yourself.': (o, q) => worth(q.show) !== null, 'It is {a}.': (o, q) => +o.a === worth(q.show),
    'Add up each pair.': (o, q) => q.opts.length > 1 && q.opts.every(v => v.t === 'eq' && v.p[1] === '+'),
    'Use some of each.': (o, q) => kinds(q) === 2,
    'Count the full frames first: 10, 20, 30.': (o, q) => Math.floor(q.num / 10) > 1, '10, then count on.': (o, q) => Math.floor(q.num / 10) === 1, // how many frames are full
    'Jump by {a}: {x}.': (o, q) => { const l = o.x.split(', ').map(Number); return q.sum.op === '×' && +o.a === q.sum.b && l.length === q.sum.a && l.every((x, i) => x - (l[i - 1] || 0) === +o.a) && l[l.length - 1] === q.num; },
    '{b} lots of {a}.': (o, q) => +o.b === q.sum.a && +o.a === q.sum.b && o.a * o.b === worth(q.show),
    'Give one to each, then one more each.': (o, q) => q.k.share && q.k.baskets.length > 1 && new Set(q.k.baskets.map(b => b.want)).size === 1,
    'Split {a} into {b} equal piles.': (o, q) => q.sum.op === '÷' && +o.a === q.sum.a && +o.b === q.sum.b, 'Count each bag.': (o, q) => q.show.t === 'groups' && q.show.bag,
    // shapes, patterns, places
    'Look at both shape and colour.': (o, q) => same([q.show.k, q.show.c], [q.right.k, q.right.c]), 'Look closely at shape and colour.': (o, q) => q.opts.filter(v => v.k !== q.right.k || v.c !== q.right.c).length === 3,
    'A circle is perfectly round.': (o, q) => formOf('circle')(q), 'A square has four equal sides.': (o, q) => formOf('square')(q), 'A triangle has three corners.': (o, q) => formOf('triangle')(q),
    'A rectangle has two long and two short sides.': (o, q) => formOf('rect')(q), 'A star has points.': (o, q) => formOf('star')(q), 'A heart has two bumps.': (o, q) => formOf('heart')(q),
    'Look at the edges, not the colour.': (o, q) => q.right.k === q.show.k && q.right.c !== q.show.c,
    'Three of them are the same kind of thing.': (o, q) => { const [a, b, c] = q.opts.filter(v => v !== q.right).map(v => KV.W[v.id].tags), r = KV.W[q.right.id].tags; return q.opts.length === 4 && a.some(t => b.includes(t) && c.includes(t) && !r.includes(t)); },
    'Say the pattern out loud from the start.': (o, q) => q.show.items[0].t !== 'gap',
    // The advice must work: every row it leads to is accepted.
    'Pick two or three. Then do exactly the same again.': (o, q) => { const N = q.k.slots.length, T = q.k.tiles.map((_, i) => i), units = T.flatMap(a => T.flatMap(b => a === b ? [] : [[a, b], ...T.filter(c => c !== a && c !== b).map(c => [a, b, c])])); return units.every(u => q.k.check(Array.from({ length: N }, (_, i) => u[i % u.length]))); },
    'What a lovely pattern!': () => true,
    '{a} is on {b}.': (o, q) => here('{a} is on {b}.', q, o), '{a} is under {b}.': (o, q) => here('{a} is under {b}.', q, o), '{a} is next to {b}.': (o, q) => here('{a} is next to {b}.', q, o), '{a} is in {b}.': (o, q) => here('{a} is in {b}.', q, o),
    'Look at {a}. Put {c} in the same place!': (o, q) => called(q.show.a, o.a) && called(q.k.who, o.c) && o.a !== o.c && q.show.b === q.k.on,
    ...Object.fromEntries(Object.keys(PUT).map(x => [x, (o, q) => called(q.k.who, o.a) && called(q.k.on, o.b) && PUT[x] === q.k.want])), 'Listen once more: {s}': (o, q) => o.s[0].key === q.ask.key && same(o.s[0].o, q.ask.o), 'Put {a} wherever you like! Then I will say where it is.': (o, q) => called(q.k.who, o.a) && typeof q.k.after === 'function',
    '{s} Is that right?': (o, q) => called(q.show.a, o.s[0].o.a) && called(q.show.b, o.s[0].o.b), 'Look closely. Where is {a}?': (o, q) => called(q.show.a, o.a),
    'Here are two stars. Put each picture with the star in the same place!': (o, q) => q.k.bins.length === 2 && q.k.bins.every(v => v.a === 'stjärna') && new Set(q.k.bins.map(v => v.r)).size === q.k.bins.length,
    'Take one picture at a time. Which star is in the same place?': (o, q) => q.k.items.every(x => x.say) && q.k.items.every(x => q.k.bins.filter(v => v.a === 'stjärna' && v.r === x.v.r).length === 1),
    'Right': (o, q) => q.card.t === 'yes', 'Wrong': (o, q) => q.card.t === 'no',
    // a mouse or a touchpad: a hint must speak of what the hand does here
    'Move the arrow slowly, and let it rest on the star.': (o, q) => q.k.how === 'over' && q.k.things.every(x => x.v.id === 'stjärna'), 'First the arrow, then the button. Press once!': (o, q) => q.k.type === 'aim' && q.k.how === 'press' && q.show.do === 'press',
    'Press the button down and keep it down while you drag. Let go when you are there.': (o, q) => q.k.type === 'drag' && q.show.do === 'hold', 'Roll the wheel on the mouse, or slide two fingers on the touchpad.': (o, q) => q.k.type === 'scroll' && q.show.do === 'roll',
    'What a lovely garden you made!': (o, q) => q.k.things.length > 2 && q.k.things.every(x => x.want && KV.W[x.to.id]), 'Now it is tidy here!': (o, q) => q.k.goals.length === 1 && q.k.things.some(x => x.to === 0), 'What a picture! Tell somebody about it.': (o, q) => !!q.k.open, 'Yum! Thank you for your help.': (o, q) => q.k.order.length === 2,
    'Trace it with your finger, one step at a time.': (o, q) => q.k.type === 'path',
    'Find the red one.': (o, q) => q.right.c === 'red', 'Find the blue one.': (o, q) => q.right.c === 'blue', 'Find the yellow one.': (o, q) => q.right.c === 'yellow', 'Find the green one.': (o, q) => q.right.c === 'green',
    // sounds, letters, words
    '{a}, {b}. Hear it? They sound the same at the end.': (o, q) => o.a === picName(q) && o.b === sg(q.right.id) && ending(o.a) === ending(o.b),
    '{a} and {b}!': (o, q) => low(o.a) === picName(q) && o.b === sg(q.right.id) && ending(o.a) === ending(o.b),
    'Say it slowly and clap: {word}.': wordIs,
    'Listen to the start: {a}, {b}.': (o, q) => named(o, two(q)) && (q.show?.t === 'row' || q.k.type === 'sort' || sound(q.show.id) === sound(q.right.id)), // the two that are asked about; what fits the picture also starts like it
    '{a} and {b} start the same!': (o, q) => { const ids = two(q) || q.opts.filter(v => v !== q.right).map(v => v.id); return ids.some((x, i) => ids.some((y, j) => i !== j && named(o, [x, y]) && startsLike(x, { id: y }))); }, // nothing shown: the two that belong together and are not the answer
    '{a} and {b} do not start the same.': (o, q) => named(o, two(q)) && sound(two(q)[0]) !== sound(two(q)[1]),
    '{a} … {b}. Do they start the same?': (o, q) => named(o, two(q)), 'Who starts like {a}, and who starts like {b}? Listen and sort.': (o, q) => named(o, two(q)) && sound(two(q)[0]) !== sound(two(q)[1]) && q.k.items.every(x => x.say),
    'Say them slowly: {list}. What does your mouth do first?': (o, q) => o.list === q.opts.map(v => sg(v.id)).join(', '), 'Which one does not start like the others?': (o, q) => q.k.names && q.opts.every(v => v.t === 'pic'), // every picture says its name
    'Pack the bag! Everything must start like {a}.': (o, q) => low(o.a) === low(picName(q)), 'Say it slowly: {word}. What does your mouth do first?': wordIs,
    'Which one says {word}?': (o, q) => q.k.hide && q.show.t === 'ear' && !sounds(q.right.s).some(x => /^soft/.test(x)), // it is heard and not shown, or there would be nothing to read; and each letter says what it was taught with
    'Hold on to the first sound until the next one comes: {word}.': (o, q) => up(o.word) === q.right.s && !/^[BDGKPT]/.test(q.right.s), // B D G K P T are over at once: nobody can hold on to them
    '{word}. Which letter is missing?': (o, q) => low(o.word) === low(rowPic(q)) && missing(q).length === o.word.length - 1, 'Say it slowly and listen: {word}.': (o, q) => low(o.word) === low(q.ask.o.word),
    'This says {a}. Change one letter so that it says {b}!': (o, q) => up(o.a) === q.show.s && o.b.length === q.k.slots.length && differ(o.a, o.b).length === 1,
    'Listen: {a}, {b}. Which sound is new?': (o, q) => { const [A, B] = [up(o.a), up(o.b)], a = sounds(A), b = sounds(B), d = differ(a, b); return o.a === q.ask.o.a && o.b === q.ask.o.b && d.length === 1 && same(d, differ(A, B)) && !b[d[0]].startsWith('soft'); }, // one new sound, at the new letter, and the sound that this letter was taught with
    'Match each word with its picture.': (o, q) => q.k.pairs.every(p => p.map(c => c.v.t).sort().join() === 'pic,word'), 'Take one word. Join the sounds without stopping.': (o, q) => allWords(q).length > 1 && allWords(q).every(v => v.s === up(v.s)),
    'Find the letter {L}, as in {word}.': (o, q) => up(q.right.s) === o.L && wordIs(o, q) && up(o.word[0]) === o.L, 'Find the letter {L}.': (o, q) => up(q.right.s) === o.L,
    'This is the letter {L}.': letter,
    'The first letter is {L}. Slide on to the next sound without stopping.': (o, q) => o.L === up(q.show.s[0]) && o.L === up(sg(q.right.id)[0]),
    '{word}. Which letter does it start with?': wordIs,
    'It starts with {L}.': (o, q) => o.L === up(picName(q)[0]) && o.L === q.k.slots[0].s,
    'Sound out one letter at a time.': (o, q) => q.show.items.some(x => x.t === 'word'),
    'This is how it is spelled: {letters}.': (o, q) => o.letters.split(', ').join('') === up(sg(q.show.items[0].id)),
    // There is a word that begins like that and can be built with these tiles, each used once.
    'Try starting with {L}.': (o, q) => KV.L[KV.lang].wordplay.ok.some(w => { const left = q.k.tiles.map(t => t.s); return w[0] === o.L && w.length === q.k.slots.length && [...w].every(c => left.includes(c) && left.splice(left.indexOf(c), 1)); }),
    'Start at the glowing dot and follow the path.': (o, q) => q.k.type === 'trace' && KV.GLYPH[q.k.glyph]?.length > 0,
    'Write the number {L} with your finger.': (o, q) => '0123456789'.includes(o.L) && o.L === q.k.glyph, 'Write the letter {L} with your finger.': (o, q) => !'0123456789'.includes(o.L) && o.L === q.k.glyph,
    // nature
    'Who is youngest?': (o, q) => ['🥚', '🌱', '👶'].includes(q.k.slots[0].s), 'Winter, spring, summer, autumn.': (o, q) => q.k.slots.map(v => v.s.replace(/\uFE0F/g, '')).join('') === '⛄🌷🏖🍁',
    // after something made freely: q.row holds the tiles that were chosen
    '{x} and {x2} make {n}. That was your way!': (o, q) => { const n = q.row.filter(i => i === q.row[0]).length; return +o.n === q.row.length && same(sorted([o.x, o.x2]), sorted([n, q.row.length - n])); },
    '{word}! You wrote a word!': (o, q) => up(o.word) === q.row.map(i => q.k.tiles[i].s).join(''),
    'Once upon a time there was {a} looking for {b}. Under {theB} lay {c}, fast asleep. How do you think it ends?': (o, q) => story(o, q), 'One morning {theA} found {b} in the forest. Look, cried {theC}, that is mine! What do you think happened next?': (o, q) => story(o, q),
  };
  const story = (o, q) => { const [a, b, c] = q.row.map(i => q.k.tiles[i].id), all = { a: KV.a(a), b: KV.a(b), c: KV.a(c), theA: KV.def(a), theB: KV.def(b), theC: KV.def(c) }; return Object.entries(o).every(([x, v]) => v === all[x]); };
  // Every sentence of the kind "3 plus 4 is 7" must be a true sum, and be the sum this puzzle is about.
  const SUM = /^\{(\w+)\} (plus|and|minus|times|divided by|shared by) \{(\w+)\} (?:is|make) \{(\w+)\}\.$/;
  const ruleFor = key => { if (SAID[key]) return SAID[key]; const m = key.match(SUM); return m && ((o, q) => { const a = +o[m[1]], b = +o[m[3]], r = +o[m[4]], op = OPS[m[2]]; return reckon(a, op, b) === r && a === q.sum.a && b === q.sum.b && op === q.sum.op && (q.num === null || q.num === (q.sum.part ? b : r)) && (q.sum.whole === undefined || q.sum.whole === r); }); }; // what is asked for is the sum, or the part that hides

  // Text that is put together without a sentence of its own, by puzzle type: what it must be. Capitals do not matter.
  const n = q => q.num, theWord = q => sg((q.k.type === 'pick' && q.right.t === 'pic' ? q.right : q.show).id, q.step.foreign) + '!', upTo = m => Array.from({ length: m }, (_, i) => i + 1).join(', ');
  const RAW = {
    howmany: { after: n }, numdots: { after: q => worth(q.show) }, onemore: { after: q => q.show.n + (q.show.plus || 0) - (q.show.cross || 0) }, tens: { after: q => q.show.n }, place: { after: q => q.ask.o.n }, clapnum: { after: q => worth(q.show) },
    ordernum: { after: q => { const l = sorted(q.k.tiles.map(worth)); return (/backwards/.test(q.ask.key) ? l.reverse() : l).join(', '); } }, missing: { after: q => full(q).join(', ') },
    hear: { hint: q => sg(q.right.id, q.step.foreign), after: theWord }, hearnum: { hint: q => upTo(q.num) }, sayit: { hint: q => heard(q.k.say.slice(1, 2)), after: q => sg(q.show.id, q.step.foreign) },
    rhyme: { hint: q => q.show.items.map(v => sg(v.id)).join(', ') + '.' }, syll: { after: q => `${picName(q)}: ${clapsIn(picName(q))}.` }, clapword: { after: q => `${picName(q)}: ${clapsIn(picName(q))}.` },
    findletter: { after: q => up(q.right.s) }, letterpic: { after: q => up(sg(q.right.id)[0]) + '!' }, casepair: { after: q => q.show.s }, readpic: { after: theWord }, picread: { after: theWord }, spell: { after: theWord }, trace: { after: q => q.k.glyph },
    sameas: { after: q => worth(q.show) }, still: { after: q => drawn(q.show).n }, saysit: { after: q => q.right.s + '!' }, gapletter: { after: q => rowPic(q) + '!' }, swap: { after: q => q.ask.o.b + '!' }, soundbag: { after: q => q.row.map(i => sg(q.k.tiles[i].id)).join(', ') + '!' },
  };
  // What a card says when it is touched, if that is no sentence: the name of the thing or of the letter.
  const cardSays = v => v.t === 'pic' ? sg(v.id) : v.t === 'text' ? v.s : null;
  // What each helping picture must show. Whoever has one gives one every time; only finding numbers above 20 does without.
  const HELP = {
    give: q => ({ n: q.k.baskets[0].want, crossed: 0, strokesOnNothing: 0 }), findnum: q => ({ n: q.num, crossed: 0, strokesOnNothing: 0 }), hearnum: q => ({ n: q.num, crossed: 0, strokesOnNothing: 0 }), bond: q => ({ n: q.show.a + q.num, other: q.num, crossed: 0, strokesOnNothing: 0 }), sub: q => ({ n: q.sum.a, crossed: q.sum.b, strokesOnNothing: 0 }),
    add: q => ({ bags: [q.sum.a, q.sum.b] }), groups: q => ({ bags: Array(q.sum.a).fill(q.sum.b) }), div: q => ({ bags: Array(q.sum.b).fill(q.num) }), spell: q => ({ word: up(picName(q)) }),
  };

  KV.around.help = ({ say, fail }) => {
    const bad = tally(), used = new Set(), open = new Set(), has = {}, looked = new Set(); let puzzles = 0, texts = 0, pictures = 0;
    for (const lang of langs) for (const c of each(lang, 25)) { const k = labelled(c.make), real = c.make(), q = facts(k, c), eg = () => `${lang}, ${c.where}: ${heard(real.say)} ${JSON.stringify(k.show || k.baskets || k.glyph || (k.type === 'spot' ? [k.who, k.on, k.want] : '')).slice(0, 160)}`; puzzles++;
      const hear = (part, x, plain) => { q.part = part; const l = parts(x), text = heard(plain); if (!l.length) return; texts++; (has[c.step.g] ||= new Set()).add(part);
        const err = w => bad.hit(`${c.where}, ${part}: ${w}`, () => `"${text}" at: ${eg()}`); if (/\{\w+\}|undefined|NaN|\[object/.test(text)) err('something is missing in the text');
        // What was put into a slot is really heard, in every language; one sentence inside another is looked into as well.
        const inside = p => Object.entries(p.o).forEach(([x, v]) => Array.isArray(v) ? v.forEach(y => y.key && inside(y)) : low(text).includes(low(v)) || err(`{${x}} is not heard in the translation of "${p.key}"`)); l.forEach(p => p.key && inside(p));
        if (part === 'question') { const r = SAID[l[0].key]; if (r) { used.add(l[0].key); if (!r(l[0].o, q)) err('is not true of this puzzle'); } return; } // the rest of the questions belong to #answers
        if (part === 'card' && !l[0].key) { const name = cardSays(q.card); if (name === null) open.add(`${c.step.g} card`); else if (low(name) !== low(text)) err(`should be "${name}"`); return; }
        if (l.length === 1 && l[0].key) { const r = ruleFor(l[0].key) || /* "Yes!" only after a true claim */ c.step.g === 'claim' && /^Yes\b/.test(l[0].key) && ((o, q) => q.right.t === 'yes'); if (!r) return open.add(l[0].key); used.add(l[0].key); let ok = false; try { ok = r(l[0].o, q); } catch (e) { err('the rule does not fit this puzzle: ' + e.message); return; } if (!ok) err(`"${l[0].key}" is not true of this puzzle`); return; }
        const r = RAW[c.step.g]?.[part]; if (!r) return open.add(`${c.step.g} ${part}`); used.add(c.step.g + ' ' + part); if (low(r(q)) !== low(text)) err(`should be "${r(q)}"`);
        if (l.some(p => p.lang !== c.step.foreign)) err('is spoken in the wrong language'); };
      hear('question', k.say, real.say); hear('hint', k.hint, real.hint);
      const cards = k => [k.opts, k.items, ...k.pairs || []].flatMap(l => l || []), spoken = cards(real); for (const [i, o] of cards(k).entries()) if (o.say) { q.card = o.v; hear('card', o.say, spoken[i].say); }
      for (const v of pictured(k)) if (v.t === 'dots' || v.t === 'scene') { const id = JSON.stringify(v); if (looked.has(id)) continue; looked.add(id); const w = amiss(v); if (w) bad.hit(`${c.where}: a picture ${w}`, () => `${id} at: ${eg()}`); }
      if (typeof k.after !== 'function') hear('after', k.after, real.after);
      else { const rows = [...answers(k)].filter(a => takes(k, a)), some = rows.filter((_, i) => i % Math.ceil(rows.length / 8) === 0); for (const a of some) { q.row = a; hear('after', labelled(() => k.after(a)), real.after(a)); } }
      const H = HELP[c.step.g]; if (k.help && !H) open.add(c.step.g + ' help'); if (!H) continue; if (!k.help) { if (c.step.g !== 'findnum' || q.num <= 20) bad.hit(`${c.where}: the helping picture is gone`, eg); continue; }
      pictures++; (has[c.step.g] ||= new Set()).add('help'); const want = H(q), got = drawn(k.help); for (const f in want) if (!same(want[f], got[f])) bad.hit(`${c.step.g}: the helping picture shows ${f} ${same(sorted([].concat(got[f])), sorted([].concat(want[f]))) ? 'in another way' : 'wrongly'}`, () => `${JSON.stringify(got[f])} and not ${JSON.stringify(want[f])} at: ${eg()}`);
      if (c.step.g === 'give' && k.help.item !== k.item) bad.hit(`${c.where}: the helping picture shows other things`, eg); }
    // Changing one letter: every way from one word to another in every family, not only those that came up.
    for (const lang of langs) for (const f of KV.L[lang].wordplay?.families || []) for (const a of f) for (const b of f) if (a !== b && !SAID['Listen: {a}, {b}. Which sound is new?']({ a, b }, { ask: { o: { a, b } } })) bad.hit(`${lang}: from one word to another in a family there is not one new sound, the one its letter was taught with`, () => `${a} to ${b}`);
    bad.tell(fail);
    // A rule that is never used proves nothing: then a hint has gone or was reworded.
    for (const s of [...Object.keys(SAID), ...Object.entries(RAW).flatMap(([g, r]) => Object.keys(r).map(p => g + ' ' + p))]) if (!used.has(s)) fail(`nobody says this any more, so its rule in verify/help.js checks nothing: ${s}`);
    for (const g in HELP) if (!has[g]?.has('help')) fail(`${g} gives no helping picture any more`);
    say(`${puzzles} puzzles in ${langs.length} languages: ${texts} texts against ${used.size} rules, ${pictures} helping pictures counted as they are drawn, ${looked.size} pictures of amounts and places measured`);
    const all = new Set(langs.flatMap(l => { KV.load(l); return KV.order.filter(id => !KV.nodes[id].outline).flatMap(id => stepsOf(KV.nodes[id]).map(s => s.g)); })), none = [...all].filter(g => !['hint', 'help', 'after'].some(p => has[g]?.has(p)));
    say(`not covered: ${[...open].map(s => `"${s}"`).join(', ') || 'nothing'}. Without hint, help or after: ${none.join(', ') || 'none'}`);
  };

  // ==== Wrong answers ===========================================================================================================================
  // Every answer that can be given with what lies on the table, or as many as time allows; what is left out is told.
  // spot: the name of the place. give: how many end up in each basket. build: the tile in each place. sort: the bin of each thing. path: arrows. pairs: two cards that are turned to each other.
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], MANY = 800;
  function* rows(size, places, again) { const a = []; yield* (function* go() { if (a.length === places) return yield [...a]; for (let i = 0; i < size; i++) if (again || !a.includes(i)) { a.push(i); yield* go(); a.pop(); } })(); }
  const howMany = (size, places, again) => { let n = 1; for (let i = 0; i < places; i++) n *= again ? size : size - i; return n; }, again = k => !!(k.reuse || k.free && !k.once);
  // Where a plan leads: true as soon as it stands at the key, false when it bumps into something or ends elsewhere.
  const leads = (k, plan) => { let [x, y] = k.start; for (const c of plan) { x += D[c][0]; y += D[c][1]; if (x < 0 || y < 0 || x >= k.w || y >= k.h || k.walls.includes(x + ',' + y)) return false; if (x === k.goal[0] && y === k.goal[1]) return true; } return false; };
  // Steps to the key from every square, counted outwards from the key.
  const steps = k => { const far = { [k.goal]: 0 }, q = [k.goal]; for (const p of q) for (const [dx, dy] of D) { const m = [p[0] + dx, p[1] + dy]; if (m[0] >= 0 && m[1] >= 0 && m[0] < k.w && m[1] < k.h && !k.walls.includes(m + '') && !(m in far)) { far[m] = far[p] + 1; q.push(m); } } return far; };
  // Every way of at most `most` steps that comes to the key at its last step.
  function* ways(k, most) { const far = steps(k); yield* (function* go(p, plan) { if (same(p, k.goal)) { if (plan) yield plan; return; } for (let c = 0; c < 4; c++) { const m = [p[0] + D[c][0], p[1] + D[c][1]]; if (plan.length + 1 + (far[m] ?? 99) <= most) yield* go(m, plan + c); } })(k.start, ''); }
  function* answers(k) {
    if (k.type === 'pick') for (let i = 0; i < k.opts.length; i++) yield [i];
    if (k.type === 'give') yield* (function* go(a, left) { const b = k.baskets[a.length]; if (!b) return yield a; for (let i = 0; i <= left; i++) yield* go([...a, (b.has || 0) + i], left - i); })([], k.pool);
    if (k.type === 'build') yield* rows(k.tiles.length, k.slots.length, again(k));
    if (k.type === 'sort') yield* rows(k.bins.length, k.items.length, true);
    if (k.type === 'spot') yield* k.places;
    if (k.type === 'line') for (let i = k.lo; i <= k.hi; i++) yield i;
    if (k.type === 'clap') for (let i = 1; i < 13; i++) yield i;
    if (k.type === 'type') for (let i = 0; i < 130; i++) if (k.pad !== 5 || /^[1-5]+$/.test(i)) yield String(i);
    if (k.type === 'path') { const s = steps(k)[k.start]; for (let l = 1; l <= Math.min(s, 5); l++) for (const r of rows(4, l, true)) yield r.join(''); let n = 0; for (const w of ways(k, s + 2)) { if (++n > 400) break; yield w; } }
    if (k.type === 'aim') for (let m = 1; m < 1 << k.things.length; m++) yield k.things.flatMap((_, i) => m >> i & 1 ? [i] : []);
    if (k.type === 'drag') for (const r of rows((k.goals.length || 1) + 1, k.things.length, true)) if (r.some(Boolean)) yield r.map(g => g ? g - 1 : null);
    if (k.type === 'scroll') yield* rows(k.things.length, k.order.length);
    if (k.type === 'pairs') { const all = k.pairs.flatMap((p, i) => p.map((_, j) => [i, j])); for (const [i, x] of all.entries()) for (const y of all.slice(i + 1)) yield [x, y]; }
  }
  // What the game says to an answer. That this is what play.js really does is tried below, with the real buttons.
  const takes = (k, a) => k.type === 'pairs' ? a[0][0] === a[1][0] : KV.Eyes.accepts(k, a);

  // Which answers are right, from the question alone: (answer, puzzle) => true or false. For the rest: exactly one answer may be right.
  const tile = (a, q) => a.map(i => q.k.tiles[i]), climbs = l => l.every((x, i) => !i || l[i - 1] < x), spelled = (a, q) => tile(a, q).map(t => t.s).join(''), bins = f => (a, q) => a.every((b, i) => f(q.k.items[i].v, q.k.bins[b], q)), cards = f => ([x, y], q) => f(...[x, y].map(([i, j]) => q.k.pairs[i][j].v), q);
  const chosen = (a, q) => q.k.type === 'type' ? { t: 'text', s: a } : q.k.opts[a[0]].v, yesIf = f => (a, q) => (chosen(a, q).t === 'yes') === !!f(q);
  const LIFE = ['🥚🐣🐥🐔', '🥚🐛🦋', '🌱🌿🌳', '👶🧒👵', '⛄🌷🏖🍁'], amount = s => +(String(s).match(/^\d+/)?.[0] || 1), FEW = { all: (a, n) => a.length === 1 && a[0] === n };
  const brought = (a, q) => a.every((g, i) => g !== null && called(q.k.things[i].v.id, q.ask.o.a) && called(q.k.goals[g].v.id, q.ask.o.b));
  const RIGHT = {
    'I need some things! Put {things} in the basket.': (a, q) => FEW.all(a, amount(q.ask.o.things)), // without a figure it is "a frog", "one frog"
    'Everyone wants one! Put {one} in the basket for each friend.': (a, q) => FEW.all(a, q.show.n), 'The basket holds {a}. Add more to make {n}.': (a, q) => FEW.all(a, +q.ask.o.n),
    'Share out {things} so everyone gets the same. Nothing may be left over.': (a, q) => new Set(a).size === 1 && a.reduce((x, y) => x + y) === amount(q.ask.o.things),
    'Put the numbers in order. Start with the smallest.': (a, q) => climbs(tile(a, q).map(worth)), 'Count backwards! Start with the biggest.': (a, q) => climbs(tile(a, q).map(worth).reverse()),
    'Put in order. Smallest first!': (a, q) => climbs(tile(a, q).map(t => t.z)), 'Put in order. Biggest first!': (a, q) => climbs(tile(a, q).map(t => t.z).reverse()),
    'Build the same pattern.': (a, q) => tile(a, q).map(t => t.id).join() === q.show.items.map(t => t.id).join(), 'Build the word {word}.': (a, q) => spelled(a, q) === up(q.ask.o.word),
    'What comes first? Put them in order.': (a, q) => LIFE.includes(spelled(a, q).replace(/\uFE0F/g, '')), 'Put the seasons in order. Start with winter.': (a, q) => LIFE.includes(spelled(a, q).replace(/\uFE0F/g, '')),
    // Free ones. "Mix them": some of each kind. "Repeating": more than one kind, and the row is one piece of two or three things, laid again and again.
    'Make {n} your own way. Mix them however you like!': (a, q) => a.length === +q.ask.o.n && q.k.tiles.every((_, i) => a.includes(i)),
    'Invent your own repeating pattern!': a => a.some(x => x !== a[0]) && [2, 3].some(l => a.slice(0, l).join('').repeat(a.length / l) === a.join('')),
    'Which word can you build? You decide!': (a, q) => { const w = spelled(a, q); return KV.L[q.lang].wordplay.ok.includes(w) || KV.words(x => up(x.sg) === w).length > 0; }, // a word from the picture dictionary is a word too
    'Choose three things and we will make a story!': () => true,
    'Sort by colour.': bins((v, b) => v.c === b.c), 'Sort by shape.': bins((v, b) => v.k === b.k), 'Short word or long word? Listen and sort.': bins((v, b) => clapsIn(sg(v.id)) === b.n), 'Does the word start with {a} or {b}?': bins((v, b) => up(sg(v.id)[0]) === b.s),
    'Help the frog jump to {n}.': (a, q) => a === +q.ask.o.n, 'Tap the drum {n} times.': (a, q) => a === +q.ask.o.n, 'Tap the drum once for each part of {word}.': (a, q) => a === clapsIn(q.ask.o.word),
    'Find the shortest way to the key!': (a, q) => leads(q.k, a) && a.length === steps(q.k)[q.k.start], 'Show the way to the key. Place the arrows, then press go!': (a, q) => leads(q.k, a), 'One step in the plan is wrong. Can you fix it?': (a, q) => leads(q.k, a),
    'Find the pairs that rhyme.': cards((x, y) => ending(sg(x.id)) === ending(sg(y.id))), 'Find the pairs that start with the same sound.': cards((x, y) => KV.W[x.id].s === KV.W[y.id].s), 'Match each big letter with its small friend.': cards((x, y) => up(x.s) === up(y.s)),
    'Find the letters that are the same. They are dressed a little differently!': cards((x, y) => x.s === y.s), 'Match each number with the right amount.': cards((x, y) => x.t !== y.t && worth(x) === worth(y)),
    // a mouse or a touchpad
    'Put the arrow on every star. Then they light up!': (a, q) => a.length === q.k.things.length && q.k.things.every(x => x.v.id === 'stjärna'), 'Press every pile of earth, and something will grow there!': (a, q) => a.length === q.k.things.length && q.k.things.every(x => x.v.t === 'heap'),
    'Put the arrow on {a} and press!': (a, q) => a.length === 1 && called(q.k.things[a[0]].v.id, q.ask.o.a), 'Drag {a} to {b}. Keep the button down all the way!': (a, q) => brought(a, q), 'Drag {a} to {b}.': (a, q) => brought(a, q),
    'Drag all the {things} to {b}. Leave the rest where they are!': (a, q) => called(q.k.goals[0].v.id, q.ask.o.b) && a.every((g, i) => (g === 0) === (low(KV.pl(q.k.things[i].v.id)) === low(q.ask.o.things))), 'Make a picture of your own! Drag things out onto the grass. Press the big tick when you are done.': a => a.filter(g => g !== null).length > 1,
    '{A} lives at the very bottom. Scroll down and press it!': (a, q) => a.length === 1 && called(q.k.things[a[0]].v.id, q.ask.o.A) && q.k.things.every((x, i) => i === a[0] || x.y < q.k.things[a[0]].y), 'Find {a} and press it! Is it higher up or further down?': (a, q) => a.length === 1 && called(q.k.things[a[0]].v.id, q.ask.o.a),
    '{A} is hungry. Fetch {b} from the very bottom. Then go up again and press {a}!': (a, q) => { const [x, y] = a.map(i => q.k.things[i]); return called(x.v.id, q.ask.o.b) && called(y.v.id, q.ask.o.A) && q.k.things.every(o => o.y <= x.y) && y.y < x.y; },
    // the extra steps
    'Find the group with just as many.': (a, q) => drawn(chosen(a, q)).n === drawn(q.show).n, 'There were {n}. Then they ran about. Perhaps one more came, or one went home. Are there still {n}?': yesIf(q => drawn(q.show).n === +q.ask.o.n),
    [ROOM]: (a, q) => worth(chosen(a, q)) === inBox(KV.vis(q.show), true), 'You see {a}. Drum the rest, so that it makes {n}.': (a, q) => drawn(q.show).n + a === +q.ask.o.n,
    '{a} plus something is {n}. What is hiding?': (a, q) => +q.ask.o.a + worth(chosen(a, q)) === +q.ask.o.n, 'Find the friends that make {n} together.': cards((x, y, q) => worth(x) + worth(y) === +q.ask.o.n),
    '{a} … {b}. Do they start the same?': yesIf(q => sound(two(q)[0]) === sound(two(q)[1])), 'Who starts like {a}, and who starts like {b}? Listen and sort.': bins((v, b) => startsLike(v.id, b)),
    'Which one does not start like the others?': (a, q) => { const rest = q.opts.filter((_, i) => i !== a[0]); return rest.every(v => startsLike(v.id, rest[0])) && !startsLike(chosen(a, q).id, rest[0]); }, 'Pack the bag! Everything must start like {a}.': (a, q) => tile(a, q).every(v => startsLike(v.id, q.show)),
    'Which one says {word}?': (a, q) => low(chosen(a, q).s) === low(q.ask.o.word), 'Match each word with its picture.': cards((x, y) => x.t !== y.t && [[x, y], [y, x]].some(([w, p]) => w.t === 'word' && w.s === up(sg(p.id)))),
    '{word}. Which letter is missing?': (a, q) => q.show.items.slice(1).map(v => v.t === 'gap' ? chosen(a, q).s : v.s).join('') === up(q.ask.o.word), 'This says {a}. Change one letter so that it says {b}!': (a, q) => spelled(a, q) === up(q.ask.o.b),
    'Look at {a}. Put {c} in the same place!': (a, q) => a === q.show.r, ...Object.fromEntries(Object.keys(PUT).map(x => [x, (a, q) => a === PUT[x] && called(q.k.who, q.ask.o.a) && called(q.k.on, q.ask.o.b)])), 'Put {a} wherever you like! Then I will say where it is.': () => true, '{s} Is that right?': yesIf(q => tells(q.ask.o.s[0], q.show)),
    'Here are two stars. Put each picture with the star in the same place!': bins((v, b) => v.r === b.r),
  };

  // The real buttons of play.js, without a window: fills in the answer by clicking and tells whether it was taken without a miss.
  const click = e => { if (!e) throw Error('there is no such button'); e.click(); }, all = (b, s) => [...b.querySelectorAll(s)], html = v => { const e = document.createElement('i'); e.innerHTML = KV.vis(v); return e.innerHTML; };
  const PRESS = {
    async pick(b, a) { click(all(b, '.card')[a[0]]); },
    async give(b, a, k) { for (const [j, n] of a.entries()) for (let i = k.baskets[j].has || 0; i < n; i++) click(all(b, '.weave')[j]); click(b.querySelector('.go')); },
    async build(b, a) { const t = all(b, '.tile'); for (let f; f = all(b, '.slot.full')[0];) click(f); /* what lies there first is taken away */ for (const i of a) click(t[i]); }, async sort(b, a, k, rest) { for (const i of a) { click(all(b, '.bin')[i]); await rest(); } },
    async path(b, a, k) { const u = b.querySelector('.undo'); for (const _ of k.pre) click(u); for (const c of a) click(all(b, '.arr')[c]); click(b.querySelector('.go')); },
    async line(b, a, k) { click(all(b, '.tick')[a - k.lo]); }, async clap(b, a) { for (let i = 0; i < a; i++) click(b.querySelector('.drum')); },
    async type(b, a) { const key = all(b, '.num'); for (const c of a) click(key.find(e => e.textContent === c)); click(key[key.length - 1]); },
    async pairs(b, a, k) { for (const [i, j] of a) click(all(b, '.card').find(e => e.innerHTML === html(k.pairs[i][j].v) && !e.classList.contains('sel'))); },
    async spot(b, a, k) { click(places(b, k)[a]); },
    // Everything is over at the last right one, so what does not belong there is touched first.
    async aim(b, a, k) { const e = all(b, '.it2'); for (const i of [...a].sort((i, j) => !!k.things[i].want - !!k.things[j].want)) click(e[i]); },
    async drag(b, a, k) { const e = all(b, '.it2.free'), goals = all(b, '.it2.goal'); for (const i of a.map((_, i) => i).filter(i => a[i] !== null).sort((i, j) => (k.things[i].to === a[i]) - (k.things[j].to === a[j]))) { click(e[i]); click(k.open ? b.querySelector('.field') : goals[a[i]]); } if (k.open) click(b.querySelector('.go')); },
    async scroll(b, a) { const e = all(b, '.it2'); for (const i of a) click(e[i]); },
  };
  // The places that glow, by where they lie in the picture: { on: the button above the seat ... }. A place is named by what a child sees there, not by its order.
  const places = (b, k) => { const m = measure(b.querySelector('.scene').outerHTML), out = {}; for (const e of all(b, '.place')) { const at = glows(m, parseFloat(e.style.left), parseFloat(e.style.top) * .98, k.on === 'stol'); out[at in out ? at + ' twice' : at] = e; } return out; };
  // One picture with places: each asked-for place glows once where it belongs; whoever is put there is drawn there; what is said afterwards is about that place; after a miss the picture is empty again and the right place still wins.
  const trySpot = async (press, c, a) => { const k = c.make(), box = press.box, want = takes(k, a), told = typeof k.after === 'function' && k.after(a), shown = () => place(measure(box.querySelector('.scene').outerHTML)); box.innerHTML = ''; KV.UI.spot(k, box, { win() { }, miss() { } }); const glow = Object.keys(places(box, k)).sort().join();
    if (glow !== [...k.places].sort().join()) return `the places glow ${glow}, and not ${k.places}`; await press(k, a); if (want) return shown() !== a ? `somebody put ${a} is drawn ${shown()}` : told && k.after !== told ? 'what is said afterwards is about another place' : '';
    return shown() ? 'nobody is taken away after a miss' : await press.again() ? '' : 'after a miss the right place does not win'; };
  const buttons = async f => { const old = window.setTimeout, stop = window.clearTimeout, sound = KV.Sound, line = new Map(); let id = 0;
    if (!KV.UI) { KV.Sound = { fx() { }, say: async () => { }, ask: async () => { }, stop() { } }; await KV.use('src/play.js'); await KV.use('src/hands.js'); KV.Sound = sound; }
    // Nobody waits here: whatever the game wants to do later is done at once, in the same order.
    const rest = async () => { for (; ;) { for (let i = 0; i < 6; i++) await 0; const [x] = line; if (!x) return; line.delete(x[0]); x[1](); } };
    const box = document.createElement('div'); box.style.display = 'none'; document.body.append(box); window.setTimeout = g => (line.set(++id, g), id); window.clearTimeout = i => line.delete(i);
    // press.again: touches what Lysa would show after a miss, and tells whether that wins.
    const press = async (k, a) => { let won = 0, miss = 0; box.innerHTML = ''; const ui = KV.UI[k.type](k, box, { win() { won++; }, miss() { miss++; } }); press.again = async () => { const e = ui.next(); if (e) click(e); await rest(); return won === 1; }; await PRESS[k.type](box, a, k, rest); await rest(); return k.type === 'pairs' ? !miss : won > 0 && !miss; }; press.box = box;
    try { return await f(press); }
    finally { window.setTimeout = old; window.clearTimeout = stop; box.remove(); } };

  KV.around.wrong = async ({ say, fail }) => {
    const bad = tally(), by = {}, skipped = new Set(), unruled = new Set(), ruled = new Set(); let puzzles = 0, tried = 0, taken = 0, pressed = 0, whys = 0;
    // `why` says which earlier idea a wrong answer points at, and that is where a detour leads.
    for (const lang of langs) for (const c of each(lang, 60)) { const k = c.make(), at = `${c.where}, why`, eg = () => `${lang}: ${heard(k.say)} ${JSON.stringify(k.why)}, options ${k.opts?.map(o => o.v.s)}`; by[c.where] ||= { c, picks: 0, points: 0 }; if (k.type !== 'pick') continue;
      const w = by[c.where]; w.picks++; for (const [x, to] of Object.entries(k.why || {})) { if (to === undefined && !c.step.why) continue; whys++; const o = k.opts.filter(o => o.v.s === x);
        if (!/^\d+$/.test(x) && !o.length) bad.hit(`${at}: "${x}" is neither an option nor a number`, eg); if (o.some(o => o.ok)) bad.hit(`${at}: the right answer is marked as a mistake`, eg); else if (o.length) w.points++;
        if (!c.n.above.has(KV.nodes[to]?.key)) bad.hit(`${at}: ${to} does not lie among the ideas underneath`, eg); } }
    for (const [w, { c, picks, points }] of Object.entries(by)) if (c.step.why && picks > 9 && !points) fail(`${w}: the pack says why: '${c.step.why}', but in ${picks} puzzles with options no wrong answer points there`);
    await buttons(async press => { for (const lang of langs) for (const c of each(lang, 10)) { const k = c.make(), q = facts(labelled(c.make), c), eg = a => () => `${JSON.stringify(a)} at: ${lang}: ${heard(k.say)} ${JSON.stringify([k.show, k.tiles, k.baskets, k.items, k.opts, k.pairs, k.type === 'spot' && [k.who, k.on, k.want], k.type === 'path' && [k.w, k.h, k.walls, k.start, k.goal, k.max]].filter(Boolean)).slice(0, 300)}`;
      if (k.type === 'trace') { skipped.add('trace: the drawing itself'); continue; } puzzles++;
      if (k.type === 'build' && howMany(k.tiles.length, k.slots.length, again(k)) > MANY && !k.free && c.j % 5) { skipped.add('most of the rows of long words: 2 puzzles of each step in full'); continue; }
      const rule = RIGHT[q.ask.key]; if (rule) ruled.add(q.ask.key); if (!rule && !['pick', 'type'].includes(k.type)) unruled.add(q.ask.key); const yes = [], no = [];
      for (const a of answers(k)) { tried++; const got = takes(k, a), want = rule ? rule(a, q) : null; (got ? yes : no).push(a); if (rule && got !== want) bad.hit(`${c.where}: ${got ? 'a wrong answer is taken for right' : 'a right answer is refused'}`, eg(a)); }
      taken += yes.length; if (!yes.length) bad.hit(`${c.where}: no answer is accepted`, eg(null)); if (!rule && yes.length > 1) bad.hit(`${c.where}: several answers are accepted`, eg(yes));
      if (k.type === 'pick' && k.opts.some((o, i) => !o.ok && k.opts.some(p => p.ok && same(p.v, o.v)))) bad.hit(`${c.where}: a wrong option looks like the right one`, eg(null));
      if (k.type === 'path' && !/shortest/.test(q.ask.key) && k.max < steps(k)[k.start] + 2) bad.hit(`${c.where}: no room for a detour`, eg(k.max));
      // Every place that glows, each time.
      if (lang === 'sv' && k.type === 'spot') for (const a of k.places) { let w; try { w = await trySpot(press, c, a); } catch (e) { w = e.message; } if (w) bad.hit(`${c.where}: ${w}`, eg(a)); }
      // The same verdict from the real buttons: a right answer and three wrong ones. The buttons are the same in every language, so once is enough.
      if (lang === 'sv' && c.j % 6 === 1) for (const a of new Set([yes[0], yes[yes.length - 1], no[0], no[no.length >> 1], no[no.length - 1]])) if (a !== undefined) { pressed++; const want = takes(k, a); let got; try { got = await press(c.make(), a); } catch (e) { bad.hit(`${c.where}: ${e.message}`, eg(a)); continue; } if (got !== want) bad.hit(`${c.where}: the buttons ${got ? 'take' : 'refuse'} what verify/eyes.js ${want ? 'accepts' : 'refuses'}`, eg(a)); }
    } });
    bad.tell(fail);
    for (const s in RIGHT) if (!ruled.has(s)) fail(`nobody asks this any more, so its rule in verify/help.js checks nothing: ${s}`);
    say(`${puzzles} puzzles in ${langs.length} languages, ${tried} answers tried: ${taken} accepted, ${tried - taken} refused; ${pressed} of them also with the real buttons; ${whys} wrong answers that point at an earlier idea`);
    say(`not tried: ${[...skipped].join('; ')}. For these only that exactly one answer is accepted: the other pick and type${[...unruled].map(s => `, "${s}"`).join('')}`);
  };
})();
