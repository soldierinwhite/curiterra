// Bubbles to pop, the very first thing a tiny player does: they hang in the air over the sand at home, with somebody in each. When one bursts, the one inside drops down and hops.
'use strict';
KV.Stage.kinds.pop = {
  can: k => k.items.every(id => KV.W[id]),
  play(K, k, box, api) { const { Look, Sound: S, World: W, M } = KV, { wide, R } = K, gap = wide ? 2.1 : 1.52, HIGH = 1.15; let left = k.n; K.half = wide ? 3.3 : 2.75; K.near = 1.6;
    // A shining rim that always turns towards the eye, and two spots of light. What is between them is only air.
    const rim = Look.part('bubble', g => { g.fine = 1; const p = [...Array(41)].map((_, i) => [Math.cos(i / 40 * 6.2832) * .72, Math.sin(i / 40 * 6.2832) * .72, 0]); g.of('lamp', g => { g.tube(p, p.map(() => .024), 7, '#c9f1ff'); for (const [a, r, n] of [[2.2, .52, 9], [2.75, .5, 4], [5.4, .56, 4]]) { const q = [...Array(n)].map((_, i) => [Math.cos(a + i * .07) * r, Math.sin(a + i * .07) * r, .04]); g.tube(q, q.map((_, i) => .034 * Math.sin((i + .6) / n * 3)), 7, '#ffffff'); } }); });
    const all = [...Array(k.n)].map((_, i) => { const u = (i - (k.n - 1) / 2) * gap, v = -.2 - (i % 2) * .5, q = K.add({ look: Look.of({ t: 'pic', id: k.items[i] }), u, v, h: 0, s: 1.15, calm: true }); q.lift = q.up = HIGH; q.air = K.prop(rim, u, v, HIGH + .42, { rx: -.62, s: 1 }); q.when = R.f() * 6;
      K.button(q, 'bubble', KV.sg(k.items[i]), () => { const b = q.b; if (b.classList.contains('gone')) return; b.classList.add('gone'); q.air.hide = true; S.fx('pop', i * 2); K.burst(q.u, q.v, HIGH + .5, 16); q.lift = 0; q.cheer = W.t + .5; K.later(260, () => q.hop(2.6)); if (!--left) { K.over = true; api.win(b); } }); return q; });
    K.tick = (dt, T, put, pts) => { for (const q of all) if (!q.air.hide) { const y = HIGH + Math.sin(T * 1.3 + q.when) * .13; q.lift = y; q.air.h = q.up + .42; q.air.u = q.u; q.air.s = 1 + Math.sin(T * 2.1 + q.when) * .02; q.air.rz = Math.sin(T * .7 + q.when) * .15; const p = K.at(q.u, q.v, q.air.h); pts.push(...p, 2.4, .72, .92, 1, .2); } };
    K.after = () => { for (const q of all) if (!q.air.hide) K.cover(q.b, q.u, q.v, q.air.h - .72, 1.44, 1.44, 0); };
    return { next: () => all.find(q => !q.b.classList.contains('gone'))?.b }; },
};
