// Drumming on the stage: a big drum on the grass. The skin gives way, the sticks jump, and for each beat a bead flies up onto a string, so that what has been drummed
// can be counted. A pause means done, as on the panel. After a mistake the beads roll off and the string is empty again.
'use strict';
(() => {
  const { M, Stage: { hoop } } = KV, R = 1, H = .84;
  const shell = g => { g.fine = 1; const n = 40; g.cyl(R * .8, R * .97, H, n, '#c8372c', 0, true);
    for (const [r, y, w] of [[R * .82, .06, .075], [R * .985, H - .05, .085]]) hoop(g, r, y, w, '#f5b921');
    // A cord up and down between the two hoops, and a round knob where it turns.
    const m = 9; for (let i = 0; i < m; i++) { const p = (k, y) => { const a = k / m * 6.2832 + .35, r = (R * .8 + R * .17 * y / H) + .035; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; g.tube([p(i, H - .12), p(i + .5, .14)], [.032, .032], 6, '#fff3d6'); g.tube([p(i + .5, .14), p(i + 1, H - .12)], [.032, .032], 6, '#fff3d6'); for (const [k, y] of [[i, H - .14], [i + .5, .15]]) { const q = p(k, y); g.at(q[0], q[1], q[2], 0, 1, 0, 0, g => g.ball(.062, '#ffd75c', { n: 9 })); } } };
  // The skin lies in a frame of its own: a soft dome that is turned inside out for a moment at each beat.
  const skin = g => { const n = 40, m = 6, c = [255 / 255, .965, .87], P = (j, i) => { const r = j / m, a = i / n * 6.2832; return [Math.cos(a) * r * R * .95, (1 - r * r) * .16, Math.sin(a) * r * R * .95]; }, N = (j, i) => { const r = j / m, a = i / n * 6.2832; return M.norm([Math.cos(a) * r * .3, 1, Math.sin(a) * r * .3]); }, C = j => c.map(v => v * (j >= m - 1 ? .86 : .96));
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = P(j, i), b = P(j, i + 1), d = P(j + 1, i), e = P(j + 1, i + 1); g.tri(a, e, d, [C(j), C(j + 1), C(j + 1)], 0, [N(j, i), N(j + 1, i + 1), N(j + 1, i)], 0); if (j) g.tri(a, b, e, [C(j), C(j), C(j + 1)], 0, [N(j, i), N(j, i + 1), N(j + 1, i + 1)], 0); } };
  // A drumstick: its end is in the origin and it points along +z, with the soft head there.
  const stick = g => { g.fine = 1.2; g.tube([[0, 0, 0], [0, 0, 1.15]], [.05, .038], 10, '#e0a866'); g.at(0, 0, 0, 0, 1, 0, 0, g => g.ball(.062, '#c98a4b', { n: 10 })); g.at(0, 0, 1.2, 0, 1, 0, 0, g => g.ball(.13, '#e5503d', { n: 16, sz: 1.15 })); };
  const wave = g => g.of('lamp', () => hoop(g, 1, 0, .04, '#ffd257', 40, 6));
  const bead = g => { g.fine = 1.6; g.at(0, .2, 0, 0, 1, 0, 0, g => { g.ball(.2, '#2f86e6', { n: 18, sy: .95 }); for (const s of [-1, 1]) g.at(s * .185, 0, 0, 0, 1, 0, Math.PI / 2, g => g.at(0, -.02, 0, 0, 1, 0, 0, g => g.cyl(.075, .075, .04, 12, '#1d5fb0', 0, true))); }); };

  KV.Stage.kinds.clap = {
    play(K, k, box, api) { const { Look, Sound: S, World: W, t } = KV, { wide } = K, part = Look.part; let n = 0, tm, done = false, side = 0, beads = [], hit = -9, spins = [-9, -9];
      const V = wide ? -2 : -2.1, back = k.show ? -.1 : .35, y = k.show ? .74 : 1, half = wide ? 2.75 : 1.95, room = wide ? 12 : 9; K.half = wide ? 3.3 : 2.35; K.near = -V + R + .15; K.show(k.show, { h: .8 });
      // The string between two posts, a little slack.
      const sag = u => y - .1 * (1 - (u / half) ** 2); K.prop([`clap.string${half},${y}`, g => { for (const s of [-1, 1]) g.at(s * (half + .1), 0, 0, 0, 1, 0, 0, g => { g.cyl(.17, .13, .1, 14, '#8a5a2e', 0, true); g.cyl(.075, .06, y + .14, 12, '#b9793c', 0, true); g.at(0, y + .17, 0, 0, 1, 0, 0, g => g.ball(.11, '#d8402f', { n: 12 })); }); const p = []; for (let i = 0; i <= 24; i++) { const u = (i / 12 - 1) * half; p.push([u + Math.sign(u) * .06, sag(u), 0]); } g.tube(p, p.map(() => .026), 7, '#fff3d6'); }], 0, back);
      const drum = K.add({ look: { w: R * 2.05, h: H + .1, d: R * 2, kind: 'thing', parts: [part('clap.shell', shell), part('clap.skin', skin, { y: H }), ...[0, 1].map(() => part('clap.stick', stick)), ...[0, 1, 2].map(() => part('clap.wave', wave))] }, u: 0, v: V, h: 0, delay: 0 }), [, hide, ...rest] = drum.parts, sticks = rest.slice(0, 2), waves = rest.slice(2), born = [-9, -9, -9]; let next = 0;
      // The beads stand close together from the middle outwards, as the round marks on the panel; with very many they move closer.
      const place = (i, all) => { const step = Math.min(.44, half * 2 / Math.max(all, 1)), u = (i - (all - 1) / 2) * step; return [u, back, sag(u) - .2 * Math.min(1, step / .42)]; }, settle = () => beads.forEach((q, i) => { const p = place(i, beads.length), s = Math.min(1, half * 2 / beads.length / .42); if (q.fly && !q.fly.soft) { q.home = p; q.s = s; } else q.go(...p, { soft: true, high: 0, s }); });
      const more = () => { if (beads.length >= 24) return; const q = K.add({ look: { w: .42, h: .42, d: .4, kind: 'thing', parts: [part('clap.bead', bead)] }, u: 0, v: V, h: H, calm: true }), i = beads.length; q.size = .3; beads.push(q); settle(); q.go(...place(i, i + 1), { s: q.s, high: 1.1, long: .34, then: q => { q.vs = -2; } }); };
      const fall = () => { const old = beads; beads = []; old.forEach((q, i) => { const u = KV.clamp(q.home[0] * 1.15 + (K.R.f() - .5) * .5, -half, half); q.go(u, back - .55 - K.R.f() * .5, .02, { high: .22, long: .45 + i * .02, then: q => { q.vh = 1.6; } }); K.later(1500 + i * 30, () => { q.s = .01; }); K.later(2100 + i * 30, () => q.gone()); }); };
      K.tick = (dt, T) => { const a = T - hit, dip = a < .7 ? Math.exp(-a * 7) * Math.cos(a * 26) : 0; hide.m = M.trs(0, H - .02, 0, 0, 1, 0, 0, 1 - 2.1 * dip + (a > 1 ? .06 * Math.sin(T * 2.4) : 0));
        sticks.forEach((p, i) => { const s = i ? 1 : -1, b = T - spins[i], up = b < .42 ? Math.sin(b / .42 * Math.PI) * .75 : b < .62 ? Math.sin((b - .42) / .2 * Math.PI) * .14 : 0; p.m = M.trs(s * 1.28, H + .22, .74, s * -2.2, 1, .06 - up); });
        waves.forEach((p, i) => { const b = (T - born[i]) / .55; p.hide = b > 1; if (!p.hide) p.m = M.trs(0, H + .13 - .1 * b, 0, 0, .12 + .92 * (1 - (1 - b) ** 2), 0, 0, 1.1 - b); }); };
      const d = K.button(drum, 'drum', t('Drum'), () => { if (done) return; n++; S.fx('drum'); hit = W.t; spins[side] = W.t; side = 1 - side; born[next] = W.t; next = (next + 1) % 3; drum.vs = -1.6; K.nod(); K.burst(0, V, H + .15, 5); more(); clearTimeout(tm);
        tm = setTimeout(() => { if (done || !box.isConnected || K.dead) return; if (n === k.n) { done = true; K.over = true; beads.forEach((q, i) => q.cheer = W.t + .05 + i * .09); api.win(d); } else { n = 0; api.miss(d); K.later(350, fall); } }, 1500); });
      return { next: () => n < k.n ? d : null, pace: 420 }; },
  };
})();
