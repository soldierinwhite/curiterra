// Laws of the learning engine. Nothing here is an example and nothing is drawn at random: every law goes through EVERY case within the limit
// it states, and a comment says why that limited number of cases is enough, or where the limit lies.
// `say` tells how much was covered, `fail` gives the shortest sequence of events that breaks the law.
'use strict';
(() => {
  const langs = () => Object.keys(KV.L), clone = o => JSON.parse(JSON.stringify(o)), T0 = 1.7e12, DAY = 864e5, REPS = ['see', 'hear', 'do', 'symbol'];
  const engine = (o = {}, now = () => T0, C = KV.Engine) => new C(KV.Engine.fresh({ lang: KV.lang, id: 'plaws', born: T0, ageAt: T0, age: 6, ...o }), now);
  const rec = o => ({ p: .5, d: .15, r: 0, run: 0, b: 0, k: 0, n: 0, ok: 0, rec: [], why: {}, iv: 0, due: 0, last: 0, ...o });
  const hold = (E, keys, k = 1) => { E.s.n = {}; for (const q of keys) E.s.n[q] = rec({ k, p: .9 }); return E; };
  const playable = () => KV.order.filter(id => !KV.nodes[id].outline), subsets = l => Array.from({ length: 1 << l.length }, (_, m) => l.filter((_, i) => m >> i & 1)), uniq = l => [...new Set(l)];
  // An answer as play.js reports it. `more` tells which extra step it was, on an island that has them (docs/DEPTH.md).
  const reply = (E, id, ok, guess, o) => { const { step, i, more } = E.nextStep(id); return E.answer(id, { ok, guess, b: step.b, rep: step.rep, i, more, ...o }); };
  // One line for each kind of breach: how many cases, and the first one found. Searches go breadth first, so the first is a shortest one.
  const tally = () => { const by = new Map(); return { hit(what, eg) { const b = by.get(what); if (b) b.n++; else by.set(what, { n: 1, eg: typeof eg === 'function' ? eg() : eg }); }, by, tell(fail, only) { for (const [w, b] of by) if (!only || only.includes(w)) fail(`${w}: ${b.n} cases. Shortest: ${b.eg}`); } }; };
  // A small made-up world in place of the real packs, for as long as `f` runs.
  const tiny = (f, worlds = []) => { const old = [KV.packs, KV.extras, KV.worlds, KV.loadWords]; KV.extras = []; KV.worlds = [{ id: 'home', name: 'Home' }, ...worlds]; KV.loadWords = () => { }; try { return f(packs => { KV.packs = packs; return KV.load('sv'); }); } finally { [KV.packs, KV.extras, KV.worlds, KV.loadWords] = old; KV.load('sv'); } };
  const isle = (id, needs, o = {}) => ({ id, name: id, icon: id, age: 5, needs, steps: [{ b: 1, g: 'fair', rep: 'see' }, { b: 3, g: 'share', rep: 'do' }], ...o }), pack = (id, nodes, o = {}) => ({ id, name: id, colour: '#888888', biome: 'meadow', icon: id, nodes, ...o });

  // 1. ------------------------------------------------------------------------------------------------------------------------------------
  // Why one line of islands proves it for all orders: suppose the playable islands stand in a line in which everything an island needs is
  // the key of an island further left (a witness). Take ANY set of keys that lacks some key, however it came about: by play, a restart or
  // a merge. The leftmost island whose key is missing has all its needs to the left, so they are held, so it is open. So are the needs of
  // those needs. An island opens when they are held and other keys do not matter, so a finite check of one line covers every order and every set of keys.
  // An island in mist is not in the line, so a need that only mist teaches leaves its island out of the line and is found. A second place
  // for a key is one more island with the same key. Tools: law 2 shows that every open island can be answered.
  KV.laws.noDeadEnd = ({ say, fail }) => {
    for (const l of langs()) { const errs = KV.load(l); for (const e of errs) fail(`${l}: KV.load says ${e}`);
      const all = playable(), keys = uniq(all.map(id => KV.nodes[id].key)), got = new Set(), line = []; let n = 0;
      for (let go = true; go;) { go = false; for (const id of all) if (!line.includes(id) && KV.nodes[id].needs.every(q => got.has(q))) { line.push(id); got.add(KV.nodes[id].key); go = true; } }
      // Whoever holds exactly `got` is stuck.
      for (const id of all) if (!line.includes(id)) fail(`${l}: hold ${[...got].join(', ') || 'nothing'}: ${id} never opens, it lacks ${KV.nodes[id].needs.filter(q => !got.has(q))}`);
      // The engine agrees about open and closed: with nothing but the needs (and theirs in turn) it is open and offered, and without any one of them it is closed.
      for (const id of line) { const { needs, above, key, world } = KV.nodes[id], E = hold(engine(), above.keys()); n++;
        if (!E.isOpen(id) || !E.fringe().includes(id) || !E.recommend().some(r => r.id === id)) fail(`${l}: hold ${[...above.keys()]}: ${id} should be open and offered`);
        if (!E.canTravel(world)) fail(`${l}: hold ${needs}: ${id} is open, but there is no way to the world ${world}`);
        for (const q of needs) { n++; if (hold(engine(), keys.filter(k => k !== q && k !== key)).isOpen(id)) fail(`${l}: ${id} is open without ${q}`); } }
      say(`${l}: a line of ${line.length} islands for ${keys.length} keys in which every need comes earlier, so for all 2^${keys.length} sets of keys and every order something is open; ${n} gates tried in the engine`); }
    // The argument itself and the loader, tried by brute force: every graph with three keys (circles too), a second place for one of them,
    // islands in mist, and half of it in another world; and a and b with a second place each (d and e), which may wait for each other. If KV.load finds nothing wrong, every set of keys leaves something open to reach.
    let graphs = 0, sound = 0, sets = 0; const bad = tally(), needs = me => subsets(['a', 'b', 'c'].filter(x => x !== me));
    for (const [away, w, pair] of [[0, []], [0, [], 1], [1, [{ id: 'w', name: 'w', door: 'a' }]], [1, [{ id: 'w', name: 'w', door: 'a', needs: ['b'] }]]]) tiny(load => {
      for (const mist of subsets(['a', 'b', 'c'])) for (const A of pair ? [[]] : needs('a')) for (const B of pair ? [[]] : needs('b')) for (const C of needs('c')) for (const key of pair ? ['a'] : ['a', 'b', 'c']) for (const D of needs()) for (const F of pair ? needs() : [null]) { graphs++;
        const mk = (id, n) => isle(id, n, mist.includes(id) ? { steps: undefined } : {}); if (load([pack('u', [mk('a', A), mk('b', B)]), pack('v', [mk('c', C), isle('d', D, { key }), ...(F ? [isle('e', F, { key: 'b' })] : [])], away ? { world: 'w' } : {})]).length) continue; sound++;
        const all = playable(), keys = uniq(all.map(id => KV.nodes[id].key)); for (const K of subsets(keys)) if (K.length < keys.length) { sets++; const E = hold(engine(), K);
          if (!E.fringe().some(id => E.canTravel(KV.nodes[id].world))) bad.hit('KV.load finds nothing wrong with a graph that has a dead end', `a needs [${A}], b needs [${B}], c needs [${C}], d gives ${key} and needs [${D}],${F ? ` e gives b and needs [${F}],` : ''} in mist [${mist}], ${away ? `c and d in a world with the door a${w[0].needs ? ' and the journey needs ' + w[0].needs : ''}` : 'one world'}; hold [${K}]`); } } }, w);
    bad.tell(fail); say(`made-up worlds: ${graphs} graphs, the loader accepts ${sound} of them, and in those ${sets} sets of keys were tried`);
  };

  // 2. ------------------------------------------------------------------------------------------------------------------------------------
  // nextStep reads r, missRep, m, b, whether p is above .85, and which tools the steps of this island can use; d is only passed on. All
  // of that is gone through here, with nothing held but the needs themselves, which is the smallest set that opens the island.
  // More keys can only help: they change nothing but the tools, and every set of tools that contains the smallest one is tried too.
  // An island whose key is held stays open when ANOTHER archipelago is started over, so there the tools of other packs may be gone.
  // Where an island has extra steps, nextStep also reads whether help is open, how often each kind was met, the last three kinds, and whether a review is due.
  // It compares the numbers of times and asks for five, so these cases stand for all: nothing met; one kind three times in a row; every kind but one met five
  // times; and every kind but two, where the two were met just now. Each with help open and closed, before gold and at a review.
  // What was missed, made and shown matters only through the usual step it leads to (`road`, gone through above), so each such step is taken once.
  KV.laws.canAnswer = ({ say, fail }) => { let n = 0; const bad = tally(), NEED = { type: k => k.pad === 5 ? ['pad5', 'pad'] : ['pad'], line: () => ['line'], path: () => ['arrows'] };
    for (const l of langs()) { KV.load(l); let isles = 0; for (const id of playable()) { const { steps, more: extra = [], needs, key, pack: home } = KV.nodes[id], tools = uniq([...steps, ...extra].map(KV.toolOf).filter(Boolean).map(KV.toolFrom)).map(q => KV.nodes[q].key).filter(q => q !== key); isles++;
      const must = tools.filter(q => needs.includes(q)), kept = tools.filter(q => KV.nodes[q].pack === home), cases = subsets(tools).flatMap(S => [...(must.every(q => S.includes(q)) ? [[S, needs, 0]] : []), ...(kept.every(q => S.includes(q)) ? [[S, [], 1]] : [])]);
      for (const [S, base, k] of cases) { const E = hold(engine(), [...base, ...S]), s = E.s.n[key] = rec({ k }); if (!k && !E.isOpen(id)) continue;
        for (s.r = 0; s.r <= steps.length; s.r++) for (const miss of [null, ...REPS]) for (s.m = 0; s.m < 2; s.m++) for (s.p of [.85, .8501]) for (s.b = 0; s.b < 64; s.b++) { s.missRep = miss; n++; const { step, i, d, more } = E.nextStep(id), t = step && KV.toolOf(step), from = t && KV.toolFrom(t);
          if (!step || more || steps[i]?.b !== step.b || d !== s.d || t && !(from && (KV.nodes[from].key === key || E.s.n[KV.nodes[from].key]?.k))) bad.hit(`${l} ${id} asks for ${t}, which is not earned`, () => `hold ${Object.keys(E.s.n).filter(q => E.s.n[q].k)}; r ${s.r}, missed by ${miss}, m ${s.m}, p ${s.p}, b ${s.b} gives step ${i}`); }
        if (!extra.length) continue; const kinds = uniq([...steps, ...extra].map(KV.kindOf)), full = left => Object.fromEntries(kinds.map(q => [q, left.includes(q) ? 0 : 5])), met = [[{}, []], ...kinds.flatMap(q => [[{ [q]: 3 }, [q, q, q]], [full([q]), []], ...kinds.filter(x => x > q).map(x => [full([q, x]), [q, x]])])], asked = uniq(steps.slice(0, 3).map(q => 1 << q.b - 1)), roads = [];
        for (let r = 0; r <= steps.length; r++) for (const miss of [null, ...uniq(steps.map(q => q.rep))]) for (const m of [0, 1]) for (const p of [.85, .8501]) for (const B of subsets(asked)) { const o = { r, missRep: miss, m, p, b: B.reduce((x, y) => x | y, 0) }, name = [r, p, E.road(id, Object.assign(s, o)).i].join(); if (!roads.some(x => x.name === name)) roads.push({ name, o }); }
        for (const [c, kk] of met) for (const h of [0, 1]) for (const due of k ? [T0 - 1, T0 + 1] : [0]) for (const lv of k ? [1, 2] : [0]) for (const { o } of roads) { n++;
          Object.assign(s, { k: lv, due: lv > 1 ? due : 0, ...o, h, c: { ...c }, kk: [...kk], d: .7 }); const x = E.nextStep(id), t = x.step && KV.toolOf(x.step), from = t && KV.toolFrom(t), eg = () => `hold ${Object.keys(E.s.n).filter(q => E.s.n[q].k)}; key ${lv}${s.due && due < T0 ? ', due' : ''}, help ${h ? 'open' : 'closed'}, met ${JSON.stringify(c)}, last kinds [${kk}], r ${s.r}, missed by ${s.missRep}, m ${s.m}, p ${s.p}, b ${s.b} gives ${x.more ? 'extra step ' + x.more : 'step ' + x.i}`;
          if (t && !(from && (KV.nodes[from].key === key || E.s.n[KV.nodes[from].key]?.k))) bad.hit(`${l} ${id} asks for ${t}, which is not earned`, eg);
          // An extra step is one of the island's own, no harder than the usual ones, and says which usual step it leads up to.
          if (x.more ? extra[x.more - 1] !== x.step || x.i !== x.step.to || x.d > s.d || x.d > .3 : !x.step || steps[x.i] !== x.step || x.d !== s.d) bad.hit(`${l} ${id} gives a step that is not what it says`, eg); } }
      // The puzzle made from a step uses no other way of answering than KV.toolOf says, whichever keys are held.
      [...steps, ...extra].forEach((q, i) => { for (const E of [hold(engine(), needs), hold(engine(), KV.order.map(x => KV.nodes[x].key))]) for (let j = 0; j < 5; j++) { n++; const k = KV.puzzle(q, j / 4, KV.rng(j * 97 + i), E.tools()), ok = NEED[k.type]?.(k); if (ok && !ok.some(t => KV.toolOf(q) === t || E.tools().includes(t))) bad.hit(`${l} ${id} step ${i} makes a ${k.type} puzzle, but no tool is asked for`, `d ${j / 4}`); } }); }
      // Tools only grow: a tool is there exactly when its key is, and law 4 says that keys are never lost by playing.
      const keys = uniq(KV.TOOLS.map(t => KV.toolFrom(t.id)).filter(Boolean)); for (const K of subsets(keys)) { n++; const have = hold(engine(), K).tools(); for (const t of KV.TOOLS) if (have.includes(t.id) !== K.includes(KV.toolFrom(t.id))) fail(`${l}: hold ${K}: the tool ${t.id} is wrong`); }
      say(`${l}: every step position, missed medium, set of levels, belief and set of tools for ${isles} islands`); }
    bad.tell(fail); say(`${n} cases`); };

  // 3. ------------------------------------------------------------------------------------------------------------------------------------
  // The belief p is a real number, so it is not tried value by value. nextStep and answer only ask whether p is above .85 and whether it
  // has reached .93. A right answer never lowers p, and the slowest climb is from .02 with a guess of .5 (Bayes' rule grows with p and
  // shrinks with the guess). So: measure that slowest climb once, and let an opponent choose freely when, at the latest then, each of the
  // two marks is passed. The same with d: only `d > .5` is asked, and the opponent chooses it at every answer. The opponent can do more
  // than any real run of answers, so a bound that holds against him holds for every child. Only the state of this island is read.
  // The keys held are the smallest set that PLAY can open the island with: its needs, and theirs in turn. The law openMeansWinnable below
  // looks at the smaller sets that only a merge can leave behind.
  // On the islands with extra steps help may be open too. What was met how often is left out here: extraHelp in laws-exact.js goes through that.
  const LOW = .85, MID = .8501, HIGH = .93;
  const climb = () => { let t = 0, ok = true; const id = playable()[0], E = engine(), s = () => E.s.n[KV.nodes[id].key]; for (let p = .02; p <= .99; p += .002) for (const g of [0, .03, .1, .25, .4, .5, 1]) { E.s.n = { [KV.nodes[id].key]: rec({ p }) }; E.believe(id, 1, g, true); const q = s().p; if (q < Math.min(p, .99) - 1e-12) ok = false; E.s.n = { [KV.nodes[id].key]: rec({ p }) }; E.believe(id, 1, .5, true); if (s().p > q + 1e-12 && g <= .5) ok = false; }
    E.s.n = { [KV.nodes[id].key]: rec({ p: .02 }) }; while (s().p < HIGH && t < 99) { E.believe(id, 1, .5, true); t++; } return ok ? t : NaN; };
  KV.laws.canWin = ({ say, fail }) => { const Opp = class extends KV.Engine { believe(id) { this.st(id).p = this.next; } write() { } }, bad = tally(); KV.load('sv'); const T = climb(); if (!(T < 40)) return fail(`right answers do not raise the belief steadily to ${HIGH}: ${T}`);
    let most = 0, where = '', states = 0, answers = 0; const done = new Map();
    for (const l of langs()) { KV.load(l); for (const id of playable()) { const { steps, more: extra, needs, above, key } = KV.nodes[id], tools = uniq([...steps, ...extra || []].map(KV.toolOf).filter(Boolean).map(KV.toolFrom)).map(q => KV.nodes[q].key).filter(q => q !== key), first = steps.slice(0, 3), want = uniq(first.map(q => q.b)), some = steps.some(KV.makes);
      for (const S of subsets(tools)) { if (!tools.every(q => S.includes(q) || !above.has(q))) continue;
        // Islands whose steps look the same to the engine behave the same: each kind once.
        const kind = JSON.stringify([...steps, ...extra || []].map(q => { const t = KV.toolOf(q), f = t && KV.nodes[KV.toolFrom(t)].key; return [q.b, q.rep, KV.makes(q), !t || f === key || S.includes(f), ...(extra ? [KV.kindOf(q), q.to, q.free] : [])]; })); if (done.has(kind)) continue; done.set(kind, id);
        const E = hold(engine({}, undefined, Opp), [...needs, ...S]), base = E.s.n, other = key === 'num.more' ? 'log.same' : 'num.more', memo = new Map(), open = new Set();
        // Rows of right and wrong that can still matter when only right answers follow: up to two at the end, and all of them while a helper key may be sent for.
        const short = a => extra ? a : a.filter(x => !x).length < 3 ? a.slice(a.lastIndexOf(0) + 1).slice(-2) : a;
        const worst = (r, run, b, m, p, miss, row, det, n, t, h = 0) => { const name = [r, run, b, m, p, miss, row.join(''), det, n, t, h].join(); if (memo.has(name)) return memo.get(name); if (open.has(name)) return Infinity; open.add(name); states++; let top = 0;
          for (const d of [.3, .9]) for (const to of t + 1 >= T ? [HIGH] : [LOW, MID, HIGH].filter(x => x >= p)) { answers++; E.next = to; E.s.n = { ...base }; const s = E.s.n[key] = rec({ r, run, b, m, p, missRep: miss || null, rec: [...row], n, d, ...(h ? { h: 1, hr: h - 1 } : {}) }); E.s.detour = det ? { from: id, to: other, left: 2 } : null;
            const { step, i, more } = E.nextStep(id), ev = E.answer(id, { ok: 1, guess: .5, b: step.b, rep: step.rep, i, more }), eg = () => `${l} ${id}, tools [${S}]: r ${r}, run ${run}, levels ${b}, made ${m}, p ${p}, missed ${miss || 'nothing'}, last answers [${row}]${h ? ', help open' : ''}, then right on ${more ? 'extra step ' + more : 'step ' + i}`;
            // What is shown can only be what was just done. Together with law 4 (a wrong answer adds nothing) this holds from the first answer on.
            if (s.b & ~(b | 1 << step.b - 1) || s.m && !m && (more || !KV.makes(step)) || s.n !== n + 1) bad.hit('something counts as shown that was not', eg);
            if (s.k === 2 !== !!ev.key || s.k === 1) bad.hit('the key and the message about it differ', eg);
            if (s.k === 2) { if (s.n < 4 || want.some(q => !(s.b >> q - 1 & 1)) || some && !s.m || to < HIGH || more) bad.hit('gold is given too early', eg); top = Math.max(top, 1); continue; }
            top = Math.max(top, 1 + worst(s.r, Math.min(2, s.run), s.b, s.m || 0, to, '', short(s.rec), E.s.detour ? 1 : 0, Math.min(4, s.n), Math.min(T, t + 1), s.h ? 1 + (s.hr || 0) : 0)); }
          open.delete(name); memo.set(name, top); return top; };
        // Can play alone, right and wrong in any order from a new island, reach a state from which gold is out of reach? The opponent also chooses the last answers.
        let played = null; const byPlay = () => { const seen = new Set(), todo = [[0, 0, 0, 0, '', 0]]; while (todo.length) { const [r, run, b, m, miss, h] = todo.pop(), name = [r, run, b, m, miss, h].join(); if (seen.has(name)) continue; seen.add(name); if ([LOW, MID, HIGH].some(p => worst(r, run, b, m, p, miss, [], 0, 0, 0, h) === Infinity)) return true;
          for (const p of [LOW, MID]) for (const d of [.3, .9]) for (const row of [[], [0], [0, 0, 0]]) for (const ok of [0, 1]) { E.next = LOW; E.s.n = { ...base }; E.s.detour = null; const s = E.s.n[key] = rec({ r, run, b, m, p, missRep: miss || null, rec: [...row], d, ...(h ? { h: 1, hr: h - 1 } : {}) }); reply(E, id, ok, .5); if (s.k < 2) todo.push([s.r, Math.min(2, s.run), s.b, s.m || 0, s.missRep || '', s.h ? 1 + (s.hr || 0) : 0]); } } return false; };
        // Every start. A miss sets run to 0 and a right answer forgets the miss, so those two go together. The number of answers so far starts
        // at 0, the slowest case, because it only decides whether gold may be given already. Levels: the ones that are asked for, one more, and none.
        for (let r = 0; r < steps.length; r++) for (const B of subsets(want)) for (let m = 0; m < 2; m++) for (const p of [LOW, MID, HIGH]) { const b = B.reduce((x, q) => x | 1 << q - 1, 0);
          for (const miss of ['', ...uniq(steps.map(q => q.rep))]) for (const run of miss ? [0] : [0, 1, 2]) for (const row of miss ? [[], [0], [0, 0, 0], [0, 0, 0, 0, 0]] : [[], [1], [1, 1], [0, 0, 0, 1], [0, 0, 0, 1, 1]]) for (const det of row.length > 2 ? [0, 1] : [0]) for (const h of extra ? [0, 1, 2] : [0]) {
            const w = worst(r, run, b, m, p, miss, row, det, 0, 0, h); if (w > most && w < Infinity) { most = w; where = `${l} ${id}`; } if (w === Infinity) bad.hit(`${l} ${id} can never be won once a level was left out below r (${(played ??= byPlay()) ? 'play alone leads there' : 'play alone never leads there'})`, `tools [${S}], r ${r}, levels ${b}, made ${m}, p ${p}, missed ${miss || 'nothing'}${h ? ', help open' : ''}`); } } } } }
    // The same with the real belief, so that the opponent and the engine are known to speak of the same thing.
    let real = 0, runs = 0; for (const l of langs()) { KV.load(l); for (const id of playable()) { const { steps, more, above, key } = KV.nodes[id]; for (const h of more ? [0, 1] : [0]) for (let r = 0; r < steps.length; r++) for (const miss of [null, ...REPS]) for (const p of [.02, .5, .86, .99]) for (const g of [.03, .5]) for (const d of [0, 1]) { const E = hold(engine(), above.keys()), s = E.s.n[key] = rec({ r, missRep: miss, p, d, b: steps.slice(0, r).reduce((x, q) => x | 1 << q.b - 1, 0), rec: miss ? [0, 0, 0, 0, 0] : [], ...(h ? { h } : {}) }); let n = 0; while (s.k < 2 && n < 60) { reply(E, id, 1, g); n++; } runs++; real = Math.max(real, n); if (n > most) bad.hit('the real engine needs more answers than the bound', `${l} ${id} r ${r} p ${p} guess ${g}: ${n}`); } } }
    bad.tell(fail); say(`${done.size} kinds of island (steps and usable tools) in ${langs().length} languages, ${states} states, ${answers} answers: gold after at most ${most} right answers in a row (${where}), whatever happened before${bad.by.size ? ', except from the states named as broken' : ''}; the belief is there after ${T}`);
    say(`${runs} runs with the real belief from states as play leaves them: at most ${real} answers. Gold never without the levels of the first three steps, a making step where there is one, and four answers`); };

  // An island opens when its own needs are held. By play their needs are held too, but not always after a merge: one device starts an
  // archipelago over, and the other, which has not heard of it, wins a key there afterwards. That key stays, those beneath it go.
  // So: for every island, exactly its needs are won after the restart. Can it be won with what is left?
  KV.laws.openMeansWinnable = ({ say, fail }) => { let n = 0, shut = 0; const stuck = [], shy = [], G = KV.Engine;
    for (const l of langs()) { KV.load(l); const all = playable(), keys = uniq(all.map(id => KV.nodes[id].key)); for (const id of all) { const { needs, key, pack: { id: P } } = KV.nodes[id], own = needs.filter(q => KV.nodes[q].pack.id === P); if (!own.length) continue; n++;
      const start = engine({ placed: true }).s; for (const q of keys) { start.n[q] = rec({ k: 2, p: .95, n: 5, b: 63, m: 1 }); start.log.push([T0, q, 0, 1, '', 'k']); } const A = new G(clone(start), () => T0 + 1000), B = new G(clone(start), () => T0 + 2000); A.restart(P); for (const q of own) B.write(q, { ok: 1 }, 'k');
      const E = new G(G.merge(A.s, B.s), () => T0 + 3000); if (E.hasKey(id) || own.some(q => !E.hasKey(q))) { fail(`${l} ${id}: the merge did not give the state that was meant`); continue; } if (!E.isOpen(id)) { shut++; continue; }
      let c = 0, lights = 0; for (; c < 60 && E.st(id).k < 2; c++) { if (E.recommend()[0].id === id) lights++; reply(E, id, 1, .3); } if (E.st(id).k < 2) stuck.push([l, id, own, lights, P]);
      // And a key that was won there after the restart, without the one that gives its way of answering.
      const F = new G(clone(start), () => T0 + 2000); F.write(id, { ok: 1 }, 'k'); const H = new G(G.merge(A.s, F.s), () => T0 + 3000), { step } = H.nextStep(id); if (!H.canUse(id, step)) shy.push([l, id, KV.toolOf(step)]); } }
    say(`${n} islands with needs in their own archipelago, where exactly its needs are held after a merge${shut ? `; ${shut} of them stay closed` : ''}`);
    if (stuck.length) fail(`an open island cannot be won: ${stuck.length} cases (${stuck.map(x => x[0] + ' ' + x[1]).join(', ')}). Shortest: both devices hold all keys in ${stuck[0][0]}; A restarts ${stuck[0][4]}; B, not having heard, wins ${stuck[0][2]}; merge; 60 right answers on ${stuck[0][1]} give no gold, and the lights led there ${stuck[0][3]} times of 60`);
    // Whoever holds a key has used its way of answering, so that counts as earned here, although the key that gives it was cleared.
    if (shy.length) say(`not counted as a breach: ${shy.map(x => `${x[0]} ${x[1]} asks for ${x[2]}`).join(', ')} when it was won on one device after the other had started over`); };

  // 4. ------------------------------------------------------------------------------------------------------------------------------------
  // First one single answer, from every kind of state: if no answer can take a key, no row of answers can (induction). Then helper keys.
  // Then every sequence up to a stated length in a small world with two archipelagos and a key with two places, with days that pass.
  KV.laws.neverLost = ({ say, fail }) => { let one = 0, helps = 0, ends = 0, long = 0; const bad = tally();
    for (const l of langs()) { KV.load(l); const all = playable(), keys = uniq(all.map(id => KV.nodes[id].key));
      for (const id of all) { const n = KV.nodes[id], { key, steps, more } = n, HELP = more ? [{}, { h: 1 }] : [{}], near = [...n.above.keys()], other = keys.find(q => q !== key);
        for (const lv of [1, 2]) { const E = hold(engine(), keys, lv);
          for (const help of HELP) for (const k of [0, 1, 2]) for (const ok of [0, 1]) for (const p of [.02, .9, .99]) for (const row of [[], [0, 0, 0], [0, 0, 0, 0, 0], [1, 1, 1, 1]]) for (const due of k === 2 ? [T0 - 1, T0 + 1] : [0]) for (const det of [null, { from: id, to: other, left: 1 }, { from: other, to: id, left: 1 }]) { one++; E.s.log = []; E.s.detour = det && { ...det };
            const s = E.s.n[key] = rec({ k, p, b: 63, m: 1, n: 9, rec: [...row], due, iv: 3, r: 1, ...help }), ev = reply(E, id, ok, .3), eg = () => `${l} ${id} had ${['no key', 'silver', 'gold'][k]}, p ${p}, last answers [${row}], ${ok ? 'right' : 'wrong'}, helper ${JSON.stringify(det)}${help.h ? ', help open' : ''}`;
            for (const q of keys) if (q !== key && E.s.n[q].k !== lv) bad.hit('an answer changes the key of another island', eg); if (s.k !== k && !(s.k === 2 && ok)) bad.hit('an answer takes a key away or gives one for a mistake', eg); if (s.b !== 63 || !s.m) bad.hit('an answer takes away what was shown', eg);
            E.s.n[key] = rec({ k, p, rec: [...row], due, ...help }); E.s.detour = det && { ...det }; if (!ok) { reply(E, id, 0, .3); if (E.s.n[key].b || E.s.n[key].m) bad.hit('a mistake counts as shown', eg); } if (keys.some(q => E.s.n[q].k !== (q === key ? E.s.n[key].k : lv))) bad.hit('an answer changes the key of another island', eg); } }
        // Struggling: whichever idea underneath is the weakest or was pointed at, the helper key lies on an island that is open.
        // Where there are extra steps, a helper key is sent for when a usual step points at the same idea again, or when a third extra step is missed. Until then help opens and nobody is sent away.
        for (const lv of [1, 2]) for (const weak of near.length ? near : [null]) for (const way of more ? ['pointed', 'helped', 'help first'] : ['']) { helps++; const E = hold(engine(), near, lv); if (weak) Object.assign(E.s.n[weak], { p: .02 }); E.s.n[key] = rec({ rec: [0, 0, 0], n: 3, why: weak ? { [weak]: 3 } : {}, ...(way === 'helped' ? { h: 1, hm: 2, rec: [1, 0, 0] } : {}) }); const ev = reply(E, id, 0, .3, way === 'pointed' && { why: weak }), to = E.s.detour?.to;
          if (way === 'help first') { if (to || 'detour' in ev || !E.s.n[key].h) bad.hit('somebody is sent away before the extra steps were tried', `${l} ${id} with weak ${weak}: ${JSON.stringify(E.s.detour)}`); continue; }
          if (weak ? !to || ev.detour !== to || !E.isOpen(to) || !near.includes(KV.nodes[to].key) || E.s.detour.from !== id || E.recommend()[0].id !== to : to) bad.hit('a detour leads nowhere', `${l} ${id} with weak ${weak}: ${JSON.stringify(E.s.detour)}`); }
        // And from the worst state of the helper island right answers end the detour and lead back.
        for (let r = 0; r < steps.length; r++) for (const miss of REPS) for (const d of [0, 1]) for (const k of [1, 2]) for (const help of HELP) { ends++; const E = hold(engine(), keys, 1), from = [...n.below.keys()].find(q => !KV.nodes[q].outline) || other; E.s.n[key] = rec({ k, r, d, p: .02, missRep: miss, rec: [0, 0, 0, 0, 0], ...help }); E.s.n[KV.nodes[from].key].k = 0; E.s.detour = { from, to: id, left: 2 }; let c = 0, ev; while (E.s.detour && c < 60) { ev = reply(E, id, 1, .5); c++; } long = Math.max(long, c); if (E.s.detour || ev.back !== from) bad.hit('a detour does not end', `${l} from ${from} to ${id}, r ${r}, missed ${miss}`); }
        // A key that is due is practised where one can go, even with no other keys than the way there needed.
        const E = hold(engine(), [...near, key], 2); if (E.status(E.where(id)) === 'locked' || !E.isOpen(E.where(id))) bad.hit('a held key has no open place', `${l} ${id}`); } }
    say(`${one} single answers on every island in every language: no key is lost or lowered, so none is by any row of answers`); say(`${helps} detours started, all to an open island underneath; ${ends} worst states of a helper island: right answers end the detour after at most ${long}`);
    tiny(load => { const errs = load([pack('u', [isle('a', []), isle('b', ['a'])]), pack('v', [isle('c', ['a']), isle('b2', ['c'], { key: 'b' })])]); if (errs.length) fail(errs[0]); const DEPTH = 4, K = ['a', 'b', 'c'], seen = new Set(); let level = [], states = 0, tried = 0;
      const KIND = [['new', { }], ['struggling', { p: .3, n: 3, rec: [0, 0, 0] }], ['silver, nearly gold', { k: 1, p: .95, n: 4, b: 63, m: 1, rec: [1, 1] }], ['gold, due', { k: 2, p: .95, n: 9, b: 63, m: 1, r: 1, due: T0 - 1, rec: [1, 1] }]];
      const open = (n, id) => KV.nodes[id].needs.every(q => n[q]?.k) || !!n[KV.nodes[id].key]?.k; // a held key keeps its gate open, as in the world
      for (const x of KIND) for (const y of KIND) for (const z of KIND) { const n = { a: rec(x[1]), b: rec(y[1]), c: rec(z[1]) }; if ((n.b.k || n.c.k) && !n.a.k) continue; level.push({ n, detour: null, now: T0, path: `a ${x[0]}, b ${y[0]}, c ${z[0]}` }); }
      for (let depth = 0; depth <= DEPTH; depth++) { const next = []; for (const S of level) { states++; const E = engine({ n: clone(S.n), detour: S.detour && { ...S.detour }, placed: true }, () => S.now), left = K.some(q => !E.s.n[q].k), list = E.recommend(), d = E.s.detour, eg = S.path;
          if (left && !list.some(r => !S.n[KV.nodes[r.id].key].k && KV.nodes[r.id].needs.every(q => S.n[q].k) || r.why === 'dust')) bad.hit('keys are left and nothing new is offered', eg); for (const r of list) if (!open(S.n, r.id)) bad.hit('a closed island is recommended', `${eg}: ${r.id} (${r.why})`);
          if (d && (!E.isOpen(d.to) || E.st(d.from).k === 2 && !E.dusty(d.from))) bad.hit('a detour without use', `${eg}: ${JSON.stringify(d)}`); if (depth === DEPTH) continue;
          for (const ev of ['day', ...KV.order.filter(id => open(S.n, id)).flatMap(id => [id + ' right', id + ' wrong'])]) { tried++; const [id, how] = ev.split(' '), F = engine({ n: clone(S.n), detour: S.detour && { ...S.detour }, placed: true }, () => S.now); if (E.questPlan(how ? id : 'a').some(q => !open(S.n, q))) bad.hit('a closed island is mixed into a quest', `${eg}, quest ${id}`); if (how) reply(F, id, how === 'right' ? 1 : 0, .25);
            const path = `${S.path}; ${ev}`, N = { n: F.s.n, detour: F.s.detour, now: S.now + (how ? 0 : 2 * DAY), path }; for (const q of K) if (N.n[q].k < S.n[q].k) bad.hit('a key is lost', path); const name = JSON.stringify([N.n, N.detour, N.now]); if (seen.has(name)) continue; seen.add(name); next.push(N); } } level = next; }
      say(`small world with 3 keys on 4 islands: ${tried} events from 36 starts, every sequence of up to ${DEPTH} answers and days, ${states} states: always something new on offer while keys are left, never behind a locked gate`); }); bad.tell(fail); };

  // 5. ------------------------------------------------------------------------------------------------------------------------------------
  // Two devices, one player. Beside each saved game runs a very simple account of what ought to be true, kept without looking at the engine:
  // which keys were won when, which restarts are known, which of them were undone. After every event the engine must agree with it.
  // Events on a device: G gold key, S silver key, W a wrong answer (after three others, so that a detour may start), R restart (an archipelago or *),
  // U undo, P fetch the other device's save and merge it in. A sync in both directions is P on one and then on the other.
  // Only the order of the times matters to the engine, so states that differ only in the times themselves, or in which device is which, are counted once.
  const SMALL = () => [pack('u', [isle('x', []), isle('y', ['x'])]), pack('v', [isle('z', [])])], sort = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : Array.isArray(o) ? o.map(sort) : o, flat = o => JSON.stringify(sort(o));
  const covers = (scope, key) => scope === '*' || KV.nodes[key].pack.id === scope, held = s => { const o = {}; for (const id of Object.keys(s.n).sort()) if (s.n[id].k) o[id] = s.n[id].k; return o; }, str = o => JSON.stringify(o), times = o => ['*', 'u', 'v'].map(k => o?.[k] || 0);
  const view = s => str([held(s), s.log.map(str).sort(), times(s.since), times(s.undone), !!s.placed]);
  const blank = () => ({ s: KV.Engine.fresh({ lang: 'sv', id: 'ptwo', born: T0, ageAt: T0, placed: true }), won: [], all: [], re: {}, un: {}, cut: null });
  // The account of two devices together. A win is gone if a restart came later that covers it and was not undone.
  const union = (a, b) => { const re = { ...a.re, ...b.re }, un = { ...a.un, ...b.un }, alive = same => w => !Object.entries(re).some(([i, [sc, t]]) => !un[i] && covers(sc, w[0]) && (same ? t >= w[2] : t > w[2])), one = l => [...new Map(l.map(w => [str(w), w])).values()].sort((p, q) => p[2] - q[2] || (str(p) < str(q) ? -1 : 1)); return { re, un, won: one([...a.won, ...b.won]).filter(alive()), sure: one([...a.won, ...b.won]).filter(alive(1)), all: one([...a.all, ...b.all]), alive }; };
  const levels = l => { const o = {}; for (const [k, lv] of [...l].sort((p, q) => p[0] < q[0] ? -1 : 1)) o[k] = Math.max(o[k] || 0, lv); return o; };
  const act = (D, ev, from, t, who) => { const [op, x] = [ev[0], ev.slice(1)]; if (op === 'U' && !D.s.before) return null;
    // A key won in the very moment of a restart may go or stay (`sure` leaves it out): there the account follows the engine.
    if (op === 'P') { const s = KV.Engine.merge(D.s, from.s), u = union(D, from); return { s, won: u.won.filter(w => u.sure.includes(w) || held(s)[w[0]] >= w[1]), all: u.all, re: u.re, un: u.un, cut: null }; }
    const E = new KV.Engine(clone(D.s), () => t), N = { ...D, s: E.s };
    if (op === 'R') { E.restart(x === '*' ? null : x); const i = t + who + x; return { ...N, re: { ...D.re, [i]: [x, t] }, won: D.won.filter(w => !covers(x, w[0])), cut: { i, won: D.won } }; }
    if (op === 'U') { E.undoRestart(); return { ...N, un: { ...D.un, [D.cut.i]: 1 }, won: [...new Map([...D.cut.won, ...D.won].map(w => [str(w), w])).values()], cut: null }; }
    const k = E.s.n[x]?.k || 0; if (!E.isOpen(x)) return null;
    if (op === 'G') { if (k === 2) return null; Object.assign(E.st(x), { p: .95, n: 4, b: 63, m: 1, rec: [1, 1] }); E.answer(x, { ok: 1, guess: .3, b: 1, i: 0, rep: 'see' }); if (E.st(x).k !== 2) throw Error('the key was not won'); }
    else if (op === 'S') { if (k) return null; E.st(x).k = 1; E.write(x, { ok: 1 }, 's'); }
    else { E.st(x).rec = [0, 0, 0]; E.answer(x, { ok: 0, guess: .3, b: 1, i: 0, rep: 'see' }); return N; }
    const w = [x, op === 'G' ? 2 : 1, t]; return { ...N, won: [...D.won, w], all: [...D.all, w] }; };
  const rank = str => { const l = str.match(/1[67]\d{11}/g) || [], at = new Map(uniq(l).sort().map((x, i) => [x, 't' + i])); return str.replace(/1[67]\d{11}/g, x => at.get(x)); };
  // Breadth first through all sequences of events. `ties`: an event may also carry the same time as the one before it on another device.
  const explore = (devices, events, depth, check, { ties, extra, all } = {}) => { let level = [{ d: Array.from({ length: devices }, blank), t: T0, path: [], at: Array(devices).fill(0), used: 1 }], states = 0, tried = 0; const seen = new Set();
    for (let i = 0; i <= depth; i++) { const next = []; for (const S of level) { states++; if (check(S.d, () => S.path.join(', ') || 'nothing happened') === false || i === depth) continue;
        // Devices are alike, so a new one is only taken into use in order: A, then B, then C.
        for (let w = 0; w < Math.min(devices, S.used + 1); w++) for (const e of events) for (const from of e === 'P' ? S.d.map((_, j) => j).filter(j => j !== w) : [w]) for (const step of ties && S.path.length && S.at[w] < S.t ? [1000, 0] : [1000]) { const t = S.t + step, N = act(S.d[w], e, S.d[from], t, 'ABC'[w]); if (!N) continue; tried++; const d = [...S.d]; d[w] = N; const at = [...S.at]; at[w] = t; const name = rank(d.map((x, j) => str([x.s, x.won, x.re, x.un, all && x.all, ties && at[j]])).sort().join().replace(/(\d{13})[ABC]/g, ties ? '$&' : '$1') + (ties ? t : '')); if (seen.has(name)) continue; seen.add(name);
          const X = { d, t, at, used: Math.max(S.used, w + 1, from + 1), path: [...S.path, `${'ABC'[w]} ${{ G: 'wins gold ', S: 'wins silver ', W: 'struggles with ', R: 'restarts ', U: 'undoes', P: 'fetches ' + 'ABC'[from] }[e[0]]}${e.slice(1)}${step ? '' : ' at the same moment'}`] }; extra?.(S, X, w, e); next.push(X); } } level = next; } return { states, tried }; };
  const LOST = 'a key that no live restart cleared is lost', BACK = 'a key that a live restart cleared comes back', FAR = 'an undone restart still costs a key on another device', GONE = 'fetching after a restart takes the undo away', OLD = 'history that a live restart cleared comes back';
  // What every pair of devices must satisfy.
  const pair = (bad, ties, opened = new Set()) => ([A, B], eg) => { const M = (a, b) => KV.Engine.merge(a, b), m = M(A.s, B.s), n = M(B.s, A.s), u = union(A, B), got = held(m), most = levels(u.won), least = levels(u.sure), v = view(m); let ok = true; const hit = (w, e) => { bad.hit(w, e); ok = false; };
    if (v !== view(n)) hit('merge(a, b) and merge(b, a) differ', () => `${eg()}: ${v} or ${view(n)}`);
    for (const k of uniq([...Object.keys(got), ...Object.keys(most)])) { const g = got[k] || 0, e = () => `${eg()}; merged: ${str(got)}, expected ${str(most)}`; if (g < ((ties ? least : most)[k] || 0)) hit(LOST, e); if (g > (most[k] || 0)) hit(BACK, e); }
    if (!ties) for (const D of [A, B]) if (str(held(D.s)) !== str(levels(D.won))) hit('a device holds other keys than were won on it', () => `${eg()}: ${str(held(D.s))}, expected ${str(levels(D.won))}`);
    // History: every row of both sides, except what a restart that the other side has not undone took away.
    if (ok && !ties) { const rows = uniq([...A.s.log, ...B.s.log].filter(r => u.alive()([r[1], 0, r[0]])).map(str)).sort(); const have = new Set(m.log.map(str)); if (rows.some(x => !have.has(x))) hit('history is lost', eg); if (have.size > rows.length) hit(OLD, eg); if (m.log.some((r, i, l) => i && l[i - 1][0] > r[0])) hit('history is out of order', eg); }
    for (const [w, x] of [['with itself', M(m, m)], ['with a', M(m, A.s)], ['with b', M(m, B.s)], ['a with it', M(A.s, m)], ['b with it', M(B.s, m)]]) if (view(x) !== v) hit(`merging again ${w} changes something`, () => `${eg()}: ${v} becomes ${view(x)}`);
    const d = m.detour; if (d && (m.n[KV.nodes[d.from].key]?.k === 2 || !KV.nodes[d.to].needs.every(q => m.n[q]?.k))) hit('a merged detour has no use', eg);
    for (const s of [A.s, B.s, m]) { const name = str(s); if (opened.has(name)) continue; opened.add(name); const o = KV.Engine.open(clone(s)); if (!o || flat(clone(s)) !== flat(o) || flat(new KV.Engine(clone(o)).s) !== flat(o)) hit('saving and opening changes a game', eg); }
    return ok; };
  // One search serves several laws; it is made again when the engine is another one.
  let made = {}; const once = (name, f) => { const m = made[name]; if (m?.E === KV.Engine) return m.r; const r = f(); made[name] = { E: KV.Engine, r }; return r; };
  const WIDE = 4, NARROW = 5, two = () => once('two', () => { const bad = tally(), n = []; tiny(load => { load(SMALL()); n.push(explore(2, ['Gx', 'Sx', 'Wx', 'Gy', 'Wy', 'Gz', 'Ru', 'Rv', 'R*', 'U', 'P'], WIDE, pair(bad))); n.push(explore(2, ['Gx', 'Ru', 'R*', 'U', 'P'], NARROW, pair(bad))); }); return { bad, n }; });
  const covered = ({ n: [w, m] }) => `two devices, islands x and y (needs x) in one archipelago and z in another: every sequence of up to ${WIDE} events of 11 kinds (${w.states} different states, ${w.tried} events) and of up to ${NARROW} events around x alone (${m.states} states, ${m.tried} events)`;
  KV.laws.merge = ({ say, fail }) => { const r = two(); say(covered(r)); say('in every state: the order of the two does not matter, merging again changes nothing, keys and history on either side are kept, saving and opening changes nothing'); r.bad.tell(fail, [...r.bad.by.keys()].filter(k => ![BACK, OLD].includes(k))); };
  // A state that breaks this law is not followed further, so what is counted here is where it starts.
  KV.laws.restartHolds = ({ say, fail }) => { const r = two(); say(`${covered(r)}${r.bad.by.has(BACK) ? '' : ': what a restart cleared and nobody undid stays away'}`); r.bad.tell(fail, [BACK, OLD]); };
  // With a third copy: (a+b)+c, a+(b+c) and (a+c)+b.
  KV.laws.grouping = ({ say, fail }) => { const bad = tally(), M = (a, b) => KV.Engine.merge(a, b); tiny(load => { load(SMALL()); const same = why => (d, eg) => { const [a, b, c] = d.map(x => x.s), v = [M(M(a, b), c), M(a, M(b, c)), M(M(a, c), b)].map(view); if (uniq(v).length > 1) { bad.hit(why, () => `${eg()}; keys: ${[M(M(a, b), c), M(a, M(b, c)), M(M(a, c), b)].map((s, i) => ['(A+B)+C', 'A+(B+C)', '(A+C)+B'][i] + ' ' + str(held(s))).join(', ')}`); return false; } };
    const p = explore(3, ['Gx', 'Sx', 'Gz', 'Ru', 'R*', 'P'], 4, same('without any undo the grouping matters')), q = explore(3, ['Gx', 'Ru', 'U', 'P'], 5, same('after an undo the grouping matters')); say(`three devices: ${p.states} states of up to 4 events without undo, ${q.states} states of up to 5 events with undo`); }); bad.tell(fail); };
  // Two devices can stamp the same millisecond. Whether a key won in the very moment of a restart counts may be decided either way, but both sides must decide alike.
  KV.laws.sameClock = ({ say, fail }) => { const bad = tally(); tiny(load => { load(SMALL()); const n = explore(2, ['Gx', 'Sx', 'Gz', 'Ru', 'R*', 'U', 'P'], 4, pair(bad, 1), { ties: 1 }); say(`every sequence of up to 4 events where an event may carry the same time as the one before it on the other device: ${n.states} states`); }); bad.tell(fail); };

  // 6. ------------------------------------------------------------------------------------------------------------------------------------
  // On one device: whatever was done before a restart, and whatever is done after it, an undo gives back all of the first and keeps all of the second.
  KV.laws.undo = ({ say, fail }) => { const bad = tally(), PLAY = ['Gx', 'Sx', 'Wx', 'Gy', 'Wy', 'Gz', 'Wz'], AFTER = 3; let n = 0; tiny(load => { load(SMALL());
    const grow = (from, depth, evs) => { let all = [from], level = [from]; const seen = new Set(); for (let i = 0; i < depth; i++) { const next = []; for (const S of level) for (const e of evs) { const D = act(S.D, e, null, S.t + 1000, 'A'); if (!D) continue; const k = rank(str(D.s)); if (seen.has(k)) continue; seen.add(k); next.push({ D, t: S.t + 1000, path: [...S.path, e] }); } all = all.concat(next); level = next; } return all; };
    const outside = (s, sc) => flat([Object.fromEntries(Object.entries(s.n).filter(([id]) => !covers(sc, id))), s.log.filter(r => !covers(sc, r[1]))]), bare = s => { const { since, undone, before, ...o } = s; o.n = Object.fromEntries(Object.entries(o.n).filter(([, x]) => x.k || x.n)); return flat(o); };
    for (const S of grow({ D: blank(), t: T0, path: [] }, 4, [...PLAY, 'Ru', 'U'])) { S.D.s.shells = { x: 3, z: 1 }; S.D.s.lv = { u: 6 }; for (const sc of ['u', 'v', '*']) { const R = act(S.D, 'R' + sc, null, S.t + 1000, 'A'), a = S.D.s, r = R.s, eg0 = `${S.path.join(', ')}, R${sc}`;
      if (Object.keys(r.n).some(id => covers(sc, id) && (r.n[id].k || r.n[id].n)) || r.log.some(x => covers(sc, x[1])) || outside(a, sc) !== outside(r, sc) || r.detour || sc === '*' && (r.placed || r.lv || Object.keys(r.shells).length)) bad.hit('a restart clears too little or too much', eg0);
      for (const Q of grow({ D: R, t: S.t + 1000, path: [] }, S.path.length > 2 ? 1 : S.path.length > 1 ? 2 : AFTER, PLAY)) { n++; const c = Q.D.s, u = act(Q.D, 'U', null, Q.t + 1000, 'A').s, eg = `${eg0}, ${[...Q.path, 'U'].join(', ')}`, want = {};
        for (const s of [a, c]) for (const id in held(s)) want[id] = Math.max(want[id] || 0, s.n[id].k); if (flat(held(u)) !== flat(want)) bad.hit('an undo does not give back all keys', () => `${eg}: ${str(held(u))}, expected ${flat(want)}`);
        if (flat(uniq([...a.log, ...c.log].map(str)).sort()) !== flat(u.log.map(str).sort())) bad.hit('an undo loses history', eg); for (const s of [a, c]) for (const id in s.n) if (s.n[id].b & ~u.n[id].b || s.n[id].m && !u.n[id].m) bad.hit('an undo forgets what was shown', eg);
        if (u.shells.x !== 3 || u.shells.z !== 1 || !u.placed || u.before) bad.hit('shells or the starting place are not back', eg); if (u.detour && (held(u)[KV.nodes[u.detour.from].key] === 2 && !(u.n[KV.nodes[u.detour.from].key].g > 2) || !KV.nodes[u.detour.to].needs.every(q => u.n[q]?.k))) bad.hit('an undo brings a detour without use', eg);
        if (!Q.path.length && bare(a) !== bare(u)) bad.hit('restart and undo at once is not the same as nothing', () => `${eg}: ${bare(a)} becomes ${bare(u)}`); const E = new KV.Engine(clone(u), () => Q.t); E.undoRestart(); if (flat(E.s) !== flat(u)) bad.hit('a second undo changes something', eg); } } } });
    bad.tell(fail); say(`one device: ${n} stories of up to 4 events, a restart of u, v or everything, up to ${AFTER} events (3 before a restart: 1, 2 before: 2) and an undo${bad.by.size ? '' : ': everything held before comes back, and what was won since stays'}`); };
  // "You can undo this here", says the page for grown-ups; and tests.html: "an undone restart takes nothing from the other side". Also when the devices met in between.
  KV.laws.undoReaches = ({ say, fail }) => { const bad = tally(), DEPTH = 5; let n; tiny(load => { load(SMALL());
    // What ought to be there: every key ever won anywhere, except what a restart cleared that nobody has undone.
    const check = ([A, B], eg) => { const u = union(A, B), got = held(KV.Engine.merge(A.s, B.s)), ideal = levels(u.all.filter(u.alive())), had = levels(u.won); for (const k in ideal) if ((got[k] || 0) < ideal[k] && !(had[k] >= ideal[k])) bad.hit(FAR, () => `${eg()}; merged: ${str(got)}, but no restart that covers ${k} is in force`); };
    const extra = (S, X, w, e) => { const c = S.d[w].cut; if (e === 'P' && S.d[w].s.before && !X.d[w].s.before && c.won.some(x => !X.d[w].won.some(y => str(x) === str(y)))) bad.hit(GONE, X.path.join(', ')); };
    n = explore(2, ['Gx', 'Ru', 'U', 'P'], DEPTH, check, { extra, all: 1 }); }); bad.tell(fail); say(`two devices, every sequence of up to ${DEPTH} events (gold for x, restart, undo, fetch): ${n.states} states: an undo should reach as far as the restart did`); };
})();
