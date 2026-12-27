// What several kinds of exercise on the stage share, besides the kit that each one gets from stage.js: pieces of models, and two ways to place the camera. Loaded before the kinds.
'use strict';
(() => {
  // Something flat that stands, laid on its back with its middle at x, z and its underside at y; and several models made into one, so that they are drawn in one go.
  const lie = (g, x = 0, y = 0, z = 0) => { const v = g.v; for (let i = 0; i < v.length; i += 10) { const b = v[i + 1] - g.h / 2, c = v[i + 2], nb = v[i + 4], nc = v[i + 5]; v[i] += x; v[i + 1] = c + y; v[i + 2] = z - b; v[i + 4] = nc; v[i + 5] = -nb; } return g; }, lift = (g, y) => { for (let i = 1; i < g.v.length; i += 10) g.v[i] += y; return g; };
  const join = (...l) => { const o = { v: [], x: [] }; for (const g of l) { for (const a of g.v) o.v.push(a); for (const a of g.x) o.x.push(a); } return o; };
  // A smooth round hoop lying down: r wide, w thick, its middle at height y.
  const hoop = (g, r, y, w, col, n = 44, m = 9) => { const c = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16) / 255), C = [c, c, c], P = (i, j) => { const a = i / n * 6.2832, b = j / m * 6.2832, x = Math.cos(a), z = Math.sin(a), e = Math.cos(b), f = Math.sin(b); return [[x * (r + e * w), y + f * w, z * (r + e * w)], [x * e, f, z * e]]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j + 1), e = P(i + 1, j); g.tri(a[0], b[0], d[0], C, 0, [a[1], b[1], d[1]], 0); g.tri(a[0], d[0], e[0], C, 0, [a[1], d[1], e[1]], 0); } };

  // Something flat on the face of a standing board: letters, or counters that otherwise lie on the table. `y z` is the foot of the board, `tilt` how far it leans, `deep` its thickness.
  const dots = l => l.kind === 'heap' && l.parts.every(p => /^(dot|ten)/.test(p.key));
  const face = (l, s, h, { deep = .12, tilt = -.55, y = 0, z = 0 } = {}) => l.parts.map(p => { const lies = l.kind === 'heap', Y = lies ? h / 2 - p.z * s : (h - l.h * s) / 2 + p.y * s, Z = deep - .006 + (lies ? p.y * s : 0), c = Math.cos(tilt), n = Math.sin(tilt); return { ...p, x: p.x * s, y: y + Y * c - Z * n, z: z + Y * n + Z * c, s: p.s * s, rx: tilt + (lies ? Math.PI / 2 : 0) }; });
  // A figure that is cut out (Solid.cut) stands on its foot; how tall it really is shows when it has been made. Then it can hang in the middle of a board.
  const tall = new Map(), cut = l => l.parts.length === 1 && /^(sign|shape|blob|yes|no)/.test(l.parts[0].key) ? l.parts[0] : null, hung = l => { const p = cut(l); if (!p) return l; let g; if (!tall.has(p.key)) { g = p.make(); tall.set(p.key, g.h); } return { ...l, kind: 'flat', h: tall.get(p.key), parts: [{ ...p, make: () => { const q = g || p.make(); g = null; return q; } }] }; };
  // A camera that sees all of a box on the stage (u from -half to half, v from v0 down to v1, h up to `high`) below the words at the top, on any screen. `tilt`: how steeply it looks down; `cut`: what stands
  // between the eye and the stage opens up from .45 above this height.
  const fit = (K, { half, v0, v1, high = .8, tilt = .82, least = 7.4, top: most = .54, foot = -.95, side = .97, cut = -.4 }) => { let was = '', view; const T = Math.tan(.35), co = Math.cos(tilt), si = Math.sin(tilt), P = []; for (const u of [-half, half]) for (const v of [v0, v1]) for (const h of [0, high]) P.push([u, v, h]);
    K.view = () => { const c0 = KV.GL.c, top = Math.min(most, K.top()), now = c0.clientWidth + 'x' + c0.clientHeight + ',' + top.toFixed(2); if (now === was) return view; was = now; const a = c0.clientWidth / c0.clientHeight || 1, see = (c, d) => { let lo = 9, hi = -9, x = 0; for (const p of P) { const dv = p[1] - c, dh = p[2] - .4, z = Math.max(.1, dv * co - dh * si + d), y = (dv * si + dh * co) / z / T; lo = Math.min(lo, y); hi = Math.max(hi, y); x = Math.max(x, Math.abs(p[0]) / z / T / a); } return [lo, hi, x]; };
      for (let d = least, c; ; d *= 1.03) { let a0 = v1 - 6, b0 = v0 + 6; for (let i = 0; i < 24; i++) { c = (a0 + b0) / 2; const [lo, hi] = see(c, d); if (lo + hi > top + foot) a0 = c; else b0 = c; } const [lo, hi, x] = see(c, d); if (hi - lo <= top - foot && x <= side || d > 60) return view = { at: K.at(0, c, .4), eye: K.at(0, c - d * co, .4 + d * si), fov: .7, shift: [0, 0] }; } };
    // Trees and gates between the eye and the stage open up, all the way down to its nearest edge.
    const ready = K.ready; K.ready = () => { ready(); const v = K.wide ? -1.4 : .2; /* not the player, who stands beside it */ K.see = [...K.at(0, v, cut), Math.hypot(half, v - v1) * 2.8];
      const [x, , z] = K.at(0, 1.3), [, , dx, dz] = K.rug[0]; K.rug = [[x, z, dx, dz], [half + .1, v1 - 1.5, v0 - 1.2, K.rug[1][3]]]; /* flowers lie flat over the whole width, not only in front of the usual table */ }; };

  Object.assign(KV.Stage, { lie, join, lift, hoop, dots, face, hung, fit });
})();
