// The exact numbers in the learning engine: review dates, belief, when gold, help and a detour come, and where the lights lead.
// Each rule is written out here a second time, on its own, from what docs/PEDAGOGY.md and the comments promise.
'use strict';
(() => {
  const T0 = 1.7e12, DAY = 864e5, REVIEWS = [1, 3, 7, 16, 35, 90]; // the days in docs/PEDAGOGY.md
  const langs = () => Object.keys(KV.L), playable = () => KV.order.filter(id => !KV.nodes[id].outline), uniq = l => [...new Set(l)], near = (a, b) => Math.abs(a - b) < 1e-9;
  const subsets = l => Array.from({ length: 1 << l.length }, (_, m) => l.filter((_, i) => m >> i & 1)), rows = n => n ? rows(n - 1).flatMap(r => [[...r, 0], [...r, 1]]) : [[]], upTo = n => Array.from({ length: n + 1 }, (_, i) => rows(i)).flat();
  const engine = (o = {}, now = () => T0) => new KV.Engine(KV.Engine.fresh({ lang: KV.lang, id: 'pexact', born: T0, ageAt: T0, age: 6, ...o }), now);
  const rec = o => ({ p: .5, d: .15, r: 0, run: 0, b: 0, k: 0, n: 0, ok: 0, rec: [], why: {}, iv: 0, due: 0, last: 0, ...o }), gold = o => rec({ k: 2, p: .95, n: 9, ok: 9, b: 63, m: 1, r: 9, iv: 2, due: T0 + 9 * DAY, rec: [1, 1, 1], g: 0, ...o });
  const reply = (E, id, ok, guess = .3) => { const { step, i } = E.nextStep(id), ev = E.answer(id, { ok, guess, b: step.b, rep: step.rep, i }); return { ev, step, i }; };
  // One line for each kind of breach, with the first case found. Small cases are tried first.
  const tally = () => { const by = new Map(); return { hit(what, eg) { const b = by.get(what); if (b) b.n++; else by.set(what, { n: 1, eg: typeof eg === 'function' ? eg() : eg }); }, tell(fail) { for (const [w, b] of by) fail(`${w}: ${b.n} cases. First: ${b.eg}`); } }; };
  // Everything beneath an island and how many bridges away, found by walking the needs one bridge at a time.
  const beneath = id => { const far = new Map(); let edge = KV.nodes[id].needs; for (let d = 1; edge.length; d++) { edge = uniq(edge).filter(q => !far.has(q)); edge.forEach(q => far.set(q, d)); edge = edge.flatMap(q => KV.nodes[q].needs); } return far; };
  // A small made-up world in place of the real packs, for as long as `f` runs.
  const tiny = f => { const old = [KV.packs, KV.extras, KV.worlds, KV.loadWords]; KV.extras = []; KV.worlds = [{ id: 'home', name: 'Home' }]; KV.loadWords = () => { }; try { return f(nodes => { KV.packs = [{ id: 'u', name: 'u', colour: '#888888', biome: 'meadow', icon: 'u', nodes }]; return KV.load('sv'); }); } finally { [KV.packs, KV.extras, KV.worlds, KV.loadWords] = old; KV.load('sv'); } };
  const isle = (id, o) => ({ id, name: id, icon: id, age: 5, needs: [], steps: [{ b: 1, g: 'fair', rep: 'see' }, { b: 3, g: 'share', rep: 'do' }], ...o });

  // "Ideas return after 1, 3, 7, 16, 35 and 90 days." Known at a review: the next pause is one longer, and the longest comes again and again. Missed: two pauses
  // shorter, never below the first. So there is always a next date. Practice before the date moves nothing, and waiting makes a key due, never lost.
  KV.laws.reviews = ({ say, fail }) => { let n = 0; const bad = tally(), day = x => (x - T0) / DAY;
    for (const l of langs()) { KV.load(l); for (const id of playable()) { const E = engine(), key = KV.nodes[id].key;
      for (let iv = 0; iv < 6; iv++) for (const ok of [1, 0]) for (const due of [T0 - 1, T0 - DAY, T0 - 3650 * DAY, T0 + 1, T0 + DAY]) { n++; const s = E.s.n[key] = gold({ iv, due }), late = due < T0, eg = () => `${l} ${id}, pause ${iv} (${REVIEWS[iv]} days), ${late ? 'due' : 'not due yet'}, ${ok ? 'right' : 'wrong'}: pause ${s.iv}, next in ${day(s.due)} days`;
        if (E.status(id) !== (late ? 'due' : 'gold') || E.due().some(q => KV.nodes[q].key === key) !== late) bad.hit('a key is due before its date or not after it', eg);
        const { ev } = reply(E, id, ok), to = ok ? Math.min(iv + 1, 5) : Math.max(iv - 2, 0);
        if (s.k !== 2) bad.hit('a review takes the key', eg); if (!!ev.review !== late) bad.hit('something else than a review counts as one', eg);
        if (!late) { if (s.iv !== iv || s.due !== due) bad.hit('practice before the date moves the date', eg); continue; }
        if (!Number.isFinite(s.due)) bad.hit('no next review', eg); else if (s.iv !== to || day(s.due) !== REVIEWS[to]) bad.hit(`the wrong next review`, eg); } } }
    // The whole way from the day the key was won, always right on the day: the days in the document, and then 90 for ever.
    KV.load('sv'); let now = T0; const E = engine({}, () => now), id = playable()[0], s = E.s.n[id] = rec({ p: .95, n: 9, b: 63, m: 1, rec: [1, 1] }), days = []; reply(E, id, 1); for (let i = 0; i < 9; i++) { days.push((s.due - now) / DAY); now = s.due + 1; reply(E, id, 1); }
    if (days.join() !== [...REVIEWS, 90, 90, 90].join()) fail(`${id}, always right: reviews after ${days} days`);
    bad.tell(fail); say(`${n} answers on every island in every language, before and after the date; always right gives pauses of ${days} days`); };

  // "Each answer updates a probability per idea, counting lucky guesses less." Counted in heads: of 1000 children, 1000p know it and slip 8 times in 100; the others are right by
  // luck. The new belief is the share that knows it among those who gave this answer. Luck counts as 3 to 50 in 100, and belief never reaches certainty (2 to 99 in 100).
  // "Knowing something is evidence for everything beneath it; missing it caps everything above it." Here in round numbers, so that the fading may be tuned: beneath, at most 5 in 100 is lost
  // for each bridge; above, an idea without a key may be at most 5 in 100 likelier than what it rests on. Nothing else moves, and never the wrong way.
  KV.laws.belief = ({ say, fail }) => { let n = 0, m = 0; const bad = tally(), within = (x, a, b) => Math.min(b, Math.max(a, x)); KV.load('sv');
    { const id = playable()[0], E = engine(), after = (p, ok, g, learn) => { E.s.n = { [id]: rec({ p }) }; E.believe(id, ok, g, learn); return E.s.n[id].p; };
      for (let c = 2; c < 100; c++) for (const g of [0, .03, .1, .2, .25, 1 / 3, .4, .5, 1]) for (const ok of [0, 1]) { n++; const p = c / 100, know = 1000 * p, not = 1000 - know, luck = within(g, .03, .5), A = know * (ok ? .92 : .08), B = not * (ok ? luck : 1 - luck), want = within(A / (A + B), .02, .99), got = after(p, ok, g, false), taught = after(p, ok, g, true), eg = `belief ${p}, guess ${g}, ${ok ? 'right' : 'wrong'}: ${got}, by counting ${want}; with learning ${taught}`;
        if (!near(got, want)) bad.hit('belief does not follow from the answer', eg);
        // Trying teaches a little too, more when it went well, but one try closes at most a fifth of the gap.
        if (taught < got || got < .98 && taught === got || taught > got + (1 - got) / 5 + 1e-9) bad.hit('one try teaches nothing or too much', eg); if (ok ? taught < p && p < .99 : p > .2 && taught >= p) bad.hit('the answer moves belief the wrong way', eg); } }
    for (const l of langs()) { KV.load(l); const all = playable(), keys = uniq(all.map(id => KV.nodes[id].key)), under = new Map(all.map(id => [id, beneath(id)]));
      for (const id of all) { const key = KV.nodes[id].key, down = under.get(id), up = new Set(all.filter(q => under.get(q).has(key)).map(q => KV.nodes[q].key)), E = engine();
        for (const ok of [1, 0]) for (const p of [.1, .5, .95]) for (const was of [.03, .5, .98]) for (const k of [0, 2]) { m++; E.s.n = {}; for (const q of keys) E.s.n[q] = rec({ p: q === key ? p : was, k }); E.believe(id, ok, .3, true); const own = E.s.n[key].p;
          for (const q of keys) { if (q === key) continue; const x = E.s.n[q].p, d = down.get(q), eg = () => `${l} ${id} ${ok ? 'right' : 'wrong'}, now ${own}: ${q} (${k ? 'held' : 'no key'}${d ? `, ${d} beneath` : up.has(q) ? ', above' : ''}) from ${was} to ${x}`;
            if (ok && d) { if (x < was || x < Math.min(.95, own * (1 - .05 * d)) || x > Math.max(was, own)) bad.hit('a right answer says too little or too much about what lies beneath', eg); }
            else if (!ok && !k && up.has(q)) { if (x > was || x > own + .05 || x < Math.min(was, own)) bad.hit('a mistake does not hold back what rests on it', eg); }
            else if (x !== was) bad.hit(k && up.has(q) ? 'a mistake lowers a key that is held' : 'an answer moves an idea it says nothing about', eg); } } } }
    bad.tell(fail); say(`${n} beliefs counted over again; ${m} answers on every island in every language, and what they say about all other ideas`); };

  // Gold is given at the very answer that completes it, neither earlier nor later: at least four answers, the last two right, every level of the first three steps shown, something made
  // where the island has a making step, and belief at .93. Then the first review is a day away.
  KV.laws.goldInTime = ({ say, fail }) => { let n = 0, won = 0, four = 0; const bad = tally(), done = new Set();
    for (const l of langs()) { KV.load(l); for (const id of playable()) { const { steps, key } = KV.nodes[id], kind = JSON.stringify(steps.map(q => [q.b, KV.makes(q)])); if (done.has(kind)) continue; done.add(kind);
      const want = uniq(steps.slice(0, 3).map(q => q.b)), making = steps.some(KV.makes), E = engine(), bits = B => B.reduce((x, b) => x | 2 ** (b - 1), 0);
      for (const before of [0, 2, 3, 4]) for (const row of upTo(Math.min(2, before))) for (const B of subsets(want)) for (const m of [0, 1]) for (const p of [.7, .9]) for (const k of [0, 1]) for (const ok of [0, 1]) steps.forEach((q, i) => { n++;
        const s = E.s.n[key] = rec({ n: before, rec: [...row], b: bits(B), m, p, k }), ev = E.answer(id, { ok, guess: .3, b: q.b, rep: q.rep, i }), all = ok && before + 1 >= 4 && row.at(-1) === 1 && want.every(b => B.includes(b) || b === q.b) && (!making || m || KV.makes(q)) && s.p >= .93;
        const eg = () => `${l} ${id}: ${before} answers, the last [${row}], levels [${B}], ${m ? 'something' : 'nothing'} made, belief ${p}, then ${ok ? 'right' : 'wrong'} on step ${i}, belief ${s.p}`;
        if (all && s.k !== 2) bad.hit('gold comes too late', eg); if (!all && s.k !== k) bad.hit('gold comes too early', eg); if (!!ev.key !== !!all) bad.hit('gold and the message about it differ', eg); if (all) { won++; if (before === 3) four++; if (s.due !== T0 + DAY || s.iv !== 0) bad.hit('the first review is not a day after gold', eg); } }); } }
    if (!won || !four) fail('no case led to gold, so nothing was tried'); bad.tell(fail); say(`${n} answers on ${done.size} kinds of island: gold in ${won} of them, ${four} times at the fourth answer, and in no other`); };

  // "After a miss: the same idea comes back in another medium", no harder than now, wherever the island has an earlier step in another medium that this learner can answer.
  // After a right answer that is over: back to the learner's own step.
  KV.laws.otherMedium = ({ say, fail }) => { let n = 0, none = 0; const bad = tally(), alone = new Set();
    for (const l of langs()) { KV.load(l); for (const id of playable()) { const { steps, needs, key } = KV.nodes[id], from = q => { const t = KV.toolOf(q); return t && KV.nodes[KV.toolFrom(t)].key; }, tools = uniq(steps.map(from)).filter(q => q && q !== key && !needs.includes(q));
      for (const S of subsets(tools)) { const E = engine(), have = [...needs, ...S], can = q => !from(q) || from(q) === key || have.includes(from(q));
        for (let r = 0; r < steps.length; r++) for (const p of [.3, .8, .97]) for (const m of [0, 1]) for (const b of [0, 63]) for (const row of [[], [0], [1, 1]]) { E.s.n = Object.fromEntries(have.map(q => [q, gold()])); E.s.detour = null; const s = E.s.n[key] = rec({ r, p, m, b, n: row.length, rec: [...row] }); if (!E.isOpen(id)) continue; n++;
          const miss = reply(E, id, 0), R = s.r, next = E.nextStep(id), eg = () => `${l} ${id}, tools [${S}], step ${r}, belief ${p}, made ${m}, levels ${b}: missed step ${miss.i} (${miss.step.rep}), then step ${next.i} (${next.step.rep}), own step ${R}`;
          if (steps.some((q, j) => j <= R && q.rep !== miss.step.rep && can(q))) { if (next.step.rep === miss.step.rep) bad.hit('the same medium comes again', eg); } else { none++; alone.add(id); }
          if (next.i > R && steps.some((q, j) => j <= R && can(q))) bad.hit('harder after a miss', eg);
          if (b && m) { E.answer(id, { ok: 1, guess: .3, b: next.step.b, rep: next.step.rep, i: next.i }); if (E.st(id).k < 2 && can(steps[s.r]) && E.nextStep(id).i !== s.r) bad.hit('after a right answer not back to the own step', () => `${eg()}, right, then step ${E.nextStep(id).i}, own step ${s.r}`); } } } } }
    bad.tell(fail); say(`${n} misses on every step of every island, with every set of tools; ${none} of them had no other medium to turn to at or before that step (${alone.size} islands)`); };

  // "After repeated misses, a detour strengthens the weakest idea underneath." Exactly at a wrong answer, when three of the last five are wrong and at least four were given since the last help: never sooner
  // or later. Not for a shining gold key, and never two detours at once. Where nothing lies underneath, the first and easiest step is the help. Either way the misses are then forgotten:
  // a right answer never leads back to an easier step, except the one at which help comes. A detour ends at the second right answer that shows the helper idea is solid.
  KV.laws.helpInTime = ({ say, fail }) => { let n = 0, came = 0, long = 0, ends = 0; const bad = tally(), done = new Set(), needed = row => row.length >= 4 && !row.at(-1) && row.filter(x => !x).length >= 3;
    for (const l of langs()) { KV.load(l); const keys = uniq(playable().map(id => KV.nodes[id].key));
      for (const id of playable()) { const { key } = KV.nodes[id], down = [...beneath(id).keys()], same = [id, ...down].join(); if (done.has(same)) continue; done.add(same); // the same island in another language
        const E = engine(), other = keys.find(q => q !== key && !down.includes(q)), set = det => { E.s.n = {}; for (const q of down) E.s.n[q] = gold(); E.s.detour = det; };
        for (const row of upTo(5)) for (const ok of [0, 1]) for (const [k, g, busy] of [[0, 0, 0], [0, 0, 1], [1, 0, 0], [2, 0, 0], [2, 2, 0], [2, 3, 0], [2, 4, 0], [2, 4, 1]]) { n++; set(busy ? { from: other, to: 'nowhere', left: 2 } : null); if (busy) { E.isShaky = () => false; } else delete E.isShaky;
          const s = E.s.n[key] = rec({ k, g, rec: [...row], n: row.length, r: 1, d: .5, due: k === 2 ? T0 + DAY : 0 }), { ev } = reply(E, id, ok), last = [...row, ok].slice(-5), dusty = k === 2 && g + (ok ? -1 : 1) >= 3, want = needed(last) && !busy && (k < 2 || dusty), eg = () => `${l} ${id}, ${['no key', 'silver', `gold with dust ${g}`][k]}${busy ? ', a detour under way' : ''}, answers [${last}]: ${'detour' in ev ? 'help: ' + (ev.detour || 'the first step') : 'no help'}`;
          if ('detour' in ev !== want) bad.hit(want ? 'help comes too late' : 'help comes too soon', eg); if (!want) { if (s.rec.join() !== last.join()) bad.hit('answers are forgotten without help', eg); continue; } came++;
          if (s.rec.length) bad.hit('the misses are not forgotten when help comes', eg); if (down.length ? !down.includes(KV.nodes[ev.detour]?.key) || E.s.detour?.to !== ev.detour || E.s.detour.from !== id : ev.detour || E.s.detour || s.r || s.d) bad.hit('the wrong help', eg);
          // Followed to its end with right answers only: one to begin with and then two that show it is solid.
          if (ev.detour && row.length === 4 && !k) { let c = 0, back; while (!back && c < 9) { E.st(ev.detour).p = .97; back = reply(E, ev.detour, 1).ev.back; c++; } if (back !== id || c !== 3) bad.hit('a detour is not over after three right answers', () => `${eg()}, then ${c} right`); } }
        delete E.isShaky;
        // Every row of up to eight answers from the start, where the first step is the help. Counted here from the answers alone.
        if (!down.length) for (const row of rows(8)) { set(null); const s = E.s.n[key] = rec({}); let since = []; for (let i = 0; i < row.length && s.k < 2; i++) { long++; const { r, d } = s, { ev } = reply(E, id, row[i]), eg = () => `${l} ${id}: ${row.slice(0, i + 1).map(x => x ? 'right' : 'wrong').join(', ')}: step ${r} to ${s.r}, difficulty ${d.toFixed(2)} to ${s.d.toFixed(2)}`; since.push(row[i]); const want = needed(since.slice(-5));
          if ('detour' in ev !== want) bad.hit('help comes at the wrong answer in a row', eg); if (want) since = []; else if (row[i] && (s.r < r || s.r === r && s.d < d)) bad.hit('a right answer makes it easier', eg); } }
        // The way back: from a helper idea that sits already, every row of four answers. A mistake does not count, and neither does the right answer just after it.
        for (const row of rows(4)) for (const k of [1, 2]) { ends++; set({ from: other, to: id, left: 2 }); E.s.n[other] = rec({ rec: [0, 0], r: 1, d: .5, missRep: 'see' }); const s = E.s.n[key] = gold({ k, p: .97, due: k === 2 ? T0 + DAY : 0 }); let good = 0, prev = 1; for (let i = 0; i < row.length; i++) { s.p = Math.max(s.p, .97); const { ev } = reply(E, id, row[i]); if (row[i] && prev) good++; prev = row[i]; const eg = `${l} from ${other} to ${id}, answers [${row.slice(0, i + 1)}]`;
          if (!!ev.back !== (good === 2) || !!E.s.detour === (good === 2)) { bad.hit(good === 2 ? 'a detour ends too late' : 'a detour ends too soon', eg); break; } if (good === 2) { const o = E.s.n[other]; if (ev.back !== other || o.rec.length || o.r || o.d > .15 || o.missRep) bad.hit('one does not start afresh after a detour', eg); break; } } } } }
    if (!came) fail('no case led to help, so nothing was tried'); bad.tell(fail); say(`${n} answers after every row of up to five, on every island (once where languages share it): help in ${came}; ${long} answers in rows of eight where nothing lies underneath; ${ends} ways back from a detour`); };

  // "A quest is a handful of puzzles, with an older idea mixed in when one is due": 4 puzzles under five years, 5 under eight, then 7; one older idea, once, in the middle. Dusty keys count as older ideas too.
  KV.laws.mixing = ({ say, fail }) => { let n = 0; const bad = tally();
    for (const l of langs()) { KV.load(l); const all = playable(), own = q => KV.nodes[q].key;
      all.forEach((id, x) => { const E = engine(), rest = uniq(all.map(own)).filter(q => q !== own(id));
        // A third of the other keys for one age, a different third for the next island, and two of them for the other ages.
        for (const [age, len] of [[3, 4], [4, 4], [5, 5], [6, 5], [7, 5], [8, 7], [9, 7], [30, 7]]) { E.s.age = age; for (const [how, late] of [['nothing old', []], ['itself due', [own(id)]], ...(age === 6 ? rest.filter((_, i) => (i + x) % 3 === 0) : [0, 1].map(i => rest[(x + i * 7) % rest.length])).map(q => [q + ' due', [q]]), ['three due', rest.slice(0, 3)], [rest[x % rest.length] + ' dusty', [rest[x % rest.length]], 1]].map(([h, l, dust]) => [h, { l, dust }])) { n++;
          E.s.n = {}; for (const q of [...rest, own(id)]) E.s.n[q] = gold(late.l.includes(q) ? late.dust ? { g: 3 } : { due: T0 - 1 } : {}); const plan = E.questPlan(id), old = plan.filter(q => own(q) !== own(id)), at = plan.findIndex(q => own(q) !== own(id)), eg = () => `${l} ${id}, age ${age}, ${how}: ${plan}`, older = late.l.some(q => q !== own(id));
          if (plan.length !== len) bad.hit('a quest has the wrong length', eg); if (!older) { if (old.length) bad.hit('something is mixed in though nothing is old', eg); continue; }
          if (!old.length) bad.hit('an older idea is not mixed in', eg); else if (old.length > 1 || !late.l.includes(own(old[0])) || Math.abs(at - (plan.length - 1 - at)) > 1) bad.hit('not one older idea in the middle', eg); if (old.some(q => !E.isOpen(q))) bad.hit('a closed island is mixed in', eg); } } }); }
    bad.tell(fail); say(`${n} quests: every island in every language, eight ages, with nothing due, one key due, three due, and one dusty`); };

  // Where the lights lead. Two islands alike in everything but age: the one that fits the child comes first, whichever is written first. An island above the child's age waits, one below it does not matter.
  // Reviews come first only when more than two have gathered; until then something new does. A detour goes before all. Whatever is due is in the list.
  KV.laws.lights = ({ say, fail }) => { let n = 0, m = 0; const bad = tally();
    tiny(load => { for (let a = 3; a < 13; a++) for (const more of [.5, 1, 2, 4]) for (const swap of [0, 1]) for (const p of [.05, .5, .9]) for (const begun of [0, 1]) { const l = [isle('fits', { age: a }), isle('older', { age: a + more })], errs = load(swap ? l.reverse() : l); if (errs.length) return fail(errs[0]);
      n++; const E = engine({ age: a }); for (const q of ['fits', 'older']) E.s.n[q] = rec({ p, n: begun }); const list = E.recommend(); if (list.length !== 2 || list[0].id !== 'fits' || list[0].why !== 'new') bad.hit('the lights lead past what fits the age', `age ${a}, islands for ${a} and ${a + more}, belief ${p}, ${swap ? 'the older one written first' : 'in order'}: ${list.map(r => r.id)}`); }
      // One that somebody has begun goes before one that is new, everything else alike.
      for (const swap of [0, 1]) { const l = [isle('begun'), isle('untouched')]; load(swap ? l.reverse() : l); n++; const E = engine(); E.s.n = { begun: rec({ n: 1 }), untouched: rec() }; if (E.recommend()[0].id !== 'begun') bad.hit('the lights lead away from what is begun', `${swap ? 'the new one' : 'the begun one'} written first`); } });
    for (const l of langs()) { KV.load(l); const all = playable(), line = uniq(all.map(id => KV.nodes[id].key));
      // Hold the first so many keys of the line, in which each need comes before what rests on it, and let some of them be due: the oldest ones or the newest.
      for (let held = 0; held < line.length; held++) for (let d = 0; d <= Math.min(held, 6); d++) for (const end of [0, 1]) for (const det of [0, 1]) { if (det && !held) continue; const K = line.slice(0, held), late = end ? K.slice(held - d) : K.slice(0, d), E = engine(), eg = () => `${l}: the first ${held} keys held, ${d} due (${late})${det ? ', a detour' : ''}: ${E.recommend().slice(0, 3).map(r => `${r.id} (${r.why})`).join(', ')}`;
        for (const q of K) E.s.n[q] = gold(late.includes(q) ? { due: T0 - 1 } : {}); if (!E.fringe().length) continue; m++; if (det) E.s.detour = { from: line[held], to: K[0], left: 2 }; const list = E.recommend(), first = list[0], want = det ? 'detour' : d > 2 ? 'due' : 'new';
        if (first?.why !== want) bad.hit(`the first light should be ${want === 'due' ? 'a review' : want === 'new' ? 'something new' : 'the helper key'}`, eg); else if (want === 'due' && !late.includes(KV.nodes[first.id].key) || want === 'new' && E.hasKey(first.id) || det && first.id !== K[0]) bad.hit('the light has the wrong name', eg);
        if (late.some(q => !list.some(r => KV.nodes[r.id].key === q))) bad.hit('a key that is due is not in the list', eg); if (uniq(list.map(r => r.id)).length !== list.length) bad.hit('an island is lit twice', eg); } }
    bad.tell(fail); say(`${n} pairs of islands that differ in one thing; ${m} learners along the line of keys in every language with none to six keys due`); };

  // Two devices made into one: "the better key counts, and nothing that was shown is forgotten". So the learner stands on the higher step of the two, and holds every level, every made thing and every leaf of both.
  // What only one side has begun comes along unchanged. Neither device was restarted here; restarts have laws of their own.
  KV.laws.joinSteps = ({ say, fail }) => { let n = 0; const bad = tally(); KV.load('sv'); const id = playable()[0], alone = [1, 2].map(i => playable()[i]), has = (all, part) => (all & part) === part;
    const kinds = []; for (const k of [0, 1, 2]) for (const r of [0, 1, 4]) for (const b of [0, 1, 6]) for (const m of [0, 1]) kinds.push({ k, r, b, m, up: k === 2 ? b << 5 : 0 });
    for (const x of kinds) for (const y of kinds) for (const later of [0, 1]) { n++; const side = (o, t, own) => { const E = engine({ placed: true }); E.s.n[id] = rec({ ...o, n: 3, last: T0 + t }); E.s.n[own] = rec({ ...o, n: 2, last: T0 + t }); E.s.log.push([T0 + t, id, 1, 1, 'see', 'q']); return E.s; };
      const s = KV.Engine.merge(side(x, later, alone[0]), side(y, 1 - later, alone[1])), z = s?.n[id], eg = () => `${JSON.stringify(x)} and ${JSON.stringify(y)}, the ${later ? 'first' : 'second'} played last: ${JSON.stringify(z && { k: z.k, r: z.r, b: z.b, m: z.m, up: z.up })}`; if (!z) { bad.hit('the two cannot be joined', eg); continue; }
      if (z.k !== Math.max(x.k, y.k)) bad.hit('not the better key', eg); if (z.r !== Math.max(x.r, y.r)) bad.hit('not the higher step', eg); if (!has(z.b, x.b) || !has(z.b, y.b) || !has(x.b | y.b, z.b)) bad.hit('a level that was shown is forgotten, or one is made up', eg);
      if (!!z.m !== !!(x.m || y.m)) bad.hit('a made thing is forgotten, or one is made up', eg); if ((z.up || 0) !== (x.up | y.up)) bad.hit('a leaf is lost, or one is made up', eg);
      [x, y].forEach((o, i) => { const q = s.n[alone[i]]; if (!q || ['k', 'r', 'b', 'm', 'up'].some(f => (q[f] || 0) !== o[f])) bad.hit('what only one side has begun is changed', eg); }); }
    bad.tell(fail); say(`${n} pairs of records of one key: every mixture of key, step, levels and made things, whichever device was played last`); };
})();
