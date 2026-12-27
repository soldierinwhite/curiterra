// The stage: an exercise that is played in the world itself, in front of whoever lives there, instead of as pictures on a panel. Things have weight and cast shadows; some are
// alive. This file is what all kinds of exercise share: the place, the camera, pieces that fly, fall, bounce and can be carried. Each kind has a file of its own in src/stage/.
// Every piece one can touch is still an ordinary button that lies, unseen, where the piece is on the screen. So Lysa, a keyboard, a screen reader and the verifiers use the
// stage as they use the panel. What is right or wrong follows from the buttons alone and never waits for a picture. Without WebGL the panel is used as before: KV.Stage.can(k).
'use strict';
(() => {
  const t = KV.t, S = KV.Sound, W = KV.World, { M, Look } = KV, hyp = Math.hypot, UPP = 1, TOP = .34, el = id => document.getElementById(id); let now = null;

  // Which way the stage lies, seen from the host: along the path if nothing stands there, otherwise turned until the table has room and no house or tree hides it.
  const ways = {}, room = (o, q, half, deep) => ways[[o.id, half.toFixed(1), deep.toFixed(1), W.isles.length]] ||= (() => { let best = null, low = 1e9;
    for (let i = 0; i < 24; i++) { const a = Math.atan2(q.dir[1], q.dir[0]) + (i + 1 >> 1) * (i % 2 ? 1 : -1) * .2618, dx = Math.cos(a), dz = Math.sin(a), at = (u, v) => [q.hx - dx * 2.4 - dz * u + dx * v, q.hz - dz * 2.4 + dx * u + dz * v]; let cost = (i + 1 >> 1) * .6;
      for (let u = -half; u <= half; u += .55) for (let v = 1.6; v > -deep; v -= .55) { const [x, z] = at(u, v); if (W.level(x, z) < UPP - .06) cost += 4; let c = 0; for (const s of W.solids(x, z)) { const tall = (s.top ?? 9) > 2.4; /* a tree through the table is worse than a stone under it */ if (KV.Phys.touch(s, x, z, tall ? .55 : .25)) c = Math.max(c, tall ? 30 : 6); } cost += c; }
      // What stands between the eye and the table: only what is higher than the line of sight there. A trunk carries a crown that is wider than itself.
      for (let v = -deep; v > -8; v -= .6) { const h = UPP + 6.3 * (-deep - v) / (8.2 - deep) * .8; for (let u = -half; u <= half; u += .6) { const [x, z] = at(u, v); for (const s of W.solids(x, z)) if ((s.top ?? 9) > h && KV.Phys.touch(s, x, z, s.w === undefined && (s.top ?? 9) > 3 ? 1.3 : .3)) { cost += 2; break; } } }
      if (cost < low) { low = cost; best = [dx, dz]; } } return best; })();

  const DISC = { key: 'stage.disc', make: g => { g.fine = 1.5; g.cyl(.39, .37, .03, 28, '#ffcf1f', 0, true); } };
  const Stage = KV.Stage = {
    TOP, kinds: {}, // type of task: { can(k), play(kit, k, box, api) }
    can: k => { const o = W.ok && !KV.GL.gl?.isContextLost?.() && W.mode === 'quest' && W.byId[W.quest], kind = Stage.kinds[k.type]; return !!(o && (o.par || o === W.hub) && kind && Look.can(k.show) && (!kind.can || kind.can(k))); },
    close() { if (!now) return; now.dead = true; now = W.stage = null; el('quest').classList.remove('world'); Look.trim(); },
    play(k, box, api) { el('quest').classList.add('world'); const K = open(k, box, api), w = Stage.kinds[k.type].play(K, k, box, api); K.ready(); return w; },
  };

  // The kit for one exercise. A place on the stage is u to the right, v towards the host, h up from the ground; the camera looks along v.
  const open = (k, box, api) => { const o = W.byId[W.quest], host = o.par ? o : { hx: o.x, hz: o.z - .6, dir: [0, -1] } /* at home nobody stands there: the table is laid on the sand before the tree */, wide = innerWidth > innerHeight * 1.05, R = KV.rng(k.type + Math.floor(W.t)), pieces = [], props = []; let held = null, frame = 0;
    const K = { k, o, wide, R, TOP, pieces, half: wide ? 3.3 : 2.35, near: 2.4, far: 1.75, zoom: 0 /* how close the camera may come on a wide screen */, focus: null, over: false, dead: false, calm: W.lag > 150 }; if (K.calm) W.jump = 1; /* on a very slow computer everything is in its place at once, and the camera too */
    // Every part of a model is made when it is first drawn, a few in each picture, so that nothing stutters.
    const made = p => { if (!Look.has(p.key)) { if (frame > 7) return null; const t0 = performance.now(), m = Look.mesh(p.key, p.make); frame += performance.now() - t0; return m; } return Look.mesh(p.key, p.make); };
    let ox, oz, dx, dz, turn; const at = K.at = (u, v, h = 0) => [ox - dz * u + dx * v, UPP + h, oz + dx * u + dz * v], back = (x, z) => [-(x - ox) * dz + (z - oz) * dx, (x - ox) * dx + (z - oz) * dz];
    // Under the finger: where the line of sight meets a height above the ground.
    K.under = (ev, h) => { const V = W.view, c = KV.GL.c.getBoundingClientRect(), z = M.norm(M.sub(V.at, V.eye)), x = M.norm(M.cross(z, [0, 1, 0])), y = M.cross(x, z), f = Math.tan(V.fov / 2), a = c.width / c.height, nx = (ev.clientX - c.left) / c.width * 2 - 1 + V.shift[0], ny = 1 - (ev.clientY - c.top) / c.height * 2 + V.shift[1], d = z.map((v, i) => v + x[i] * nx * f * a + y[i] * ny * f); if (d[1] > -.02) return null; const s = (UPP + h - V.eye[1]) / d[1]; return back(V.eye[0] + d[0] * s, V.eye[2] + d[2] * s); };
    K.later = (ms, f) => setTimeout(() => { if (!K.dead) f(); }, ms); K.wait = ms => new Promise(r => setTimeout(r, ms));
    K.nod = () => W.nod(o); K.burst = (u, v, h, n = 6) => W.burst(...at(u, v, h), n);

    // Something that only stands there: a part from looks.js, or [key, make].
    K.prop = (p, u = 0, v = 0, h = 0, more) => { const q = { ...Array.isArray(p) ? { key: p[0], make: p[1], x: 0, y: 0, z: 0, s: 1 } : p, u, v, h, ...more }; props.push(q); return q; };
    // A low table with a cloth: w wide, from v0 (near the host) to v1 (near the eye), its top at h.
    K.table = (w, v0, v1, h = TOP) => K.prop([`stage.table${w.toFixed(2)},${(v0 - v1).toFixed(2)},${h}`, g => { g.fine = 1; KV.Things.table(g, w, v0 - v1, h - .04); }], 0, (v0 + v1) / 2);

    // A piece: a look (looks.js) that lives on the stage. `u v h` is where it belongs, `s` its size. It falls from above when the exercise begins (`calm`: it is there at once).
    K.add = ({ look, u = 0, v = 0, h = TOP, s = 1, ry = 0, rx = 0, calm = K.calm, alive, delay = pieces.length * .05, lift = 0 }) => { const parts = look.parts.map(p => ({ ...p, m: M.trs(p.x, p.y, p.z, p.ry || 0, p.s, p.rx || 0, p.rz || 0, p.sy ?? p.s), hop: -9 })), q = { look, parts, home: [u, v, h], u, v, h: h + (calm ? 0 : 4.5 + delay * 3), ry, rx: 0, rz: 0, lean: rx, sq: 0, vs: 0, vh: 0, wait: calm ? 0 : delay, s, size: s, alive, next: 2 + R.f() * 5, lift, shook: -9, cheer: 0, fades: 0 };
      // In a bow to a new place, which it keeps. `then` is only for what is seen and heard: never for what is right.
      q.go = (u, v, h = q.home[2], { s = q.s, soft, long = soft ? .3 : .5, high = soft ? .25 : 1.5, spin = 0, then } = {}) => { q.home = [u, v, h]; q.s = s; q.wait = Math.min(q.wait, 0); q.vh = 0; q.fly = { t: 0, from: [q.u, q.v, q.h], long, high, spin, then, soft }; return q; };
      q.hop = (vh = 3.2) => { q.vh = vh; q.vs = 1.5; return q; }; q.shake = () => { q.shook = W.t; return q; }; q.put = (u, v, h = q.home[2]) => { q.home = [u, v, h]; return q; }; q.swap = l => { q.look = l; q.parts = l.parts.map(p => ({ ...p, m: M.trs(p.x, p.y, p.z, p.ry || 0, p.s, p.rx || 0, p.rz || 0, p.sy ?? p.s), hop: -9 })); return q; }; q.gone = () => { q.dead = true; q.b?.remove(); const i = pieces.indexOf(q); if (i >= 0) pieces.splice(i, 1); };
      pieces.push(q); return q; };
    // Makes a piece something to press: `cls` as on the panel, so that everything that reads the panel reads the stage too.
    K.button = (q, cls, label, tap) => { const b = q.b = document.createElement('button'); let down = null, moved = false, far = 0; b.type = 'button'; b.className = 'real ' + cls; b.setAttribute('aria-label', label || t('Choice')); b.onclick = () => { if (moved) { moved = false; return; } if (b.disabled || held) return; tap?.(q); };
      // `q.drag(place, ev)`: let go over the place [u, v] under the finger, at the height where the piece was at home. Returns true if it takes care of the piece; otherwise it goes home again.
      b.onpointerdown = ev => { if (down || !q.drag || K.over || held || b.disabled || q.wait > 0 || ev.button) return; down = [ev.clientX, ev.clientY, ev.pointerId]; far = 0; moved = false; b.setPointerCapture?.(ev.pointerId); };
      b.onpointermove = ev => { if (!down || ev.pointerId !== down[2]) return; /* another finger resting on it changes nothing */ far = Math.max(far, hyp(ev.clientX - down[0], ev.clientY - down[1])); if (!held && hyp(ev.clientX - down[0], ev.clientY - down[1]) > 9) { held = q; moved = true; q.fly = null; b.classList.add('held'); S.fx('tap'); q.pick?.(); } if (held === q) { const p = K.under(ev, q.home[2] + .9); if (p) q.to = [KV.clamp(p[0], -4.4, 4.4), KV.clamp(p[1], -3.6, 2.6)]; } };
      // Small hands slide a little when they press: if it never went far from where it began, it was a press after all. `loose`: such a thing would otherwise be laid down wherever it is let go.
      // `q.drop` hears that a carry was broken off, for instance by a call.
      const up = ev => { if (!down) return; const slip = ev && Math.max(far, hyp(ev.clientX - down[0], ev.clientY - down[1])) < 24; down = null; if (held !== q) return; held = null; b.classList.remove('held'); q.to = null; q.vh = 0; const p = ev && K.under(ev, q.home[2]); if (!ev) q.drop?.(); if (!(p && !K.over && !(slip && q.loose) && q.drag(p, ev))) { if (!q.fly) q.go(...q.home, { soft: true }); if (slip && !K.over && !b.disabled) tap?.(q); } };
      b.onpointerup = ev => { if (down && ev.pointerId !== down[2]) return; up(ev); setTimeout(() => moved = false); }; b.onpointercancel = ev => { if (down && ev.pointerId !== down[2]) return; up(); moved = false; }; if (q.touch !== false) box.append(b); return b; };
    // A round button on the screen, not in the world: done, undo.
    K.go = (icon, label, tap, cls = 'go') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = KV.icon(icon); b.setAttribute('aria-label', label); b.onclick = tap; box.append(b); return b; };

    // What the question shows, on a bench in front of the host. What can be counted is counted aloud when it is touched. Returns the piece, with `gap`: where something is missing.
    K.show = (v, { u = 0, at: V = 1.05, w = wide ? 5.4 : 3.9, d = 1.5, h = .8, big = 1.25, bench = true } = {}) => { if (!v) return null; let l = Look.of(v); const ear = v.t === 'ear', far = l.w; if (l.kind === 'flat') l = Look.board(l, { pad: .3, deep: .14 }); const s = Math.min(big, (w - .3) / l.w, l.kind === 'heap' ? (d - .1) / l.d : 9, 1.9 / l.h), W0 = Math.max(l.w * s + .5, 1.7), D0 = Math.max(1, Math.min(d, l.d * s + .35));
      if (bench) K.prop([`stage.bench${W0.toFixed(2)},${D0.toFixed(2)}`, () => KV.Solid.slab(W0, D0, h, { r: .22, col: '#cf9a5c', wood: .05, bevel: .07 })], u, V); const q = K.add({ look: l, u, v: V, h, s, delay: 0 }); q.isShow = true;
      if (ear) K.button(q, 'ear2', t('Listen again'), () => { q.vs = -3; KV.Play.listen?.(); }); else if (k.hide) K.button(q, 'ear2', t('Listen again'), () => { q.vs = -2; KV.Play.listen?.(); });
      else { let n = 0; for (const p of q.parts) if (p.it !== undefined) { const e = p.e = document.createElement('i'); e.className = 'real spot2'; e.onclick = () => { p.hop = W.t; if (p.counted) return; p.counted = true; S.fx('pop', n); S.say(String(++n)); }; box.append(e); } }
      const g = q.parts.find(p => p.key.startsWith('board') && p.key.includes(Look.COLOURS.GOLD)); q.gap = g && { u: u + g.x * s, v: V - g.z * s, h, s }; q.far = far; return q; };

    const spring = (q, dt) => { q.vs += (-q.sq * 260 - q.vs * 13) * dt; q.sq = KV.clamp(q.sq + q.vs * dt, -.4, .4); }; K.spring = spring;
    const screen = (p, V) => { const a = M.pt(V, p), c = KV.GL.c; return [(a[0] * .5 + .5) * c.clientWidth, (.5 - a[1] * .5) * c.clientHeight, a[3]]; };
    // Lays an unseen button over something w wide, h high and d deep that stands at u, v, h.
    const cover = K.cover = (e, u, v, h, w, hi, d, min = 44) => { const V = KV.GL.vp, [x, y, far] = screen(at(u, v, h + hi / 2), V), px = KV.GL.c.clientHeight / 2 / Math.tan(W.view.fov / 2) / far; e.style.width = Math.max(min, w * px) + 'px'; e.style.height = Math.max(min, (hi * .82 + d * .56) * px) + 'px'; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };

    // The button of what stands in front begins where the thing behind it ends, so that a press low on that one does not choose the wrong one.
    K.below = q => { const o = q.behind, H = parseFloat(q.b.style.height), [x, y] = screen(at(q.u, q.v, q.h + q.look.h * q.size / 2), KV.GL.vp), foot = screen(at(o.home[0], o.home[1] - o.look.d * o.s / 2, o.home[2]), KV.GL.vp)[1], up = y - H / 2, cut = KV.clamp(foot - up, 0, H - 44); if (cut > 0) { q.b.style.height = H - cut + 'px'; q.b.style.transform = `translate(${x.toFixed(1)}px,${(y + cut / 2).toFixed(1)}px)`; } };

    // Called when everything has been laid out: finds room on the island and opens the stage.
    K.ready = () => { [dx, dz] = room(o, host, K.half, K.near); ox = host.hx - dx * 2.4; oz = host.hz - dz * 2.4; K.host = host; turn = K.turn = Math.atan2(-dx, -dz);
      now = W.stage = K; K.face = turn; K.rug = [[ox, oz, dx, dz], [K.half, -K.near, K.far, UPP + 1.5]]; K.sun = M.norm([-dx * .55 + dz * .62, 1.05, -dz * .55 - dx * .62]); // behind the left shoulder of whoever looks: lit from the front, shadows to the right
      K.see = [...at(0, .7, .1), K.half * 1.7]; // trees and houses that hide the table open up in a round window
      K.stand = at(wide ? -(K.half + .6) : -2.5, wide ? .3 : 1.9); S.fx('pop', 0); };
    // From above the bridge towards the host. On a tall screen further back, until the whole width is seen.
    // How high the picture is free, below the words at the top: 1 is the upper edge of the screen and -1 the lower one. Asked now and then, as the words may change and a telephone be turned.
    let asked = 0, sky = .5, size = ''; K.top = () => { const s = innerWidth + 'x' + innerHeight; if (s !== size || !(asked++ % 15)) { size = s; const r = document.getElementById('qAsk')?.getBoundingClientRect(); sky = r?.height ? 1 - 2 * (r.bottom + 6) / innerHeight : .7; } return sky; };
    // On a low screen, such as a telephone lying down, the words would hide what they are about: the camera moves back and looks up until all that matters is seen below them. `K.must`: more points that have to be seen.
    let lowWas = '', lowView; const lower = V => { const top = K.top(), a = innerWidth / innerHeight, now = size + top.toFixed(2); if (now === lowWas) return lowView; lowWas = now; const P = [...K.must || []]; for (const q of pieces) { const [u, v, h] = q.home, w = q.look.w * q.s / 2, d = q.look.d * q.s / 2; for (const s of [-1, 1]) P.push([u + s * w, v, h + q.look.h * q.s], [u + s * w, v - d, h]); }
      const T = Math.tan(V.fov / 2), dir = V.at.map((x, i) => V.eye[i] - x), M3 = M.persp(V.fov, a, .5, 700), W3 = P.map(p => at(...p)); for (let m = .55; ; m *= 1.03) { const eye = V.at.map((x, i) => x + dir[i] * m), vp = M.mul(M3, M.look(eye, V.at)); let lo = 9, hi = -9, x = 0; for (const p of W3) { const q = M.pt(vp, p); lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); x = Math.max(x, Math.abs(q[0])); } if (hi - lo <= top + .95 && x <= .95 || m > 3) return lowView = { ...V, eye, shift: [0, hi - top] }; } };
    K.view = wide => { const a = innerWidth / innerHeight, f = Math.max(K.zoom && wide ? K.zoom : wide ? .9 : 1.24, (K.half + .1) / (3.72 * a * .96)); const c = -.15 - Math.max(0, K.near - 2.8) * .45, g = f + Math.max(0, K.near - 2.8) * (wide ? .1 : .04); const V = { at: at(0, c, .55), eye: at(0, c - 8 * g, .3 + 6 * g), fov: .7, shift: [0, .1] }; return innerHeight < 480 ? lower(V) : V; };
    // Does something of the island lie where the exercise is?
    K.covers = (x, z, r) => { const [u, v] = back(x, z); return Math.abs(u) < K.half + r && v > -K.near - r && v < K.far + r; };
    K.look = () => { const q = held || K.focus || pieces.find(q => q.fly && !q.fly.soft); return q ? at(q.u, q.v) : null; };
    K.draw = (dt, put3, pts) => { const T = W.t; frame = 0; K.tick?.(dt, T, put3, pts);
      for (const p of props) { if (p.hide) continue; const m = made(p); if (m) put3(m, M.trs(...at(p.u, p.v, p.h), turn + (p.ry || 0), p.s || 1, p.rx || 0, p.rz || 0, p.sy ?? p.s ?? 1), { whole: 1, glow: p.glow || 0, tint: p.tint }); }
      for (const q of [...pieces]) { if (q.wait > 0) { q.wait -= dt; continue; } spring(q, dt); const [u, v, h] = q.home, cl = q.b?.classList;
        if (held === q && q.to) { const e = 1 - Math.exp(-dt * 13), u0 = q.u, v0 = q.v; q.u += (q.to[0] - q.u) * e; q.v += (q.to[1] - q.v) * e; q.h += (h + .9 - q.h) * e; const vu = (q.u - u0) / Math.max(dt, .001), vv = (q.v - v0) / Math.max(dt, .001); q.rz += (KV.clamp(-vu * .09, -.6, .6) - q.rz) * e; q.rx += (KV.clamp(-vv * .09, -.6, .6) - q.rx) * e; q.size += (q.s * 1.08 - q.size) * e; }
        else if (q.fly) { const f = q.fly; f.t += dt / f.long; const e = Math.min(1, f.t), s = e * e * (3 - 2 * e); q.u = f.from[0] + (u - f.from[0]) * s; q.v = f.from[1] + (v - f.from[1]) * s; q.h = f.from[2] + (h - f.from[2]) * e + f.high * 4 * e * (1 - e); q.rx = q.alive === 'hop' || f.soft ? 0 : Math.sin(e * 6.2832) * .5 * (q.look.kind === 'thing' ? 1 : .3); q.rz *= .8; if (f.spin) q.spin = f.spin * s * 6.2832; if (e >= 1) { q.fly = null; q.rx = q.rz = 0; q.spin = 0; q.vs = f.soft ? 0 : -3.2; f.then?.(q); if (!f.soft && f.then === undefined) S.fx('tap'); } }
        else { if (q.h > h || q.vh) { q.vh -= 17 * dt; q.h += q.vh * dt; if (q.h <= h) { q.h = h; if (q.vh < -2.2) { q.vs = Math.max(-4, q.vh * .5); q.vh *= q.look.kind === 'thing' ? -.32 : -.18; if (!q.fell) { q.fell = true; q.landed?.(); } } else q.vh = 0; } } else q.h += (h - q.h) * (1 - Math.exp(-dt * 9)); const e = 1 - Math.exp(-dt * 9); q.u += (u - q.u) * e; q.v += (v - q.v) * e; q.rx += -q.rx * e; q.rz += -q.rz * e;
          // Life while waiting: a frog hops on the spot, a fish turns over, a ball rocks.
          if (q.alive && !q.vh && !K.over && !q.b?.disabled && (q.next -= dt) < 0) { q.next = 3 + R.f() * 7; if (q.alive === 'roll') q.roll = T; else { q.vh = 2.6 * Math.min(1, q.s + .2); q.vs = 1.5; q.want = q.ry + (R.f() - .5) * 1.2; } } if (q.want !== undefined) q.ry += (KV.clamp(q.want, -.9, .9) - q.ry) * e * .6; if (q.roll) q.rz = Math.sin((T - q.roll) * 6) * .3 * Math.exp(-(T - q.roll) * 1.6);
          if (q.cheer && T > q.cheer) { q.vh = 3.4; q.cheer = 0; } }
        if (held !== q) q.size += (q.s - q.size) * (1 - Math.exp(-dt * 8)); const off = !!q.b?.disabled; q.fades += ((off ? 1 : 0) - q.fades) * (1 - Math.exp(-dt * 7)); if (cl?.contains('shake') && T - q.shook > .7) q.shook = T;
        // What is heard, or pointed out, bobs up and down; a wrong one shakes, sinks a little and loses its colour.
        const w = T - q.shook, sh = w < .6 ? Math.sin(w * 34) * .12 * (1 - w / .6) : 0, call = cl?.contains('hear') || cl?.contains('glow') || cl?.contains('sel'), up = q.up = (q.up || 0) + ((call ? .16 + .1 * Math.sin(T * 7) : 0) + q.lift - (q.up || 0)) * (1 - Math.exp(-dt * 10));
        const s = Math.max(.001, q.size * (1 - .14 * q.fades)), B = M.trs(...at(q.u + sh, q.v, q.h + up), turn + q.ry + (q.spin || 0), s * (1 - q.sq * .5), q.rx + q.lean, q.rz + sh * .4, s * (1 + q.sq)), how = { whole: 1, glow: held === q ? .12 : call ? .16 : 0, tint: q.fades > .02 ? [.62, .64, .62, .62 * q.fades] : q.tint };
        for (const p of q.parts) { if (p.hide) continue; const m = made(p); if (!m) continue; const c = T - p.hop, y = c < .5 ? Math.sin(c / .5 * Math.PI) * .4 : 0, come = p.come ? .12 + Math.abs(Math.sin(T * 3)) * .3 : 0; put3(m, y || come ? M.mul(B, M.mul(M.trs(0, y + come, 0), p.m)) : p.m === null ? B : M.mul(B, p.m), p.counted ? { ...how, glow: how.glow + .1 } : p.tint && !(q.fades > .02) ? { ...how, tint: p.tint } : how);
          // What has been counted keeps a yellow disc under it, so that whoever loses the thread sees where to go on.
          if (p.counted) { const d = made(DISC); if (d) put3(d, M.mul(B, M.trs(p.x, p.y + .012, p.z, 0, p.s)), how); } } }
      if (!KV.GL.vp || !box.isConnected) return;
      for (const q of pieces) { if (q.b) cover(q.b, q.u, q.v, q.h, q.look.w * q.size, q.look.h * q.size, q.look.d * q.size); if (q.b && q.behind) K.below(q); if (q.parts.some(p => p.e)) for (const p of q.parts) if (p.e) cover(p.e, q.u + p.x * q.size, q.v - p.z * q.size, q.h + p.y * q.size, .6 * q.size, .5 * q.size, .3 * q.size, 26); } K.after?.(); };
    return K; };
})();
