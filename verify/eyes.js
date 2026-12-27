// What a learner can see and hear of a puzzle, and nothing more. The verifiers in this folder solve puzzles from this alone and never
// get the answer key, so that they do not share the mistakes of whoever wrote the puzzle.
// It is a list of what is let through, not of what is held back: a new field stays hidden until somebody adds it here.
'use strict';
(() => {
  // For each kind of picture: what visuals.js really draws. (`hide` covers some things with a cloak: how many is not seen.)
  const DRAWN = { text: ['s', 'alt'], word: ['s'], pic: ['id', 'z'], emoji: ['s'], gap: [], ear: [], yes: [], no: [], blob: ['c'], shape: ['k', 'c', 'r', 'big'], claps: ['n'], eq: ['p'], row: ['items'],
    groups: ['g', 'op', 'item', 'bag'], hide: ['a', 'item'], scene: ['a', 'b', 'r'], heap: [], gear: ['do'], dots: ['n', 'item', 'arr', 'room', 'plus', 'cross', 'split'] };
  const vis = v => { if (!v) return null; if (!DRAWN[v.t]) throw Error('verify/eyes.js does not know the picture "' + v.t + '"'); const o = { t: v.t }; for (const f of DRAWN[v.t]) if (v[f] !== undefined) o[f] = f === 'items' ? v[f].map(vis) : v[f]; return o; };
  const heard = say => Array.isArray(say) ? say.map(p => ({ s: p.s, ...(p.lang || p.l ? { lang: p.lang || p.l } : {}) })) : [{ s: say }];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), SEE = {
    pick: k => ({ options: k.opts.map(o => ({ v: vis(o.v), ...(k.names && (o.say || o.v.t === 'pic') ? { says: o.say || KV.sg(o.v.id) } : {}) })) }),
    give: k => ({ item: k.item, pool: k.pool, baskets: k.baskets.map(b => b.has || 0) }),
    build: k => ({ slots: k.slots.length, ...(k.start ? { laid: k.start } : {}), ...(k.names ? { names: k.tiles.map(v => KV.sg(v.id)) } : {}), tiles: k.tiles.map(vis), again: !!(k.reuse || k.free && !k.once) }),
    sort: k => ({ bins: k.bins.map(vis), items: k.items.map(i => ({ v: vis(i.v), ...(i.say ? { says: i.say } : {}) })) }),
    path: k => ({ w: k.w, h: k.h, walls: [...k.walls], start: k.start, goal: k.goal, plan: k.pre || '', max: k.max }),
    line: k => ({ from: k.lo, to: k.hi }), clap: () => ({}), type: k => ({ pad: k.pad }),
    pairs: k => ({ cards: mix(k).map(o => ({ v: vis(o.v), ...(o.say ? { says: o.say } : {}) })) }), trace: k => ({ glyph: k.glyph }), spot: k => ({ who: k.who, on: k.on, places: [...k.places] }),
    // Where things lie: x and y are the middle in percent of the field, s how wide in percent of its width. A tall picture is seen through a window; from 0 it stands at the top at the start, from 1 at the bottom.
    aim: k => ({ by: k.how === 'over' ? 'moving the arrow there' : 'pressing', dark: !!k.night, things: lie(k.things) }), drag: k => ({ things: lie(k.things), goals: lie(k.goals), button: !!k.open }), scroll: k => ({ windows: k.tall, from: k.from, things: lie(k.things) }),
  };
  const lie = l => l.map(o => ({ v: vis(o.v), x: o.x, y: o.y, s: o.s }));
  // Pairs are laid out in an order that says nothing, but is the same each time.
  const mix = k => { const all = k.pairs.flatMap((p, i) => p.map(o => ({ ...o, i }))), key = o => { let h = 7; for (const c of JSON.stringify(vis(o.v)) + o.i) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; }; return all.sort((a, b) => key(a) - key(b)); };

  // A solver looks at one puzzle and answers it, or returns null when it is not its kind: KV.solvers.push((seen, lang, name) => ({ a: [0] })).
  // name('groda') gives { sg, pl, def, art }: what the thing is called. { unsure: 'why' } when no answer, or no single one, can be defended.
  KV.solvers = []; KV.laws = {};

  KV.Eyes = {
    see: k => JSON.parse(JSON.stringify({ type: k.type, heard: heard(k.say), show: vis(k.show), ...SEE[k.type](k) })),
    // Answers, by type. pick: every option that could be defended, [0] or [0, 2]. give: how many end up in each basket. build: the tile in each slot.
    // spot: the name of the place, 'on'. sort: the bin for each item. path: '0' right, '1' down, '2' left, '3' up. line, clap: a number. type: a string. pairs: [[0, 3], [1, 2]].
    // aim: the things that are touched, [0, 2]. drag: the goal for each thing, null for one that stays; with a button and no goals 0 for whatever is dragged out. scroll: the things that are pressed, in that order.
    // True if the game would accept it at once. For pick the answer must also be the only one that can be defended.
    accepts(k, a) {
      if (k.type === 'pick') return a.length === 1 && !!k.opts[a[0]]?.ok && k.opts.filter(o => o.ok).length === 1;
      if (k.type === 'give') return k.baskets.every((b, i) => a[i] === b.want) && a.reduce((s, n, i) => s + n - (k.baskets[i].has || 0), 0) <= k.pool;
      if (k.type === 'build') return a.length === k.slots.length && (k.reuse || k.free && !k.once || new Set(a).size === a.length) && !!(k.free ? k.check(a) : a.every((i, j) => same(k.tiles[i], k.slots[j])));
      if (k.type === 'sort') return a.length === k.items.length && a.every((b, i) => b === k.items[i].bin);
      if (k.type === 'spot') return k.places.includes(a) && (!k.want || a === k.want);
      if (k.type === 'line') return a === k.want; if (k.type === 'clap') return a === k.n; if (k.type === 'type') return String(a) === k.want;
      if (k.type === 'pairs') { const m = mix(k); return a.length === k.pairs.length && new Set(a.flat()).size === m.length && a.every(([x, y]) => m[x].i === m[y].i); }
      if (k.type === 'path') { const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let p = [...k.start]; for (const c of String(a).slice(0, k.max)) { p = [p[0] + D[c][0], p[1] + D[c][1]]; if (p[0] < 0 || p[1] < 0 || p[0] >= k.w || p[1] >= k.h || k.walls.includes(p + '')) return false; if (same(p, k.goal)) return true; } return false; }
      const all = (l, f) => a.length === l.length && l.every(f);
      if (k.type === 'aim') return new Set(a).size === a.length && k.things.every((o, i) => a.includes(i) === !!o.want);
      if (k.type === 'drag') return k.open ? a.length === k.things.length && a.filter(g => g !== null).length >= k.open : all(k.things, (o, i) => a[i] === (o.to ?? null));
      if (k.type === 'scroll') return same(a, k.order);
      return null;
    },
    // Every step of every island that can be played, made many times: the same puzzles each time it is run.
    *all(lang, times) { KV.load(lang); const tools = KV.TOOLS.map(t => t.id); for (const id of KV.order) { const n = KV.nodes[id]; if (n.outline) continue; const S = [...n.steps, ...n.more || []]; for (let i = 0; i < S.length; i++) for (let j = 0; j < times; j++) yield { id, i, j, k: KV.puzzle(S[i], times < 2 ? .5 : j / (times - 1), KV.rng(1009 * j + 31 * i + id.length * 7 + 1), tools) }; } },
  };
})();
