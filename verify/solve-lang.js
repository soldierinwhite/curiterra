// Solves the puzzles about words, sounds, letters, reading, nature and English as a careful grown-up would: from what is said and
// what is drawn, and from facts looked up in the tables below. Written without seeing how the puzzles are made or marked (eyes.js).
// For a pick it lists every option that can be defended, also those that were probably not meant: that is how double answers are found.
'use strict';
(() => {
  const L = s => s.trim().split(/\s+/), has = (list, x) => list.includes(x), low = s => String(s).toLowerCase(), uniq = a => [...new Set(a)];
  const no = why => ({ unsure: why });

  // ---- What the things are ----
  const ANIMAL = L('katt mus ko svan får björn bi kanin krokodil hund häst fisk fågel fjäril tiger apa anka lejon räv gris groda panda orm uggla delfin elefant igelkott val höna');
  const FOOD = L('banan mjölk kaka tomat ananas äpple ägg glass gurka pizza päron ost vattenmelon jordgubbe morot svamp');
  const BODY = L('tand hand ben fot öga öra näsa mun'), CLOTHES = L('hatt sko vante tröja'), VEHICLE = L('bil cykel båt tåg raket');
  const PLANT = L('träd gran blomma ros'), SKY = L('sol måne stjärna'), TOY = L('boll docka nalle robot');
  const FLIES = L('svan bi fågel fjäril anka uggla'), WATER = L('fisk val delfin krokodil groda svan anka');
  // Things a child may put together across the kinds: what flies, what is in the water, what is red or yellow.
  const ALIKE = [ANIMAL, FOOD, BODY, CLOTHES, VEHICLE, PLANT, SKY, TOY, [...FLIES, 'raket'], [...WATER, 'båt', 'våg'], L('bil tomat äpple jordgubbe'), L('banan ost sol stjärna')];
  // A rose is also a flower: the wider word is right too.
  const ISA = { ros: 'blomma', gran: 'träd', svan: 'fågel', anka: 'fågel', uggla: 'fågel', höna: 'fågel', nalle: 'björn' };
  // Other names a Swedish child may well give the same picture. They count only where the picture is not named aloud.
  const ALSO = { ros: ['blomma'], gran: ['träd'], anka: ['and'], höna: ['kyckling', 'tupp'], nalle: ['björn', 'teddybjörn'], löv: ['blad'], vante: ['handske'], boll: ['fotboll'],
    mjölk: ['glas'], kanin: ['hare'], tröja: ['t-shirt'], låda: ['kartong'], regn: ['moln'], mus: ['råtta'] };
  const EN = { sol: 'sun', stol: 'chair', katt: 'cat', hatt: 'hat', hus: 'house', mus: 'mouse', ljus: 'candle light', ko: 'cow', sko: 'shoe', tåg: 'train', våg: 'wave', tand: 'tooth', hand: 'hand', klocka: 'clock alarm_clock watch',
    docka: 'doll', nyckel: 'key', cykel: 'bicycle bike', sten: 'stone rock', ben: 'bone', gran: 'fir_tree fir spruce christmas_tree', svan: 'swan', får: 'sheep', bil: 'car', boll: 'ball football', bok: 'book', båt: 'boat sailing_boat',
    banan: 'banana', björn: 'bear', bi: 'bee', måne: 'moon', mjölk: 'milk', kanin: 'rabbit bunny', kaka: 'cookie biscuit', krokodil: 'crocodile', hund: 'dog', häst: 'horse', fisk: 'fish', fågel: 'bird', fjäril: 'butterfly', fot: 'foot',
    tiger: 'tiger', tomat: 'tomato', träd: 'tree', apa: 'monkey', ananas: 'pineapple', anka: 'duck', äpple: 'apple', ägg: 'egg', öga: 'eye', öra: 'ear', näsa: 'nose', mun: 'mouth', lejon: 'lion', lampa: 'lamp light', lås: 'lock padlock',
    löv: 'leaf', räv: 'fox', ros: 'rose', robot: 'robot', raket: 'rocket', gris: 'pig', groda: 'frog', glass: 'ice_cream', gurka: 'cucumber', pizza: 'pizza', päron: 'pear', paraply: 'umbrella', panda: 'panda', nalle: 'teddy_bear teddy',
    orm: 'snake', ost: 'cheese', uggla: 'owl', delfin: 'dolphin', dörr: 'door', elefant: 'elephant', igelkott: 'hedgehog', val: 'whale', vante: 'mitten glove', tröja: 'shirt t-shirt', vattenmelon: 'watermelon', jordgubbe: 'strawberry',
    morot: 'carrot', blomma: 'flower', svamp: 'mushroom', stjärna: 'star', sax: 'scissors pair_of_scissors', höna: 'hen chicken', snäcka: 'shell', regn: 'rain', låda: 'box' };
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const numeral = w => /^\d+$/.test(w) ? w : NUM[low(w)] ? String(NUM[low(w)]) : null;

  // ---- Swedish sounds and spelling ----
  // Words that rhyme: everything from the stressed vowel on sounds the same. What is not here rhymes with none of the others.
  const RHYMES = ['sol stol', 'katt hatt', 'hus mus ljus', 'ko sko', 'tåg våg', 'tand hand and', 'klocka docka', 'nyckel cykel', 'sten ben', 'gran svan banan', 'bil krokodil', 'kanin delfin', 'fot morot'].map(L);
  const KNOWN = Object.keys(EN), rhymes = (a, b) => a !== b && RHYMES.some(r => has(r, a) && has(r, b));
  const claps = w => (low(w).match(/[aeiouyåäö]/g) || []).length;   // in Swedish every vowel letter in these words is a syllable
  // The first sound, not the first letter: ljus begins with j, stjärna with sh, cykel with s. A short e is said as a short ä (elefant, ägg).
  const first = w => { w = low(w); if (/^(stj|skj|sj|sch|sk[eiyäö])/.test(w)) return 'sh'; if (/^(tj|kj|k[eiyäö])/.test(w)) return 'tj'; if (/^(lj|hj|dj|gj|g[eiyäö])/.test(w)) return 'j'; if (/^c[eiyäö]/.test(w)) return 's'; if (/^c/.test(w)) return 'k'; return w === 'elefant' ? 'ä' : w[0]; };
  // Words to build from loose letters: things from the pictures first, then other everyday words.
  const WORDS = uniq([...KNOWN, ...L('rum mur sur hur pil sil lim bur mor ros kor bor kok rik sak tak tal sal mat ram arm ben sen lok rot bok ok bro kub lus tur ur sur fil mil vit vis ris is glas gås mål skål haj maj tak')]);

  // ---- Looking at the cards ----
  const id = v => v && v.t === 'pic' ? v.id : null, key = v => !v ? '' : v.t === 'pic' ? v.id : v.t === 'emoji' ? v.s.replace(/\uFE0F/g, '') : v.t;
  const pick = (seen, ok, none = 'no option fits') => { const a = seen.options.flatMap((o, i) => ok(o.v, o) ? [i] : []); return a.length ? { a } : no(none); };
  const say = (seen, yes) => pick(seen, v => v.t === (yes ? 'yes' : 'no'));
  // bin(v, item) gives the number of the bin, or a reason why it cannot be told.
  const sort = (seen, bin) => { const a = [], bad = []; for (const it of seen.items) { const b = bin(it.v, it); if (typeof b === 'number' && b >= 0 && b < seen.bins.length) a.push(b); else bad.push(typeof b === 'string' ? b : 'no bin for ' + key(it.v)); } return bad.length ? no(bad.join('; ')) : { a }; };
  // Two groups by table; what is in both or in neither cannot be sorted with certainty.
  const split = (seen, A, B, a = 0) => sort(seen, v => { const k = key(v), x = has(A, k), y = has(B, k); return x && y ? k + ' fits both' : x ? a : y ? 1 - a : 'cannot place ' + k; });
  // Every card must find exactly one partner; if three belong together there is more than one solution.
  const pairs = (seen, same) => { const n = seen.cards.length, a = []; for (let i = 0; i < n; i++) { const m = []; for (let j = 0; j < n; j++) if (j !== i && same(seen.cards[i], seen.cards[j])) m.push(j); if (m.length !== 1) return no((m.length ? 'several partners for ' : 'no partner for ') + (seen.cards[i].says || key(seen.cards[i].v))); if (i < m[0]) a.push([i, m[0]]); } return { a }; };
  const spell = (seen, word) => { const used = [], a = []; let rest = low(word); while (rest) { const i = seen.tiles.findIndex((t, j) => (seen.again || !used[j]) && t.s && rest.startsWith(low(t.s))); if (i < 0) return null; used[i] = true; a.push(i); rest = rest.slice(seen.tiles[i].s.length); } return a.length === seen.slots ? a : null; };

  // ---- Facts about the world ----
  const FARM = L('höna ko får gris häst anka katt hund kanin mus'), FOREST = L('igelkott björn räv uggla fågel orm mus kanin fjäril bi tiger apa panda groda'), HOME = { water: WATER, forest: FOREST, farm: FARM };
  const EGGS = L('fågel höna anka svan uggla orm krokodil fisk groda bi fjäril 🐥 🐤 🐣 🐔 🐦 🐢 🐍 🐸');
  const FLOAT = L('båt boll anka svan äpple löv banan ananas vattenmelon gurka jordgubbe träd ljus'), SINK = L('sten sax nyckel lås tand ben bil cykel klocka 🪙 🥄 🔨 ⚓ 🔩 🔧');
  const ALIVE = [...ANIMAL, ...L('blomma ros träd gran svamp 🌱 🌳 🌷 👶')], DEAD = L('sten stol bil bok robot sax nyckel lås boll båt tåg cykel raket lampa klocka hus dörr låda sko hatt vante tröja docka nalle paraply sol måne stjärna');
  const COLD = L('⛄ vante ⛸ 🧦 🧣 🧤 🧥 🎿 🛷 ❄ ☕'), HOT = L('glass 🩴 👙 🕶 🏖 🍉 🌞 🍦 🩳 ⛱');
  const DAY = L('sol 🏖 🏫 🥣 🎒 🌈 🌞 ☀ bi fjäril'), NIGHT = L('måne stjärna uggla 🦇 🛏 🌙 😴 🌃 igelkott');
  // The picture for summer is the beach, but flowers bloom in summer as well, and nothing says that a tulip is over by then.
  const YEAR = ['winter', 'spring', 'summer', 'autumn'], SEASON = { winter: L('⛄ ❄ ⛸ 🎿 🛷'), spring: L('🌷 🌱'), summer: L('🏖 🌷 🍦 glass ☀'), autumn: L('löv 🍁 🍂') }, SIGN = [['⛄', '❄'], ['🌷', '🌱'], ['🏖', '☀'], ['🍁', '🍂', 'löv']];
  const season = s => /vinter|winter/i.test(s) ? 0 : /vår|spring|lente/i.test(s) ? 1 : /sommar|summer|somer/i.test(s) ? 2 : /höst|autumn|herfs/i.test(s) ? 3 : -1;
  const ORDER = [L('👶 🧒 🧑 👵'), L('👶 🧒 🧑 👴'), L('👶 🧒 👵'), L('🌱 🌿 🌳'), L('🥚 🐣 🐥 🐔'), L('🥚 🐛 🦋'), L('🌰 🌱 🌳'), L('🌱 🌷'), L('🌱 🌳 🍎')];
  const VOICE = [[/gnägg|neigh|runnik/, ['häst']], [/mjau|miaow|meow|miaau|spinner|purr/, ['katt']], [/\bmu\b|\bmoo\b|\bmoe\b|råma/, ['ko']], [/\bbä|bräk|\bbaa|\bmê|\bbê|blêr/, ['får']], [/voff|vov|skäll|woof|bark|blaf|woef/, ['hund']], [/nöff|grymt|oink|grunt|snork/, ['gris']],
    [/kvack|kväk|quack|croak|kwaak|kwak/, ['anka', 'groda']], [/kackl|cluck|kekkel/, ['höna']], [/hoho|\bhoo|hoe-hoe/, ['uggla']], [/surr|buzz|zoem/, ['bi']], [/ryt|roar|brul/, ['lejon', 'tiger']], [/väs|hiss|\bsis/, ['orm']]];
  const SENSE = [[/smaka|taste|proe/, ['mun']], [/\bhör\b|\bhear|\bhoor/, ['öra']], [/\bser\b|\bsee\b|\bsien\b/, ['öga']], [/lukta|smell|ruik/, ['näsa']], [/känner|feel|touch|voel/, ['hand', 'fot']], [/tugga|biter|chew|bite|kou|\bbyt\b/, ['tand', 'mun']], [/\bgår\b|walk|\bloop\b/, ['fot']]];
  // Statements to judge: a pattern, and whether it is true (for some, of the animal in the picture).
  const place = s => /träd|tree|bome/.test(s) ? L('fågel uggla apa bi fjäril') : /vattn|vatten|water|havet|\bsea\b|\bsee\b/.test(s) ? WATER : /skog|forest|\bbos\b/.test(s) ? FOREST : /gård|farm|plaas/.test(s) ? FARM : null;
  const CLAIMS = [[/^(alla stora saker|all big things|alle groot dinge) (sjunker|sink)/, () => false], [/^(människor|people|mense)\b.*(månen|moon|maan)/, () => true], [/(platt|flat|plat\b)/, () => false], [/(solen|the sun|die son)\b.*(stjärna|star|'n ster)/, () => true],
    [/^(månen|the moon|die maan)\b.*(större|bigger|groter).*(jorden|earth|aarde)/, () => false], [/(mynt|coin|muntstuk)\w* (sjunker|sinks?)/, () => true], [/både i vatten och på land|in water and on land|in die water en op land/, i => i === 'groda' ? true : has(['fisk', 'val', 'delfin'], i) ? false : null],
    [/däggdjur|mammal|soogdier|andas luft|breathes? air|asem lug/, i => has(['val', 'delfin', 'ko', 'hund', 'katt', 'häst', 'björn'], i) || (i === 'fisk' ? false : null)], [/lägger ägg|lays? eggs|lê eiers/, i => has(EGGS, i)], [/på natten|at night|in die nag/, i => i === 'uggla' || i === 'igelkott' ? true : null],
    [/flyter|floats?\b|dryf/, i => has(FLOAT, i) ? true : has(SINK, i) ? false : null], [/sjunker|sinks?\b/, i => has(SINK, i) ? true : has(FLOAT, i) ? false : null], [/kan flyga|can fly|kan vlieg/, i => i === 'höna' ? null : has(FLIES, i)], [/\b(bor|lives?|bly) (i|in|på|on|op) /, (i, s) => { const p = place(s); return p && has(ANIMAL, i) ? has(p, i) : null; }]];

  const solve = (seen, lang, name) => {
    const text = seen.heard.map(p => p.s).join(''), T = low(text), type = seen.type, show = seen.show, shown = id(show); let m;
    const cards = show && show.t === 'row' ? show.items : [], sg = i => low(name(i).sg);
    // What a card may be called: only the spoken name if it is spoken, otherwise every likely name.
    const names = (v, says) => says ? [low(says)] : !id(v) ? [] : [sg(id(v)), ...(lang === 'sv' ? ALSO[id(v)] || [] : [])];
    const called = (i, word, tongue) => { const f = tongue === 'en' && lang !== 'en' ? x => L(EN[x] || '').map(w => w.replace(/_/g, ' ')) : x => [sg(x)]; return has(f(i), low(word)) || !!ISA[i] && has(f(ISA[i]), low(word)); };

    if (type === 'pick') {
      // Find the one that is named, in the learner's language or in English.
      if (/^(hitta|find|soek): /.test(T) && seen.heard.length > 1) { const w = seen.heard[1], n = numeral(w.s); return pick(seen, v => n && v.t === 'text' ? v.s === n : id(v) && called(id(v), w.s, w.lang), 'nothing here is called ' + w.s); }
      // "Find the lion.": only when the pictures are things that have a name.
      if ((m = text.match(/^(?:Hitta|Find|Soek) (.+)\.$/)) && seen.show?.t === 'ear' && seen.options.every(o => id(o.v))) return pick(seen, v => low(name(id(v)).def) === low(m[1]), 'nothing here is called ' + m[1]);
      if (/^(jag säger|ek sê|i say): /.test(T) && shown) return say(seen, called(shown, seen.heard[1].s, seen.heard[1].lang));
      if (m = T.match(/^find the (red|blue|yellow|green|white)? ?(one|circle|square|rectangle|triangle|star|heart)\.$/)) return pick(seen, v => (v.t === 'shape' || v.t === 'blob') && (!m[1] || v.c === m[1]) && (m[2] === 'one' || v.k === m[2] || m[2] === 'rectangle' && v.k === 'rect'));
      // The odd one out: any card without which all the others are alike.
      if (/hör inte ihop|does not belong|doesn't belong|hoort nie/.test(T)) return pick(seen, (v, o) => ALIKE.some(k => !has(k, id(v)) && seen.options.every(p => p === o || has(k, id(p.v)))));

      if (lang === 'sv') {
        if (m = T.match(/^rimmar (.+) och (.+)\?/)) return !has(KNOWN, m[1]) || !has(KNOWN, m[2]) ? no('unknown word') : say(seen, rhymes(m[1], m[2]));
        if (m = T.match(/^vad rimmar på (.+)\?/)) return pick(seen, (v, o) => names(v, o.says).some(w => rhymes(w, m[1])));
        if (m = T.match(/^klappa ordet (.+)\. hur många/)) return pick(seen, v => v.t === 'claps' && v.n === claps(m[1]));
        if (m = T.match(/^vad börjar på samma ljud som (.+)\?/)) return pick(seen, (v, o) => names(v, o.says).some(w => first(w) === first(m[1])));
        if (m = T.match(/^hitta bokstaven (.)(?:, som i (.+))?\.$/)) return m[2] && m[2][0] !== m[1] ? no(m[2] + ' does not begin with ' + m[1]) : pick(seen, v => v.t === 'text' && low(v.s) === m[1]);
        if (/^vad börjar på den här bokstaven/.test(T) && show) return pick(seen, (v, o) => names(v, o.says).some(w => w[0] === low(show.s)));
        if (/stora bokstavens lilla kompis/.test(T) && show) return pick(seen, v => v.s === low(show.s));
        if (/^läs ordet\. vilken bild/.test(T) && show) return pick(seen, v => id(v) && called(id(v), show.s));
        if (/^vilket ord hör till bilden/.test(T) && shown) return pick(seen, v => v.s && (called(shown, v.s) || has(ALSO[shown] || [], low(v.s))));
        if (m = T.match(/^jag skrev (.+)\. blev det rätt/)) { const w = cards.find(c => c.t === 'word'); return w ? say(seen, low(w.s) === m[1]) : null; }
        if (/^läs meningen\. vilken bild/.test(T) && show && (m = show.s.match(/^(\S+) (?:är|sitter|ligger|står) (i|på|under|bredvid) (\S+)\.$/))) { const r = { i: 'in', på: 'on', under: 'under', bredvid: 'beside' }[m[2]];
          return pick(seen, v => v.t === 'scene' && v.r === r && low(name(v.a).def) === low(m[1]) && low(name(v.b).def) === low(m[3])); }
      }

      if (m = T.match(/^(.+)\. (stämmer det|is that true|is dit waar)\?/)) { for (const [re, f] of CLAIMS) if (re.test(m[1])) { const y = f(shown, m[1]); return y === null || y === undefined ? no('cannot judge: ' + text) : say(seen, y); } return null; }
      if (/^(vem|who|wie)\b/.test(T)) {
        if (/\b(bor|lives?|bly)\b/.test(T)) { const p = place(T); return p && pick(seen, v => has(p, id(v))); }
        const f = VOICE.find(([re]) => re.test(T)); return f ? pick(seen, v => has(f[1], id(v))) : null;
      }
      if (/ med\?$| with\?$|^waarmee/.test(T)) { const f = SENSE.find(([re]) => re.test(T)); return f ? pick(seen, v => has(f[1], id(v))) : null; }
      if (/mörkt|dark|donker/.test(T)) return pick(seen, v => has(L('lampa ljus 🔦 💡'), key(v)));
      if (/foten|a foot|voet/.test(T) && /behöver|need|nodig/.test(T)) return pick(seen, v => has(L('sko 🧦 👟 🥾'), key(v)));
      if (/handen|a hand|\bhand\b/.test(T) && /behöver|need|nodig/.test(T)) return pick(seen, v => has(L('vante 🧤'), key(v)));
      if (/fröet|seedling|plantjie/.test(T)) return pick(seen, v => has(L('träd gran blomma ros 🌳 🌲 🌻 🌷'), key(v)));
      if (/larven|caterpillar|ruspe/.test(T)) return pick(seen, v => has(L('fjäril 🦋'), key(v)));
      if (/hela dagen|all day long|hele dag/.test(T)) return pick(seen, v => has(L('sol ☀ 🌞'), key(v)));
      if (/ur ägget|from the egg|uit die eier/.test(T)) return pick(seen, v => has(EGGS, key(v)));
      if (/en växt för att växa|a plant need|'n plant nodig/.test(T)) return pick(seen, v => has(L('sol regn 💧 ☀ 🌧 🚿'), key(v)));
      if (/hör till|belongs to|hoort by/.test(T)) { const s = season(T); return s < 0 ? null : pick(seen, v => has(SEASON[YEAR[s]], key(v))); }
      if (/sjunker|sinks?\b/.test(T)) return pick(seen, v => has(SINK, key(v)));
      if (/flyter|floats|dryf/.test(T)) return pick(seen, v => has(FLOAT, key(v)));
      if (/var bor vi|where do we live|waar woon ons/.test(T)) return pick(seen, v => has(L('🌍 🌎 🌏 hus'), key(v)));
      // Taken at its word a burning candle shines by day too, and the moon is up in daylight half the time.
      if (/lyser|shines|skyn/.test(T)) return /dagen|by day|die dag/.test(T) ? pick(seen, v => has(L('sol ☀ 🌞 ljus lampa måne'), key(v))) : /natten|night|nag/.test(T) ? pick(seen, v => has(L('måne stjärna ljus lampa 🌙'), key(v))) : null;
      return null;
    }

    if (type === 'sort') {
      if (/mat eller kläder|food or clothes|kos of klere/.test(T)) return split(seen, FOOD, CLOTHES);
      if (m = T.match(/^börjar ordet på (.) eller (.)\?/)) return sort(seen, (v, o) => seen.bins.findIndex(b => low(b.s) === names(v, o.says)[0][0]));
      if (/kort eller långt ord/.test(T)) return sort(seen, (v, o) => { const w = names(v, o.says)[0], n = seen.bins.map(b => b.n); return has(n, claps(w)) ? n.indexOf(claps(w)) : w + ' has ' + claps(w) + ' syllables'; });
      if (/^(vilka är djur|which are animals|wat is diere)/.test(T)) return split(seen, ANIMAL, VEHICLE);
      if (/vattnet.*skogen|water.*forest|water.*\bbos\b/.test(T)) return split(seen, WATER, FOREST);
      if (/flyga|\bfly\b|vlieg/.test(T)) return sort(seen, v => key(v) === 'höna' ? 'a hen flutters: can it fly?' : seen.bins.findIndex(b => b.t === (has(FLIES, key(v)) || key(v) === 'raket' ? 'yes' : 'no')));
      if (/lever|alive|leef/.test(T)) return split(seen, ALIVE, DEAD);
      if (/kallt|cold|koue/.test(T)) return split(seen, COLD, HOT);
      if (/flyter|float|dryf/.test(T)) return split(seen, FLOAT, SINK);
      if (/^(dag eller natt|day or night|dag of nag)/.test(T)) return split(seen, DAY, NIGHT);
      return null;
    }

    if (type === 'pairs') {
      const word = c => names(c.v, c.says)[0] || '';
      if (/rimmar/.test(T)) return pairs(seen, (a, b) => rhymes(word(a), word(b)));
      if (/börjar på samma ljud/.test(T)) return pairs(seen, (a, b) => first(word(a)) === first(word(b)));
      if (/bokstäverna som är likadana|stor bokstav med sin lilla/.test(T)) return pairs(seen, (a, b) => low(a.v.s) === low(b.v.s));
      return null;
    }

    if (type === 'build') {
      if (/välj tre (?:saker|bilder)|pick three things|choose three things|kies drie/.test(T)) return { a: [...Array(seen.slots).keys()] };   // any three will do
      if (m = T.match(/^bygg ordet (.+)\./)) { const a = spell(seen, m[1]); return a ? { a } : no('the letters do not make ' + m[1]); }
      if (/vilket ord kan du bygga/.test(T)) { for (const w of WORDS) { const a = w.length === seen.slots && spell(seen, w); if (a) return { a }; } return no('no word can be made'); }
      const at = list => { const a = list.map(s => seen.tiles.findIndex(t => [].concat(s).includes(key(t)))).filter(i => i >= 0); return a.length === seen.slots && new Set(a).size === a.length ? { a } : null; };
      if (/årstiderna|seasons|seisoene/.test(T)) { const s = season(T.split('. ')[1] || ''); return s < 0 ? no('no first season') : at([0, 1, 2, 3].map(i => SIGN[(s + i) % 4])); }
      if (/vad kommer först|what comes first|wat kom eerste/.test(T)) { for (const o of ORDER) { const a = at(o); if (a) return a; } return null; }
      return null;
    }

    if (type === 'clap') return lang === 'sv' && (m = T.match(/^säg (.+) och slå på trumman/)) ? { a: claps(m[1]) } : null;
    if (type === 'type') { const n = /^(hitta|find|soek): /.test(T) && seen.heard[1] && numeral(seen.heard[1].s); return n ? { a: n } : null; }
    return null;
  };
  KV.solvers.push(solve);
})();
