// Answers the puzzles about amounts, numbers, sums, shapes, order, patterns, places and finding the way, as a careful grown-up would:
// from the spoken words and the pictures alone (see eyes.js). Written without looking at how the puzzles are made or marked, so that
// a mistake there is not repeated here. A pick lists every option that could be defended, also when that is more than one.
// It also says so when the words and the picture do not agree, or when the puzzle cannot be done with what the learner is given.
'use strict';
(() => {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sum = l => l.reduce((a, b) => a + b, 0), unsure = why => ({ unsure: why });
  const which = (list, f) => list.flatMap((x, i) => f(x, i) ? [i] : []);
  const NUM = /^\d+$/, vals = s => s.options.map(o => value(o.v));

  // What an amount, a numeral or a sum is worth. null when the picture has no worth, or something in it is unknown.
  const calc = p => { const x = p.filter(t => t !== '=' && t !== '?'); if (!x.length || !x.every((t, i) => i % 2 ? '+−-×÷'.includes(t) : NUM.test(t))) return null;
    const n = [+x[0]], op = []; for (let i = 1; i < x.length; i += 2) if (x[i] === '×') n.push(n.pop() * +x[i + 1]); else if (x[i] === '÷') n.push(n.pop() / +x[i + 1]); else { op.push(x[i]); n.push(+x[i + 1]); }
    return n.slice(1).reduce((t, m, i) => op[i] === '+' ? t + m : t - m, n[0]); };
  const value = v => !v ? null : v.t === 'text' ? NUM.test(v.s) ? +v.s : null : v.t === 'dots' ? v.n + (v.plus || 0) - (v.cross || 0) : v.t === 'claps' ? v.n : v.t === 'groups' ? sum(v.g) : v.t === 'eq' ? calc(v.p) : null;

  // Gives the answer n in whatever way this puzzle asks for it.
  const reply = (s, n) => {
    if (!Number.isInteger(n) || n < 0) return unsure('the answer would be ' + n);
    if (s.type === 'type') return [...'' + n].some(c => +c > s.pad) ? unsure(n + ' cannot be typed on keys up to ' + s.pad) : { a: '' + n };
    if (s.type === 'clap') return n ? { a: n } : unsure('no taps at all');
    if (s.type === 'line') return n < s.from || n > s.to ? unsure(n + ' is not on the line') : { a: n };
    if (s.type !== 'pick') return null;
    const a = which(vals(s), v => v === n); return a.length ? { a } : unsure('none of the options is ' + n); };
  const judge = (s, right) => { const a = which(s.options, o => o.v.t === (right ? 'yes' : 'no')); return a.length ? { a } : unsure('there is no ' + (right ? 'yes' : 'no')); };
  const all = (a, why) => a.length ? { a } : unsure(why);

  // The things on show must be the things that are named, or the learner cannot know what is meant.
  const called = (word, id, name) => { if (!id || id === 'dot') return false; const n = name(id), w = word.toLowerCase(); return [n.sg, n.pl, n.def].some(x => x.toLowerCase() === w); };
  const wrong = (word, id, name) => called(word, id, name) ? null : unsure('"' + word + '" is said, but the picture is ' + id);

  // ---- Colours, shapes and places, in the words of each language
  const COLOUR = { sv: { blå: 'blue', blåa: 'blue', röd: 'red', röda: 'red', gul: 'yellow', gula: 'yellow', grön: 'green', gröna: 'green', vit: 'white', vita: 'white' }, en: { blue: 'blue', red: 'red', yellow: 'yellow', green: 'green', white: 'white' }, af: { blou: 'blue', rooi: 'red', geel: 'yellow', groen: 'green', wit: 'white' } };
  const SHAPE = { sv: { cirkeln: 'circle', kvadraten: 'square', fyrkanten: 'four', rektangeln: 'rect', triangeln: 'triangle', trekanten: 'triangle', stjärnan: 'star', hjärtat: 'heart' },
    en: { circle: 'circle', square: 'square', rectangle: 'rect', triangle: 'triangle', star: 'star', heart: 'heart' }, af: { sirkel: 'circle', vierkant: 'square', reghoek: 'rect', driehoek: 'triangle', ster: 'star', hart: 'heart' } };
  // A square has four right angles, so it is a rectangle too, whatever is meant. "Fyrkant" is used for both in Swedish.
  const IS = { rect: ['rect', 'square'], four: ['rect', 'square'] };
  const PLACE = { sv: { i: 'in', på: 'on', under: 'under', bredvid: 'beside' }, en: { in: 'in', on: 'on', under: 'under', 'next to': 'beside', beside: 'beside' }, af: { in: 'in', op: 'on', onder: 'under', langs: 'beside' } };

  // ---- What goes together. The odd one out is an option that lacks something the others all share; there may be several.
  const KIN = Object.entries({
    animal: 'katt mus ko svan får björn bi kanin krokodil hund häst fisk fågel fjäril tiger apa anka lejon räv gris groda panda orm uggla delfin elefant igelkott val höna',
    furry: 'katt mus ko får björn kanin hund häst tiger apa lejon räv gris panda elefant igelkott', bird: 'svan fågel anka uggla höna', legs: 'katt mus ko svan får björn bi kanin krokodil hund häst fågel fjäril tiger apa anka lejon räv gris groda panda uggla elefant igelkott höna',
    farm: 'ko får häst gris höna hund katt anka', flies: 'svan bi fågel fjäril anka uggla raket', water: 'svan krokodil fisk anka groda delfin val båt snäcka våg',
    food: 'banan mjölk kaka fisk tomat ananas äpple ägg glass gurka pizza päron ost vattenmelon jordgubbe morot svamp', fruit: 'banan ananas äpple päron vattenmelon jordgubbe', greens: 'banan ananas äpple päron vattenmelon jordgubbe tomat gurka morot',
    clothes: 'hatt sko vante tröja', vehicle: 'tåg cykel bil båt raket', wheels: 'tåg cykel bil', body: 'tand hand ben fot öga öra näsa mun', head: 'tand öga öra näsa mun',
    sky: 'sol måne stjärna regn', plant: 'gran träd löv ros blomma', grows: 'gran träd löv ros blomma svamp', toy: 'docka boll nalle robot', home: 'stol ljus klocka nyckel bok lampa lås dörr paraply sax låda', shines: 'sol ljus måne lampa stjärna',
    red: 'tomat äpple jordgubbe ros', yellow: 'sol banan måne ost stjärna', green: 'gran träd löv krokodil gurka groda päron orm', round: 'boll äpple tomat kaka sol',
  }).map(([k, l]) => [k, new Set(l.split(' '))]);
  const odd = s => { const v = s.options.map(o => o.v), out = [];
    if (v.length < 3) return unsure('too few to compare');
    const alone = (i, f) => { const r = v.filter((_, j) => j !== i).map(f); return r[0] !== undefined && r.every(x => x === r[0]) && f(v[i]) !== r[0]; };
    if (v.every(x => x.t === 'pic')) { v.forEach((x, i) => { if (KIN.some(([, l]) => !l.has(x.id) && v.every((y, j) => j === i || l.has(y.id)))) out.push(i); }); if (!out.length) v.forEach((x, i) => { if (alone(i, y => y.id) || alone(i, y => y.z || 1)) out.push(i); }); }
    else if (v.every(x => x.t === 'shape')) v.forEach((x, i) => { if (alone(i, y => y.k) || alone(i, y => y.c) || alone(i, y => !!y.big)) out.push(i); });
    else v.forEach((x, i) => { if (alone(i, y => JSON.stringify(y))) out.push(i); });
    return all(out, 'nothing sets one of them apart'); };

  // ---- Rows. A row of numbers goes on by equal jumps; a pattern repeats a part that is seen, or can be seen, twice.
  const look = v => v.t === 'shape' ? v.k + v.c + (v.big ? '+' : '') : JSON.stringify(v);
  const numbers = s => { const it = s.show.items, gap = it.findIndex(x => x.t === 'gap'), known = it.flatMap((x, i) => value(x) === null ? [] : [[i, value(x)]]);
    if (gap < 0 || known.length < 2 || known.length !== it.length - 1) return unsure('cannot tell the row');
    const [i, a] = known[0], [j, b] = known[known.length - 1], step = (b - a) / (j - i);
    return known.every(([k, n]) => n === a + step * (k - i)) ? reply(s, a + step * (gap - i)) : unsure('the numbers do not go by equal jumps'); };
  const pattern = s => { const row = s.show.items, gap = row.findIndex(x => x.t === 'gap'); if (gap < 0) return unsure('no gap in the row');
    const period = o => { const l = row.map((x, i) => look(i === gap ? o.v : x)); for (let p = 1; p < l.length; p++) if (l.every((x, i) => i < p || x === l[i - p])) return p; return 0; };
    const p = s.options.map(period), twice = which(p, x => x > 1 && 2 * x <= row.length);
    return all(twice.length ? twice : which(p, x => x > 1), 'no option makes the row repeat'); };

  // ---- Putting tiles in a row
  const arrange = (s, f, down) => { const n = s.tiles.map(f); if (n.some(x => typeof x !== 'number')) return null; if (new Set(n).size < n.length) return unsure('two are equal'); if (n.length !== s.slots) return unsure(n.length + ' tiles for ' + s.slots + ' places');
    return { a: n.map((_, i) => i).sort((i, j) => down ? n[j] - n[i] : n[i] - n[j]) }; };
  const free = s => { if (s.again) return s.tiles.length > 1 ? { a: Array.from({ length: s.slots }, (_, i) => i % 2) } : null; return unsure('each tile can be used once only'); };
  const copy = s => { const used = new Set(), a = s.show.items.map(x => { const i = s.tiles.findIndex((t, j) => look(t) === look(x) && (s.again || !used.has(j))); used.add(i); return i; });
    return a.includes(-1) || a.length !== s.slots ? unsure('the row cannot be built with these tiles') : { a }; };

  // ---- Finding the way
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const go = (s, plan) => { let p = s.start; for (const c of plan) { p = [p[0] + D[c][0], p[1] + D[c][1]]; if (!open(s, p)) return false; if (same(p, s.goal)) return true; } return false; };
  const open = (s, p) => p[0] >= 0 && p[1] >= 0 && p[0] < s.w && p[1] < s.h && !s.walls.includes(p + '');
  const way = s => { const seen = new Set([s.start + '']); let q = [[s.start, '']];
    while (q.length) { const next = []; for (const [p, r] of q) { if (same(p, s.goal)) return r.length <= s.max ? { a: r } : unsure('the shortest way takes ' + r.length + ' arrows and only ' + s.max + ' fit'); for (let c = 0; c < 4; c++) { const n = [p[0] + D[c][0], p[1] + D[c][1]]; if (open(s, n) && !seen.has(n + '')) { seen.add(n + ''); next.push([n, r + c]); } } } q = next; }
    return unsure('there is no way'); };
  const mend = s => { if (go(s, s.plan)) return unsure('nothing is wrong with the plan');
    for (let i = 0; i < s.plan.length; i++) for (const c of '0123') { const r = s.plan.slice(0, i) + c + s.plan.slice(i + 1); if (go(s, r)) return r.length <= s.max ? { a: r } : unsure('the plan is too long'); }
    return unsure('changing one step is not enough'); };

  // ---- The questions. For each: the kinds of puzzle, the words in Swedish, English and Afrikaans, and how to answer.
  const eqIs = (s, a, op, b) => s.show?.t !== 'eq' || same(s.show.p.slice(0, 3), [a, op, b]) ? null : unsure('the sum shown is not the sum that is said');
  const work = op => (s, [a, b]) => eqIs(s, a, op, b) || reply(s, calc([a, op, b]));
  const think = op => (s, [a, b, c]) => eqIs(s, a, op, b) || (s.show?.t === 'eq' && s.show.p[4] !== c ? unsure('the sum shown is not the sum that is said') : judge(s, calc([a, op, b]) === +c));
  const more = first => (s, m, name) => { const [w, b] = first ? m : m.slice(1), a = first ? 1 : +m[0], word = first ? w.replace(/^(en|ett|an?|een) /, '') : w;
    return s.show?.t !== 'groups' || !same(s.show.g, [a, +b]) ? unsure('the picture shows another sum') : wrong(word, s.show.item, name) || reply(s, a + +b); };
  const extreme = pick => s => { const n = vals(s); return n.includes(null) ? null : { a: which(n, x => x === pick(...n)) }; };
  const put = (s, n) => s.baskets.length !== 1 ? unsure('which basket?') : n < s.baskets[0] ? unsure('there are too many already') : n - s.baskets[0] > s.pool ? unsure('there are not enough things') : { a: [n] };

  const Q = [
    ['pick', /^Var finns det flest\?$/, /^Which has the most\?$/, /^Waar is die meeste\?$/, extreme(Math.max)],
    ['pick', /^Var finns det färst\?$/, /^Which has the fewest\?$/, /^Waar is die minste\?$/, extreme(Math.min)],
    ['pick type', /^Hur många (.+) ser du\?$/, /^How many (.+) do you see\?$/, /^Hoeveel (.+) sien jy\?$/, (s, [w], name) => wrong(w, s.show?.item, name) || reply(s, value(s.show))],
    ['pick type', /^Hur många prickar är det\? En full ram är 10\.$/, /^How many dots\? A full frame is 10\.$/, /^Hoeveel kolletjies is daar\? 'n Vol raam is 10\.$/, s => reply(s, value(s.show))],
    ['clap', /^Antal slag på trumman: (\d+)\.$/, /^Tap the drum (\d+) times?\.$/, /^Tik (\d+) keer op die trommel\.$/, (s, [n]) => s.show && value(s.show) !== +n ? unsure('the picture shows another amount') : reply(s, +n)],
    ['pick', /^Jag tror så här: det här är (\d+)\. Har jag rätt\?$/, /^I think: this is (\d+)\. Am I right\?$/, /^Ek dink: dit is (\d+)\. Is dit reg\?$/, (s, [n]) => value(s.show) === null ? null : judge(s, value(s.show) === +n)],
    ['pick', /^Hitta (?:siffran|talet) (\d+)\.$/, /^Find the number (\d+)\.$/, /^Soek die getal (\d+)\.$/, (s, [n]) => reply(s, +n)],
    ['pick', /^Vilken grupp passar till talet\?$/, /^Which group matches the number\?$/, /^Watter groep pas by die getal\?$/, s => reply(s, value(s.show))],
    ['pairs', /^Para ihop varje siffra med rätt antal\.$/, /^Match each number with the right amount\.$/, /^Pas elke getal by die regte hoeveelheid\.$/, s => { const n = s.cards.map(c => value(c.v)), a = [];
      for (const [i, x] of n.entries()) { const l = which(n, y => y === x); if (x === null || l.length !== 2 || s.cards[l[0]].v.t === s.cards[l[1]].v.t) return unsure('not every number has exactly one amount'); if (l[0] === i) a.push(l); } return { a }; }],
    ['line', /^Hjälp (.+) att hoppa till (\d+)\.$/, /^Help (.+) jump to (\d+)\.$/, /^Help (.+) om na (\d+) te spring\.$/, (s, [, n]) => reply(s, +n)],

    // Filling baskets
    ['give', /^Alla vill ha! Lägg e(?:n|tt) .+ i korgen till varje kompis\.$/, /^Everyone wants one! Put (?:one|an?) .+ in the basket for each friend\.$/, /^Almal wil een hê! Sit .+ vir elke maatjie in die mandjie\.$/, s => value(s.show) === null ? null : put(s, value(s.show))],
    ['give', /^Jag behöver några saker! Lägg e(?:n|tt) (.+) i korgen\.$/, /^I need some things! Put (?:one|an?) (.+) in the basket\.$/, /^Ek het iets nodig! Sit (?:een|'n) (.+) in die mandjie\.$/, (s, [w], name) => wrong(w, s.item, name) || put(s, 1)],
    ['give', /^Jag behöver några saker! Lägg (\d+) (.+) i korgen\.$/, /^I need some things! Put (\d+) (.+) in the basket\.$/, /^Ek het iets nodig! Sit (\d+) (.+) in die mandjie\.$/, (s, [n, w], name) => wrong(w, s.item, name) || put(s, +n)],
    ['give', /^Det ligger (\d+) i korgen\. Lägg i fler så att det blir (\d+)\.$/, /^The basket holds (\d+)\. Add more to make (\d+)\.$/, /^Daar is (\d+) in die mandjie\. Sit nog by tot daar (\d+) is\.$/, (s, [a, b]) => s.baskets[0] !== +a ? unsure('the basket holds another amount') : put(s, +b)],
    ['give', /^Dela ut (\d+) (.+) så att alla får lika många\. Inget får bli över\.$/, /^Share out (\d+) (.+) so everyone gets the same\. Nothing may be left over\.$/, /^Deel (\d+) (.+) uit sodat almal eweveel kry\. Niks mag oorbly nie\.$/, (s, [n, w], name) => { const k = s.baskets.length, t = +n + sum(s.baskets); return wrong(w, s.item, name) || (s.pool !== +n ? unsure('there are ' + s.pool + ' to share, not ' + n) : t % k || s.baskets.some(b => b > t / k) ? unsure('they cannot be shared equally') : { a: s.baskets.map(() => t / k) }); }],

    // Rows of numbers, order and sizes
    ['pick type', /^Vilket tal har hoppat bort\?$/, /^Which number is missing\?$/, /^Watter getal is weg\?$/, s => s.show?.t === 'row' ? numbers(s) : null],
    ['build', /^Lägg talen i ordning\. Börja med det minsta\.$/, /^Put the numbers in order\. Start with the smallest\.$/, /^Sit die getalle in volgorde\. Begin met die kleinste\.$/, s => arrange(s, value)],
    ['build', /^Räkna baklänges! Lägg det största talet först\.$/, /^Count backwards! Start with the biggest\.$/, /^Tel agteruit! Begin met die grootste\.$/, s => arrange(s, value, true)],
    ['build', /^Lägg i ordning\. Störst först!$/, /^Put in order\. Biggest first!$/, /^Sit hulle in volgorde\. Die grootste eerste!$/, s => arrange(s, v => v.z || 1, true)],
    ['build', /^Lägg i ordning\. Minst först!$/, /^Put in order\. Smallest first!$/, /^Sit hulle in volgorde\. Die kleinste eerste!$/, s => arrange(s, v => v.z || 1)],

    // Sums. The picture shows what is there at first, what comes and what goes.
    ['pick type', /^Här är (\d+)\. Om det kommer e(?:n|tt) .+ till, hur många blir det\?$/, /^You see (\d+)\. Then (?:one|an?|1) .+ comes along\. How many now\?$/, /^Hier is (\d+)\. Dan kom .+ by\. Hoeveel is daar nou\?$/, (s, [n]) => s.show?.n !== +n || s.show.plus !== 1 || s.show.cross ? unsure('the picture shows something else') : reply(s, +n + 1)],
    ['pick type', /^Här är (\d+)\. Om e(?:n|tt) .+ försvinner, hur många är kvar\?$/, /^You see (\d+)\. Then (?:one|an?|1) .+ goes away\. How many are left\?$/, /^Hier is (\d+)\. Dan gaan .+ weg\. Hoeveel bly oor\?$/, (s, [n]) => s.show?.n !== +n || s.show.cross !== 1 || s.show.plus ? unsure('the picture shows something else') : reply(s, +n - 1)],
    ['pick type', /^Det var (\d+)\. (\d+) försvann\. Hur många är kvar\?$/, /^There (?:was|were) (\d+)\. (\d+) went away\. How many are left\?$/, /^Daar was (\d+)\. (\d+) het weggegaan\. Hoeveel is oor\?$/, (s, [a, b]) => s.show?.t === 'dots' && (s.show.n !== +a || (s.show.cross || 0) !== +b) ? unsure('the picture shows something else') : reply(s, a - b)],
    ['pick type', /^(\d+) (.+) och (\d+) till\. Hur många blir det\?$/, /^(\d+) (.+) and (\d+) more\. How many\?$/, /^(\d+) (.+) en nog (\d+)\. Hoeveel is dit\?$/, more(false)],
    ['pick type', /^(ett? .+|en .+) och (\d+) till\. Hur många blir det\?$/, /^(an? .+) and (\d+) more\. How many\?$/, /^(een .+) en nog (\d+)\. Hoeveel is dit\?$/, more(true)],
    ['pick type', /^Det ska bli (\d+)\. Här är (\d+)\. Hur många gömmer sig\?$/, /^We need (\d+)\. You see (\d+)\. How many are hiding\?$/, /^Daar moet (\d+) wees\. Hier is (\d+)\. Hoeveel kruip weg\?$/, (s, [t, a]) => s.show?.t === 'hide' && s.show.a !== +a ? unsure('the picture shows another amount') : reply(s, t - a)],
    ['pick type', /^Vad är (\d+) plus (\d+)\?$/, /^What is (\d+) plus (\d+)\?$/, /^Hoeveel is (\d+) plus (\d+)\?$/, work('+')],
    ['pick type', /^Vad är (\d+) minus (\d+)\?$/, /^What is (\d+) minus (\d+)\?$/, /^Hoeveel is (\d+) minus (\d+)\?$/, work('−')],
    ['pick type', /^Vad är (\d+) gånger (\d+)\?$/, /^What is (\d+) times (\d+)\?$/, /^Hoeveel is (\d+) maal (\d+)\?$/, work('×')],
    ['pick type', /^Vad är (\d+) delat (?:på|med) (\d+)\?$/, /^What is (\d+) divided by (\d+)\?$/, /^Hoeveel is (\d+) gedeel deur (\d+)\?$/, work('÷')],
    ['pick', /^Jag tror så här: (\d+) plus (\d+) är (\d+)\. Har jag rätt\?$/, /^I think: (\d+) plus (\d+) is (\d+)\. Am I right\?$/, /^Ek dink: (\d+) plus (\d+) is (\d+)\. Is dit reg\?$/, think('+')],
    ['pick', /^Jag tror så här: (\d+) minus (\d+) är (\d+)\. Har jag rätt\?$/, /^I think: (\d+) minus (\d+) is (\d+)\. Am I right\?$/, /^Ek dink: (\d+) minus (\d+) is (\d+)\. Is dit reg\?$/, think('−')],
    ['pick', /^Jag tror så här: (\d+) gånger (\d+) är (\d+)\. Har jag rätt\?$/, /^I think: (\d+) times (\d+) is (\d+)\. Am I right\?$/, /^Ek dink: (\d+) maal (\d+) is (\d+)\. Is dit reg\?$/, think('×')],
    ['pick', /^Vilka blir (\d+) tillsammans\?$/, /^Which pair makes (\d+)\?$/, /^Watter twee maak saam (\d+)\?$/, (s, [n]) => s.show && value(s.show) !== +n ? unsure('another number is shown') : reply(s, +n)],
    ['pick', /^Vad blir lika många\?$/, /^Which makes just as many\?$/, /^Watter een maak net soveel\?$/, s => value(s.show) === null ? null : reply(s, value(s.show))],
    ['pick', /^Är det rättvist delat\?$/, /^Is this shared fairly\?$/, /^Is dit regverdig gedeel\?$/, s => s.show?.t !== 'groups' ? null : judge(s, s.show.g.every(n => n === s.show.g[0]))],
    ['pick type', /^(\d+) påsar med (\d+) i varje\. Hur många blir det\?$/, /^(\d+) bags with (\d+) in each\. How many altogether\?$/, /^(\d+) sakkies met (\d+) in elkeen\. Hoeveel is dit altesaam\?$/, (s, [a, b]) => s.show?.t === 'groups' && !same(s.show.g, Array(+a).fill(+b)) ? unsure('the picture shows other bags') : reply(s, a * b)],
    ['build', /^Gör (\d+) på ditt eget sätt\. Blanda precis som du vill!$/, /^Make (\d+) your own way\. Mix them however you like!$/, /^Maak (\d+) op jou eie manier\. Meng hulle net soos jy wil!$/, (s, [n]) => s.slots !== +n ? unsure(s.slots + ' places for ' + n) : free(s)],

    // Shapes and colours
    ['pick', /^Hitta en likadan\.$/, /^Find one exactly the same\.$/, /^Soek een wat presies dieselfde is\.$/, s => all(which(s.options, o => look(o.v) === look(s.show)), 'none is the same')],
    ['pick', /^Hitta samma form\. Den kan ha vridit sig eller bytt färg!$/, /^Find the same shape\. It may have turned or changed colour!$/, /^Soek dieselfde vorm\. Dalk het dit gedraai of van kleur verander!$/, s => all(which(s.options, o => o.v.k && o.v.k === s.show.k), 'none has the same shape')],
    ['pick', /^Hitta den (\S+)\.$/, /^Find the (\S+) one\.$/, /^Soek die (\S+) een\.$/, (s, [w], name, lang) => COLOUR[lang][w] ? all(which(s.options, o => o.v.c === COLOUR[lang][w]), 'none is ' + w) : null],
    ['pick', /^Var är (.+)\?$/, /^Where is the (.+)\?$/, /^Waar is die (.+)\?$/, (s, [w], name, lang) => { const k = SHAPE[lang][w]; return k ? all(which(s.options, o => (IS[k] || [k]).includes(o.v.k)), 'there is no ' + w) : null; }],
    ['pick', /^Vilken är annorlunda\?$/, /^Which one is different\?$/, /^Watter een is anders\?$/, odd],
    ['pick', /^Vilken hör inte ihop med de andra\?$/, /^Which one does not belong\?$/, /^Watter een hoort nie by die ander nie\?$/, odd],
    ['sort', /^Sortera efter färg\.$/, /^Sort by colou?r\.$/, /^Sorteer volgens kleur\.$/, s => bins(s, v => v.c)],
    ['sort', /^Sortera efter form\.$/, /^Sort by shape\.$/, /^Sorteer volgens vorm\.$/, s => bins(s, v => v.k)],
    ['pick', /^Hitta rätt bild\. (.+) är (i|på|under|bredvid) (.+)\.$/, /^Find the picture\. (.+) is (in|on|under|next to|beside) (.+)\.$/, /^Soek die regte prentjie\. (.+) is (in|op|onder|langs) (.+)\.$/, (s, [a, r, b], name, lang) =>
      all(which(s.options, ({ v }) => v.t === 'scene' && called(a, v.a, name) && called(b, v.b, name) && (v.r === PLACE[lang][r] || v.b === 'stol' && v.r === 'on' && PLACE[lang][r] === 'in')), 'no picture shows that')],

    // Patterns
    ['pick', /^Vad kommer sen\?$/, /^What comes next\?$/, /^Wat kom volgende\?$/, s => s.show?.t !== 'row' ? null : s.show.items.every(x => x.t === 'gap' || value(x) !== null) ? numbers(s) : pattern(s)],
    ['pick', /^Vad fattas i mönstret\?$/, /^What is missing in the pattern\?$/, /^Wat kort in die patroon\?$/, s => s.show?.t !== 'row' ? null : pattern(s)],
    ['build', /^Bygg ett likadant mönster\.$/, /^Build the same pattern\.$/, /^Bou dieselfde patroon\.$/, s => s.show?.t === 'row' ? copy(s) : null],
    ['build', /^Hitta på ett eget mönster som upprepar sig!$/, /^Invent your own repeating pattern!$/, /^Dink self 'n patroon uit wat hom oor en oor herhaal!$/, free],

    // Ways through a field
    ['path', /^Visa vägen till .+\. Lägg pilarna och tryck sedan på kör!$/, /^Show the way to .+\. Place the arrows, then press go!$/, /^Wys die pad na .+\. Sit die pyle neer en druk dan op begin!$/, way],
    ['path', /^Hitta den kortaste vägen till .+!$/, /^Find the shortest way to .+!$/, /^Soek die kortste pad na .+!$/, way],
    ['path', /^Något steg i planen är fel\. Kan du laga den\?$/, /^One step in the plan is wrong\. Can you fix it\?$/, /^Een stap in die plan is verkeerd\. Kan jy dit regmaak\?$/, mend],
  ];
  const bins = (s, f) => { const a = s.items.map(i => { const l = which(s.bins, b => f(b) && f(b) === f(i.v)); return l.length === 1 ? l[0] : -1; }); return a.includes(-1) ? unsure('something fits in no box, or in two') : { a }; };
  const AT = { sv: 1, en: 2, af: 3 };

  KV.solvers.push((seen, lang, name) => { const said = seen.heard.map(p => p.s).join('').trim(); if (!AT[lang]) return null;
    for (const q of Q) { if (!q[0].split(' ').includes(seen.type)) continue; const m = said.match(q[AT[lang]]); if (m) { const r = q[4](seen, m.slice(1), name, lang); if (r) return r; } }
    return null; });
})();
