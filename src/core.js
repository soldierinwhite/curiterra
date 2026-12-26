// Nyckelvärlden core: the registry every knowledge pack plugs into, plus small helpers.
'use strict';
window.KV = {
  lang: 'sv', packs: [], extras: [], gen: {}, nodes: {}, order: [],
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
  // Fetch one more script of our own, once. Works from a folder, from a web address and in the tests.
  use(src) { return (KV.used ||= {})[src] ||= new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = r; document.head.append(s); }); },
  // Recorded lines for one language, and who read them; see record.html.
  // Each island has its own small file, src/voice/sv/num.add5.js, fetched when its lesson opens. KV.voices lists them.
  voice(lang, lines, from) { KV.Sound.lines[lang] = { ...KV.Sound.lines[lang], ...lines }; },
  voicesFor(id) { return Promise.all([KV.lang, 'en'].flatMap(l => ['common', id].filter(f => KV.voices?.[l]?.includes(f)).map(f => KV.use(`src/voice/${l}/${f}.js`)))); },
  esc(s) { return String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); },
  clamp(x, a, b) { return Math.max(a, Math.min(b, x)); },

  // Register a new archipelago of knowledge. See AGENTS.md for the format.
  pack(def) { KV.packs.push(def); },
  // Add nodes to an archipelago that lives in another file.
  extend(id, nodes) { KV.extras.push({ id, nodes }); },

  // Licences that content from elsewhere may have. Nothing that forbids selling or changing: this game allows both.
  LICENCES: ['GPL-3.0-or-later', 'CC0-1.0', 'public domain', 'CC-BY-4.0', 'CC-BY-SA-4.0'],
  // Build the graph for one language. Returns a list of problems (empty = healthy graph).
  load(lang) {
    KV.lang = lang; KV.nodes = {}; KV.order = []; KV.active = [];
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
      KV.nodes[n.id] = { ...n, pack: p, needs: [...(n.needs || [])], kids: [], outline: !n.steps };
      const from = n.from || p.from; if (from && !(from.by && KV.LICENCES.includes(from.licence))) errs.push(n.id + ': `from` needs `by` and one of these licences: ' + KV.LICENCES.join(', '));
      if (n.is) roles[n.is] = n.id; for (const o of n.was || []) (was[o] ||= []).push(n.id);
    }
    for (const o in was) if (KV.nodes[o]) errs.push(o + ' is a former name but still in use');
    for (const n of Object.values(KV.nodes)) {
      // A need is an island ('num.add5'); a role that each language fills with its own island ('read.sentences', see `is`);
      // or an island that only counts in the languages that have it ('sv.hear?').
      n.needs = n.needs.map(q => {
        const id = q.replace(/\?$/, ''); if (KV.nodes[id]) return id; if (roles[id]) return roles[id];
        const role = all.some(m => m.is === id), known = role || all.some(m => m.id === id);
        // Nobody can earn that skill in this language yet, so the island waits in the mist.
        if (role) n.outline = true; else if (!known) errs.push(n.id + ' needs unknown ' + q); else if (id === q) errs.push(`${n.id} needs ${q}, which is not in ${lang}: write '${q}?' or a role`);
        return null;
      }).filter((q, i, l) => q && l.indexOf(q) === i);
      // Steps whose way of answering cannot be earned in this language are left out.
      if (n.steps) { n.steps = n.steps.filter(s => { const t = KV.toolOf?.(s); return !t || KV.toolFrom(t); }); if (!n.steps.length) n.outline = true; }
      n.needs.forEach(q => KV.nodes[q].kids.push(n.id));
      for (const s of n.steps || []) if (!KV.gen[s.g]) errs.push(n.id + ' uses unknown generator ' + s.g);
    }
    // Topological order; whatever is left over sits on a cycle.
    const seen = new Set(), here = Object.values(KV.nodes); let grew = true;
    while (grew) { grew = false; for (const n of here) if (!seen.has(n.id) && n.needs.every(q => seen.has(q))) {
      seen.add(n.id); KV.order.push(n.id); grew = true; if (n.needs.some(q => KV.nodes[q].outline)) { if (n.steps && !n.needs.some(q => KV.nodes[q].waits)) errs.push(n.id + ' is playable but needs an island that is not built'); n.outline = true; }
      n.waits = n.outline && !!n.steps; // built, but waiting for a skill that this language does not teach yet
      n.depth = 1 + Math.max(-1, ...n.needs.map(q => KV.nodes[q].depth)); } }
    here.filter(n => !seen.has(n.id)).forEach(n => errs.push('cycle through ' + n.id));
    for (const id of KV.order) { const n = KV.nodes[id]; n.above = new Map();
      for (const q of n.needs) { n.above.set(q, 1); for (const [a, d] of KV.nodes[q].above) n.above.set(a, Math.min(d + 1, n.above.get(a) ?? 99)); } }
    for (const n of here) n.below = new Map();
    for (const n of here) if (n.above) for (const [a, d] of n.above) KV.nodes[a].below.set(n.id, d);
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
