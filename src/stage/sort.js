// Sorting on the stage: the host throws out one thing at a time. It lands on a stump and waits to be put in one of two or three toy chests. The open lid of a chest shows
// what belongs there. Press a chest, or carry the thing there; what is already sorted stays in sight.
'use strict';
(() => {
  const { Look, Solid, Stage: { dots, face, hung } } = KV, WOOD = '#cf9a5c';

  KV.Stage.kinds.sort = {
    can: k => k.bins.every(v => Look.can(v)) && k.items.every(o => Look.can(o.v)),
    play(K, k, box, api) { const { Sound: S, World: W } = KV, { wide, TOP } = K, N = k.bins.length, mid = wide && N === 2; // room for the stump between two chests; otherwise it stands in front of them
      const cw = mid ? 2.3 : wide ? 2.15 : N === 2 ? 2.08 : 1.46, D = mid ? 1.3 : 1.15, H = .4, LH = wide ? 1.2 : 1.16, bu = j => mid ? (j ? 1 : -1) * 2.02 : (j - (N - 1) / 2) * (cw + .14), bv = mid ? -.35 : wide ? .35 : -.5, stand = mid ? [0, -1, TOP + .42] : [0, bv - D / 2 - (wide ? 1.12 : 1.4), TOP + .3];
      const signs = k.bins.map(v => hung(Look.of(v))), fit = l => Math.min((cw - .34) / l.w, l.kind === 'thing' ? LH / l.h : (LH - .24) / (dots(l) ? l.d : l.h * (/^t/.test(l.parts[0].key) ? .82 : 1)) /* a line of letters has air above and below */, dots(l) ? .9 : 1.5), size = Math.min(...signs.map(fit)), deep = Math.max(.2, ...signs.map(l => l.kind === 'thing' ? l.d * size * .8 : 0)), pale = signs.some(l => l.parts.some(p => /white/.test(p.key)));
      K.half = wide ? 3.35 : 2.35; K.near = mid ? 2.3 : wide ? 2.75 : 3.3; K.zoom = mid ? .76 : .86; const back = bv + D / 2 + deep + .3, near = mid ? -1.75 : stand[1] - .72; K.table(wide ? 6.7 : 4.5, back, near);

      // A chest: its floor, four boards, a ledge behind for the sign and the open lid.
      const chest = l => { const wood = (key, w, h, d, o) => Look.part(`${key}${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)}`, () => Solid.board(w, h, d, { r: .1, col: WOOD, wood: .05, ...o })), z0 = D / 2, zb = -D / 2 - deep, tilt = -.3, col = pale ? '#5fa9bd' : '#fff6e2', lid = { deep: .16, tilt, y: H - .02, z: zb - .12 };
        const on = l.kind === 'thing' ? Look.move(l, 0, zb + deep / 2 + .04, size, H + .1) : face(l, size, LH, { ...lid, deep: .2 });
        return { w: cw, h: H + LH * .95, d: D + deep + .4, kind: 'heap', parts: [Look.part(`sort.floor${cw.toFixed(2)},${D}`, () => Solid.slab(cw - .1, D - .08, .07, { r: .1, col: '#f3dfb6' })), { ...wood('sort.b', cw, H, .1), z: z0 - .1 }, { ...wood('sort.b', cw, H + .1, deep + .02, { bevel: .04 }), z: zb },
          ...[-1, 1].map(s => ({ ...wood('sort.s', D + .02, H, .1), x: s * (cw / 2) - (s > 0 ? .1 : 0), ry: Math.PI / 2 })), { ...wood('sort.l', cw, LH, .12, { r: .3 }), y: lid.y, z: lid.z, rx: tilt }, { ...Look.part(`sort.p${cw.toFixed(2)},${LH}${col}`, () => Solid.board(cw - .2, LH - .2, .2, { r: .22, col, bevel: .03 })), y: lid.y + .1 * Math.cos(tilt), z: lid.z + .1 * Math.sin(tilt), rx: tilt }, ...on] }; };
      let i = 0, busy = false, cur = null; const bins = k.bins.map((v, j) => { const q = K.add({ look: chest(signs[j]), u: bu(j), v: bv, h: TOP, calm: true }); q.n = 0; q.all = k.items.filter(o => o.bin === j).length; K.button(q, 'bin', v.t === 'pic' ? KV.sg(v.id) : v.s, () => press(j)); return q; });

      const name = o => o.say || (o.v.t === 'pic' ? KV.sg(o.v.id) : null), grown = l => Math.min(1.3, 1.5 / l.w, 1.2 / l.h);
      // The stump in the middle, wide enough for the widest thing.
      const broad = Math.max(1, ...k.items.map(o => { const l = Look.of(o.v); return (l.w * grown(l) / 2 + .06) / .56; })), h = stand[2] - TOP; K.prop([`sort.stump${h.toFixed(2)},${broad.toFixed(2)}`, g => { g.fine = 1; g.s = [KV.M.trs(0, 0, 0, 0, broad, 0, 0, 1)]; g.cyl(.62, .55, h, 30, '#8a5f38', 0, true); for (let a = 0; a < 5; a++) g.at(Math.cos(a * 1.257 + .5) * .56, .05, Math.sin(a * 1.257 + .5) * .56, -a * 1.257, 1, 0, 0, g => g.ball(.17, '#7d5531', { n: 10, sy: .7, sz: .8 })); for (const [r, y, c] of [[.52, 0, '#e8c48c'], [.36, .006, '#dcb274'], [.32, .01, '#e8c48c'], [.17, .014, '#dcb274'], [.13, .018, '#e8c48c']]) g.at(0, h - .004 + y, 0, 0, 1, 0, 0, g => g.cyl(r, r, .008, 28, c, 0, true)); }], stand[0], stand[1], TOP);

      // Where the n:th thing lies in its chest, and how large: side by side, or in two rows when they are many or wide.
      const place = (q, n, l) => { const two = q.all > 3 || l.w > 1.2, cols = two ? Math.ceil(q.all / 2) : q.all, w = (cw - .3) / cols, r = two ? n / cols | 0 : 0, c = n - r * cols, inRow = Math.min(cols, q.all - r * cols); return [(c - (inRow - 1) / 2) * w, two ? -.24 + r * .46 : .06, Math.min(1.05, w * .94 / l.w, .85 / l.h)]; };
      const press = async j => { if (busy || K.over || i >= k.items.length) return; const q = cur, b = bins[j];
        if (k.items[i].bin !== j) { if (!q.to && !q.carried) q.go(stand[0] + (bu(j) - stand[0]) * .5, stand[1] + (bv - stand[1]) * .5, TOP + .8, { long: .28, high: .5, then: () => { if (cur === q) q.go(...stand, { long: .34, high: .4 }); } }); return api.miss(b.b); }
        busy = true; cur = null; S.fx('pop', i); i++; q.b.remove(); const [x, z, s] = place(b, b.n++, q.look);
        // When it has landed it becomes a part of the chest, so that it shakes and hops together with it.
        q.go(bu(j) + x, bv - z, TOP + .07, { s, long: .5, high: 1.3, then: () => { q.gone(); b.swap({ ...b.look, parts: [...b.look.parts, ...Look.move(q.look, x, z, s, .07)] }); b.vs = -2.6; K.nod(); K.burst(q.u, q.v, .7, 6); if (K.over) dance(); } });
        K.later(220, () => { busy = false; if (i < k.items.length) return next(); K.over = true; api.win(b.b); K.later(560, dance); }); };
      const dance = () => bins.forEach((b, j) => b.parts.slice(signs[j].parts.length + 7).forEach((p, n) => p.hop = W.t + n * .09));
      const next = () => { const o = k.items[i], l = Look.of(o.v), q = cur = K.add({ look: l, u: 0, v: 2.1, h: 1, s: grown(l), calm: true }); q.size = .1; q.go(...stand, { long: i ? .5 : .7, high: 1.4 }); if (name(o) && i) S.ask(name(o));
        K.button(q, 'single', name(o), () => { if (cur !== q) return; q.hop(2.6); if (name(o)) S.ask(name(o)); });
        q.pick = () => q.carried = true; q.drop = () => q.carried = false; q.drag = p => { q.carried = false; const j = over(p); if (j < 0 || cur !== q || busy) return false; q.carried = true; press(j); q.carried = false; return cur !== q; }; };
      // Which chest is under the hand.
      const over = ([u, v]) => { const j = k.bins.findIndex((_, j) => Math.abs(u - bu(j)) < cw / 2 + .1); return j >= 0 && v > bv - D / 2 - .45 ? j : -1; };
      K.tick = () => { const j = cur?.to ? over([cur.u, cur.v]) : -1; bins.forEach((b, i) => b.lift = i === j ? .14 : 0); };
      next(); api.lenient = k.items.length > 5; return { next: () => i < k.items.length ? bins[k.items[i].bin].b : null }; },
  };
})();
