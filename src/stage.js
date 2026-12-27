// The stage: an exercise that is played in the world itself, in front of whoever lives there, instead of as pictures on a panel. The things lie on a cloth, have weight and
// cast shadows; some are alive. A press makes a thing jump into the basket, and it can be picked up and carried as well.
// Every thing is still an ordinary button that lies, unseen, where the thing is on the screen. So Lysa, a keyboard, a screen reader and the verifiers use the stage as they use the panel.
// Without WebGL, or for a thing without a model (things.js), the exercise is shown on the panel as before: KV.Stage.can(k).
'use strict';
(() => {
  const t = KV.t, S = KV.Sound, W = KV.World, { M } = KV, hyp = Math.hypot, UPP = 1; let now = null;
  const mesh = (k, f) => { const m = W.kit(k, f); return m; }, thing = id => mesh('thing.' + id, g => { g.fine = 1.5; KV.Things[id](g); });
  // Rows of five in the box, and up to three rows, all to be seen from the camera.
  const slot = i => [(i % 5 - 2) * .56, .1, ((i / 5 | 0) - 1) * -.52];

  // Which way the stage lies, seen from the host: along the path if nothing stands there, otherwise turned until the table has room and no house or tree hides it.
  const ways = {}, room = (o, wide, deep) => ways[o.id + wide + deep + W.isles.length] ||= (() => { let best = null, low = 1e9; const half = wide ? 3.3 : 2.4;
    for (let i = 0; i < 24; i++) { const a = Math.atan2(o.dir[1], o.dir[0]) + (i + 1 >> 1) * (i % 2 ? 1 : -1) * .2618, dx = Math.cos(a), dz = Math.sin(a), at = (u, v) => [o.hx - dx * 2.4 - dz * u + dx * v, o.hz - dz * 2.4 + dx * u + dz * v]; let cost = (i + 1 >> 1) * .6;
      for (let u = -half; u <= half; u += .55) for (let v = 1.6; v > -deep; v -= .55) { const [x, z] = at(u, v); if (W.level(x, z) < UPP - .06) cost += 4; for (const s of W.solids(x, z)) if (KV.Phys.touch(s, x, z, .25)) { cost += 6; break; } }
      // What stands between the eye and the table: only what is higher than the line of sight there. A trunk carries a crown that is wider than itself.
      for (let v = -deep; v > -8; v -= .6) { const h = UPP + 6.3 * (-deep - v) / (8.2 - deep) * .8; for (let u = -half; u <= half; u += .6) { const [x, z] = at(u, v); for (const s of W.solids(x, z)) if ((s.top ?? 9) > h && KV.Phys.touch(s, x, z, s.w === undefined && (s.top ?? 9) > 3 ? 1.3 : .3)) { cost += 2; break; } } }
      if (cost < low) { low = cost; best = [dx, dz]; } } return best; })();

  const Stage = KV.Stage = {
    can: k => !!(W.ok && W.mode === 'quest' && W.byId[W.quest]?.par && k.type === 'give' && !k.show && k.baskets.length === 1 && KV.Things[k.item] && k.pool + (k.baskets[0].has || 0) < 16),
    close() { if (!now) return; now = W.stage = null; document.getElementById('quest').classList.remove('world'); },
    give(k, box, api) { const o = W.byId[W.quest], R = KV.rng(k.item + k.pool + Math.floor(W.t)), all = k.pool + (k.baskets[0].has || 0), wide = innerWidth > innerHeight * 1.05, alive = KV.Things.alive[k.item]; document.getElementById('quest').classList.add('world');
      const TOP = .34, cols = wide ? 5 : 4, rows = Math.ceil(k.pool / cols), [dx, dz] = room(o, wide, .5 + rows * .92), ox = o.hx - dx * 2.4, oz = o.hz - dz * 2.4;
      // From a place on the stage (u to the right, v towards the host, h up) to the world.
      const at = (u, v, h = 0) => [ox - dz * u + dx * v, UPP + h, oz + dx * u + dz * v], back = (x, z) => [-(x - ox) * dz + (z - oz) * dx, (x - ox) * dx + (z - oz) * dz], turn = Math.atan2(-dx, -dz), BOX = .75;
      const lie = i => { const n = Math.min(cols, k.pool - (i / cols | 0) * cols); return [(i % cols - (n - 1) / 2) * (wide ? 1.16 : .98) + (R.f() - .5) * .2, -1.1 - (i / cols | 0) * .92 + (R.f() - .5) * .14]; };
      const L = [...Array(all)].map((_, i) => { const has = k.baskets[0].has || 0, inn = i < has, p = inn ? null : lie(i - has), s = inn ? slot(i) : null, [u, h, v] = inn ? [s[0], s[1], BOX + s[2]] : [p[0], TOP, p[1]]; return { i, home: [u, v], in: inn, fixed: inn, u, v, h: h + (inn ? 0 : 5 + i * .22), vh: 0, vu: 0, vv: 0, ry: (R.f() - .5) * .9, rx: 0, rz: 0, sq: 0, vs: 0, wait: inn ? 0 : i * .05, next: 2 + R.f() * 5, floor: h, size: inn ? .84 : 1 }; });
      const bin = { sq: 0, vs: 0, shake: -9 }, order = L.filter(q => q.in); let over = false, held = null, look = null, laugh = -9;
      const count = () => order.length, put = q => { if (over || q.in) return; q.in = true; order.push(q); fly(q); q.b.classList.add('in'); }, take = q => { if (over || !q.in || q.fixed) return; q.in = false; order.splice(order.indexOf(q), 1); S.fx('tap'); q.b.classList.remove('in'); fly(q); order.forEach((x, i) => { if (!x.fly) { const [a, , c] = slot(i); if (hyp(a - x.u, BOX + c - x.v) > .05) fly(x, true); } }); };
      // A jump in a bow to where it belongs now.
      const fly = (q, soft) => { q.fly = { t: 0, from: [q.u, q.h, q.v], soft, long: soft ? .3 : .5 }; };
      const land = q => { const s = q.fly.soft; q.fly = null; q.vs = -3.2; if (q.in && !s) { bin.vs = -2.6; const n = order.indexOf(q) + 1; S.fx('pop', n - 1); if (!q.quiet) S.say(String(n)); W.nod(o); const p = at(q.u, q.v, .5); W.burst(...p, 5); } else if (!s) S.fx('tap'); };
      const goal = q => { if (!q.in) return [q.home[0], TOP, q.home[1]]; const [a, h, c] = slot(order.indexOf(q)); return [a, h, BOX + c]; };
      const spring = (q, dt) => { q.vs += (-q.sq * 260 - q.vs * 13) * dt; q.sq = KV.clamp(q.sq + q.vs * dt, -.4, .4); };
      // Under the finger: where the line of sight meets the height at which things are carried.
      const under = (ev, h) => { const V = W.view, c = KV.GL.c.getBoundingClientRect(), z = M.norm(M.sub(V.at, V.eye)), x = M.norm(M.cross(z, [0, 1, 0])), y = M.cross(x, z), f = Math.tan(V.fov / 2), a = c.width / c.height, nx = (ev.clientX - c.left) / c.width * 2 - 1 + V.shift[0], ny = 1 - (ev.clientY - c.top) / c.height * 2 + V.shift[1], d = z.map((v, i) => v + x[i] * nx * f * a + y[i] * ny * f); if (d[1] > -.02) return null; const s = (UPP + h - V.eye[1]) / d[1]; return back(V.eye[0] + d[0] * s, V.eye[2] + d[2] * s); };
      for (const q of L) { const b = q.b = document.createElement('button'); b.type = 'button'; b.className = 'real' + (q.in ? ' in' : ''); b.setAttribute('aria-label', KV.sg(k.item)); let down = null, moved = false;
        b.onclick = () => { if (moved) { moved = false; return; } if (over || held) return; if (q.fixed) { q.vs = -2; return; } if (q.in) take(q); else put(q); };
        b.onpointerdown = ev => { if (over || held || q.fixed || q.wait > 0 || ev.button) return; down = [ev.clientX, ev.clientY]; moved = false; b.setPointerCapture?.(ev.pointerId); };
        b.onpointermove = ev => { if (!down) return; if (!held && hyp(ev.clientX - down[0], ev.clientY - down[1]) > 9) { held = q; moved = true; q.fly = null; b.classList.add('held'); S.fx('tap'); } if (held === q) { const p = under(ev, 1.25); if (p) q.to = [KV.clamp(p[0], -4, 4), KV.clamp(p[1], -3.4, 2)]; } };
        // Let go: it falls to where the finger points, not to where it hangs, for it is carried high above the table.
        const up = ev => { if (!down) return; down = null; if (held !== q) return; held = null; b.classList.remove('held'); q.to = null; const p = ev && under(ev, .3), side = wide ? 3 : 2, inside = p ? Math.abs(p[0]) < 1.7 && Math.abs(p[1] - BOX) < 1.05 : q.in; if (inside) return q.in ? fly(q, true) : put(q);
          q.home = [KV.clamp(p ? p[0] : q.home[0], -side, side), KV.clamp(p ? p[1] : q.home[1], -.2 - rows * .92, -.95)]; if (q.in) take(q); q.fly = null; q.fall = true; };
        b.onpointerup = ev => { up(ev); setTimeout(() => moved = false); }; b.onpointercancel = () => { up(); moved = false; }; box.append(b); }
      const zone = document.createElement('div'); zone.className = 'zone'; const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'go'; ok.innerHTML = KV.icon('check'); ok.setAttribute('aria-label', t('Done'));
      ok.onclick = () => { if (over) return; if (count() === k.baskets[0].want) { over = true; laugh = W.t; order.forEach((q, i) => q.quiet = q.cheer = W.t + i * .07); api.win(zone); } else { bin.shake = W.t; api.miss(zone); } }; box.append(zone, ok);

      const screen = (p, V) => { const a = M.pt(V, p), c = KV.GL.c; return [(a[0] * .5 + .5) * c.clientWidth, (.5 - a[1] * .5) * c.clientHeight, a[3]]; }, place = (e, x, y, s) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (s) e.style.width = e.style.height = s + 'px'; };
      now = W.stage = { o, k, L, order, face: turn, rug: [[ox, oz, dx, dz], [wide ? 3.3 : 2.35, -1.1 - rows * .92, BOX + 1, UPP + 1.5]],
        // From above the bridge towards the host, so that the box and the cloth are seen from above and the sky a little.
        view(wide) { const f = wide ? 1 : 1.42; return { at: at(0, .1, .55), eye: at(0, -8.2 * f, 6.3 * f), fov: .7, shift: [0, wide ? .06 : .1] }; },
        // The sun stands behind the left shoulder of whoever looks, wherever the island lies: things are lit from the front and their shadows fall to the right.
        sun: M.norm([-dx * .55 + dz * .62, 1.05, -dz * .55 - dx * .62]),
        // Whoever plays stands beside the cloth and watches.
        stand: at(wide ? -3.9 : -2.5, wide ? .3 : 1.9), look: () => { const q = held || L.find(q => q.fly && !q.fly.soft); return q ? at(q.u, q.v) : null; },
        draw(dt, put3) { const T = W.t, V = KV.GL.vp;
          for (const q of L) { if (q.wait > 0) { q.wait -= dt; continue; } spring(q, dt);
            if (held === q && q.to) { const e = 1 - Math.exp(-dt * 13), u = q.u, v = q.v; q.u += (q.to[0] - q.u) * e; q.v += (q.to[1] - q.v) * e; q.h += (1.25 - q.h) * e; const vu = (q.u - u) / Math.max(dt, .001), vv = (q.v - v) / Math.max(dt, .001); q.rz += (KV.clamp(-vu * .09, -.6, .6) - q.rz) * e; q.rx += (KV.clamp(-vv * .09, -.6, .6) - q.rx) * e; q.size += (1.08 - q.size) * e; continue; }
            const [u, h, v] = goal(q);
            if (q.fly) { const f = q.fly; f.t += dt / f.long; const e = Math.min(1, f.t), s = e * e * (3 - 2 * e); q.u = f.from[0] + (u - f.from[0]) * s; q.v = f.from[2] + (v - f.from[2]) * s; q.h = f.from[1] + (h - f.from[1]) * e + (f.soft ? .25 : 1.55) * 4 * e * (1 - e); q.rx = alive === 'hop' ? 0 : Math.sin(e * 6.2832) * .5 * (f.soft ? 0 : 1); q.rz *= .8; if (e >= 1) { q.rx = q.rz = 0; land(q); } }
            else { q.floor = h; if (q.h > q.floor || q.vh) { q.vh -= 17 * dt; q.h += q.vh * dt; if (q.h <= q.floor) { q.h = q.floor; if (q.vh < -2.2) { q.vs = Math.max(-4, q.vh * .5); q.vh *= -.32; } else { q.vh = 0; q.fall = false; } } } const e = 1 - Math.exp(-dt * 9); q.u += (u - q.u) * e; q.v += (v - q.v) * e; q.rx += -q.rx * e; q.rz += -q.rz * e;
              // Life while waiting: a frog hops on the spot, a fish turns over, a ball rocks.
              if (!q.vh && !over && (q.next -= dt) < 0) { q.next = 3 + R.f() * 7; if (alive === 'hop' || alive === 'flop') { q.vh = q.in ? 1.6 : 2.8; q.vs = 1.5; q.want = q.ry + (R.f() - .5) * 1.2; } else if (alive === 'roll') q.roll = T; } if (q.want !== undefined) q.ry += (KV.clamp(q.want, -.9, .9) - q.ry) * e * .6; if (q.roll) q.rz = Math.sin((T - q.roll) * 6) * .3 * Math.exp(-(T - q.roll) * 1.6);
              if (q.cheer && T > q.cheer) { q.vh = 3.4; q.cheer = 0; } }
            q.size += ((q.in ? .84 : 1) - q.size) * (1 - Math.exp(-dt * 8)); }
          spring(bin, dt); const w = T - bin.shake, sh = w < .6 ? Math.sin(w * 34) * .12 * (1 - w / .6) : 0;
          put3(mesh('stage.cloth' + cols + rows, g => KV.Things.table(g, wide ? 6.3 : 4.4, .7 + rows * .92, TOP - .04)), M.trs(...at(0, -1.1 - (rows - 1) * .46), turn), { whole: 1 }); put3(mesh('stage.basket', g => KV.Things.basket(g)), M.trs(...at(sh, BOX), turn, 1 - bin.sq * .25, 0, sh * .3, 1 + bin.sq), { whole: 1 });
          for (const q of L) if (q.wait <= 0) { const s = q.size * 1.12; put3(thing(k.item), M.trs(...at(q.u + (q.in ? sh : 0), q.v, q.h), turn + q.ry, s * (1 - q.sq * .5), q.rx, q.rz, s * (1 + q.sq)), { whole: 1, glow: held === q ? .12 : 0 }); }
          if (!V || !box.isConnected) return; const c = KV.GL.c, px = c.clientHeight / 2 / Math.tan(W.view.fov / 2);
          for (const q of L) { const [x, y, d] = screen(at(q.u, q.v, q.h + .3), V); place(q.b, x, y, Math.max(44, Math.min(wide ? 118 : 84, (q.in ? .56 : .84) * px / d))); } { const [x, y, d] = screen(at(0, BOX, .3), V); place(zone, x, y); zone.style.width = 3.2 * px / d + 'px'; zone.style.height = 1.9 * px / d + 'px'; } } };
      S.fx('pop', 0);
      return { next: () => { const n = count(), want = k.baskets[0].want; return n > want ? order[n - 1].b : n < want ? L.find(q => !q.in).b : ok; } }; },
  };
})();
