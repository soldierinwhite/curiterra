// Solves the extra puzzles for whoever gets stuck (the lists `more`) and the kind 'spot', where somebody is put in a place at a chair or a box.
// Like the other solvers it has only what is said and drawn (eyes.js), and it was written without looking at how the puzzles are made or marked.
// It asks more than "what is the answer": do the words fit the picture, can it be done with what the learner has, and could a child with
// another answer be right too? Then it says unsure, and why.
'use strict';
(() => {
  const unsure = why => ({ unsure: why }), which = (list, f) => list.flatMap((x, i) => f(x, i) ? [i] : []), all = (a, why) => a.length ? { a } : unsure(why), low = s => String(s).toLowerCase();
  const judge = (s, right) => all(which(s.options, o => o.v.t === (right ? 'yes' : 'no')), 'there is no ' + (right ? 'yes' : 'no'));
  // How many things a picture shows, or which number a numeral is. Anything else has no worth here.
  const worth = v => v?.t === 'dots' && !v.plus && !v.cross ? v.n : v?.t === 'text' && /^\d+$/.test(v.s) ? +v.s : null;
  const reply = (s, n) => s.type === 'clap' ? n > 0 ? { a: n } : unsure('nothing is left to drum') : s.type === 'type' ? [...'' + n].some(c => +c > s.pad) ? unsure(n + ' cannot be typed on keys up to ' + s.pad) : { a: '' + n } : all(which(s.options, o => worth(o.v) === n), 'none of the options is ' + n);
  // Each card must go with exactly one other. With two that fit, a child who takes the other one is right as well.
  const pairs = (s, fits) => { const a = []; for (const [i, c] of s.cards.entries()) { const m = which(s.cards, (d, j) => j !== i && fits(c.v, d.v)); if (m.length !== 1) return unsure(`card ${i} goes with ${m.length} others`); if (i < m[0]) a.push([i, m[0]]); } return { a }; };

  // ---- Places. "The cat is on the chair" is taken apart in each language; the words must name what is in the picture.
  const WORD = { sv: { i: 'in', på: 'on', under: 'under', bredvid: 'beside' }, en: { in: 'in', on: 'on', under: 'under', 'next to': 'beside' }, af: { in: 'in', op: 'on', onder: 'under', langs: 'beside' } };
  const SAYS = { sv: /^(.+) är (i|på|under|bredvid) (.+)$/, en: /^The (.+) is (in|on|under|next to) the (.+)$/, af: /^Die (.+) is (in|op|onder|langs) die (.+)$/ };
  const isCalled = (word, id, name, lang) => lang === 'sv' ? low(name(id).def) === low(word) : low(name(id).def).replace(/^(the|die) /, '') === low(word);
  // { a, b, r } as said, or a reason why the words do not belong to this picture.
  const place = (text, who, at, name, lang) => { const m = text.match(SAYS[lang]); if (!m) return unsure('no place is said: ' + text);
    if (!isCalled(m[1], who, name, lang)) return unsure(`"${m[1]}" is said, but it is ${who}`); if (!isCalled(m[3], at, name, lang)) return unsure(`"${m[3]}" is said, but it is ${at}`); return { r: WORD[lang][m[2]] }; };
  const put = (s, r) => s.places.includes(r) ? { a: r } : unsure('there is no place ' + r + ' the ' + s.on);

  // ---- The first sound of a Swedish word: not its letter. Cykel begins as sol does, stjärna and sked do not.
  const VOWEL = /^[aeiouyåäö]/;
  const first = w => { w = low(w); for (const [re, x] of [[/^(stj|skj|sj|sch|sk[eiyäö])/, 'sh'], [/^(tj|kj|k[eiyäö])/, 'tj'], [/^(lj|hj|dj|gj|g[eiyäö])/, 'j'], [/^(c[eiyäö]|z)/, 's'], [/^[cq]/, 'k'], [/^w/, 'v']]) if (re.test(w)) return x; return w[0]; };
  // Do two words begin alike? null where people could disagree: the same vowel letter may be long in one word and short in the other, and a short e sounds like ä.
  const alike = (a, b) => { const x = first(a), y = first(b); return VOWEL.test(a) && VOWEL.test(b) && (x === y || 'eä'.includes(x) && 'eä'.includes(y)) ? null : x === y; };
  const said = (o, name) => o.says ? low(o.says) : null, pic = (v, word, name) => v?.t === 'pic' && low(name(v.id).sg) === low(word);

  // ---- Reading. Which words a picture can be called, where nobody says it aloud.
  const ALSO = { ros: ['blomma'], gran: ['träd'], boll: ['fotboll'], mun: ['läppar'], löv: ['blad'], höna: ['tupp', 'kyckling'], mus: ['råtta'], tåg: ['lok'], sko: ['gympasko'], låda: ['paket'], får: ['lamm'], anka: ['fågel', 'and'], svan: ['fågel'], uggla: ['fågel'], nalle: ['björn'] };
  // Written differently but said alike: then a listener cannot tell which one is meant.
  const sound = w => low(w).replace(/ck/g, 'k').replace(/^c(?=[eiyäö])|z/g, 's').replace(/[cq]/g, 'k').replace(/w/g, 'v').replace(/x/g, 'ks').replace(/^(lj|hj|dj|gj)/, 'j');

  // ---- What is said, in Swedish, English and Afrikaans, and what to do. Null where the question is not asked in that language.
  const Q = [
    ['pick', /^Hitta gruppen med lika många\.$/, /^Find the group with just as many\.$/, /^Kry die groep met net soveel\.$/, s => worth(s.show) === null ? null : reply(s, worth(s.show))],
    ['pick', /^Det var (\d+)\. Sedan sprang de omkring\. Kanske kom någon till, eller så gick någon hem\. Är det fortfarande (\d+)\?$/, /^There were (\d+)\. Then they ran about\. Perhaps one more came, or one went home\. Are there still (\d+)\?$/, /^Daar was (\d+)\. Toe hardloop hulle rond\. Miskien het een bygekom, of een het huis toe gegaan\. Is daar nog steeds (\d+)\?$/, (s, [a, b]) => a !== b ? unsure('two different numbers are said') : worth(s.show) === null ? null : judge(s, worth(s.show) === +a)],

    // How much is missing
    ['pick type', /^Lådan har plats för tio\. Hur många platser är tomma\?$/, /^The box has room for ten\. How many places are empty\?$/, /^Die boks het plek vir tien\. Hoeveel plekke is leeg\?$/, s => s.show?.arr !== 'ten' || !(s.show.n <= 10) ? unsure('no box with ten places is shown') : reply(s, 10 - worth(s.show))],
    ['clap', /^Du ser (\d+)\. Trumma resten, så att det blir (\d+)\.$/, /^You see (\d+)\. Drum the rest, so that it makes (\d+)\.$/, /^Jy sien (\d+)\. Trommel die res, sodat dit (\d+) maak\.$/, (s, [a, b]) => worth(s.show) !== +a ? unsure('the picture shows another amount') : reply(s, b - a)],
    ['pairs', /^Hitta kompisarna som blir (\d+) tillsammans\.$/, /^Find the friends that make (\d+) together\.$/, /^Kry die maats wat saam (\d+) maak\.$/, (s, [n]) => s.cards.some(c => worth(c.v) === null) ? null : pairs(s, (x, y) => worth(x) + worth(y) === +n)],
    ['pick type', /^(\d+) plus någonting är (\d+)\. Vad är det som gömmer sig\?$/, /^(\d+) plus something is (\d+)\. What is hiding\?$/, /^(\d+) plus iets is (\d+)\. Wat kruip weg\?$/, (s, [a, b]) => s.show && JSON.stringify(s.show.p) !== JSON.stringify([a, '+', '?', '=', b]) ? unsure('the sum shown is not the sum that is said') : reply(s, b - a)],

    // Places
    ['spot', /^Sätt (.+?) ((?:på|i|under|bredvid) .+)!$/, /^Put (.+?) ((?:on|in|under|next to) .+)!$/, /^Sit (.+?) ((?:op|in|onder|langs) .+)!$/, (s, [w, x], name, lang) => { const p = place(`${w[0].toUpperCase() + w.slice(1)} ${lang === 'sv' ? 'är' : 'is'} ${x}`, s.who, s.on, name, lang); return p.unsure ? p : put(s, p.r); }],
    ['spot', /^Titta på (.+)\. Sätt (.+) på samma ställe!$/, /^Look at the (.+)\. Put the (.+) in the same place!$/, /^Kyk na die (.+)\. Sit die (.+) op dieselfde plek!$/, (s, [a, b], name, lang) => s.show?.t !== 'scene' ? unsure('nothing to look at') :
      !isCalled(a, s.show.a, name, lang) || !isCalled(b, s.who, name, lang) ? unsure('others are named than those in the pictures') : s.show.b !== s.on ? unsure('the two pictures have different furniture') : a === b ? unsure('both are called ' + a) : put(s, s.show.r)],
    // Anywhere will do, so every place must be accepted: a different one from time to time.
    ['spot', /^Sätt (.+) var du vill! Sedan säger jag var\.$/, /^Put the (.+) wherever you like! Then I will say where it is\.$/, /^Sit die (.+) waar jy wil! Dan sê ek waar dit is\.$/, (s, [w], name, lang) => !isCalled(w, s.who, name, lang) ? unsure(`"${w}" is said, but it is ${s.who}`) : { a: s.places[(s.who.length + turn++) % s.places.length] }],
    ['pick', /^(.+)\. Stämmer det\?$/, /^(.+)\. Is that right\?$/, /^(.+)\. Is dit reg\?$/, (s, [w], name, lang) => { if (s.show?.t !== 'scene') return null; const p = place(w, s.show.a, s.show.b, name, lang); return p.unsure ? p : judge(s, p.r === s.show.r); }],
    // Two boxes to sort into, each with the star somewhere. A picture belongs where its place word is the same. But when one box has a chair and the other
    // a crate, "where is the star?" is as well answered "at the chair", and then a child sorts by furniture. Only where both ways agree is there one answer.
    ['sort', /^Här är två stjärnor\. Lägg varje bild hos stjärnan som är på samma ställe!$/, /^Here are two stars\. Put each picture with the star in the same place!$/, /^Hier is twee sterre\. Sit elke prent by die ster wat op dieselfde plek is!$/, (s, _, name, lang) => {
      const w = { sv: 'stjärnan', en: 'star', af: 'ster' }[lang], [p, q] = s.bins; if (s.bins.length !== 2 || s.bins.some(b => b.t !== 'scene' || !isCalled(w, b.a, name, lang))) return unsure('the boxes do not show ' + w); if (p.r === q.r) return unsure('both boxes show the same place');
      const a = []; for (const { v, says } of s.items) { if (says) { const x = place(says.replace(/\.$/, ''), v.a, v.b, name, lang); if (x.unsure) return x; if (x.r !== v.r) return unsure('"' + says + '" is said of another picture'); }
        const i = s.bins.findIndex(b => b.r === v.r); if (i < 0) return unsure(`${v.r} the ${v.b} fits in neither box`); if (p.b !== q.b && s.bins[1 - i].b === v.b) return unsure(`${v.r} the ${v.b}: with the box "${s.bins[i].r}", or with the box that shows the ${v.b}? Both are where the star is`); a.push(i); }
      return { a }; }],

    // How words begin, only in Swedish
    ['pick', /^(\S+) … (\S+)\. Börjar de likadant\?$/, null, null, (s, [a, b], name) => { const it = s.show?.items; if (it && (it.length !== 2 || !pic(it[0], a, name) || !pic(it[1], b, name))) return unsure('other things are drawn than those that are said'); const y = alike(low(a), low(b)); return y === null ? unsure(`${a} and ${b} begin with a vowel that may sound different`) : judge(s, y); }],
    ['sort', /^Vem börjar som (\S+), och vem börjar som (\S+)\? Lyssna och sortera\.$/, null, null, (s, w, name) => { if (s.bins.length !== 2 || !s.bins.every((b, i) => pic(b, w[i], name))) return unsure('the boxes show other things than those that are said'); const a = [];
      for (const o of s.items) { const x = said(o); if (!x) return unsure('the names are not read aloud'); const m = which(w, b => alike(x, b) !== false); if (m.length !== 1 || alike(x, w[m[0]]) === null) return unsure(`${x} fits in ${m.length} boxes`); a.push(m[0]); } return { a }; }],
    // The odd one: without it all the others begin alike, and it does not begin like them.
    ['pick', /^Vilken börjar inte som de andra\?$/, null, null, s => { const w = s.options.map(o => said(o)); if (w.includes(null)) return unsure('the names are not read aloud'); if (w.length < 3) return unsure('too few to compare');
      const odd = which(w, (x, i) => { const l = w.filter((_, j) => j !== i); return l.every(y => alike(y, l[0]) !== false && alike(x, y) !== true); }); return odd.length === 1 && w.some((x, i) => w.some((y, j) => i !== j && alike(x, y) === null)) ? unsure('two begin with a vowel that may sound different') : all(odd, 'no single one begins in another way'); }],
    // The learner hears what a thing is called when it lands in the bag (play.js), so only that name counts. What fits must fill the bag.
    ['build', /^Packa väskan! Allt ska börja som (\S+)\.$/, null, null, (s, [w], name) => { if (s.show && !pic(s.show, w, name)) return unsure('another thing is drawn than ' + w); if (s.tiles.some(t => t.t !== 'pic')) return null; const y = s.tiles.map(t => alike(low(name(t.id).sg), w)); if (y.includes(null)) return unsure('a vowel that may sound different');
      const a = which(y, x => x); return a.length < s.slots ? unsure(`only ${a.length} things begin like ${w}, for ${s.slots} places`) : { a: a.slice(-s.slots).reverse() }; }],

    // Reading, only in Swedish
    ['pick', /^Var står det (\S+)\?$/, null, null, (s, [w]) => all(which(s.options, o => o.v.s && sound(o.v.s) === sound(w)), w + ' is written nowhere')],
    ['pick', /^(\S+)\. Vilken bokstav saknas\?$/, null, null, (s, [w], name) => { const it = s.show?.items || [], l = it.filter(x => x.t !== 'pic'), p = it.filter(x => x.t === 'pic'); if (p.some(v => !pic(v, w, name))) return unsure('another thing is drawn than ' + w); if (l.filter(x => x.t === 'gap').length !== 1) return unsure('not exactly one gap');
      return all(which(s.options, o => o.v.s && low(l.map(x => x.t === 'gap' ? o.v.s : x.s).join('')) === low(w)), 'no letter makes ' + w); }],
    ['pairs', /^Para ihop varje ord med sin bild\.$/, null, null, (s, _, name) => { const fits = (t, v) => t.s && v.t === 'pic' && [name(v.id).sg, ...ALSO[v.id] || []].some(x => low(x) === low(t.s)); return pairs(s, (x, y) => fits(x, y) || fits(y, x)); }],
    // One letter is changed: the two words differ in one place only, and the new word can be laid with the letters there are.
    ['build', /^Här står det (\S+)\. Byt en bokstav så att det står (\S+)!$/, null, null, (s, [a, b]) => { if (low(s.show?.s) !== a) return unsure('it does not say ' + a); if (a.length !== b.length || which([...a], (c, i) => c !== b[i]).length !== 1) return unsure(`${a} and ${b} differ in more than one letter`); if (b.length !== s.slots) return unsure(`${s.slots} places for ${b}`);
      const used = new Set(), r = [...b].map(c => { const i = s.tiles.findIndex((t, j) => low(t.s) === c && (s.again || !used.has(j))); used.add(i); return i; }); return r.includes(-1) ? unsure('the letters do not make ' + b) : { a: r }; }],
  ];
  const AT = { sv: 1, en: 2, af: 3 }; let turn = 0;

  KV.solvers.push((seen, lang, name) => { const text = seen.heard.map(p => p.s).join('').trim(); if (!AT[lang]) return null;
    for (const q of Q) { if (!q[AT[lang]] || !q[0].split(' ').includes(seen.type)) continue; const m = text.match(q[AT[lang]]); if (m) { const r = q[4](seen, m.slice(1), name, lang); if (r) return r; } }
    return null; });
})();
