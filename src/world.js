// The world is the knowledge graph: every idea is an island, every prerequisite a bridge with a gate.
// Nothing is placed by hand, so a new pack in src/packs grows its own archipelago.
'use strict';
(() => {
  const { M, GL, Phys: P } = KV, hyp = Math.hypot, UP = 1, ME = .42; // ME: how wide the player is, from the middle
  const W = KV.World = { isles: [], byId: {}, ok: false, t: 0, mode: 'title', labels: new Map(), pts: [], path: [], bursts: [] };

  // ---- layout: a tree that grows outwards from home, relaxed until nothing overlaps ------------------
  // Where islands lie is part of the game: children learn the way. So the places of released islands are kept in
  // places.js, one list per language, and never change. A new island gets the first free spot around the one it grows from.
  // Each world has a layout of its own, with a landing place in the middle.
  KV.layout = (world = 'home') => {
    const R = KV.rng(world === 'home' ? 'layout' : 'layout' + world), hub = { id: 'hub', x: 0, z: 0, r: 15, kids: [], bio: 'home' }, by = { hub }, all = [hub];
    for (const id of KV.order) { const n = KV.nodes[id]; if (n.world !== world) continue; const up = n.needs.filter(q => KV.nodes[q].pack.id === n.pack.id).sort((a, b) => KV.nodes[b].depth - KV.nodes[a].depth)[0], par = by[up || 'hub'];
      const o = { id, n, par, r: n.outline ? 5.2 : 8.4, kids: [], bio: n.outline ? 'bare' : n.pack.biome }; par.kids.push(o); by[id] = o; all.push(o); }
    const leaves = o => o.w = o.kids.length ? o.kids.reduce((s, k) => s + leaves(k), 0) + .3 : 1; leaves(hub);
    const put = (o, a0, a1, d) => { let a = a0; for (const k of o.kids) { const b = a + (a1 - a0) * k.w / o.kids.reduce((s, q) => s + q.w, 0), m = (a + b) / 2, D = d + (d ? 25 : 31); k.x = Math.cos(m) * D + R.range(-3, 3); k.z = Math.sin(m) * D + R.range(-3, 3); put(k, a, b, D); a = b; } }; put(hub, -.4, 5.883, 0);
    const kept = KV.PLACES?.[KV.lang]; if (kept && all.some(o => kept[o.id])) settle(all, kept); else for (let it = 0; it < 260; it++) {
      const push = (a, b, min, k) => { const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz) || .1; if (d >= min) return; const f = (min - d) / d * k; if (a !== hub) { a.x -= dx * f; a.z -= dz * f; } if (b !== hub) { b.x += dx * f; b.z += dz * f; } };
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) push(all[i], all[j], all[i].r + all[j].r + 6, .4);
      for (const o of all) if (o.par) { const len = o.r + o.par.r + 8, dx = o.x - o.par.x, dz = o.z - o.par.z, d = hyp(dx, dz) || .1, f = (d - len) / d * .12; o.x -= dx * f; o.z -= dz * f; if (o.par !== hub) { o.par.x += dx * f; o.par.z += dz * f; }
        for (const q of all) if (q !== o && q !== o.par) { const ex = o.par.x, ez = o.par.z, vx = o.x - ex, vz = o.z - ez, L = vx * vx + vz * vz || 1, t = KV.clamp(((q.x - ex) * vx + (q.z - ez) * vz) / L, 0, 1), px = q.x - ex - vx * t, pz = q.z - ez - vz * t, e = hyp(px, pz) || .1, min = q.r + 3; if (e < min && q !== hub) { q.x += px / e * (min - e) * .5; q.z += pz / e * (min - e) * .5; } } }
    }
    for (const o of all) if (o.par) { const dx = o.x - o.par.x, dz = o.z - o.par.z, d = hyp(dx, dz); o.dir = [dx / d, dz / d]; o.len = d; o.gate = d - o.r + .2; o.hx = o.x + o.dir[0] * 2.4; o.hz = o.z + o.dir[1] * 2.4; o.face = Math.atan2(-o.dir[0], -o.dir[1]); }
    return { all, by, hub };
  };

  const settle = (all, kept) => { const done = [all[0]], cross = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x)); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b); }, near = (q, a, b) => { const vx = b.x - a.x, vz = b.z - a.z, t = KV.clamp(((q.x - a.x) * vx + (q.z - a.z) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.sqrt((q.x - a.x - vx * t) ** 2 + (q.z - a.z - vz * t) ** 2); };
    for (const o of all) if (kept[o.id]) { [o.x, o.z] = kept[o.id]; done.push(o); }
    for (const o of all) if (o.par && !kept[o.id]) { const p = o.par, a0 = p.par ? Math.atan2(p.z - p.par.z, p.x - p.par.x) : 0, fits = (g = 1) => done.every(q => { const d = Math.sqrt((q.x - o.x) ** 2 + (q.z - o.z) ** 2); return d >= q.r + o.r + 5 * g && (q === p || near(q, p, o) > q.r + 2.5 * g) && (!q.par || q.par === p || q === p ? !q.par || near(o, q.par, q) > o.r + 2.5 * g : near(o, q.par, q) > o.r + 2.5 * g && !cross(p, o, q.par, q)); });
      find: for (let d = p.r + o.r + 8; d < 400; d += 3) for (let i = 0; i < 48; i++) { const a = a0 + (i % 2 ? 1 : -1) * (i + 1 >> 1) * Math.PI / 24; o.x = p.x + Math.cos(a) * d; o.z = p.z + Math.sin(a) * d; if (fits()) { o.ok = 1; break find; } }
      // No room with a good distance to everything: look closer, and stand a little tighter.
      if (!o.ok) look: for (const g of [.8, .5, .3]) for (let d = p.r + o.r + 8; d < 400; d += 2) for (let i = 0; i < 180; i++) { const a = a0 + i * Math.PI / 90; o.x = p.x + Math.cos(a) * d; o.z = p.z + Math.sin(a) * d; if (fits(g)) { o.ok = 1; break look; } }
      // Still none, as when all ways out from home are taken: never on top of another island, and across as few bridges as can be. `tests.html#graph` then asks for a better home.
      if (!o.ok) { let best = 1e9, at; for (let d = p.r + o.r + 8; d < 160; d += 4) for (let i = 0; i < 90; i++) { const a = a0 + i * Math.PI / 45; o.x = p.x + Math.cos(a) * d; o.z = p.z + Math.sin(a) * d; if (done.some(q => Math.sqrt((q.x - o.x) ** 2 + (q.z - o.z) ** 2) < q.r + o.r + 3)) continue; const n = d / 200 + done.filter(q => q !== p && near(q, p, o) < q.r + 1).length * 3 + done.filter(q => q.par && q !== p && (near(o, q.par, q) < o.r + 1 || q.par !== p && cross(p, o, q.par, q))).length; if (n < best) { best = n; at = [o.x, o.z]; } } if (at) [o.x, o.z] = at; } done.push(o); } };
  // Made once for each language and world, and shared by the map and by everybody who plays there.
  const made = {}; KV.places = (world = 'home') => { const k = KV.lang + '/' + world, n = KV.order.filter(id => KV.nodes[id].world === world).length; if (made[k]?.all.length !== n + 1) made[k] = KV.layout(world); for (const o of made[k].all) if (o.n) o.n = KV.nodes[o.id]; return made[k]; };

  W.build = eng => {
    W.eng = eng; W.world = eng.world; const L = KV.places(W.world); W.isles = L.all; W.byId = L.by; W.hub = L.hub; flights(); W.toys = []; W.p = { x: 0, z: 5, y: UP, ry: 0, isle: L.hub, v: 0, vx: 0, vz: 0, vy: 0, walk: 0 }; if (!W.ok) return;
    W.common ||= Object.fromEntries(Object.entries({ lock: g => KV.Build.lock(g), shell: g => KV.Build.shell(g), mote: g => KV.Build.mote(g), bird: g => KV.Build.bird(g), key: g => KV.Build.key(g) }).map(([k, f]) => { const g = new KV.Geo(k); f(g); return [k, GL.mesh(g)]; }));
    W.hats ||= KV.Build.hats.map(f => { if (!f) return null; const g = new KV.Geo(5); f(g); return GL.mesh(g); });
    W.keys ||= {}; W.doors ||= {};
    for (const p of KV.active) { let g = new KV.Geo(p.id); KV.Build.key(g, p.colour); W.keys[p.id] ||= GL.mesh(g); g = new KV.Geo(p.id); KV.Build.door(g, p.colour); W.doors[p.id] ||= GL.mesh(g); }
    for (const o of W.isles) { o.shut = 1; o.sol = o.nav = null; o.joy = o.hm = o.turn = undefined; } for (const el of W.labels.values()) el.remove(); W.labels.clear();
    W.refresh(true); if (W.coasts !== L) { W.coasts = L; GL.shore(shoreMap(W.isles)); }
    W.cam = null; W.endTour(); W.path = []; W.then = W.bump = null; cells.clear(); W.toys = toys();
  };
  // How far each place in the sea is from land, up to 12 steps, so that shallows and foam follow every bay.
  const shoreMap = isles => { const n = 1024, x0 = Math.min(...isles.map(o => o.x - o.r)) - 26, z0 = Math.min(...isles.map(o => o.z - o.r)) - 26, size = Math.max(Math.max(...isles.map(o => o.x + o.r)) + 26 - x0, Math.max(...isles.map(o => o.z + o.r)) + 26 - z0), px = size / n, D = new Float32Array(n * n).fill(12);
    for (const o of isles) { const C = coastOf(o), ph = C.ph, m = o.r * 1.2 + 13, at = (v, v0) => KV.clamp((v - v0) / px | 0, 0, n - 1); for (let j = at(o.z - m, z0); j <= at(o.z + m, z0); j++) for (let k = at(o.x - m, x0); k <= at(o.x + m, x0); k++) { const x = x0 + (k + .5) * px - o.x, z = z0 + (j + .5) * px - o.z, h = hyp(x, z); if (h > m) continue; const a = Math.atan2(z, x), wavy = Math.sin(a * 9 + ph[0] * 3 + 8.56) * .5 + Math.sin(a * 17 + ph[1] * 5 - 13.91) * .3 + Math.sin(a * 5 + 22.47 + ph[2]) * .4, d = h - o.r * 1.07 * C(a) - wavy * .25, i = j * n + k; if (d < D[i]) D[i] = d; } }
    return { n, x: x0, z: z0, size, data: D }; };
  // Where the camera stands beside a host during a quest, relative to the point it looks at. Tall scenery stays out of that line.
  const side = o => { const f = [o.dir[1], -o.dir[0]], s = f[1] > 0 ? 1 : -1; return [f[0] * s * 7.5 - o.dir[0] * 5, f[1] * s * 7.5 - o.dir[1] * 5]; };
  const inView = (o, x, z, gap) => { const [a, b] = side(o), px = x - o.dir[0] * 1.2, pz = z - o.dir[1] * 1.2, t = KV.clamp((px * a + pz * b) / (a * a + b * b), 0, 1); return hyp(px - a * t, pz - b * t) < gap; };
  // What grows when the key is won. It depends on the island's own name only, so it stays the same when islands or kinds
  // are added; `wonder: 'pond'` on an island chooses. With no room on land it sails.
  const KINDS = ['blossom', 'windmill', 'flowers', 'fountain', 'rainbow', 'lanterns', 'pond', 'crystals', 'balloon'], model = (k, f, seed) => { W.models ||= {}; if (!W.models[k]) { const g = new KV.Geo(seed || k); f(g); W.models[k] = GL.mesh(g); W.models[k].hard = g.hard; } return W.models[k]; };
  const wonder = (o, clear) => { const R = KV.rng('w' + o.id), luck = k => KV.rng(o.id + k).f(); let kind = o.n.wonder || KINDS.reduce((a, b) => luck(b) > luck(a) ? b : a); const c = o.n.pack.colour, B = KV.Build.WONDERS; o.bloom ??= 0; o.wx = 0;
    // a rainbow needs more room; without it, a tree in blossom grows instead
    for (const [gap, k] of kind === 'rainbow' ? [[1.4, kind], [1.15, kind], [.86, 'blossom']] : [[1.1, kind], [.86, kind]]) for (let i = 0; i < 90 && !o.wx; i++) { const a = R.f() * 6.283, d = R.range(.5, .74) * o.r, x = Math.cos(a) * d, z = Math.sin(a) * d; if (clear(x, z, gap)) { o.wx = x; o.wz = z; kind = k; } }
    o.kind = o.wx ? kind : 'boat'; o.grown = model(o.kind + (/flowers|boat/.test(o.kind) ? c : ''), g => B[o.kind](g, c)); o.sow = () => { const f = new KV.Geo('c' + o.id); KV.Build.carpet(f, o.r, (x, z, gap) => clear(x, z, gap) && P.free(o.hard, o.x + x, o.z + z, .1) && (!o.wx || hyp(x - o.wx, z - o.wz) > 1.9), c); return sown(f); }; };
  const canFly = to => W.eng.canTravel(to);
  const facing = o => Math.atan2(o.dir[0], o.dir[1]) * .3;
  const grownHard = o => o.grown.hard.map(s => P.move(P.turn(s, facing(o)), o.x + o.wx, o.z + o.wz, .97));
  const drawWonder = (o, t, put, pts) => { const b = o.bloom, e = b >= 1 ? 1 : 1 + Math.pow(2, -9 * b) * Math.sin((b * 10 - .75) * 2.094) * (b > 0 ? 1 : 0) - (b > 0 ? 0 : 1), x = o.x + o.wx, z = o.z + (o.wz || 0), ry = facing(o); if (b <= 0) { if (o.wx) { put(model('sprout', g => KV.Build.sprout(g)), M.trs(x, .97, z, o.x, 1 + Math.sin(t * 2 + o.x) * .03), { mist: o.mist }); pts.push(x, 1.6, z, .9, 1, .85, .4, -.25 - Math.sin(t * 2) * .1); } return; }
    for (const c of o.carpet ||= o.sow()) put(c.mesh, M.trs(o.x, .97 * (1 - Math.min(1, Math.max(.01, e))), o.z, 0, 1, 0, 0, Math.min(1, Math.max(.01, e))), { mist: o.mist }); for (let i = 0; i < 3; i++) { const a = t * (.35 + i * .1) + i * 2.1 + o.x, d = o.r * (.35 + .12 * i); put(W.common.bird, M.trs(o.x + Math.cos(a) * d, 2 + i * .35 + Math.sin(t * 1.7 + i) * .3, o.z + Math.sin(a) * d, -a, .2, 0, Math.sin(t * 11 + i) * .5, .2 * (1 + Math.sin(t * 11 + i) * .8)), { mist: o.mist, tint: [[1, .72, .4, .85], [.62, .75, 1, .85], [1, .66, .8, .85]][i], glow: .2 }); }
    if (o.kind === 'boat') { const a = t * .07 + o.x, d = o.r + 3.4; return put(o.grown, M.trs(o.x + Math.cos(a) * d, .12 + Math.sin(t * 1.3) * .05, o.z + Math.sin(a) * d, -a, e, 0, Math.sin(t * 1.1) * .05), { mist: o.mist }); }
    if (o.kind === 'pond' && W.stage?.o === o && W.stage.covers(x, z, 1.7)) return; // two waters side by side would look like one
    const lift = o.kind === 'balloon' ? 1.2 + Math.sin(t * .6 + o.x) * .5 : 0; put(o.grown, M.trs(x, .97 + lift * Math.min(1, b), z, o.kind === 'balloon' ? t * .1 : ry, Math.max(.01, e)), { mist: o.mist, glow: o.kind === 'crystals' ? .35 + Math.sin(t * 1.5) * .12 : o.kind === 'lanterns' ? .18 : 0 });
    if (o.kind === 'windmill') put(model('sails', g => KV.Build.WONDERS.sails(g)), M.mul(M.trs(x, .97, z, ry, Math.max(.01, e)), M.trs(0, 2.5, .85, 0, 1, 0, t * .7)), { mist: o.mist });
    if (o.kind === 'pond') put(model('duck', g => KV.Build.WONDERS.duck(g)), M.trs(x + Math.cos(t * .4) * .62, 1.24 + Math.sin(t * 2) * .015, z + Math.sin(t * .4) * .62, -t * .4, Math.max(.01, e)), { mist: o.mist });
    if (o.kind === 'fountain') for (let i = 0; i < 16; i++) { const f = (t * .8 + i / 16) % 1, a = i * 2.4; pts.push(x + Math.cos(a) * f * .95, 2.5 + f * 1.5 - f * f * 3.1, z + Math.sin(a) * f * .95, .26, .75, .95, 1, .8 * (1 - f * .5)); }
    if (o.kind === 'lanterns' || o.kind === 'crystals') pts.push(x, 2.5, z, 4.2, 1, .75, .4, -.14); if (o.kind === 'blossom') for (let i = 0; i < 6; i++) { const f = (t * .16 + i / 6) % 1; pts.push(x + Math.sin(i * 4 + t * .6) * 1.1, 3.4 - f * 2.4, z + Math.cos(i * 3 + t * .5) * 1.1, .16, 1, .75, .84, .9 * Math.min(1, (1 - f) * 4)); } };
  // Plants and stones are made once, in a few shapes, and every island shows copies of them. The grass is thinned out with distance.
  const shape = key => { const [kind, i = 0] = key.split('.'); return model('*' + key, g => KV.Build.KINDS[kind][1](g, +i)); }, sown = g => Object.entries(g.many).map(([k, l]) => ({ mesh: GL.copies(shape(k), l), share: k === 'grass' ? 1 : undefined }));
  // What the ground of an island knows: where people walk (red) and where it is dark beside something standing there (green).
  // The same map is used for the picture of the ground and to decide where grass can grow.
  const floorOf = (o, g, ways) => { const N = o.r > 10 ? 256 : 128, e = o.r * 1.06, T = new Uint8Array(N * N * 4), px = 2 * e / N, L = ways.map(([a, b]) => [0, 0, a * o.r * 1.1, b * o.r * 1.1, .5]), R0 = o.r * .30, gap = (h, x, z) => { if (h.w === undefined) return hyp(x - h.x, z - h.z) - h.r; const dx = x - h.x, dz = z - h.z, u = Math.abs(dx * h.ux + dz * h.uz) - h.w, v = Math.abs(dx * h.uz - dz * h.ux) - h.d; return hyp(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); };
    if (o === W.hub) L.push([0, 0, -7.6, -2.6, .55], [0, 0, 8, -3.2, .55], [0, 0, 0, -3.4, 1.1]);
    for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i += 4) { const x = (k + .5) * px - e, z = (j + .5) * px - e; let d = hyp(x, z) - R0; for (const [ax, az, bx, bz, w] of L) { const vx = bx - ax, vz = bz - az, t = KV.clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); d = Math.min(d, hyp(x - ax - vx * t, z - az - vz * t) - w); } T[i] = KV.clamp(.5 - d * .55, 0, 1) * 255; T[i + 1] = 255; }
    for (const h of g.hard) { const m = (h.w === undefined ? h.r : hyp(h.w, h.d)) + 1.5, lo = v => Math.max(0, (v - m + e) / px | 0), hi = v => Math.min(N - 1, (v + m + e) / px | 0); for (let j = lo(h.z); j <= hi(h.z); j++) for (let k = lo(h.x); k <= hi(h.x); k++) { const d = Math.max(0, gap(h, (k + .5) * px - e, (j + .5) * px - e)), i = (j * N + k) * 4 + 1; T[i] *= 1 - .5 * Math.exp(-d / .42); } }
    const [g0, g1, path] = KV.Build.lawn(o.bio), at = (x, z) => { const k = (x + e) / px | 0, j = (z + e) / px | 0; return k < 0 || j < 0 || k >= N || j >= N ? 255 : T[(j * N + k) * 4]; }; return { tex: GL.floor(N, T), x: o.x, z: o.z, e, g0, g1, path, walked: at, gap }; };
  const mow = (o, g) => { if (o.bio === 'bare') return; const R = KV.rng('l' + o.id), f = o.floor, C = coastOf(o), n = Math.round(o.r * o.r * 46), H = g.hard, l = g.many.grass = [], keep = [...(o.shells || []).map(([x, z]) => [x - o.x, z - o.z, .5]), ...(o.par ? [[o.hx - o.x, o.hz - o.z, .8]] : []), ...(o.wx ? [[o.wx, o.wz, 1.2]] : [])];
    for (let i = 0; i < n; i++) { const a = R.f() * 6.2832, q = Math.sqrt(R.f()) * .93, d = q * o.r * (1 + (C(a) - 1) * Math.min(1, Math.max(0, (q - .5) / .35))), x = Math.cos(a) * d, z = Math.sin(a) * d, w = f.walked(x, z) / 255; if (w > .40 || keep.some(k => hyp(x - k[0], z - k[1]) < k[2]) || H.some(h => f.gap(h, x, z) < .04)) continue;
      const lush = .5 + .5 * Math.sin(x * .7 + o.x) * Math.cos(z * .6 + o.z), s = (.17 + .13 * lush + .07 * R.f()) * (1 - .45 * KV.clamp((w - .12) / .28, 0, 1)) * (1 - .4 * KV.clamp((q - .82) / .1, 0, 1)); l.push(x, q < .8 ? .985 : q < .87 ? .96 : .90, z, R.f() * 6.28, R.range(.75, 1.2), s, R.f(), 0, 1, 1, 1, 0); } };
  // Meshes are made the first time an island comes near.
  const meshOf = o => { if (o.mesh) return o.mesh; const g = new KV.Geo(o.id), ways = [...o.kids.map(k => [k.dir[0], k.dir[1]]), ...(o.par ? [[-o.dir[0], -o.dir[1]]] : [])], lanes = (x, z, gap) => ways.every(([a, b]) => { const t = x * a + z * b; return t < 0 || Math.abs(x * b - z * a) > 1.5 + gap; }) && (!o.par || hyp(x - o.hx + o.x, z - o.hz + o.z) > 1.4 + gap && (gap < .85 || !inView(o, x, z, 1.5 + gap))), fly = o.fly || [], clear = (x, z, gap) => lanes(x, z, gap) && fly.every(f => f.x === undefined || hyp(x - f.x, z - f.z) > 1.3 + gap), free0 = clear;
    for (const f of fly) { const R = KV.rng('fly' + f.to); for (let i = 0; i < 400 && f.x === undefined; i++) { const a = R.f() * 6.283, d = R.range(.5, .68) * o.r, x = Math.cos(a) * d, z = Math.sin(a) * d; if (clear(x, z, i < 300 ? 1.4 : .7) && (o !== W.hub || [[0, -5], [-8.4, -4], [8.6, -4.6]].every(([u, v]) => hyp(x - u, z - v) > 4.4))) { f.x = x; f.z = z; g.at(x, .97, z, 0, 1, 0, 0, g => g.solid(.8)); } } }
    if (o.par && !o.n.outline) wonder(o, clear); const free = (x, z, gap) => free0(x, z, gap) && (!o.wx || hyp(x - o.wx, z - o.wz) > 1.7 + gap);
    KV.Build.ground(g, o.r, o.bio, coastOf(o)); KV.Build.shore(g, o.r, o.bio, coastOf(o), ways.map(([a, b]) => Math.atan2(b, a)), o.id);
    if (o === W.hub) { const spot = (x, z, r, f, s = 1, y = .97) => g.at(x, y, z, r, s, 0, 0, f); spot(0, -5, 0, g => KV.Build.keytree(g), 1.25); spot(-8.4, -4, .7, g => KV.Build.cottage(g), 1.25); spot(8.6, -4.6, -.5, g => KV.Build.lighthouse(g), 1.2); const R = KV.rng('hub'); const B = KV.Build, open = (x, z, q) => clear(x, z, .3) && hyp(x + 8.4, z + 4) > 2.4 + q && hyp(x - 8.6, z + 4.6) > 2.2 + q && hyp(x, z + 5) > 2.2 + q && hyp(x, z) > 5.4 && P.free(g.hard, x, z, q * .5); g.R = R;
      const some = (n, q, lo, hi, f) => { for (let i = 0, k = 0; i < n && k < n * 12; k++) { const a = R.f() * 6.28, d = R.range(lo, hi) * 15, x = Math.cos(a) * d, z = Math.sin(a) * d; if (open(x, z, q)) { spot(x, z, a * 7, g => f(g, i)); i++; } } }; some(7, 1.4, .56, .85, (g, i) => g.copy('birch.' + [1, 3][R.int(0, 1)], R.range(.9, 1.2))); some(3, 1, .6, .86, g => B.plant(g, 'bush', R.range(.9, 1.3))); some(5, .8, .6, .9, g => B.plant(g, 'stone', R.range(.3, .6), { tint: [.55, .36, .31] }));
      const C = ['#fffdf7', '#5a8ff0', '#f47c9b', '#ffd75c'].map(c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2)); for (let i = 0; i < 17; i++) { const a = R.f() * 6.28, d = R.range(.56, .84) * 15; for (let k = 0; k < 9; k++) { const x = Math.cos(a) * d + R.range(-.9, .9), z = Math.sin(a) * d + R.range(-.9, .9); if (open(x, z, .2)) spot(x, z, k, g => B.plant(g, i % 4 === 3 ? 'lupin' : 'daisy', R.range(.8, 1.25), { tint: C[i % 3] })); } } }
    else KV.Build.decor(g, o.r, o.bio, free, o.id);
    if (o.par) { const ry = Math.atan2(o.dir[0], o.dir[1]), s = o.par.r * .93; g.at(-o.dir[0] * (o.len - s), 0, -o.dir[1] * (o.len - s), ry, 1, 0, 0, g => KV.Build.bridge(g, o.len - s - o.r * .93)); g.at(-o.dir[0] * (o.r - 1.1), .95, -o.dir[1] * (o.r - 1.1), ry, 1, 0, 0, g => KV.Build.gate(g, o.n.pack.colour)); }
    o.hard = g.hard.map(s => P.move(s, o.x, o.z)); o.springs = g.springs.map(s => P.move(s, o.x, o.z)); o.mesh = GL.mesh(g); o.floor = floorOf(o, g, ways); if (o.par && !o.n.outline) { const R = KV.rng('s' + o.id); o.shells = []; const all = [...o.hard, ...(o.wx ? grownHard(o) : []), { x: o.hx, z: o.hz, r: .9 }], way = P.grid({ solids: () => all, inside: (x, z) => hyp(x - o.x, z - o.z) < shore(o, Math.atan2(z - o.z, x - o.x)) }, o.x, o.z, o.r, ME, front(o)); for (let i = 0; i < 400 && o.shells.length < 3; i++) { const a = R.f() * 6.28, d = R.range(.45, .8) * o.r, x = Math.cos(a) * d, z = Math.sin(a) * d; if (clear(x, z, -.4) && way.reach(o.x + x, o.z + z, .3) && P.free(all, o.x + x, o.z + z, .6)) o.shells.push([o.x + x, o.z + z]); } }
    mow(o, g); o.more = sown(g); return o.mesh; };

  const hosted = o => !!o.par && !o.n.outline && o.free, folkOf = o => { if (!o.folk) { const f = new KV.Geo(o.id); KV.Build.folk(f, o.n.pack.colour, o.id); o.folk = GL.mesh(f); } return o.folk; };
  // Where the lights lead: to the host of an island, or, if it lies in another world, to the balloon that goes there.
  const aim = id => { const o = W.byId[id]; if (o) return { o, x: o.hx, z: o.hz }; const s = KV.nodes[id] && KV.way(W.world, KV.nodes[id].world)?.[0], q = s && W.byId[s.door], f = q?.fly?.find(f => f.to === s.to); return q ? { o: q, to: s.to, x: q.x + (f?.x ?? 0), z: q.z + (f?.z ?? 0) } : null; };
  // Balloons to other worlds stand on the island where the journey starts, and on the landing place over there.
  const flights = () => { const add = (id, to) => { const o = W.byId[id]; if (!o || o.fly?.some(f => f.to === to)) return; (o.fly ||= []).push({ to }); o.mesh = null; }; for (const r of KV.routes) if (!r.closed) { if (r.from === W.world) add(r.door, r.id); if (r.id === W.world) add('hub', r.from); } };
  // Read what the learner has unlocked. Gates open and mist lifts with an animation unless `now`.
  W.refresh = now => { for (const o of W.isles) { o.st = o === W.hub ? 'gold' : W.eng.status(o.id); o.free = o.st !== 'locked' && o.st !== 'outline'; o.fog = o.free ? (o.st === 'due' ? .28 : 0) : o.st === 'outline' ? .85 : .62; o.dull = o.n && !o.n.outline ? W.eng.dull(o.id) : 0; o.leaf = o.n && !o.n.outline ? W.eng.leaves(o.id) : 0; o.won = o !== W.hub && (o.st === 'gold' || o.st === 'due' && W.eng.st(o.id).k === 2); if (!o.won) o.bloom = 0; if (now) { o.mist = o.fog; o.shut = o.free ? 0 : 1; if (o.won) o.bloom = 1; } } };
  // The doors that a new key opened are shown one after the other: the camera goes there, and only then does the door swing open. `hold` keeps them shut until
  // somebody is looking. `each(id)` says what it is and resolves when it has been said; whoever presses something goes on at once.
  W.hold = (ids = []) => { for (const o of W.isles) o.hold = ids.includes(o.id); };
  // A press goes on to the next door, `W.skip(true)` ends it all, and so does everything that leaves the world (W.endTour): the start page, the map, another player.
  W.endTour = () => { W.touring = W.show = W.skip = null; W.hold(); };
  W.tour = async (ids, each) => { const me = W.touring = {}, on = () => W.touring === me && W.mode === 'play'; if (!W.ok) { for (const id of ids) if (on()) { KV.Sound.fx('gate'); await each(id); } }
    else for (const id of ids.filter(id => W.byId[id]?.par)) { if (!on()) break; const o = W.byId[id]; let since = performance.now(); const step = p => { since = performance.now(); return Promise.race([p, new Promise(r => { W.skip = all => { if (all === true) { W.endTour(); r(); } else if (performance.now() - since > 700) r(); }; })]); }, nap = ms => new Promise(r => setTimeout(r, ms));
      // On a slow computer the camera needs longer: the door waits for it, but never more than five seconds.
      W.halt(); W.show = o; me.near = false; await step(nap(1500).then(async () => { for (let i = 0; i < 35 && !me.near && on(); i++) await nap(100); })); if (!on()) break; o.hold = false; W.burst(o.x - o.dir[0] * (o.r - 1.1), 2.6, o.z - o.dir[1] * (o.r - 1.1), 40); KV.Sound.fx('gate'); await step(Promise.all([each(id), nap(2400)])); }
    if (W.touring === me) W.endTour(); };
  W.setHero = (animal, colour, hat) => { if (!W.ok) return; const g = KV.Build.hero(animal, KV.SCARVES[colour % 6]); W.hero = Object.fromEntries(Object.entries(g).map(([k, v]) => [k, GL.mesh(v)])); W.hat = hat || 0; };

  // ---- moving ----------------------------------------------------------------------------------------
  const gatePt = (o, d) => [o.par.x + o.dir[0] * (o.gate - d), o.par.z + o.dir[1] * (o.gate - d)];
  const where = (x, z) => { let best = null, bd = 1e9; for (const o of W.isles) { const d = hyp(x - o.x, z - o.z) - o.r; if (d < bd) { bd = d; best = o; } } return [best, bd]; };

  // The place as physics sees it. Everything that moves, the player and the balls, uses this one description, and it is
  // read from the same shapes that are drawn: coasts, bridges, and whatever the models say is solid.
  const cells = new Map(), around = (x, z) => { const cx = x >> 4, cz = z >> 4, k = cx * 4096 + cz; let l = cells.get(k); if (!l) { const mx = cx * 16 + 8, mz = cz * 16 + 8; cells.set(k, l = W.isles.filter(o => { if (hyp(mx - o.x, mz - o.z) < o.r * 1.2 + 14) return true; if (!o.par) return false; const [t, s] = lane(o, mx, mz); return s < 14 && t > -14 && t < o.len + 14; })); } return l; };
  const lane = (o, x, z) => { const vx = x - o.par.x, vz = z - o.par.z; return [vx * o.dir[0] + vz * o.dir[1], Math.abs(vx * o.dir[1] - vz * o.dir[0])]; };
  // The coast is looked up often, so it is measured once all the way round.
  const coastOf = o => { if (o.coast) return o.coast; const f = KV.Build.coast(o.id, [...o.kids.map(k => Math.atan2(k.dir[1], k.dir[0])), ...(o.par ? [Math.atan2(-o.dir[1], -o.dir[0])] : [])]), N = 512, T = Float32Array.from({ length: N + 1 }, (_, i) => f(i / N * 2 * Math.PI)), g = a => { a = (a / (2 * Math.PI) % 1 + 1) % 1 * N; const i = a | 0; return T[i] + (T[i + 1] - T[i]) * (a - i); }; g.ph = f.ph; g.R = f.R; return o.coast = g; };
  const shore = (o, a) => o.r * coastOf(o)(a) * .9 - .1, onLand = (o, x, z) => { const d = hyp(x - o.x, z - o.z); return o.free && d < o.r * 1.02 && (d < o.r * .75 || d < shore(o, Math.atan2(z - o.z, x - o.x))); };
  const WIDE = .6, ends = o => [o.par.r * .8, o.free ? o.len - o.r * .8 : o.gate], onBridge = (o, x, z) => { if (!o.par?.free) return false; const [t, s] = lane(o, x, z), [a, b] = ends(o); return s <= WIDE && t >= a && t <= b; };
  const env = W.env = {
    inside: (x, z) => around(x, z).some(o => onLand(o, x, z) || onBridge(o, x, z)),
    // the nearest allowed point on the piece of land or bridge you came from, so you slide along its edge
    edge(x, z, px, pz) { let best = null, bd = 1e9; const add = (a, b) => { const d = hyp(a - x, b - z); if (d < bd) { bd = d; best = [a, b]; } };
      for (const o of around(px, pz)) { if (onLand(o, px, pz)) { const a = Math.atan2(z - o.z, x - o.x), d = Math.min(hyp(x - o.x, z - o.z), shore(o, a) - 1e-3); add(o.x + Math.cos(a) * d, o.z + Math.sin(a) * d); }
        if (onBridge(o, px, pz)) { const vx = x - o.par.x, vz = z - o.par.z, [a, b] = ends(o), t = KV.clamp(vx * o.dir[0] + vz * o.dir[1], a + 1e-3, b - 1e-3), s = KV.clamp(vx * o.dir[1] - vz * o.dir[0], 1e-3 - WIDE, WIDE - 1e-3); add(o.par.x + t * o.dir[0] + s * o.dir[1], o.par.z + t * o.dir[1] - s * o.dir[0]); } } return best; },
    solids(x, z) { const l = []; for (const o of around(x, z)) if (hyp(x - o.x, z - o.z) < o.r + 2) l.push(...solid(o)); return l; },
    // for something at height `h`: a bridge carries what is above it, not what floats beneath
    ground(x, z, h = 9) { let y = -1.6; const S = KV.Build.slope; for (const o of around(x, z)) { const d = hyp(x - o.x, z - o.z); if (d < o.r * 1.4) { const q = d / (o.r * coastOf(o)(Math.atan2(z - o.z, x - o.x))); let i = 1; while (i < S.length && S[i][0] < q) i++; if (i < S.length) y = Math.max(y, S[i - 1][1] + (S[i][1] - S[i - 1][1]) * KV.clamp((q - S[i - 1][0]) / (S[i][0] - S[i - 1][0]), 0, 1)); }
        if (o.par) { const [t, s] = lane(o, x, z), a = o.par.r * .93, L = o.len - a - o.r * .93; const top = .98 + Math.sin(KV.clamp((t - a) / L, 0, 1) * Math.PI) * .55; if (s < 1.05 && t > a && t < a + L && h > top - .5) y = Math.max(y, top); } } return y; } };
  // Everything solid on one island right now: scenery, the host, what has grown, and the doors while they are shut.
  const state = o => (o.free ? 1 : 0) + (o.bloom > .05 ? 2 : 0), solid = o => { const k = state(o); if (o.sol && o.solk === k) return o.sol; meshOf(o); const l = [...o.hard]; if (hosted(o)) l.push({ x: o.hx, z: o.hz, r: .9, top: 2.6, host: o.id }); if (o.bloom > .05 && o.wx && o.grown) l.push(...grownHard(o));
    if (o.par && !o.free) l.push({ x: o.x - o.dir[0] * (o.r - 1.1), z: o.z - o.dir[1] * (o.r - 1.1), w: 1.35, d: .12, ux: o.dir[1], uz: -o.dir[0], top: 3 }); o.solk = k; return o.sol = l; };
  const front = o => o === W.hub ? [0, 5] : [o.hx - o.dir[0] * 2.7, o.hz - o.dir[1] * 2.7], nav = W.nav = o => { const k = state(o); if (!o.nav || o.navk !== k) { o.nav = P.grid(env, o.x, o.z, o.r, ME - .03, front(o), .3); o.navk = k; } return o.nav; };
  // The two ends of a bridge, a few steps in on the grass, and the bridge somebody stands on.
  const landing = (o, side) => side === o ? [o.x - o.dir[0] * (o.r - 2.6), o.z - o.dir[1] * (o.r - 2.6)] : [o.par.x + o.dir[0] * (o.par.r - 2.6), o.par.z + o.dir[1] * (o.par.r - 2.6)], bridgeAt = (x, z) => around(x, z).some(o => onLand(o, x, z)) ? null : around(x, z).find(o => onBridge(o, x, z));
  // The way to b on island o, around everything solid, also when starting out on one of its bridges.
  const round = (o, a, b) => { const q = bridgeAt(...a); if (q && !P.clear(env, a, b, ME)) { const e = landing(q, q === o ? o : q.par); return [e, ...P.way(env, nav(o), e, b, ME)]; } return P.way(env, nav(o), a, b, ME); };

  const line = o => { const a = []; while (o) { a.unshift(o); o = o.par; } return a; };
  W.route = (from, to) => { const a = line(from), b = line(to); let i = 0; while (a[i] && a[i] === b[i]) i++; return [...a.slice(i - 1).reverse(), ...b.slice(i)]; };
  // Walk to an island. Stops at the first closed gate and reports it.
  W.goto = (id, then, again) => { if (!W.ok) return then?.(); if (!W.byId[id]) { const s = KV.way(W.world, KV.nodes[id].world)?.[0]; return s && W.goto(s.door, () => W.onTravel?.(s.to, id)); } const to = W.byId[id], p = W.p, r = W.route(p.isle, to), pts = [], last = () => pts[pts.length - 1] || [p.x, p.z], on = bridgeAt(p.x, p.z); let stop = null;
    for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], down = b.par === a, o = down ? b : a; if (i > 1 || on !== o) pts.push(...round(a, last(), landing(o, a))); if (down && !b.free) { pts.push(gatePt(b, .1)); stop = b; break; } pts.push(landing(o, b)); }
    if (!stop && to !== W.hub) pts.push(...round(to, last(), front(to)));
    set(pts, () => stop ? W.onGate?.(stop) : then?.(), () => W.goto(id, then, 1), again); };
  // A path, what happens at its end, and how to plan it again if something is in the way.
  const set = (path, then, anew, again) => { W.path = path; W.then = then; W.anew = anew; W.p.slow = 0; if (!again) W.p.tries = 0; if (!path.length) finish(true); };
  // Every walk ends here, once: `then` runs only for those who arrived. W.halt forgets a walk.
  W.halt = () => { W.path = []; W.then = W.anew = null; };
  const finish = ok => { const f = W.then; W.halt(); W.p.vx = W.p.vz = 0; if (ok) f?.(); };
  const stroll = (o, g, again) => set(round(o, [W.p.x, W.p.z], g), null, () => stroll(o, g, 1), again);
  // Is this spot on the screen on a balloon that is drawn there?
  const aloft = (cx, cy) => { if (!GL.vp || !W.view) return null; const r = GL.c.getBoundingClientRect(); for (const o of W.isles) if (o.free && o.fly) for (const f of o.fly) if (f.x !== undefined) for (const h of [1.8, 3.6, 5.2]) { const s = M.pt(GL.vp, [o.x + f.x, h, o.z + f.z]); if (s[3] > 0 && s[3] < 60 && hyp(cx - r.left - (s[0] * .5 + .5) * r.width, cy - r.top - (.5 - s[1] * .5) * r.height) < 1.35 / s[3] / Math.tan(W.view.fov / 2) * r.height / 2) return [o, f]; } return null; };
  const board = (o, f) => { const a = W.lead && aim(W.lead); W.goto(o.id, () => W.onTravel?.(f.to, a?.to === f.to && a.o === o ? W.lead : undefined)); };
  W.tap = (cx, cy) => { const up = aloft(cx, cy); if (up) return board(...up); const g = W.ground(cx, cy); if (!g) return; if (hyp(g[0] - W.p.x, g[1] - W.p.z + .6) < .8) return W.hop(); const [o, d] = where(...g); W.mark = { x: g[0], z: g[1], t: W.t };
    const f = d < 1.5 && o.free && o.fly?.find(f => hyp(g[0] - o.x - f.x, g[1] - o.z - f.z) < 1.8); if (f) return board(o, f);
    if (o === W.hub && d < 0) { W.halt(); if (hyp(g[0] + 8.4, g[1] + 5) < 3.2) return W.onSpot?.('house'); if (hyp(g[0] - 8.6, g[1] + 6) < 3) return W.onSpot?.('light'); if (hyp(g[0], g[1] + 6.5) < 3) return W.onSpot?.('tree'); }
    if (o !== W.hub && d < 1.5 && (!o.free || hyp(g[0] - o.hx, g[1] - o.hz) < 2.2)) return W.goto(o.id, () => W.onHost?.(o.id));
    if (d < 0 && o === W.p.isle) stroll(o, g); else if (d < 6) { W.goto(o.id, d < 0 ? () => stroll(o, g) : null); } };
  W.ground = (cx, cy) => { const c = GL.c, r = c.getBoundingClientRect(), nx = ((cx - r.left) / r.width * 2 - 1), ny = 1 - (cy - r.top) / r.height * 2, { eye, at, fov } = W.view, z = M.norm(M.sub(at, eye)), x = M.norm(M.cross(z, [0, 1, 0])), y = M.cross(x, z), t = Math.tan(fov / 2), a = r.width / r.height, d = z.map((v, i) => v + x[i] * nx * t * a + y[i] * ny * t); if (d[1] > -.02) return null; const k = (UP - eye[1]) / d[1]; return [eye[0] + d[0] * k, eye[2] + d[2] * k]; };

  const height = (x, z) => Math.max(.9, env.ground(x, z));
  W.keysDown = new Set();
  // Never inside a wall: when something grows where you stand, or a map jump lands badly, you are set down beside it.
  W.settle = () => { const p = W.p; if (!W.ok) return; if (P.stand(env, p.x, p.z, ME)) return; const g = nav(p.isle.free ? p.isle : W.hub), i = g.near(p.x, p.z); if (i >= 0) [p.x, p.z] = g.at(i); p.vx = p.vz = 0; };
  W.hop = (v = 7.4) => { const p = W.p; if (W.mode !== 'play' || p.up) return; p.up = 1; p.vy = v; KV.Sound.fx('hop'); };
  const move = W.move = dt => { const p = W.p, k = W.keysDown; W.settle(); let dx = 0, dz = 0; if (k.has('ArrowLeft') || k.has('a')) dx--; if (k.has('ArrowRight') || k.has('d')) dx++; if (k.has('ArrowUp') || k.has('w')) dz--; if (k.has('ArrowDown') || k.has('s')) dz++;
    const play = W.mode === 'play', keys = play && (dx || dz); let sp = 0; if (!play) W.path = []; else if (keys) { W.halt(); p.boing = 0; const l = hyp(dx, dz); dx /= l; dz /= l; sp = 7.2; }
    else if (W.path.length) { const [x, z] = W.path[0]; dx = x - p.x; dz = z - p.z; const l = hyp(dx, dz); if (l < .12) { W.path.shift(); if (!W.path.length) finish(true); return; } let far = l; for (let i = 1; i < W.path.length; i++) far += hyp(W.path[i][0] - W.path[i - 1][0], W.path[i][1] - W.path[i - 1][1]); dx /= l; dz /= l; sp = Math.min(far > 24 ? 12.5 : 8.6, l / dt); }
    // With the keys you gather speed and glide to a stop; on a path every step lands where it should.
    const e = W.path.length ? 1 : 1 - Math.exp(-dt * (keys ? 12 : 15)); p.vx += (dx * sp - p.vx) * e; p.vz += (dz * sp - p.vz) * e; if (!sp) dx = dz = 0; const want = hyp(p.vx, p.vz) * dt, x0 = p.x, z0 = p.z; let got = 0;
    if (want > .002) { got = P.walk(env, p, p.vx * dt, p.vz * dt, ME); p.vx = (p.x - x0) / dt; p.vz = (p.z - z0) / dt; } else p.vx = p.vz = 0; p.v += (got / dt - p.v) * Math.min(1, dt * 10);
    if (sp) { let a = Math.atan2(dx, dz) - p.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); p.ry += a * Math.min(1, dt * 11); }
    p.walk += got; if (!p.up && ((p.walk * .7) | 0) !== p.stp) { p.stp = (p.walk * .7) | 0; if (got) KV.Sound.fx('step'); }
    if (W.path.length) { p.slow = got < want * .3 ? (p.slow || 0) + dt : 0; if (p.slow > .35) { const again = W.anew; if (++p.tries < 3) again?.(); else if (p.tries === 3) { const g = nav(p.isle), i = g.near(p.x, p.z); if (i >= 0) [p.x, p.z] = g.at(i); again?.(); } else finish(false); } }
    if (keys) { const o = around(p.x, p.z).find(o => o.par?.free && !o.free && hyp(p.x - gatePt(o, 0)[0], p.z - gatePt(o, 0)[1]) < .75 && dx * o.dir[0] + dz * o.dir[1] > .3); if (o && W.bump !== o) { W.bump = o; W.onGate?.(o); } } if (W.bump && hyp(p.x - gatePt(W.bump, 0)[0], p.z - gatePt(W.bump, 0)[1]) > 4) W.bump = null;
    const [o, d] = where(p.x, p.z); if (d < 0 && o !== p.isle) { p.isle = o; W.onArrive?.(o.id); }
    // up and down: hops, and mushrooms that throw you into the air
    const g = height(p.x, p.z); if (p.up) { p.vy -= 22 * dt; p.y += p.vy * dt; if (p.y <= g && p.vy < 0) { p.y = g; p.up = 0; p.vy = 0; if (play) KV.Sound.fx('step'); } } else p.y += (g - p.y) * Math.min(1, dt * 14);
    if (play && o.springs) for (const s of o.springs) if (p.y < UP + .3 && p.vy <= 0 && P.touch(s, p.x, p.z, ME * .5)) { if (W.path.length) p.boing = 0; if ((p.boing = p.boing || 0) < 4) { p.up = 0; W.hop(9.5 - 2 * p.boing++); } }
    if (o.shells && d < 0 && !W.stage) { const m = W.eng.s.shells[o.id] || 0; o.shells.forEach(([x, z], i) => { if (!(m >> i & 1) && hyp(p.x - x, p.z - z) < 1) { W.eng.s.shells[o.id] = (W.eng.s.shells[o.id] || 0) | 1 << i; W.burst(x, 1.4, z, 14); KV.Sound.fx('shell'); W.onShell?.(); } }); } };

  // ---- playthings: a ball on every island, two at home. They never block anybody, and they always come back. -------
  const toys = () => [{ o: W.hub, r: .62, c: '#ef5b4c', at: [4, 3.4] }, { o: W.hub, r: .36, c: '#4f8fe8', at: [-3.4, 6] }, ...W.isles.filter(o => o.n && !o.n.outline).map(o => ({ o, r: .42, c: o.n.pack.colour }))];
  const place = b => { const o = b.o, R = KV.rng('t' + o.id); let h = b.at && [o.x + b.at[0], o.z + b.at[1]]; const ok = () => h && P.stand(env, ...h, b.r + .3) && nav(o).reach(...h) && (!o.wx || hyp(h[0] - o.x - o.wx, h[1] - o.z - o.wz) > 2 + b.r); for (let i = 0; i < 200 && !ok(); i++) { const a = R.f() * 6.283, d = R.range(.2, .75) * o.r; h = [o.x + Math.cos(a) * d, o.z + Math.sin(a) * d]; } b.home = h; Object.assign(b, { x: h[0], y: UP + b.r, z: h[1], vx: 0, vy: 0, vz: 0, wet: 0, m: M.id() }); };
  const back = b => { const y = 6.5; Object.assign(b, { x: b.home[0], y, z: b.home[1], vx: 0, vy: 0, vz: 0, wet: 0 }); W.burst(b.x, y, b.z, 16); KV.Sound.fx('shell'); };
  W.play = dt => { const p = W.p, live = [];
    for (const b of W.toys) { if (!b.o.free || Math.min(hyp(b.o.x - p.x, b.o.z - p.z) - b.o.r, b.home ? hyp(b.x - p.x, b.z - p.z) : 1e9) > 30) { b.live = 0; continue; } if (!b.home) place(b); if (!b.live && hyp(b.x - b.home[0], b.z - b.home[1]) > 40) place(b); b.live = 1; live.push(b); }
    for (const b of live) { const near = hyp(b.x - p.x, b.z - p.z) < 16, k = W.mode === 'play' ? P.kick(b, p, ME) : 0; if (k > 1.5) KV.Sound.fx('bounce', k);
      if (!b.vx && !b.vz && !b.vy && b.on && !k) { if ((b.rest = (b.rest || 0) + dt) > 3) { b.rest = 0; const [o, d] = where(b.x, b.z); if (d < 0 && !(o.free && nav(o).reach(b.x, b.z, ME + b.r))) back(b); } continue; } b.rest = 0;
      P.step(b, env, dt, (s, v) => { if (s === 'water') { W.burst(b.x, .3, b.z, 14, [.75, .95, 1]); if (near) KV.Sound.fx('splash'); } else { if (near && v > 1.6) KV.Sound.fx('bounce', v); if (s.host && v > 2) W.cheer(s.host); } });
      if (b.wet > 1.8 || !isFinite(b.x + b.y + b.z)) back(b); }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) P.knock(live[i], live[j]); return live; };

  W.burst = (x, y, z, n = 30, col) => { if (!W.ok) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 3; W.bursts.push({ x, y, z, vx: Math.cos(a) * s, vy: 2 + Math.random() * 4, vz: Math.sin(a) * s, t: 0, c: col || [[1, .8, .3], [1, .55, .45], [.5, .85, 1], [.7, 1, .6]][i % 4] }); } };
  W.lead = null; // island id the lights lead to
  // Models that are made once and kept, for whoever draws in the world besides this file; and a small nod from a host.
  W.kit = (k, f) => model(k, f); W.solids = (x, z) => env.solids(x, z); W.level = (x, z) => height(x, z); W.nod = o => { o.nod = W.t; };
  W.cheer = (id, sad) => { const o = W.byId[id]; if (o) { o.joy = sad ? 0 : W.t; o.hm = sad ? W.t : 0; } };

  // ---- one frame -----------------------------------------------------------------------------------------
  const frustum = o => { const v = W.view; if (!v) return true; const dx = o.x - v.at[0], dz = o.z - v.at[2]; return dx * dx + dz * dz < 125 * 125; };
  W.frame = dt => {
    W.t += dt; const t = W.t, p = W.p, draws = [], pts = [], put = (mesh, m, o) => mesh && draws.push({ mesh, m, ...o }); if (!p || !W.ok) return;
    // A key as somebody has it, with the leaves it has grown.
    const coat = o => o.dull ? [.5, .47, .43, .3 + .55 * o.dull] : o.st === 'silver' ? [.86, .92, .96, .8] : null; // dusty, silver or gold
    const putKey = (o, m, how) => { put(W.keys[o.n.pack.id], m, how); if (o.leaf) put(model('sprig' + o.leaf, g => KV.Build.sprig(g, o.leaf)), m, { ...how, tint: null }); };
    move(dt); const y = p.y, low = W.low = (W.low ?? 1) + (height(p.x, p.z) - (W.low ?? 1)) * Math.min(1, dt * 9); for (const b of W.play(dt)) if (!W.stage || hyp(b.x - W.stage.o.x, b.z - W.stage.o.z) > W.stage.o.r) put(model('toy' + b.c, g => KV.Build.toy(g, b.c)), M.mul(M.trs(b.x, b.y, b.z), M.mul(b.m, M.trs(0, 0, 0, 0, b.r))), {});
    // camera: a wide drifting view for the title, over the shoulder in play, close to the host in a puzzle
    const wide = GL.c.clientWidth > GL.c.clientHeight * 1.05; let at, eye, fov = .72, shift = [0, 0], q = W.quest && W.byId[W.quest];
    if (W.mode === 'title') { const a = 1.2 + Math.sin(t * .05) * .35; at = [0, 4.6, -2]; eye = [Math.sin(a - 1.1) * 30, 7.2, Math.cos(a - 1.1) * 30 - 2]; fov = wide ? .62 : .95; shift = wide ? [-.3, .05] : [0, -.3]; }
    else if (q) { const b = q === W.hub ? [p.x, p.z] : [q.hx - q.dir[0] * 1.2, q.hz - q.dir[1] * 1.2]; at = [b[0], 2, b[1]]; eye = [b[0] + (wide ? 1.6 : 0), 6.2, b[1] + 10.5]; fov = .6; shift = wide ? [.56, 0] : [0, -.62]; if (q !== W.hub) { const [a, c] = side(q), far = wide ? 1 : KV.clamp(1.15 / (GL.c.clientWidth / GL.c.clientHeight), 1.15, 2.1); eye = [b[0] + a * far, 3 + 2.4 * far, b[1] + c * far]; } }
    if (W.stage && q === W.stage.o) ({ at, eye, fov, shift } = W.stage.view(wide));
    else if (!q && W.mode !== 'title') { const z = wide ? 15 : 19; at = [p.x, low + .9, p.z - 1.2]; eye = [p.x, low + z * .86, p.z + z]; }
    if (W.show && W.mode === 'play' && !q) { const o = W.show, f = 1.1 - o.r, gx = o.x + o.dir[0] * f, gz = o.z + o.dir[1] * f, z = wide ? 1 : 1.35; at = [gx + o.dir[0] * 2, 2.5, gz + o.dir[1] * 2]; eye = [gx - o.dir[0] * 9.5 * z + o.dir[1] * 3.5, 5.4 * z, gz - o.dir[1] * 9.5 * z - o.dir[0] * 3.5]; fov = .74; if (W.touring) W.touring.near = W.cam && Math.hypot(...W.cam.eye.map((v, i) => v - eye[i])) < 1.6; }
    // the light turns with the picture: from behind the trees on the title, from the side while playing
    const sun = W.stage && q === W.stage.o ? { ...KV.LOOK.play, sun: W.stage.sun } : W.mode === 'title' ? KV.LOOK.title : KV.worlds.find(w => w.id === W.world)?.light || KV.LOOK.play, near1 = W.jump || !W.look ? 1 : 1 - Math.exp(-dt * 2.2); W.look = Object.fromEntries(['sun', 'disc'].map(k => [k, sun[k].map((v, i) => { const a = W.look?.[k][i] ?? v; return a + (v - a) * near1; })]));
    if (!W.cam) W.cam = { at: [...at], eye: [...eye], fov, shift: [...shift] }; const k = 1 - Math.exp(-dt * (W.jump ? 60 : 3.6)), C = W.cam; W.jump = 0; for (const n of ['at', 'eye', 'shift']) C[n] = C[n].map((v, i) => v + ({ at, eye, shift }[n][i] - v) * k); C.fov += (fov - C.fov) * k; W.view = C;

    const nearest = [], S = GL.vp && GL.sides(GL.vp), t0 = performance.now(); let fresh = 0; for (const o of W.isles) if (frustum(o)) nearest.push([hyp(o.x - C.at[0], o.z - C.at[2]) - o.r, o]); nearest.sort((a, b) => a[0] - b[0]);
    for (const [near, o] of nearest) { const dd = near + o.r;
      if (!o.hold) o.mist += (o.fog - o.mist) * Math.min(1, dt * 1.1); o.shut = KV.clamp(o.shut + (o.free && !o.hold ? -dt : dt) * .7, 0, 1);
      const far = dd > 60; if (S && !GL.sees(S, { m: M.id(), mesh: { mid: [o.x, 2, o.z], rad: Math.max(o.r + 8, o.par ? o.len - o.par.r + 3 : 0) } })) { if (o.won) o.bloom = Math.min(1, (o.bloom || 0) + dt * .55); continue; }
      // Making an island takes a moment, so only a few are made in one frame and the far ones appear a little later.
      if (!o.mesh) { if (fresh && performance.now() - t0 > 8) continue; fresh++; }
      const here = M.trs(o.x, 0, o.z); put(meshOf(o), here, { mist: o.mist, far, floor: o.floor }); for (const c of o.more) if (c.share === undefined || !far) put(c.mesh, here, { mist: o.mist, far, floor: o.floor, share: c.share && KV.clamp(1.25 - near / 38, .12, 1) }); if (o.free && !far) for (const f of o.fly || []) if (f.x !== undefined) { const up = canFly(f.to) ? .5 + Math.sin(t * .7) * .28 : 0; put(model('balloon', g => KV.Build.WONDERS.balloon(g)), M.trs(o.x + f.x, .97 + up, o.z + f.z, t * .1, 1.15), { mist: up ? o.mist : .5 }); if (up) pts.push(o.x + f.x, 1.6 + up, o.z + f.z, 3, 1, .8, .4, -.2); } if (o.won) o.bloom = Math.min(1, (o.bloom || 0) + dt * .55); if (o.sow && o.free && !far) drawWonder(o, t, put, pts);
      if (o.par && !far && W.stage?.o !== o) { const open = 1 - o.shut, ry = Math.atan2(o.dir[0], o.dir[1]), gx = o.x - o.dir[0] * (o.r - 1.1), gz = o.z - o.dir[1] * (o.r - 1.1), sw = open * open * (3 - 2 * open) * 1.75;
        for (const s of [0, 1]) { const side = s ? 1 : -1, rx = Math.cos(ry) * side * 1.12, rz = -Math.sin(ry) * side * 1.12; put(W.doors[o.n.pack.id], M.trs(gx + rx, .95, gz + rz, ry + (s ? Math.PI : 0) + (s ? 1 : -1) * -sw), { mist: o.mist * .5 }); }
        if (o.shut > .02) put(W.common.lock, M.trs(gx - o.dir[0] * .28, 2.1 - open * 3, gz - o.dir[1] * .28, ry + Math.PI, 1.05, 0, Math.sin(t * 2 + o.x) * .06 + open * 2), {}); }
      if (hosted(o) && !far) { const j = t - (o.joy || -9), h = t - (o.hm || -9), hop = j < 1.6 ? Math.abs(Math.sin(j * 8)) * .8 * (1 - j / 1.6) : 0, br = Math.sin(t * 2.2 + o.x) * .025, eyes = W.stage?.o === o && W.stage.look(), nd = t - (o.nod ?? -9), raw = eyes ? Math.atan2(eyes[0] - o.hx, eyes[2] - o.hz) : W.stage?.o === o ? W.stage.face : o === p.isle ? Math.atan2(p.x - o.hx, p.z - o.hz) : o.face, says = KV.Sound.now === o.id ? .5 + .5 * Math.sin(t * 17) * Math.sin(t * 5.3) : 0, to = q === o && W.stage?.o === o ? W.stage.face + KV.clamp(Math.atan2(Math.sin(raw - W.stage.face), Math.cos(raw - W.stage.face)), -.7, .7) : q === o ? raw : KV.clamp(raw, -1.1, 1.1), d = to - (o.turn ?? to), look = o.turn = (o.turn ?? to) + Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 8)); /* turns towards you, but never its back to the camera */ put(folkOf(o), M.trs(o.hx, 1 + hop + (nd < .35 ? Math.sin(nd * 8.98) * .16 : 0), o.hz, look + says * .05, 1.12 + br + says * .045, 0, h < 1.2 ? Math.sin(h * 9) * .13 : says * .03, 1.12 - br - says * .03), { mist: o.mist, whole: 1 });
        const m = W.eng.s.shells[o.id] || 0; o.shells.forEach(([x, z], i) => { if (!(m >> i & 1) && W.stage?.o !== o) put(W.common.shell, M.trs(x, 1.2 + Math.sin(t * 2 + i) * .06, z, Math.atan2(C.eye[0] - x, C.eye[2] - z) + Math.sin(t * .9 + i) * .6, 1.15, 1), { glow: .25 }); });
        if (o.st === 'gold' || o.st === 'silver' || o.st === 'due') putKey(o, M.trs(o.hx, 3.95 + Math.sin(t * 1.7 + o.z) * .14 + hop, o.hz, Math.atan2(C.eye[0] - o.hx, C.eye[2] - o.hz) + Math.sin(t * 1.1 + o.z) * .7, .8), { whole: 1, glow: .35 * (1 - .9 * o.dull), tint: coat(o) }); }
      if (o.mist > .06 && dd < 85) { const R = KV.rng('m' + o.id), n = o.st === 'outline' ? 5 : 8; for (let i = 0; i < n; i++) { const a = R.f() * 6.28 + t * .05 * (i % 2 ? 1 : -1), d = R.f() * o.r * .9; pts.push(o.x + Math.cos(a) * d, 1.6 + R.f() * 2.2 + Math.sin(t * .5 + i) * .3, o.z + Math.sin(a) * d, 5.5 + R.f() * 3.5, .86, .93, .96, Math.min(.42, o.mist * .5) * KV.clamp((85 - dd) / 25, 0, 1)); } } }

    if (W.stage && q === W.stage.o) { const s = W.stage; if (s.stand) { const e = 1 - Math.exp(-dt * 5); p.x += (s.stand[0] - p.x) * e; p.z += (s.stand[2] - p.z) * e; p.ry = Math.atan2(s.host.hx - p.x, s.host.hz - p.z) * .6; } s.draw(dt, put, pts); }

    // every gold or silver key hangs in the tree at home
    if (hyp(C.at[0], C.at[2]) < 48) { let i = 0; for (const o of W.isles) if (o.n && (o.st === 'gold' || o.st === 'silver' || o.st === 'due')) { const a = i * 2.4, r = 2.3 + (i % 5) * .46, h = 4.1 - (i % 4) * .22, x = Math.cos(a) * r, z = -5 + Math.sin(a) * r; put(model('thread', g => g.cyl(.02, .02, 1.9, 5, '#7a5641')), M.trs(x, h + .4, z), {}); putKey(o, M.trs(x, h, z, Math.sin(t * .5 + i * 2.4) * .7, .52, 0, Math.sin(t * 1.3 + i) * .14), { glow: .25 * (1 - .9 * o.dull), tint: coat(o) }); if (i % 2 === 0) pts.push(Math.cos(a) * r, h, -5 + Math.sin(a) * r, .9, 1, .8, .35, -.35); i++; } }

    // and a flower for every gold key stands around the sand at home
    if (hyp(C.at[0], C.at[2]) < 48) { let i = 0; for (const o of W.isles) if (o.won) { const a = 1.9 + i * .285, r = 6.9 + (i / 20 | 0) * .9; i++; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (hyp(x + 8.4, z + 4) > 2.6 && hyp(x - 8.6, z + 4.6) > 2.6) put(model('f' + o.n.pack.id, g => KV.Build.bigflower(g, o.n.pack.colour)), M.trs(x, .95, z, a, .62 * Math.max(.01, o.bloom)), {}); } }

    // the player
    if (W.hero && W.mode !== 'title') { const w = Math.min(1, p.v / 4), s = Math.sin(p.walk * 2.1), bob = Math.abs(Math.cos(p.walk * 2.1)) * .11 * w, joy = t - (W.joy ?? -9), hop = joy < 1.2 ? Math.abs(Math.sin(joy * 7.8)) * .7 * (1 - joy / 1.2) : 0, B = M.trs(p.x, y + bob + hop, p.z, p.ry, 1.12, w * .08, s * .045 * w), c = (m, x) => put(m, M.mul(B, x)); c(W.hero.body, M.id()); c(W.hero.head, M.trs(0, 1.5 + Math.sin(t * 2) * .012, .06, Math.sin(t * .6) * .12 * (1 - w), 1, w * -.06)); for (const q of [-1, 1]) c(W.hero.leg, M.trs(q * .19, .36, 0, 0, 1, s * q * .75 * w)); if (W.hats?.[W.hat]) c(W.hats[W.hat], M.trs(0, W.hat === 5 ? 1.62 : 1.86, .04, 0, 1, -.1)); }

    // Lysa the firefly, and the lights that lead the way. She is brighter while she speaks, but not while a host does.
    const talks = W.talk && (KV.Sound.now || 'lysa') === 'lysa', l = W.lysa ||= { x: 0, y: 3, z: 0 }; let tx = p.x + Math.sin(t * .9) * .5 + .95, ty = y + 2.5 + Math.sin(t * 2.3) * .16, tz = p.z + Math.cos(t * .7) * .4;
    if (W.mode === 'title') { tx = 2 + Math.sin(t * .4) * 4; ty = 3.4 + Math.sin(t) * .5; tz = 6 + Math.cos(t * .5) * 2; }
    const goal = W.lead && aim(W.lead), to = goal?.o; if (to && W.mode === 'play' && !q && (to !== p.isle || goal.to)) { const r = W.route(p.isle, to), P = [[p.x, p.z]]; for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], o = b.par === a ? b : a, s = b.par === a ? 1 : -1; P.push([a.x + s * o.dir[0] * a.r * .9, a.z + s * o.dir[1] * a.r * .9], [b.x - s * o.dir[0] * b.r * .9, b.z - s * o.dir[1] * b.r * .9]); } P.push([goal.x, goal.z]);
      let run = 0; const span = 34, f = (t * 3.2) % 1.7; for (let i = 1; i < P.length && run < span; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = hyp(bx - ax, bz - az); for (let s = (1.7 - run % 1.7) % 1.7 + f; s < L && run + s < span; s += 1.7) { const x = ax + (bx - ax) * s / L, z = az + (bz - az) * s / L, e = run + s; if (e > 1.4) { pts.push(x, height(x, z) + .55 + Math.sin(e * .8 - t * 3) * .13, z, 1, 1, .60, .12, -.95 * (1 - e / span)); if (e < 6.5) { tx = x; tz = z; ty = height(x, z) + 1.9 + Math.sin(t * 2.6) * .2; } } } run += L; } }
    if (q) { tx = p.x - (wide ? 1.5 : 1.3); ty = y + 3.25 + Math.sin(t * 2.3) * .14; tz = p.z + .3; }
    const lk = 1 - Math.exp(-dt * 3.2); l.x += (tx - l.x) * lk; l.y += (ty - l.y) * lk; l.z += (tz - l.z) * lk; put(W.common.mote, M.trs(l.x, l.y, l.z, Math.atan2(C.eye[0] - l.x, C.eye[2] - l.z), (talks ? 1.7 + Math.sin(t * 14) * .08 : 1.5) * (q ? .8 : 1)), { whole: 1, glow: .3 }); pts.push(l.x, l.y, l.z, talks ? 2.3 : 1.7, 1, .66, .2, -.42);
    if (W.mark && t - W.mark.t < .6) pts.push(W.mark.x, 1.15, W.mark.z, 1 + (t - W.mark.t) * 4, 1, 1, .9, -.7 * (1 - (t - W.mark.t) / .6));
    W.bursts = W.bursts.filter(b => (b.t += dt) < 1.3); for (const b of W.bursts) { b.vy -= 7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; pts.push(b.x, b.y, b.z, .6, ...b.c, -(1 - b.t / 1.3)); }
    for (let i = 0; i < 5; i++) { const a = t * .16 + i * 1.3, r = 20 + i * 5; put(W.common.bird, M.trs(C.at[0] + Math.cos(a) * r, 9 + i * 1.3 + Math.sin(t + i), C.at[2] - 8 + Math.sin(a) * r, -a, .9, 0, Math.sin(t * 5 + i) * .12, .9 * (1 + Math.sin(t * 7 + i) * .7)), {}); }
    GL.frame({ eye: C.eye, at: C.at, fov: C.fov, shift: C.shift, t, draws, pts, q: W.q, look: W.look, who: W.stage && q === W.stage.o ? W.stage.see : W.mode === 'play' && !W.show ? [p.x, y, p.z] : null, rug: W.stage && q === W.stage.o ? W.stage.rug : null });
    W.drawLabels(nearest);
  };

  // Round signs over the islands: a picture, never something that has to be read.
  W.drawLabels = near => { const box = W.labelBox; if (!box) return; const seen = new Set(), w = GL.c.clientWidth, h = GL.c.clientHeight;
    if (W.mode === 'play' && !W.quest) for (const [d, o] of near) { if (o === W.hub || o.st === 'outline' || d > 34) continue; const lock = o.st === 'locked'; if (lock && !(o.par === W.hub || o.par.free)) continue; const p = lock ? [o.x - o.dir[0] * (o.r - 1.1), 4.6, o.z - o.dir[1] * (o.r - 1.1)] : [o.hx, o.st === 'open' ? 4.1 : 5, o.hz], s = M.pt(GL.vp, p); if (s[3] < 0 || Math.abs(s[0]) > 1.1 || Math.abs(s[1]) > 1.1) continue;
      let el = W.labels.get(o.id); if (!el) { el = document.createElement('button'); el.type = 'button'; el.onclick = e => { e.stopPropagation(); W.goto(o.id, () => W.onHost?.(o.id)); }; W.labels.set(o.id, el); box.append(el); }
      const cls = 'sign ' + o.st + (W.lead && W.byId[W.lead] === o ? ' lead' : ''); if (el.className !== cls) { el.className = cls; el.style.setProperty('--c', o.n.pack.colour); el.setAttribute('aria-label', KV.t(o.n.name)); el.innerHTML = `<b class="${[...o.n.icon].length > 3 ? 's' : ''}">${KV.esc(o.n.icon)}</b>`; }
      const z = KV.clamp(1.25 - s[3] / 75, .55, 1.05); el.style.transform = `translate(${(s[0] * .5 + .5) * w}px,${(.5 - s[1] * .5) * h}px) translate(-50%,-100%) scale(${z.toFixed(2)})`; el.style.display = ''; seen.add(o.id); }
    // A balloon has a sign too, with the picture of the world it goes to.
    const to = W.lead && aim(W.lead); if (W.mode === 'play' && !W.quest) for (const [d, o] of near) if (o.free && d < 34) for (const f of o.fly || []) { if (f.x === undefined) continue; const s = M.pt(GL.vp, [o.x + f.x, 7.2, o.z + f.z]), id = 'fly:' + f.to, w0 = KV.worlds.find(x => x.id === f.to); if (s[3] < 0 || Math.abs(s[0]) > 1.1 || Math.abs(s[1]) > 1.1) continue;
      let el = W.labels.get(id); if (!el) { el = document.createElement('button'); el.type = 'button'; el.onclick = e => { e.stopPropagation(); board(o, f); }; el.style.setProperty('--c', '#d9694a'); el.setAttribute('aria-label', KV.t(w0.name)); el.innerHTML = `<b>${KV.esc(w0.icon || '🎈')}</b>`; W.labels.set(id, el); box.append(el); }
      el.className = 'sign ' + (canFly(f.to) ? 'open' : 'locked') + (to?.to === f.to && to.o === o ? ' lead' : ''); const z = KV.clamp(1.25 - s[3] / 75, .55, 1.05); el.style.transform = `translate(${(s[0] * .5 + .5) * w}px,${(.5 - s[1] * .5) * h}px) translate(-50%,-100%) scale(${z.toFixed(2)})`; el.style.display = ''; seen.add(id); }
    for (const [id, el] of W.labels) if (!seen.has(id)) el.style.display = 'none'; };
})();
