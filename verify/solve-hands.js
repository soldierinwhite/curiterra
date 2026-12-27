// Solves the puzzles for hands that learn to use a computer: 'aim' (move the arrow there, or press), 'drag' and 'scroll' (a tall picture seen through a window).
// Like the other solvers it has only what is said and drawn (eyes.js), and it was written without looking at how the puzzles are made or marked.
// It asks more than "what is the answer": is everything that is said also there, by its right name, are the places as the words claim, and could a child
// who does something else be right too? Then it says unsure, and why.
'use strict';
(() => {
  const no = why => { throw { unsure: why }; }, which = (list, f) => list.flatMap((x, i) => f(x, i) ? [i] : []), small = w => w[0].toLowerCase() + w.slice(1);
  // What a child may just as well call the wider name: an owl is a bird. "The bird" then fits both.
  const WIDER = { fågel: ['anka', 'svan', 'uggla', 'höna'], blomma: ['ros'], träd: ['gran'], björn: ['nalle', 'panda'], nalle: ['björn'] };

  // ---- Who is meant. The word must be exactly what the thing is called, in the right form: sg, pl or def.
  const called = (list, w, form, name) => { const a = which(list, o => o.v.t === 'pic' && name(o.v.id)[form] === w), ids = [...new Set(a.map(i => list[i].v.id))]; if (!a.length) no(`"${w}" is said, but nothing there is called that`);
    if (ids.length > 1) no(`${ids.join(' and ')} are both called "${w}"`); const too = list.find(o => WIDER[ids[0]]?.includes(o.v.id)); if (too) no(`"${w}": ${too.v.id} can be called that as well`); return a; };
  const one = (list, w, name) => { const a = called(list, w, 'def', name); return a.length > 1 ? no(`"${w}" is one, but there are ${a.length}`) : a[0]; };
  // "Every" and "all" speak of several.
  const many = (a, w) => a.length < 2 ? no(`"${w}" speaks of several, but there is only one`) : a;
  const gone = (list, w, name) => { if (list.some(o => o.v.t === 'pic' && name(o.v.id).def === w)) no(`"${w}" is both among the things and among the places`); };

  // ---- Where things lie. s is the width in percent of a field 8 wide and 5 high, so a thing is 1.6 times as many percent high. Pictures do not fill their corners: a small overlap is none.
  const lap = (a, b) => Math.abs(a.x - b.x) < .4 * (a.s + b.s) && Math.abs(a.y - b.y) < .4 * (a.s + b.s) * 1.6;
  const reach = (list, a) => { for (const i of a) { const o = list[i], d = o.s / 4; if (o.x < d || o.x > 100 - d || o.y < d * 1.6 || o.y > 100 - d * 1.6) no(`thing ${i} lies partly outside`); if (list.some((p, j) => j !== i && lap(o, p))) no(`thing ${i} and another lie on top of each other`); } return a; };
  const touch = (s, a, by) => s.by !== by ? no('the words ask for ' + by + ', but it is done by ' + s.by) : { a: reach(s.things, a) };
  const drag = (s, a, g) => { if (s.button) no('there is a button that nobody speaks of'); reach(s.things, a); reach(s.goals, [g]); if (a.some(i => s.goals.some(o => lap(s.things[i], o)))) no('something lies at a goal from the start'); return { a: s.things.map((_, i) => a.includes(i) ? g : null) }; };

  // ---- The tall picture: how much of it is seen at the start, and what lies at the bottom.
  const half = (s, o) => o.s * .8 / s.windows, seenFrom = (s, o, top) => o.y + half(s, o) > top && o.y - half(s, o) < top + 100 / s.windows, end = s => 100 - 100 / s.windows, start = s => s.from * end(s);
  const bottom = (s, i) => { const o = s.things[i]; if (!(s.windows > 1) || start(s) >= end(s)) no('there is nothing further down'); if (s.things.some((p, j) => j !== i && p.y > o.y - half(s, o))) no(`${o.v.id} is said to be at the bottom, but something lies as low`);
    if (o.y - half(s, o) < end(s)) no(`${o.v.id} is said to be at the bottom, but it cannot be seen whole there`); if (seenFrom(s, o, start(s))) no(`${o.v.id} is seen without scrolling`); return i; };

  // ---- What is said, in Swedish, English and Afrikaans, and what to do.
  const Q = [
    ['aim', /^Sätt pilen på varje (.+)\. Då börjar de lysa!$/, /^Put the arrow on every (.+)\. Then they light up!$/, /^Sit die pyltjie op elke (.+)\. Dan begin hulle skyn!$/, (s, [w], name) => touch(s, many(called(s.things, w, 'sg', name), w), 'moving the arrow there')],
    ['aim', /^Sätt pilen på (.+) och tryck!$/, /^Put the arrow on (the .+) and press!$/, /^Sit die pyltjie op (die .+) en druk!$/, (s, [w], name) => touch(s, [one(s.things, w, name)], 'pressing')],
    ['aim', /^Tryck på varje jordhög, så växer det upp något där!$/, /^Press every pile of earth, and something will grow there!$/, /^Druk op elke hopie grond, dan groei daar iets!$/, s => touch(s, many(which(s.things, o => o.v.t === 'heap'), 'every heap'), 'pressing')],

    ['drag', /^Dra alla (.+) till (.+)\. Låt resten ligga kvar!$/, /^Drag all the (.+) to (the .+)\. Leave the rest where they are!$/, /^Sleep al die (.+) na (die .+) toe\. Laat die res lê!$/, (s, [w, g], name) => { const a = many(called(s.things, w, 'pl', name), w); if (a.length === s.things.length) no('a rest is spoken of, but there is none'); return drag(s, a, one(s.goals, g, name)); }],
    ['drag', /^Dra (.+?) till (.+?)\.(?: Håll ner knappen hela vägen!)?$/, /^Drag (the .+?) to (the .+?)\.(?: Keep the button down all the way!)?$/, /^Sleep (die .+?) na (die .+?) toe\.(?: Hou die knoppie die hele pad in!)?$/, (s, [w, g], name) => { gone(s.goals, w, name); gone(s.things, g, name); return drag(s, [one(s.things, w, name)], one(s.goals, g, name)); }],
    // Any picture is right. A different one from time to time, from two things (the words say "things") to all of them.
    ['drag', /^Gör en egen bild! Dra ut saker på gräset\. Tryck på den stora gula knappen när du är klar\.$/, /^Make a picture of your own! Drag things out onto the grass\. Press the big tick when you are done\.$/, /^Maak jou eie prent! Sleep dinge tot op die gras\. Druk op die groot regmerkie wanneer jy klaar is\.$/, s => { const n = s.things.length, t = turn++; if (!s.button) no('there is no button'); if (s.goals.length) no('there are places to drag to that nobody speaks of'); if (n < 2) no('there are not several things');
      const out = Array.from({ length: 2 + t % (n - 1) }, (_, i) => (t + i) % n); return { a: s.things.map((_, i) => out.includes(i) ? 0 : null) }; }],

    ['scroll', /^(.+) bor allra längst ner\. Rulla ner och tryck på den!$/, /^(The .+) lives at the very bottom\. Scroll down and press it!$/, /^(Die .+) woon heel onder\. Rol af en druk daar!$/, (s, [w], name) => ({ a: [bottom(s, one(s.things, small(w), name))] })],
    // The question must be a real one: more to see both above and below, and the answer not in sight yet.
    ['scroll', /^Var är (.+)\? Rulla uppåt eller neråt och tryck på \1!$/, /^Find (the .+) and press it! Is it higher up or further down\?$/, /^Soek (die .+) en druk daar! Hoër op of verder af\?$/, (s, [w], name) => { const i = one(s.things, w, name); if (start(s) <= 0 || start(s) >= end(s)) no('there is only one way to go'); return seenFrom(s, s.things[i], start(s)) ? no(`${s.things[i].v.id} is in sight from the start`) : { a: [i] }; }],
    // First what is fetched, then whoever gets it. "Come up again" is only true if that one was seen at the start and is out of sight at the bottom.
    ['scroll', /^(.+) är hungrig\. Hämta (.+) längst ner\. Rulla sedan upp och tryck på (.+)!$/, /^(The .+) is hungry\. Fetch (the .+) from the very bottom\. Then go up again and press (the .+)!$/, /^(Die .+) is honger\. Gaan haal (die .+) heel onder\. Gaan dan weer op en druk op (die .+)!$/, (s, [w, f, to], name) => { if (small(w) !== to) no('one is hungry, but another is to be pressed'); const i = one(s.things, small(w), name), j = bottom(s, one(s.things, f, name)), o = s.things[i];
      if (!seenFrom(s, o, start(s))) no(`${o.v.id} is not in sight at the start`); if (seenFrom(s, o, end(s))) no(`${o.v.id} is in sight at the bottom too: nobody has to come up again`); return { a: [j, i] }; }],
  ];
  const AT = { sv: 1, en: 2, af: 3 }, GEAR = { 'moving the arrow there': 'point', pressing: 'press', drag: 'hold', scroll: 'roll' }; let turn = 0;

  KV.solvers.push((seen, lang, name) => { if (!AT[lang] || !['aim', 'drag', 'scroll'].includes(seen.type)) return null; const text = seen.heard.map(p => p.s).join('').trim(), gear = GEAR[seen.by || seen.type];
    if (seen.show?.t === 'gear' && seen.show.do !== gear) return { unsure: `the picture shows how to ${seen.show.do}, but this is to ${gear}` };
    for (const q of Q) { const m = q[0] === seen.type && text.match(q[AT[lang]]); if (m) try { return q[4](seen, m.slice(1), name); } catch (e) { if (e.unsure) return e; throw e; } }
    return { unsure: 'this is not said in any way I know: ' + text }; });
})();
