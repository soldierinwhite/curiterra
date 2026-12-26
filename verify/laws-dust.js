// Laws of dusty keys (see `dusty` in engine.js). Every case within the stated limit is gone through; nothing is drawn at random.
'use strict';
(() => {
  const T0 = 1.7e12, subsets = l => Array.from({ length: 1 << l.length }, (_, m) => l.filter((_, i) => m >> i & 1));
  const key = g => ({ p: .95, d: .15, r: 0, run: 0, b: 7, k: 2, n: 9, ok: 9, m: 1, rec: [1, 1, 1], why: {}, iv: 2, due: T0 * 2, last: T0, g });
  // Dust can shut a door, but never for good and never without a way on. A door depends on its own keys alone, so each island is tried by itself with
  // every set of its keys dusty, at every depth of dust. Then the first light must lead to a dusty key that can be reached, and following the
  // lights with right answers opens the door: at most three for each dusty key.
  KV.laws.dust = ({ say, fail }) => { let n = 0, shut = 0, most = 0;
    for (const l of Object.keys(KV.L)) { KV.load(l);
      for (const id of KV.order) { const { needs, outline, key: own } = KV.nodes[id]; if (outline || !needs.length) continue;
        // everything beneath is held, as it must have been to win these keys
        const under = new Set(); const dig = q => { if (under.has(q)) return; under.add(q); KV.nodes[q].needs.forEach(dig); }; needs.forEach(dig);
        for (const D of subsets(needs)) for (const g of D.length ? [3, 4, 5] : [0, 1, 2]) for (const all of [0, 1]) { n++;
          const E = new KV.Engine(KV.Engine.fresh({ lang: l, id: 'pdust', born: T0, ageAt: T0, age: 6 }), () => T0); for (const q of under) E.s.n[q] = key(D.includes(q) || all ? g : 0);
          if (own in E.s.n) continue; const should = D.length || all && g > 2 ? null : true, open = E.isOpen(id), eg = `${l} ${id}: dust ${g} on ${all ? 'everything' : D.join(', ') || 'nothing'}`;
          if (should && !open) { fail(`${eg}: shut without dust`); continue; }
          if (!all && !open && D.length * 3 <= needs.length) fail(`${eg}: shut although two thirds shine`); if (!all && open && D.length * 3 > needs.length) fail(`${eg}: open although too few shine`);
          for (const q of under) if (!E.hasKey(q)) fail(`${eg}: ${q} is lost`);
          if (open) continue; shut++; let steps = 0, polished = new Set();
          while (!E.isOpen(id)) { const r = E.recommend()[0]; if (r?.why !== 'dust' || !E.isOpen(r.id)) { fail(`${eg}: no light leads to a dusty key within reach, but to ${r?.id} (${r?.why})`); break; }
            const { step, i, more } = E.nextStep(r.id); E.answer(r.id, { ok: 1, guess: .3, b: step.b, rep: step.rep, i, more }); polished.add(E.key(r.id)); if (++steps > 3 * under.size) { fail(`${eg}: still shut after ${steps} right answers`); break; } }
          most = Math.max(most, steps); if (!all && steps > 3 * D.length) fail(`${eg}: took ${steps} right answers for ${D.length} dusty keys`); } } }
    say(`${n} mixtures of dusty and shiny keys on every island in every language, ${shut} of them hold a door shut; following the lights opens each, after at most ${most} right answers`); };
  // Only answers make dust: every depth, right and wrong, now and ten years later. A review counts the same, also when it asks for an extra step:
  // where an island has those, each kind in turn is the one that has been met least, and the key is due.
  KV.laws.dustSource = ({ say, fail }) => { KV.load('sv'); let n = 0; for (const id of KV.order) if (!KV.nodes[id].outline) for (let g = 0; g < 6; g++) for (const ok of [0, 1]) for (const late of [0, 3650]) for (const kind of [null, ...(KV.nodes[id].more || []).filter(q => !q.free && !KV.toolOf(q)).map(KV.kindOf)]) { n++; let now = T0; const E = new KV.Engine(KV.Engine.fresh({ lang: 'sv', id: 'pdust', born: T0, ageAt: T0, age: 6 }), () => now); E.s.n[KV.nodes[id].key] = key(g); if (kind) { E.st(id).due = T0 - 1; E.st(id).c = Object.fromEntries([...KV.nodes[id].steps, ...KV.nodes[id].more].map(q => [KV.kindOf(q), 1]).filter(([q]) => q !== kind)); }
      const was = E.dusty(id); now += late * 864e5; if (E.dusty(id) !== was || E.st(id).g !== g) fail(`${id}: ${late} days changed the dust`); const { step, i, more } = E.nextStep(id); if (kind && !more) fail(`${id}: ${kind} was met least, but the review asks for step ${i}`); E.answer(id, { ok, guess: .3, b: step.b, rep: step.rep, i, more }); const x = E.st(id); if (x.g !== Math.max(0, Math.min(5, g + (ok ? -1 : 1)))) fail(`${id}: dust ${g} became ${x.g} after a ${ok ? 'right' : 'wrong'} answer`); if (x.k !== 2) fail(`${id}: the key was lost`); }
    say(`${n} answers: a mistake adds one grain, a right answer takes one away, ten years add none, and the key is always kept`); };
})();
