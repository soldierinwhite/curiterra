// What is solid, what rolls and how to walk around things. Plain numbers only: nothing here draws, speaks or knows
// about islands, so it can be tested without a screen and reused by any world.
'use strict';
(() => {
  const hyp = Math.hypot, P = KV.Phys = { WATER: 0 };

  // ---- solid shapes, seen from above -----------------------------------------------------------------
  // A post: { x, z, r }. A wall: { x, z, w, d, ux, uz } with half sizes and the direction of its width.
  // Models declare them with g.solid(r), g.wall(w, d) and g.spring(r); `top` is how high they reach.
  // touch: null when a circle is clear of the shape, else [nx, nz, depth], the way out and how far.
  P.touch = (s, x, z, r) => {
    const dx = x - s.x, dz = z - s.z;
    if (s.w === undefined) { const d = hyp(dx, dz), k = r + s.r - d; return k <= 0 ? null : d < 1e-6 ? [0, 1, k] : [dx / d, dz / d, k]; }
    const u = dx * s.ux + dz * s.uz, v = -dx * s.uz + dz * s.ux, cu = KV.clamp(u, -s.w, s.w), cv = KV.clamp(v, -s.d, s.d), out = (a, b, k) => [a * s.ux - b * s.uz, a * s.uz + b * s.ux, k];
    if (cu === u && cv === v) { const ku = s.w - Math.abs(u), kv = s.d - Math.abs(v); return ku < kv ? out(u < 0 ? -1 : 1, 0, ku + r) : out(0, v < 0 ? -1 : 1, kv + r); }
    const d = hyp(u - cu, v - cv); return d >= r ? null : out((u - cu) / d, (v - cv) / d, r - d);
  };
  P.move = (s, x, z, y = 0) => ({ ...s, x: s.x + x, z: s.z + z, top: (s.top ?? 9) + y });
  P.turn = (s, ry) => { const c = Math.cos(ry), n = Math.sin(ry), q = { ...s, x: s.x * c + s.z * n, z: -s.x * n + s.z * c }; if (s.w !== undefined) { q.ux = s.ux * c + s.uz * n; q.uz = -s.ux * n + s.uz * c; } return q; };
  P.free = (list, x, z, r) => { for (const s of list) if (P.touch(s, x, z, r)) return false; return true; };

  // ---- walking ---------------------------------------------------------------------------------------
  // `env` describes a place: solids(x, z) lists what is near, inside(x, z) says if you may stand there, and
  // edge(x, z, px, pz) gives the nearest allowed point when you may not. The place you leave is always a good one,
  // so the place you reach is too: when nothing better is found, you stay.
  P.stand = (env, x, z, r) => env.inside(x, z) && P.free(env.solids(x, z), x, z, r);
  P.walk = (env, p, dx, dz, r) => {
    const L = hyp(dx, dz), n = Math.max(1, Math.ceil(L / .2)), x0 = p.x, z0 = p.z;
    for (let i = 0; i < n; i++) {
      let x = p.x + dx / n, z = p.z + dz / n, ok = false;
      for (let k = 0; k < 5 && !ok; k++) { ok = true;
        for (const s of env.solids(x, z)) { const t = P.touch(s, x, z, r); if (t) { x += t[0] * (t[2] + 1e-4); z += t[1] * (t[2] + 1e-4); ok = false; } }
        if (!env.inside(x, z)) { const e = env.edge(x, z, p.x, p.z); if (!e) break; [x, z] = e; ok = false; } }
      if (!ok && !P.stand(env, x, z, r)) break; p.x = x; p.z = z;
    }
    return hyp(p.x - x0, p.z - z0);
  };

  // ---- finding the way -------------------------------------------------------------------------------
  // A grid over one island, filled from a place that is known to be good. Everything filled can be walked to.
  P.grid = (env, cx, cz, half, r, from, cell = .5) => {
    const n = Math.ceil(half * 2 / cell) + 1, at = i => [cx - half + (i % n) * cell, cz - half + (i / n | 0) * cell], ok = new Uint8Array(n * n), seen = new Uint8Array(n * n);
    for (let i = 0; i < n * n; i++) { const [x, z] = at(i); ok[i] = P.stand(env, x, z, r + .04) ? 1 : 0; }
    const near = (x, z, set) => { let b = -1, bd = 1e9; for (let i = 0; i < n * n; i++) if (set[i]) { const q = at(i), d = hyp(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = i; } } return b; };
    const next = (i, f) => { const x = i % n, z = i / n | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Z = z + b, j = Z * n + X; if ((a || b) && X >= 0 && Z >= 0 && X < n && Z < n && ok[j] && (!a || !b || ok[z * n + X] && ok[Z * n + x])) f(j, a && b ? 1.4142 : 1); } };
    const s = near(...from, ok), todo = s < 0 ? [] : [s]; if (s >= 0) seen[s] = 1; while (todo.length) next(todo.pop(), j => { if (!seen[j]) { seen[j] = 1; todo.push(j); } });
    return { n, at, seen, next, near: (x, z) => near(x, z, seen), reach: (x, z, d = cell) => { const i = near(x, z, seen); if (i < 0) return false; const q = at(i); return hyp(q[0] - x, q[1] - z) <= d; } };
  };
  P.clear = (env, a, b, r) => { const L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .15); for (let i = 1; i <= n; i++) if (!P.stand(env, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r)) return false; return true; };
  // The way from a to b as a few straight lines, or to the nearest place that can be reached.
  P.way = (env, g, a, b, r) => {
    if (P.clear(env, a, b, r)) return [b]; const s = g.near(...a), e = g.near(...b); if (s < 0 || e < 0) return [a];
    const G = new Map([[s, 0]]), up = new Map(), shut = new Set(), H = i => { const p = g.at(i), q = g.at(e); return hyp(p[0] - q[0], p[1] - q[1]) * 2; }, open = new Map([[s, H(s)]]);
    while (open.size) { let c = -1, best = 1e9; for (const [i, f] of open) if (f < best) { best = f; c = i; } if (c === e) break; open.delete(c); shut.add(c);
      g.next(c, (j, d) => { if (shut.has(j) || !g.seen[j]) return; const v = G.get(c) + d; if (v < (G.get(j) ?? 1e9)) { G.set(j, v); up.set(j, c); open.set(j, v + H(j)); } }); }
    const cells = []; for (let i = e; i !== undefined; i = up.get(i)) cells.unshift(g.at(i)); if (P.stand(env, ...b, r) && P.clear(env, cells[cells.length - 1], b, r)) cells.push(b);
    const out = []; let from = a, i = 0; while (i < cells.length) { let j = cells.length - 1; while (j > i && !P.clear(env, from, cells[j], r)) j--; out.push(from = cells[j]); i = j + 1; } return out;
  };

  // ---- things that roll, bounce and float ------------------------------------------------------------
  // A body is a ball: { x, y, z, vx, vy, vz, r, m } with y at its middle and m the way it is turned.
  // env.ground(x, z, y) is the height of the land under somebody at height y, below the water where there is none.
  P.G = 18;
  P.step = (b, env, dt, hit) => {
    const v = hyp(b.vx, b.vy, b.vz), n = Math.min(12, Math.max(1, Math.ceil(v * dt / (b.r * .5)))), h = dt / n; b.on = false;
    for (let i = 0; i < n; i++) {
      b.vy -= P.G * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      for (const s of env.solids(b.x, b.z)) { if (b.y - b.r > (s.top ?? 9)) continue; const t = P.touch(s, b.x, b.z, b.r); if (!t) continue; b.x += t[0] * t[2]; b.z += t[1] * t[2]; const k = b.vx * t[0] + b.vz * t[1]; if (k < 0) { b.vx -= t[0] * k * 1.6; b.vz -= t[1] * k * 1.6; if (k < -1) hit?.(s, -k); } }
      const g = env.ground(b.x, b.z, b.y), G = (x, z) => env.ground(x, z, b.y);
      if (g < P.WATER - .02) { const deep = P.WATER + b.r * .45 - b.y; if (deep > 0) { if (!b.wet) { hit?.('water', -b.vy); b.vy *= .6; /* the splash takes the speed: a ball that falls from high up does not dive to the bottom */ } b.wet = (b.wet || 0) + h; b.vy += (deep * 40 - b.vy * 5) * h + P.G * h; const f = Math.exp(-h * 2.2); b.vx *= f; b.vz *= f; } }
      else if (b.y - b.r <= g) { b.on = true; b.wet = 0; b.y = g + b.r; if (b.vy < -1.4) { hit?.('ground', -b.vy); b.vy *= -.52; } else b.vy = 0;
        const e = .25, sx = (G(b.x + e, b.z) - G(b.x - e, b.z)) / (2 * e), sz = (G(b.x, b.z + e) - G(b.x, b.z - e)) / (2 * e); b.vx -= KV.clamp(sx, -1.5, 1.5) * 9 * h; b.vz -= KV.clamp(sz, -1.5, 1.5) * 9 * h; const f = Math.exp(-h * .8); b.vx *= f; b.vz *= f; }
    }
    if (b.on && hyp(b.vx, b.vz) < .06) b.vx = b.vz = 0;
    const s = hyp(b.vx, b.vz); if (s > .01) b.m = KV.M.mul(P.spin(b.vz / s, -b.vx / s, s * dt / b.r), b.m || KV.M.id());
    return b;
  };
  // Turn around a flat axis (ax, 0, az), which is what rolling does.
  P.spin = (ax, az, a) => { const c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [c + ax * ax * k, az * s, ax * az * k, 0, -az * s, c, ax * s, 0, ax * az * k, -ax * s, c + az * az * k, 0, 0, 0, 0, 1]; };
  // Two balls of the same weight swap the speed they meet with.
  P.knock = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = hyp(dx, dy, dz) || .01, k = a.r + b.r - d; if (k <= 0) return; const n = [dx / d, dy / d, dz / d], v = (a.vx - b.vx) * n[0] + (a.vy - b.vy) * n[1] + (a.vz - b.vz) * n[2]; a.x -= n[0] * k / 2; a.z -= n[2] * k / 2; b.x += n[0] * k / 2; b.z += n[2] * k / 2; if (v > 0) { a.vx -= n[0] * v * .9; a.vy -= n[1] * v * .9; a.vz -= n[2] * v * .9; b.vx += n[0] * v * .9; b.vy += n[1] * v * .9; b.vz += n[2] * v * .9; } };
  // A walker at p, moving with (vx, vz), kicks a ball away. The ball never stops the walker.
  P.kick = (b, p, r) => { if (b.y - b.r > p.y + 2 || b.y + b.r < p.y) return 0; const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz), k = r + b.r - d; if (k <= 0) return 0; const nx = d > .01 ? dx / d : 1, nz = d > .01 ? dz / d : 0; b.x += nx * k; b.z += nz * k; const v = Math.max(0, p.vx * nx + p.vz * nz) * 1.45 - (b.vx * nx + b.vz * nz); if (v > 0) { b.vx += nx * v; b.vz += nz * v; if (v > 1.5) b.vy += Math.min(4.5, v * .38); return v; } return 0; };
})();
