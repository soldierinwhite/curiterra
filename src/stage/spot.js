// Where somebody is: a big box or chair stands on the table, and somebody waits on a stump in front of it, clearly away from the box: nobody may already be next to it. Rings of light show where there is room. Press a ring, or carry
// whoever it is there. The box opens for somebody who goes in. Where nothing is asked for (no k.want), every place is right.
'use strict';
KV.Stage.kinds.spot = {
  play(K, k, box, api) { const { Look, Solid, Sound: S, t } = KV, { wide, TOP } = K, C = k.show || !wide ? 1.3 : 1.62, U = wide ? .5 : .42 /* there is room for somebody on its left */, V = k.show ? -1.95 : -.95 /* what is shown stands behind, and must not be hidden */, D = C * 1.35 + .1, wait = [wide ? 1.75 : 1.2, V - D / 2 - .85, TOP - .1], crate = k.on !== 'stol';
    K.half = wide ? 3.3 : 2.35; K.near = -wait[1] + .75; const w = wide ? 5 : 3.9, d = D; K.prop([`spot.table${w},${d.toFixed(2)}`, () => Solid.slab(w, d, TOP - .04, { r: .3, col: '#cf9a5c', wood: .05, bevel: .07 })], 0, V); K.prop([`spot.mat${w},${d.toFixed(2)}`, () => Solid.slab(w - .26, d - .26, .06, { r: .24, col: '#5fb3a6', bevel: .025 })], 0, V, TOP - .06); K.show(k.show, { h: .8, big: 1.1 });
    // Places are as in the pictures of the other puzzles (Look.placeIn), so much bigger.
    const spot = r => { let [x, y, z, s] = Look.placeIn(k.on, r); if (r === 'under') { z = .24; s = .84; } else if (r === 'in') y = .4; /* so that neither the seat nor the side of the box hides a face */ return [U + x * C, V - z * C, TOP + y * C, s * C]; };
    K.prop(Look.furniture(k.on, true), U, V, TOP, { s: C }); K.prop([`spot.stump${wait[2]}`, g => { g.of('bark', () => g.cyl(.66, .56, wait[2] - .1, 18, '#8a6242', 0, true)); }], wait[0], wait[1]); K.prop(['spot.cushion', () => Solid.slab(1.15, 1, .12, { r: .48, col: '#e2574a', bevel: .055 })], wait[0], wait[1], wait[2] - .12);
    const lid = crate && K.prop(['spot.lid', g => { for (let i = 0; i < 4; i++) g.at(0, 0, -.33 + i * .22, 0, 1, 0, 0, g => g.box(1.14, .06, .205, i % 2 ? '#c98d50' : '#d9a066')); g.at(0, .06, 0, 0, 1, 0, 0, g => { for (const s of [-1, 1]) g.at(s * .4, 0, 0, 0, 1, 0, 0, g => g.box(.1, .035, .8, '#b98048')); }); }], U, V, TOP, { s: C }); let open = 0, ajar = 0;

    const who = K.add({ look: Look.of({ t: 'pic', id: k.who }), u: wait[0], v: wait[1], h: wait[2], s: 1.12 * C, alive: KV.Things.alive[k.who] || 'hop', delay: .25 }); let busy = false, last = null;
    // A ring of light, in dashes that wander round. It lies where feet would stand; the one for the inside of the box is on its front, above an opening lid.
    const ring = g => g.of('lamp', () => { const n = 8; for (let i = 0; i < n; i++) { const p = [...Array(5)].map((_, j) => { const a = (i + j / 4 * .62) / n * 6.2832; return [Math.cos(a) * .36, .03, Math.sin(a) * .36]; }); g.tube(p, [.016, .046, .052, .046, .016], 8, '#ffd23f'); } });
    const els = {}, rings = k.places.map((r, i) => { const inn = r === 'in', p = spot(r), at = inn ? [U, V - .43 * C - .03, TOP + .36 * C] : [p[0], p[1], p[2]], q = K.add({ look: { w: .84, h: inn ? .1 : .14, d: inn ? .1 : .84, kind: 'thing', parts: [Look.part('spot.ring', ring)] }, u: at[0], v: at[1], h: at[2], s: C * (r === 'in' ? .82 : 1), rx: inn ? Math.PI / 2 : 0, calm: true, delay: 0 });
      q.look.h = inn ? .9 : .5; els[r] = K.button(q, 'place', t('Choice'), () => put(r)); Object.assign(q, { r, big: q.s, i }); if (inn) q.mid = true; return q; });
    const lit = on => rings.forEach(q => { q.parts[0].hide = !on; });
    const put = async (r, right) => { if (busy) return; busy = true; S.fx('pop', 2); lit(false); const p = spot(r); if (right) p[0] = 2 * U - p[0]; if (r === 'in') open = 1; who.go(p[0], p[1], p[2], { s: p[3], high: r === 'under' ? .35 : r === 'in' ? 1.5 : 1.1, long: .55, then: () => { K.burst(p[0], p[1] - .3, p[2] + .5, 6); K.nod(); } });
      if (!k.want || r === k.want) { K.over = true; if (typeof k.after === 'function') k.after = k.after(r); return api.win(els[r]); }
      api.miss(els[r]); K.later(560, () => who.shake()); await K.wait(900); if (K.dead) return; who.go(...wait, { s: 1.12 * C, high: r === 'under' ? .4 : 1, long: .6 }); open = 0; lit(true); busy = false; };

    // Carried: let go near a ring, as far as the finger sees it, and not only exactly on it.
    const far = (r, [x, y]) => { const b = els[r].getBoundingClientRect(); return Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y) / Math.max(1, b.width); }, near = at => at && k.places.map(r => [far(r, at), r]).sort((a, b) => a[0] - b[0]).find(x => x[0] < .9)?.[1];
    const b = K.button(who, 'spotWho', KV.sg(k.who), () => { if (busy) return; who.hop(2.6); rings.forEach(q => q.vs = -3); }); for (const e of ['pointermove', 'pointerup']) b.addEventListener(e, ev => { last = [ev.clientX, ev.clientY]; }, true);
    // The ring for "next to" lies on the left. To the right is just as true.
    who.drag = p => { const r = !busy && near(last), n = spot('beside'); if (!busy && !r && k.places.includes('beside') && Math.hypot(p[0] - (2 * U - n[0]), p[1] - n[1]) < .8 * C) { put('beside', true); return true; } if (!r) return false; put(r); return true; };
    K.tick = (dt, T) => { const over = !busy && b.classList.contains('held') ? near(last) : null; for (const q of rings) { q.s = q.big * (over === q.r ? 1.2 : 1 + .05 * Math.sin(T * 3.2 + q.i * 2)); q.spin = q.mid ? 0 : T * .5; if (q.mid) q.parts[0].m = KV.M.trs(0, 0, 0, T * .5); }
      if (lid) { const want = open ? 1 : over === 'in' ? .16 : 0; ajar += (want - ajar) * (1 - Math.exp(-dt * (open ? 9 : 7))); const e = ajar; lid.u = U + e * .86 * C; lid.h = TOP + (.71 * (1 - e) + .44 * e + Math.sin(e * Math.PI) * .45) * C; lid.rz = -1.12 * e; } };
    return { next: () => els[k.want || k.places[0]] }; },
};
