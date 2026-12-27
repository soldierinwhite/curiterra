// The core of the game: the registry every knowledge pack plugs into, plus small helpers.
'use strict';
window.KV = {
  NAME: 'Curiterra', // the name of the game, the same in every language
  lang: 'sv', packs: [], extras: [], worlds: [{ id: 'home', name: 'Home' }], gen: {}, nodes: {}, order: [],
  L: {}, // one entry per language, filled by src/locales/*.js
  // Every text in the code is its English sentence; a locale maps that sentence to its own.
  // Whole sentences with {slots}, never glued-together words, so any grammar can work.
  t(s, o, lang) {
    const l = lang || KV.lang, m = KV.L[l]?.msg[s] || undefined; // an empty translation is a missing one
    if (m === undefined && l !== 'en') KV.missing.add(l + ': ' + s);
    return (m ?? s).replace(/\{(\w+)\}/g, (all, k) => o && k in o ? o[k] : all);
  },
  missing: new Set(),
  // def: { name, speech: 'sv-SE', dir, tiles, wordplay, count(n, w), msg: {English: translation}, lex: 'id|word|plural|the word|article|first sound|syllables|rhyme' }
  locale(code, def) {
    const words = {};
    for (const l of def.lex.trim().split('\n')) { const [id, sg, pl, d, art, s, syl, rim] = l.split('|'); words[id] = { sg, pl: pl || sg, def: d || (def.the ? def.the(sg) : sg), art: art || '', s: s || '', syl: +syl || 0, rim: rim || '' }; }
    KV.L[code] = { msg: {}, dir: 'ltr', tiles: '', ...def, words };
  },
  // Everything that sends something off the device asks here first. Off until a grown-up says yes, for this device only.
  // Kinds: 'voice' (sentences to speak), 'listen' (a spoken answer), and later 'teacher'.
  may(kind) { return !!KV.settings?.out?.[kind]; },
  allow(kind, yes) { KV.settings.out = { ...KV.settings.out, [kind]: yes ? 1 : 0 }; KV.saveSettings(); },
  // What can reach the internet registers here, and the grown-ups' page shows a switch with an explanation for each:
  // { id, name, about, ready(), cannot }. `about` says in plain words what is sent, to whom, and what is never sent.
  services: [], service(def) { KV.services.push(def); },
  // Fetch one more script of our own, once. Works from a folder, from a web address and in the tests.
  use(src) { return (KV.used ||= {})[src] ||= new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = r; document.head.append(s); }); },
  // Recorded lines for one language, and who read them; see record.html. `role` is 'big' or 'small' for the hosts, nothing for Lysa.
  // Each island has its own small file, src/voice/sv/num.add5.js, fetched when the player opens the island. KV.voices lists them, and KV.readers says who reads: { sv: { by, made: 'computer' } }.
  // A film that says words of another language (English Bay) needs only those: they lie in `words`.
  voice(lang, lines, from, role) { const q = role ? lang + '.' + role : lang; KV.Sound.lines[q] = { ...KV.Sound.lines[q], ...lines }; },
  voicesFor(id) { const want = [...['common', id].map(f => [KV.lang, f]), ...KV.Film.tongues(id).filter(l => l !== KV.lang).flatMap(l => (KV.voices?.[l]?.includes('words') ? ['words'] : ['common', id]).map(f => [l, f]))]; return Promise.all(want.filter(([l, f]) => KV.voices?.[l]?.includes(f)).map(([l, f]) => KV.use(`src/voice/${l}/${f}.js`))); },
  esc(s) { return String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); },
  clamp(x, a, b) { return Math.max(a, Math.min(b, x)); },

  // Register a new archipelago of knowledge. See AGENTS.md for the format.
  pack(def) { KV.packs.push(def); },
  // A branch of knowledge that is a world of its own. { id, name, icon, door, needs }: from the island `door`, in another world, the
  // journey starts once the keys in `needs` are held (or else the key of that island). A pack says where it lies: `world: 'history'`.
  world(def) { KV.worlds.push(def); },
  // Every island where a key can be earned: its own, and those that say `key: 'its.id'`.
  places4(key) { return KV.earn[key] || [key]; },
  // The way from one world to another, as the islands where one travels: [{ door, to }, ...]. Null if there is none.
  way(from, to) { const seen = { [from]: [] }, q = [from]; while (q.length) { const w = q.shift(); if (w === to) return seen[w]; for (const r of KV.routes) for (const [a, b, door] of [[r.from, r.id, r.door], [r.id, r.from, 'hub']]) if (a === w && !seen[b]) { seen[b] = [...seen[w], { door, to: b }]; q.push(b); } } return null; },
  // Add nodes to an archipelago that lives in another file.
  extend(id, nodes) { KV.extras.push({ id, nodes }); },

  // Licences that content from elsewhere may have. Nothing that forbids selling or changing: this game allows both.
  // The skills that help in every subject. An island marks its key as one of them with `master: 'read'`. See rule 9 in AGENTS.md.
  // think: finding out, judging sources, learning to learn. social: living together, also as citizens.
  STRANDS: ['read', 'write', 'number', 'logic', 'think', 'social'],
  LICENCES: ['GPL-3.0-or-later', 'CC0-1.0', 'public domain', 'CC-BY-4.0', 'CC-BY-SA-4.0'],
  // Build the graph for one language. Returns a list of problems (empty = healthy graph).
  load(lang) {
    KV.lang = lang; KV.nodes = {}; KV.order = []; KV.active = []; KV.earn = {}; KV.routes = [];
    const errs = [], roles = KV.roles = {}, was = KV.was = {}, all = [...KV.packs.flatMap(p => p.nodes), ...KV.extras.flatMap(x => x.nodes)], usable = d => (!d.langs || d.langs.includes(lang)) && !d.not?.includes(lang);
    KV.loadWords(); for (const g of KV.clash || []) errs.push('two puzzle types are called ' + g);
    for (const p of KV.packs) if (usable(p)) KV.active.push({ ...p, nodes: [...p.nodes] });
    for (const x of KV.extras) {
      const p = KV.active.find(q => q.id === x.id);
      if (p) p.nodes.push(...x.nodes);
      else if (!KV.packs.some(q => q.id === x.id)) errs.push('extend: unknown pack ' + x.id);
    }
    // `langs` and `not` work on a single island too, so an idea can have its own version where cultures differ.
    for (const p of KV.active) for (const n of p.nodes = p.nodes.filter(usable)) {
      if (KV.nodes[n.id]) errs.push('duplicate node ' + n.id);
      KV.nodes[n.id] = { ...n, key: n.key || n.id, world: p.world || 'home', pack: p, needs: [...(n.needs || [])], kids: [], outline: !n.steps };
      if (!KV.worlds.some(w => w.id === (p.world || 'home'))) errs.push(`${p.id} lies in an unknown world: ${p.world}`);
      if (n.master && !KV.STRANDS.includes(n.master)) errs.push(`${n.id}: unknown master strand ${n.master}`); if (n.master && n.key && n.key !== n.id) errs.push(`${n.id}: the master mark belongs on the island that owns the key`);
      const from = n.from || p.from; if (from && !(from.by && KV.LICENCES.includes(from.licence))) errs.push(n.id + ': `from` needs `by` and one of these licences: ' + KV.LICENCES.join(', '));
      if (n.is) roles[n.is] = n.id; for (const o of n.was || []) (was[o] ||= []).push(n.id);
    }
    for (const o in was) if (KV.nodes[o]) errs.push(o + ' is a former name but still in use');
    // One key can be earned in several places: an island with `key` gives the key of another one (an island or a role).
    // What a learner knows is saved under the key, so it counts everywhere at once.
    for (const n of Object.values(KV.nodes)) if (n.key !== n.id) { const o = KV.nodes[n.key] ? n.key : roles[n.key];
      if (o && KV.nodes[o].key === o) n.key = o; else { if (!all.some(m => m.id === n.key || m.is === n.key) || o) errs.push(`${n.id} gives the key ${n.key}, which is not an island of its own`); n.key = n.id; n.outline = true; } }
    for (const n of Object.values(KV.nodes)) (KV.earn[n.key] ||= []).push(n.id);
    // To be in another world you must have been able to travel there, so its islands need the keys of the journey.
    for (const w of KV.worlds) if (w.id !== 'home') { const here = Object.values(KV.nodes).filter(n => n.world === w.id); if (!here.length) continue; const d = KV.nodes[w.door];
      if (!d || d.world === w.id) { errs.push(`the world ${w.id} needs a door: an island in another world`); continue; }
      // A need nobody teaches in this language closes the way: its islands wait in the mist, and no balloon stands there.
      const node = q => KV.nodes[q.replace(/\?$/, '')] || KV.nodes[roles[q.replace(/\?$/, '')]], list = (w.needs || []).filter(q => !q.endsWith('?') || node(q)), needs = list.length ? list : [w.door];
      KV.routes.push({ id: w.id, from: d.world, door: w.door, raw: needs, needs: [...new Set(needs.map(q => node(q)?.key).filter(Boolean))], closed: !needs.every(node) }); }
    for (const w of KV.routes) { const way = KV.way('home', w.id) || [{ to: w.id }], raw = way.flatMap(s => KV.routes.find(r => r.id === s.to)?.raw || []); for (const n of Object.values(KV.nodes)) if (n.world === w.id) n.needs = [...raw, ...n.needs]; }
    for (const n of Object.values(KV.nodes)) {
      // A need is an island ('num.add5'); a role that each language fills with its own island ('read.sentences', see `is`);
      // or an island that only counts in the languages that have it ('sv.hear?').
      n.needs = n.needs.map(q => {
        const id = q.replace(/\?$/, ''); if (KV.nodes[id]) return KV.nodes[id].key; if (roles[id]) return KV.nodes[roles[id]].key;
        const role = all.some(m => m.is === id), known = role || all.some(m => m.id === id);
        // Nobody can earn that skill in this language yet, so the island waits in the mist.
        if (role) n.outline = true; else if (!known) errs.push(n.id + ' needs unknown ' + q); else if (id === q) errs.push(`${n.id} needs ${q}, which is not in ${lang}: write '${q}?' or a role`);
        return null;
      }).filter((q, i, l) => q && l.indexOf(q) === i);
      // Steps whose way of answering cannot be earned in this language are left out.
      const usableStep = s => { const t = KV.toolOf?.(s); return !t || KV.toolFrom(t); };
      if (n.more) n.more = n.more.filter(s => n.steps?.[s.to] && usableStep(s) || (n.steps?.[s.to] || errs.push(`${n.id}: extra step ${s.g} leads up to no step`), 0)).map(s => ({ ...s, to: Math.min(n.steps.slice(0, s.to).filter(usableStep).length, n.steps.filter(usableStep).length - 1) }));
      if (n.steps) { n.steps = n.steps.filter(usableStep); if (!n.steps.length) n.outline = true; } if (n.more && !n.more.length) delete n.more;
      n.needs.forEach(q => KV.nodes[q].kids.push(n.id));
      for (const s of [...n.steps || [], ...n.more || []]) if (!KV.gen[s.g]) errs.push(n.id + ' uses unknown generator ' + s.g);
    }
    // An island waits in the mist while a key it needs cannot be earned anywhere.
    const seen = new Set(), here = Object.values(KV.nodes), dead = q => KV.earn[q].every(i => KV.nodes[i].outline); let grew = true;
    const shut = () => { for (const r of KV.routes) if (!r.closed && KV.nodes[r.door].outline) r.closed = grew = true; for (const n of here) if (!n.outline && KV.routes.some(r => r.id === n.world && r.closed)) grew = n.outline = true; }; // no balloon where the door is not built
    while (grew) { grew = false; for (const n of here) if (!n.outline && n.needs.some(dead)) grew = n.outline = n.fell = true; shut(); }
    for (const n of here) n.waits = n.outline && !!n.steps; // built, but waiting for a skill that this language does not teach yet
    for (const n of here) if (n.fell && !n.needs.some(q => dead(q) && KV.earn[q].some(i => KV.nodes[i].waits))) errs.push(n.id + ' is playable but needs an island that is not built');
    // Topological order; whatever is left over sits on a cycle. Another place for a key does not change the order of the rest.
    grew = true; while (grew) { grew = false; for (const n of here) if (!seen.has(n.id) && n.needs.every(q => seen.has(q))) {
      seen.add(n.id); KV.order.push(n.id); grew = true;
      n.depth = 1 + Math.max(-1, ...n.needs.map(q => KV.nodes[q].depth)); } }
    here.filter(n => !seen.has(n.id)).forEach(n => errs.push('cycle through ' + n.id));
    for (const id of KV.order) { const n = KV.nodes[id]; n.above = new Map();
      for (const q of n.needs) { n.above.set(q, 1); for (const [a, d] of KV.nodes[q].above) n.above.set(a, Math.min(d + 1, n.above.get(a) ?? 99)); } }
    for (const n of here) n.below = new Map();
    for (const n of here) if (n.above) for (const [a, d] of n.above) KV.nodes[a].below.set(n.id, d);
    for (const n of here) if (n.key !== n.id && n.above?.has(n.key)) errs.push(`${n.id} gives the key ${n.key}, but one needs that key to get there`);
    for (const n of here) if (n.key !== n.id) n.below = KV.nodes[n.key].below; // whatever rests on a key rests on every place that gives it
    // Play it through once: two keys that can each be earned in another place may still wait for each other.
    if (KV.order.length === here.length) { const got = new Set(), left = new Set(here.filter(n => !n.outline)); for (let go = true; go;) { go = false; for (const n of left) if (n.needs.every(q => got.has(q))) { left.delete(n); got.add(n.key); go = true; } } for (const n of left) errs.push(n.id + ' can never be reached: its keys wait for each other'); }
    for (const w of KV.routes) if (!KV.way('home', w.id)) errs.push(`no way leads to the world ${w.id}`);
    return errs;
  },

  // Small seeded random toolbox, so worlds are identical every time and tests are repeatable.
  rng(seed) {
    if (typeof seed === 'string') seed = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
    let a = seed >>> 0;
    const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = { f, int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)), pick: a => a[Math.floor(f() * a.length)],
      shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      sample: (a, n) => R.shuffle(a).slice(0, n), range: (lo, hi) => lo + f() * (hi - lo) };
    return R;
  },
};
