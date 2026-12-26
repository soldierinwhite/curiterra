// What surrounds a puzzle: `help` checks hints, helping pictures and what Lysa says afterwards; `wrong` checks that wrong answers are refused.
// The solvers show that the right answer is right. Here is the rest: what a child hears after a miss and after a success, and what happens
// to every other answer. The rules are written from what the sentences say, not from how the puzzles are made.
'use strict';
KV.around = {};
(() => {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sorted = l => [...l].map(Number).sort((a, b) => a - b), low = s => String(s).toLowerCase(), count = (s, r) => (s.match(r) || []).length, langs = ['sv', 'en', 'af'];
  // One line for each kind of breach: how many cases and the first one.
  const tally = () => { const by = new Map(); return { hit(what, eg) { const b = by.get(what); if (b) b.n++; else by.set(what, { n: 1, eg: eg() }); }, tell(fail) { for (const [w, b] of by) fail(`${w}: ${b.n} cases. First: ${b.eg}`); } }; };
  // Every step of every island that can be played, with every way of answering earned, from easiest to hardest. The same puzzles every time.
  function* each(lang, times) { KV.load(lang); const tools = KV.TOOLS.map(t => t.id); for (const id of KV.order) { const n = KV.nodes[id]; if (!n.outline) for (const [i, step] of n.steps.entries()) for (let j = 0; j < times; j++) yield { lang, id, i, j, n, step, where: `${id} step ${i} (${step.g})`, make: () => KV.puzzle(step, times < 2 ? .5 : j / (times - 1), KV.rng(7919 * j + 131 * i + 17 * id.length + id.charCodeAt(id.length - 1)), tools) }; } }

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
  // The sum that a puzzle is about, read from its picture or its baskets.
  const sumOf = (k, num) => { const s = k.show, [a, op, b] = s?.t === 'eq' ? [+s.p[0], s.p[1], +s.p[2]] : s?.t === 'groups' ? s.op ? [s.g[0], '+', s.g[1]] : [s.g.length, '×', s.g[0]] : s?.t === 'dots' && s.cross ? [s.n, '−', s.cross] : s?.t === 'hide' ? [s.a, '+', num] : k.type === 'give' ? k.share ? [k.pool, '÷', k.baskets.length] : [k.baskets[0].has || 0, '+', k.baskets[0].want - (k.baskets[0].has || 0)] : []; return { a, op, b, r: op && reckon(a, op, b) }; };
  // A helping picture is judged by what is drawn: things, things with a red stroke, things in the other colour, bags, and red strokes where nothing lies.
  const drawn = v => { if (v.t === 'word') return { word: v.s }; const h = KV.vis(v), things = s => count(s, /class="(dot|pic)"/g); return { n: things(h), crossed: count(h, /class="(it|alt)? x"[^>]*><(i|span) class="(dot|pic)"/g), strokesOnNothing: count(h, /class="(it|alt)? x"[^>]*><\/span>/g), other: count(h, /class="alt[^"]*"><i class="dot"/g), bags: h.split('class="grp').slice(1).map(things) }; };
  const sg = (id, lang) => KV.lex(id, lang).sg, up = s => s.toLocaleUpperCase(KV.lang), small = s => s.toLocaleLowerCase(KV.lang), clapsIn = w => count(small(w), /[aeiouyåäö]/g); // in these Swedish words every vowel is a syllable
  // Rhyme, as the ear has it: the same from the last vowel on. That is enough for the words in the game, where no longer ending differs.
  const ending = w => small(w).match(/[aeiouyåäö]+[^aeiouyåäö]*$/)?.[0];
  const facts = (k, c) => { const good = k.opts?.find(o => o.ok), right = good ? good.v : k.type === 'type' ? { t: 'text', s: k.want } : null, num = worth(right); return { ...c, k, show: k.show, right, num, opts: k.opts?.map(o => o.v) || [], ask: parts(k.say)[0] || {}, sum: sumOf(k, num) }; };

  // ---- When each sentence is true --------------------------------------------------------------------------------------------------------------
  // English sentence: (what was put in the slots, the puzzle) => true or false. A sentence without slots can still stand in the wrong place.
  const full = q => q.show.items.map(x => x.t === 'gap' ? q.num : worth(x)), jump = q => { const l = full(q); return l[1] - l[0]; }, picName = q => sg(q.show.id), here = (r, q, o) => q.right.r === r && low(o.a) === low(KV.def(q.right.a)) && low(o.b) === low(KV.def(q.right.b));
  const formOf = k => q => q.right.t === 'shape' && q.right.k === k, letter = (o, q) => o.L === up(q.show.s), kinds = q => new Set(q.k.tiles.map(t => t.id)).size, wordIs = (o, q) => low(o.word) === low(picName(q));
  const SAID = {
    // amounts
    'Count them one by one.': (o, q) => q.opts.every(v => v.t === 'dots'),
    '{b} is more than {a}.': (o, q) => +o.b > +o.a && same(sorted([o.a, o.b]), sorted(q.opts.map(worth))),
    'Touch each one and count.': (o, q) => q.show.t === 'dots' && q.show.tap && q.show.n === q.num,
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
    'Count on from {a} to {n}.': (o, q) => +o.a === q.show.a && +o.n === q.show.a + q.num && +o.a < +o.n,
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
    '{a} is on {b}.': (o, q) => here('on', q, o), '{a} is under {b}.': (o, q) => here('under', q, o), '{a} is next to {b}.': (o, q) => here('beside', q, o), '{a} is in {b}.': (o, q) => here('in', q, o),
    'Trace it with your finger, one step at a time.': (o, q) => q.k.type === 'path',
    'Find the red one.': (o, q) => q.right.c === 'red', 'Find the blue one.': (o, q) => q.right.c === 'blue', 'Find the yellow one.': (o, q) => q.right.c === 'yellow', 'Find the green one.': (o, q) => q.right.c === 'green',
    // sounds, letters, words
    '{a}, {b}. Hear it? They sound the same at the end.': (o, q) => o.a === picName(q) && o.b === sg(q.right.id) && ending(o.a) === ending(o.b),
    '{a} and {b}!': (o, q) => low(o.a) === picName(q) && o.b === sg(q.right.id) && ending(o.a) === ending(o.b),
    'Say it slowly and clap: {word}.': wordIs,
    'Listen to the start: {a}, {b}.': (o, q) => o.a === picName(q) && o.b === sg(q.right.id) && KV.W[q.show.id].s === KV.W[q.right.id].s, '{a} and {b} start the same!': (o, q) => low(o.a) === picName(q) && o.b === sg(q.right.id) && KV.W[q.show.id].s === KV.W[q.right.id].s,
    'Find the letter {L}, as in {word}.': (o, q) => up(q.right.s) === o.L && wordIs(o, q) && up(o.word[0]) === o.L, 'Find the letter {L}.': (o, q) => up(q.right.s) === o.L,
    'This is the letter {L}.': letter,
    'The first letter is {L}. Sound out one letter at a time.': (o, q) => o.L === up(q.show.s[0]) && o.L === up(sg(q.right.id)[0]),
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
  const ruleFor = key => { if (SAID[key]) return SAID[key]; const m = key.match(SUM); return m && ((o, q) => { const a = +o[m[1]], b = +o[m[3]], r = +o[m[4]], op = OPS[m[2]]; return reckon(a, op, b) === r && a === q.sum.a && b === q.sum.b && op === q.sum.op && (q.num === null || q.num === (q.show?.t === 'hide' ? b : r)); }); }; // what is asked for is the sum, or the part that hides

  // Text that is put together without a sentence of its own, by puzzle type: what it must be. Capitals do not matter.
  const n = q => q.num, theWord = q => sg((q.k.type === 'pick' && q.right.t === 'pic' ? q.right : q.show).id, q.step.foreign) + '!', upTo = m => Array.from({ length: m }, (_, i) => i + 1).join(', ');
  const RAW = {
    howmany: { after: n }, numdots: { after: q => worth(q.show) }, onemore: { after: q => q.show.n + (q.show.plus || 0) - (q.show.cross || 0) }, tens: { after: q => q.show.n }, place: { after: q => q.ask.o.n }, clapnum: { after: q => worth(q.show) },
    ordernum: { after: q => { const l = sorted(q.k.tiles.map(worth)); return (/backwards/.test(q.ask.key) ? l.reverse() : l).join(', '); } }, missing: { after: q => full(q).join(', ') },
    hear: { hint: q => sg(q.right.id, q.step.foreign), after: theWord }, hearnum: { hint: q => upTo(q.num) }, sayit: { hint: q => heard(q.k.say.slice(1, 2)), after: q => sg(q.show.id, q.step.foreign) },
    rhyme: { hint: q => q.show.items.map(v => sg(v.id)).join(', ') + '.' }, syll: { after: q => `${picName(q)}: ${clapsIn(picName(q))}.` }, clapword: { after: q => `${picName(q)}: ${clapsIn(picName(q))}.` },
    findletter: { after: q => up(q.right.s) }, letterpic: { after: q => up(sg(q.right.id)[0]) + '!' }, casepair: { after: q => q.show.s }, readpic: { after: theWord }, picread: { after: theWord }, spell: { after: theWord }, trace: { after: q => q.k.glyph },
  };
  // What each helping picture must show. Whoever has one gives one every time; only finding numbers above 20 does without.
  const HELP = {
    give: q => ({ n: q.k.baskets[0].want, crossed: 0, strokesOnNothing: 0 }), findnum: q => ({ n: q.num, crossed: 0, strokesOnNothing: 0 }), hearnum: q => ({ n: q.num, crossed: 0, strokesOnNothing: 0 }), bond: q => ({ n: q.show.a + q.num, other: q.num, crossed: 0, strokesOnNothing: 0 }), sub: q => ({ n: q.sum.a, crossed: q.sum.b, strokesOnNothing: 0 }),
    add: q => ({ bags: [q.sum.a, q.sum.b] }), groups: q => ({ bags: Array(q.sum.a).fill(q.sum.b) }), div: q => ({ bags: Array(q.sum.b).fill(q.num) }), spell: q => ({ word: up(picName(q)) }),
  };

  KV.around.help = ({ say, fail }) => {
    const bad = tally(), used = new Set(), open = new Set(), has = {}; let puzzles = 0, texts = 0, pictures = 0;
    for (const lang of langs) for (const c of each(lang, 25)) { const k = labelled(c.make), real = c.make(), q = facts(k, c), eg = () => `${lang}, ${c.id} step ${c.i}: ${heard(real.say)} ${JSON.stringify(k.show || k.baskets || k.glyph || '').slice(0, 160)}`; puzzles++;
      const hear = (part, x, plain) => { const l = parts(x), text = heard(plain); if (!l.length) return; texts++; (has[c.step.g] ||= new Set()).add(part);
        const err = w => bad.hit(`${c.where}, ${part}: ${w}`, () => `"${text}" at: ${eg()}`); if (/\{\w+\}|undefined|NaN|\[object/.test(text)) err('something is missing in the text');
        // What was put into a slot is really heard, in every language; one sentence inside another is looked into as well.
        const inside = p => Object.entries(p.o).forEach(([x, v]) => Array.isArray(v) ? v.forEach(y => y.key && inside(y)) : low(text).includes(low(v)) || err(`{${x}} is not heard in the translation of "${p.key}"`)); l.forEach(p => p.key && inside(p));
        if (part === 'question') { const r = SAID[l[0].key]; if (r) { used.add(l[0].key); if (!r(l[0].o, q)) err('is not true of this puzzle'); } return; } // the rest of the questions belong to #answers
        if (l.length === 1 && l[0].key) { const r = ruleFor(l[0].key) || /* "Yes!" only after a true claim */ c.step.g === 'claim' && /^Yes\b/.test(l[0].key) && ((o, q) => q.right.t === 'yes'); if (!r) return open.add(l[0].key); used.add(l[0].key); let ok = false; try { ok = r(l[0].o, q); } catch (e) { err('the rule does not fit this puzzle: ' + e.message); return; } if (!ok) err(`"${l[0].key}" is not true of this puzzle`); return; }
        const r = RAW[c.step.g]?.[part]; if (!r) return open.add(`${c.step.g} ${part}`); used.add(c.step.g + ' ' + part); if (low(r(q)) !== low(text)) err(`should be "${r(q)}"`);
        if (l.some(p => p.lang !== c.step.foreign)) err('is spoken in the wrong language'); };
      hear('question', k.say, real.say); hear('hint', k.hint, real.hint);
      if (typeof k.after !== 'function') hear('after', k.after, real.after);
      else { const rows = [...answers(k)].filter(a => k.check(a)), some = rows.filter((_, i) => i % Math.ceil(rows.length / 8) === 0); for (const a of some) { q.row = a; hear('after', labelled(() => k.after(a)), real.after(a)); } }
      const H = HELP[c.step.g]; if (k.help && !H) open.add(c.step.g + ' help'); if (!H) continue; if (!k.help) { if (c.step.g !== 'findnum' || q.num <= 20) bad.hit(`${c.where}: the helping picture is gone`, eg); continue; }
      pictures++; (has[c.step.g] ||= new Set()).add('help'); const want = H(q), got = drawn(k.help); for (const f in want) if (!same(want[f], got[f])) bad.hit(`${c.step.g}: the helping picture shows ${f} ${same(sorted([].concat(got[f])), sorted([].concat(want[f]))) ? 'in another way' : 'wrongly'}`, () => `${JSON.stringify(got[f])} and not ${JSON.stringify(want[f])} at: ${eg()}`);
      if (c.step.g === 'give' && k.help.item !== k.item) bad.hit(`${c.where}: the helping picture shows other things`, eg); }
    bad.tell(fail);
    // A rule that is never used proves nothing: then a hint has gone or was reworded.
    for (const s of [...Object.keys(SAID), ...Object.entries(RAW).flatMap(([g, r]) => Object.keys(r).map(p => g + ' ' + p))]) if (!used.has(s)) fail(`nobody says this any more, so its rule in verify/help.js checks nothing: ${s}`);
    for (const g in HELP) if (!has[g]?.has('help')) fail(`${g} gives no helping picture any more`);
    say(`${puzzles} puzzles in ${langs.length} languages: ${texts} texts against ${used.size} rules, ${pictures} helping pictures counted as they are drawn`);
    const all = new Set(langs.flatMap(l => { KV.load(l); return KV.order.filter(id => !KV.nodes[id].outline).flatMap(id => KV.nodes[id].steps.map(s => s.g)); })), none = [...all].filter(g => !['hint', 'help', 'after'].some(p => has[g]?.has(p)));
    say(`not covered: ${[...open].map(s => `"${s}"`).join(', ') || 'nothing'}. Without hint, help or after: ${none.join(', ') || 'none'}`);
  };

  // ==== Wrong answers ===========================================================================================================================
  // Every answer that can be given with what lies on the table, or as many as time allows; what is left out is told.
  // give: how many end up in each basket. build: the tile in each place. sort: the bin of each thing. path: arrows. pairs: two cards that are turned to each other.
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
    if (k.type === 'line') for (let i = k.lo; i <= k.hi; i++) yield i;
    if (k.type === 'clap') for (let i = 1; i < 13; i++) yield i;
    if (k.type === 'type') for (let i = 0; i < 130; i++) if (k.pad !== 5 || /^[1-5]+$/.test(i)) yield String(i);
    if (k.type === 'path') { const s = steps(k)[k.start]; for (let l = 1; l <= Math.min(s, 5); l++) for (const r of rows(4, l, true)) yield r.join(''); let n = 0; for (const w of ways(k, s + 2)) { if (++n > 400) break; yield w; } }
    if (k.type === 'pairs') { const all = k.pairs.flatMap((p, i) => p.map((_, j) => [i, j])); for (const [i, x] of all.entries()) for (const y of all.slice(i + 1)) yield [x, y]; }
  }
  // What the game says to an answer. That this is what play.js really does is tried below, with the real buttons.
  const takes = (k, a) => k.type === 'pairs' ? a[0][0] === a[1][0] : KV.Eyes.accepts(k, a);

  // Which answers are right, from the question alone: (answer, puzzle) => true or false. For the rest: exactly one answer may be right.
  const tile = (a, q) => a.map(i => q.k.tiles[i]), climbs = l => l.every((x, i) => !i || l[i - 1] < x), spelled = (a, q) => tile(a, q).map(t => t.s).join(''), bins = f => (a, q) => a.every((b, i) => f(q.k.items[i].v, q.k.bins[b], q)), cards = f => ([x, y], q) => f(...[x, y].map(([i, j]) => q.k.pairs[i][j].v));
  const LIFE = ['🥚🐣🐥🐔', '🥚🐛🦋', '🌱🌿🌳', '👶🧒👵', '⛄🌷🏖🍁'], amount = s => +(String(s).match(/^\d+/)?.[0] || 1), FEW = { all: (a, n) => a.length === 1 && a[0] === n };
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
  };

  // The real buttons of play.js, without a window: fills in the answer by clicking and tells whether it was taken without a miss.
  const click = e => { if (!e) throw Error('there is no such button'); e.click(); }, all = (b, s) => [...b.querySelectorAll(s)], html = v => { const e = document.createElement('i'); e.innerHTML = KV.vis(v); return e.innerHTML; };
  const PRESS = {
    async pick(b, a) { click(all(b, '.card')[a[0]]); },
    async give(b, a, k) { for (const [j, n] of a.entries()) for (let i = k.baskets[j].has || 0; i < n; i++) click(all(b, '.weave')[j]); click(b.querySelector('.go')); },
    async build(b, a) { const t = all(b, '.tile'); for (const i of a) click(t[i]); }, async sort(b, a, k, rest) { for (const i of a) { click(all(b, '.bin')[i]); await rest(); } },
    async path(b, a, k) { const u = b.querySelector('.undo'); for (const _ of k.pre) click(u); for (const c of a) click(all(b, '.arr')[c]); click(b.querySelector('.go')); },
    async line(b, a, k) { click(all(b, '.tick')[a - k.lo]); }, async clap(b, a) { for (let i = 0; i < a; i++) click(b.querySelector('.drum')); },
    async type(b, a) { const key = all(b, '.num'); for (const c of a) click(key.find(e => e.textContent === c)); click(key[key.length - 1]); },
    async pairs(b, a, k) { for (const [i, j] of a) click(all(b, '.card').find(e => e.innerHTML === html(k.pairs[i][j].v) && !e.classList.contains('sel'))); },
  };
  const buttons = async f => { const old = window.setTimeout, stop = window.clearTimeout, sound = KV.Sound, line = new Map(); let id = 0;
    if (!KV.UI) { KV.Sound = { fx() { }, say: async () => { }, stop() { } }; await KV.use('src/play.js'); KV.Sound = sound; }
    // Nobody waits here: whatever the game wants to do later is done at once, in the same order.
    const rest = async () => { for (; ;) { for (let i = 0; i < 6; i++) await 0; const [x] = line; if (!x) return; line.delete(x[0]); x[1](); } };
    const box = document.createElement('div'); box.style.display = 'none'; document.body.append(box); window.setTimeout = g => (line.set(++id, g), id); window.clearTimeout = i => line.delete(i);
    try { return await f(async (k, a) => { let won = 0, miss = 0; box.innerHTML = ''; KV.UI[k.type](k, box, { win() { won++; }, miss() { miss++; } }); await PRESS[k.type](box, a, k, rest); await rest(); return k.type === 'pairs' ? !miss : won > 0 && !miss; }); }
    finally { window.setTimeout = old; window.clearTimeout = stop; box.remove(); } };

  KV.around.wrong = async ({ say, fail }) => {
    const bad = tally(), by = {}, skipped = new Set(), unruled = new Set(); let puzzles = 0, tried = 0, taken = 0, pressed = 0, whys = 0;
    // `why` says which earlier idea a wrong answer points at, and that is where a detour leads.
    for (const lang of langs) for (const c of each(lang, 60)) { const k = c.make(), at = `${c.where}, why`, eg = () => `${lang}: ${heard(k.say)} ${JSON.stringify(k.why)}, options ${k.opts?.map(o => o.v.s)}`; by[c.where] ||= { c, picks: 0, points: 0 }; if (k.type !== 'pick') continue;
      const w = by[c.where]; w.picks++; for (const [x, to] of Object.entries(k.why || {})) { if (to === undefined && !c.step.why) continue; whys++; const o = k.opts.filter(o => o.v.s === x);
        if (!/^\d+$/.test(x) && !o.length) bad.hit(`${at}: "${x}" is neither an option nor a number`, eg); if (o.some(o => o.ok)) bad.hit(`${at}: the right answer is marked as a mistake`, eg); else if (o.length) w.points++;
        if (!c.n.above.has(KV.nodes[to]?.key)) bad.hit(`${at}: ${to} does not lie among the ideas underneath`, eg); } }
    for (const [w, { c, picks, points }] of Object.entries(by)) if (c.step.why && picks > 9 && !points) fail(`${w}: the pack says why: '${c.step.why}', but in ${picks} puzzles with options no wrong answer points there`);
    await buttons(async press => { for (const lang of langs) for (const c of each(lang, 10)) { const k = c.make(), q = facts(labelled(c.make), c), eg = a => () => `${JSON.stringify(a)} at: ${lang}: ${heard(k.say)} ${JSON.stringify([k.show, k.tiles, k.baskets, k.items, k.opts, k.pairs, k.type === 'path' && [k.w, k.h, k.walls, k.start, k.goal, k.max]].filter(Boolean)).slice(0, 300)}`;
      if (k.type === 'trace') { skipped.add('trace: the drawing itself'); continue; } puzzles++;
      if (k.type === 'build' && howMany(k.tiles.length, k.slots.length, again(k)) > MANY && !k.free && c.j % 5) { skipped.add('most of the rows of long words: 2 puzzles of each step in full'); continue; }
      const rule = RIGHT[q.ask.key]; if (!rule && !['pick', 'type'].includes(k.type)) unruled.add(q.ask.key); const yes = [], no = [];
      for (const a of answers(k)) { tried++; const got = takes(k, a), want = rule ? rule(a, q) : null; (got ? yes : no).push(a); if (rule && got !== want) bad.hit(`${c.where}: ${got ? 'a wrong answer is taken for right' : 'a right answer is refused'}`, eg(a)); }
      taken += yes.length; if (!yes.length) bad.hit(`${c.where}: no answer is accepted`, eg(null)); if (!rule && yes.length > 1) bad.hit(`${c.where}: several answers are accepted`, eg(yes));
      if (k.type === 'pick' && k.opts.some((o, i) => !o.ok && k.opts.some(p => p.ok && same(p.v, o.v)))) bad.hit(`${c.where}: a wrong option looks like the right one`, eg(null));
      if (k.type === 'path' && !/shortest/.test(q.ask.key) && k.max < steps(k)[k.start] + 2) bad.hit(`${c.where}: no room for a detour`, eg(k.max));
      // The same verdict from the real buttons: a right answer and three wrong ones. The buttons are the same in every language, so once is enough.
      if (lang === 'sv' && c.j % 6 === 1) for (const a of new Set([yes[0], yes[yes.length - 1], no[0], no[no.length >> 1], no[no.length - 1]])) if (a !== undefined) { pressed++; const want = takes(k, a), got = await press(c.make(), a); if (got !== want) bad.hit(`${c.where}: the buttons ${got ? 'take' : 'refuse'} what verify/eyes.js ${want ? 'accepts' : 'refuses'}`, eg(a)); }
    } });
    bad.tell(fail);
    say(`${puzzles} puzzles in ${langs.length} languages, ${tried} answers tried: ${taken} accepted, ${tried - taken} refused; ${pressed} of them also with the real buttons; ${whys} wrong answers that point at an earlier idea`);
    say(`not tried: ${[...skipped].join('; ')}. For these only that exactly one answer is accepted: pick, type${[...unruled].map(s => `, "${s}"`).join('')}`);
  };
})();
