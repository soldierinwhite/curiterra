// A tiny WebGL2 renderer: coloured models and many copies of them, one sun with soft shadows, sea, sky, glow. Its programs are in shaders.js.
// Written from scratch so the game is one small file with no dependencies, on any tablet, offline.
'use strict';
(() => {
  const M = KV.M = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b) { const o = Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    // translate * rotY * rotX * rotZ * scale: enough for everything here
    trs(x, y, z, ry = 0, s = 1, rx = 0, rz = 0, sy = s) {
      const c = Math.cos(ry), n = Math.sin(ry), a = Math.cos(rx), b = Math.sin(rx), e = Math.cos(rz), f = Math.sin(rz);
      return [(c * e + n * b * f) * s, a * f * s, (-n * e + c * b * f) * s, 0, (-c * f + n * b * e) * sy, a * e * sy, (n * f + c * b * e) * sy, 0, n * a * s, -b * s, c * a * s, 0, x, y, z, 1]; },
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), d = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + f) * d, -1, 0, 0, 2 * n * f * d, 0]; },
    ortho(s, n, f) { return [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]; },
    look(e, t) { let z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; },
    pt(m, p) { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [0, 1, 2].map(i => (m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]) / w).concat(w); },
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  Object.assign(M, { sub, dot, cross, norm });

  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n', COPY = 12;
  // What a chip can carry: smoothing, glow, how much of the grass stands, the most dots for each point of the screen, and in millions altogether.
  const LEVELS = [{ samples: 2, bloom: 0, grass: .3, cap: 1.25, dots: .75 }, { samples: 2, bloom: 4, grass: .5, cap: 1.5, dots: .9 }, { samples: 4, bloom: 2, grass: 1, cap: 1.75, dots: 4 }];

  KV.GL = {
    level: 2, LEVELS, COPY,
    init(canvas) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false; this.c = canvas;
      // A picture that can hold more light than the screen can show. Without it everything goes straight to the screen.
      this.fmt = gl.getExtension('EXT_color_buffer_float') ? gl.R11F_G11F_B10F : gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : 0;
      const who = gl.getExtension('WEBGL_debug_renderer_info'), chip = this.chip = who ? String(gl.getParameter(who.UNMASKED_RENDERER_WEBGL)) : ''; this.level = /swiftshader|llvmpipe|basic render/i.test(chip) ? 0 : /intel(?!.*arc)|mali|adreno|powervr|videocore/i.test(chip) ? 1 : 2;
      const prog = ([v, f]) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, HEAD + (this.fmt ? '' : '#define DIRECT\n') + (this.level < 2 ? '#define LIGHTER\n' : '') + s); gl.compileShader(h); gl.attachShader(p, h); }
        gl.linkProgram(p); return p; };
      // All are handed to the chip first and asked for afterwards, so that they can be prepared side by side.
      const all = Object.entries(KV.SHADERS).map(([k, s]) => [k, prog(s)]); this.p = {};
      for (const [k, p] of all) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('shader ' + k, gl.getProgramInfoLog(p), ...(gl.getAttachedShaders(p) || []).map(s => gl.getShaderInfoLog(s))); return false; }
        const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } this.p[k] = { p, u }; gl.useProgram(p); for (const [name, unit] of [['uSh', 0], ['uMap', 1], ['uWave', 2], ['uShore', 3], ['uP', 4], ['uB', 5], ['uGrain', 6]]) if (u[name]) gl.uniform1i(u[name], unit); }
      const quad = gl.createBuffer(); this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.pb = gl.createBuffer(); this.pv = gl.createVertexArray(); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
      // what a model without copies has instead of them: one copy, where it is, in its own size and colours
      gl.vertexAttrib4f(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 1, 1, 0, 0); gl.vertexAttrib4f(6, 1, 1, 1, 1);
      const S = this.S = 2048; this.st = this.tex(0, { w: S, h: S, inner: gl.DEPTH_COMPONENT24, format: gl.DEPTH_COMPONENT, type: gl.UNSIGNED_INT }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      this.sf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.st, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.none = this.tex(1, { w: 1, h: 1, data: new Uint8Array([0, 255, 0, 0]) }); this.waves(); const G = KV.rng('grain'); this.gt = this.tex(6, { w: 256, h: 256, data: Uint8Array.from({ length: 65536 }, () => G.f() * 256), inner: gl.R8, format: gl.RED, repeat: 1 }); this.shore({ n: 1, x: 0, z: 0, size: 1, data: new Float32Array([12]) });
      gl.enable(gl.DEPTH_TEST); return true;
    },
    tex(unit, { w, h, data = null, inner, format, type, repeat, mips }) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner || gl.RGBA8, w, h, 0, format || gl.RGBA, type || gl.UNSIGNED_BYTE, data);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (mips) gl.generateMipmap(gl.TEXTURE_2D); return t; },
    // One tile of sea: forty waves that all fit it a whole number of times, so it repeats without an edge.
    waves() { const N = 256, R = KV.rng('sea'), X = new Float32Array(N * N), Z = new Float32Array(N * N), sin = Float32Array.from({ length: N }, (_, i) => Math.sin(i / N * 2 * Math.PI)); let top = 0;
      for (let i = 0; i < 40; i++) { const l = 2 + 22 * R.f() ** 1.6, a = R.range(-1.25, 1.25) + .5, kx = Math.round(l * Math.cos(a)), kz = Math.round(l * Math.sin(a)), f = R.int(0, N - 1), h = 1 / Math.sqrt(Math.hypot(kx, kz) + 1); for (let z = 0, j = 0; z < N; z++) for (let x = 0; x < N; x++, j++) { const s = sin[(kx * x + kz * z + f) & N - 1] * h; X[j] += s * kx * h; Z[j] += s * kz * h; } }
      for (let j = 0; j < N * N; j++) top = Math.max(top, Math.abs(X[j]), Math.abs(Z[j])); const D = new Uint8Array(N * N * 4); for (let j = 0; j < N * N; j++) { const x = X[j] / top, z = Z[j] / top; D[j * 4] = 127.5 + x * 127; D[j * 4 + 1] = 127.5 + z * 127; D[j * 4 + 2] = Math.min(1, x * x + z * z) * 255; D[j * 4 + 3] = 255; }
      this.wt = this.tex(2, { w: N, h: N, data: D, repeat: 1, mips: 1 }); },
    // How far it is from each place to the nearest coast, for the whole archipelago: n by n numbers from corner x, z.
    shore({ n, x, z, size, data }) { const gl = this.gl; if (this.cs) gl.deleteTexture(this.cs); this.cs = this.tex(3, { w: n, h: n, data, inner: gl.R16F, format: gl.RED, type: gl.FLOAT }); this.sea = [x, z, size]; },
    floor(n, data) { return this.tex(1, { w: n, h: n, data }); },
    mesh(geo) {
      // 24 bytes a corner: place, normal, colour with sway, and what it is made of
      const gl = this.gl, v = geo.v, x = geo.x, n = v.length / 10, B = new ArrayBuffer(n * 24), F = new Float32Array(B), I = new Int8Array(B), U = new Uint8Array(B), vao = gl.createVertexArray(), buf = gl.createBuffer(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], u8 = v => v <= 0 ? 0 : v >= 1 ? 255 : v * 255 + .5;
      for (let i = 0; i < n; i++) { const a = i * 10, f = i * 6, b = i * 24; for (let k = 0; k < 3; k++) { const p = v[a + k]; F[f + k] = p; if (p < lo[k]) lo[k] = p; if (p > hi[k]) hi[k] = p; I[b + 12 + k] = Math.round(v[a + 3 + k] * 127); U[b + 16 + k] = u8(v[a + 6 + k]); } U[b + 19] = u8(v[a + 9]); U[b + 20] = x[i * 2]; U[b + 21] = u8(x[i * 2 + 1]); }
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW); this.corners(); gl.bindVertexArray(null);
      // the smallest easy ball around the model, to skip it when it is off screen
      return { vao, buf, n, mid: n ? lo.map((v, k) => (v + hi[k]) / 2) : [0, 0, 0], rad: n ? Math.hypot(...hi.map((v, k) => v - lo[k])) / 2 : 0 };
    },
    corners() { const gl = this.gl; for (const [i, n, t, o] of [[0, 3, gl.FLOAT, 0], [1, 4, gl.BYTE, 12], [2, 4, gl.UNSIGNED_BYTE, 16], [3, 4, gl.UNSIGNED_BYTE, 20]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, t !== gl.FLOAT, 24, o); } },
    // The same model many times in one go. `list` holds 12 numbers for each: x y z turn, width height seed 0, red green blue 0.
    copies(mesh, list) { const gl = this.gl, vao = gl.createVertexArray(), a = new Float32Array(list), buf = gl.createBuffer(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf); this.corners(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
      for (const i of [0, 1, 2]) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(4 + i, 1); } gl.bindVertexArray(null);
      let big = 0; for (let i = 0; i < a.length; i += COPY) { for (let k = 0; k < 3; k++) { const p = a[i + k]; if (p < lo[k]) lo[k] = p; if (p > hi[k]) hi[k] = p; } big = Math.max(big, a[i + 4], a[i + 5]); }
      return { vao, n: mesh.n, count: a.length / COPY, mid: lo.map((v, k) => (v + hi[k]) / 2), rad: Math.hypot(...hi.map((v, k) => v - lo[k])) / 2 + big * (mesh.rad + Math.hypot(...mesh.mid)) }; },
    size(q) { const c = this.c, L = LEVELS[this.level], d = Math.min(devicePixelRatio || 1, q || 9, L.cap, Math.sqrt(L.dots * 1e6 / (c.clientWidth * c.clientHeight || 1))), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } if (this.fmt && w && h && this.made !== w + ' ' + h + ' ' + this.level) this.targets(w, h, L); },
    // The pictures drawn on the way to the screen.
    targets(w, h, L) { const gl = this.gl, T = this.T; if (T) { T.fbs.forEach(f => gl.deleteFramebuffer(f)); T.texs.forEach(t => gl.deleteTexture(t)); T.rbs.forEach(r => gl.deleteRenderbuffer(r)); } const N = this.T = { fbs: [], texs: [], rbs: [], glow: [] }, samples = Math.min(L.samples, gl.getInternalformatParameter(gl.RENDERBUFFER, this.fmt, gl.SAMPLES)?.[0] || 0);
      const fb = () => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); N.fbs.push(f); return f; }, rb = (at, f) => { const r = gl.createRenderbuffer(); N.rbs.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); };
      const pic = (w, h) => { const half = this.fmt === gl.RGBA16F, t = this.tex(4, { w, h, inner: this.fmt, format: half ? gl.RGBA : gl.RGB, type: gl.HALF_FLOAT }); N.texs.push(t); const f = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h }; };
      N.scene = fb(); rb(gl.COLOR_ATTACHMENT0, this.fmt); rb(gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24); const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; N.flat = pic(w, h);
      if (L.bloom) for (let i = 0, a = w / L.bloom | 0, b = h / L.bloom | 0; i < 5 && a > 7 && b > 7; i++, a >>= 1, b >>= 1) N.glow.push(pic(a, b)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.made = w + ' ' + h + ' ' + this.level; if (!ok) console.error('picture', w, h, samples); },
    pass(p, from, to, z) { const gl = this.gl, P = this.p[p]; gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : this.c.width, to ? to.h : this.c.height); gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, from.t); if (P.u.uS) gl.uniform3f(P.u.uS, 1 / from.w, 1 / from.h, z); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
    finish() { const gl = this.gl, { scene, flat, glow } = this.T, { w, h } = flat; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, scene); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.quad); glow.forEach((g, i) => this.pass('down', i ? glow[i - 1] : flat, g, i ? 0 : 1)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = glow.length - 1; i > 0; i--) this.pass('up', glow[i], glow[i - 1], 0); gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, glow.length ? glow[0].t : this.none); this.pass('finish', flat, null, glow.length ? .30 : 0); gl.enable(gl.DEPTH_TEST); },
    // The six sides of what a camera sees; a ball outside one of them cannot be in the picture.
    sides(V) { const row = i => [V[i], V[4 + i], V[8 + i], V[12 + i]], w = row(3), out = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const p = row(i).map((v, k) => w[k] + s * v), l = Math.hypot(p[0], p[1], p[2]); out.push(p.map(v => v / l)); } return out; },
    sees(S, { mesh: { mid, rad }, m }) { const x = m[0] * mid[0] + m[4] * mid[1] + m[8] * mid[2] + m[12], y = m[1] * mid[0] + m[5] * mid[1] + m[9] * mid[2] + m[13], z = m[2] * mid[0] + m[6] * mid[1] + m[10] * mid[2] + m[14], k = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])), r = rad * k + .4; for (const p of S) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r) return false; return true; },
    // draws: {mesh, m, mist, glow, tint, far, floor, share}; pts: flat array of 8 floats per point; who: [x, y, z, how wide a window opens in what hides them]
    frame({ eye, at, fov, t, draws, pts, q, shift, who, look, rug }) {
      const gl = this.gl; this.size(q); const W = this.c.width, Hh = this.c.height, hdr = !!this.fmt; if (!W || !Hh) return;
      const P = M.persp(fov, W / Hh, .5, 700); if (shift) { P[8] = shift[0]; P[9] = shift[1]; }
      const V = this.vp = M.mul(P, M.look(eye, at)), sun = norm(look.sun), disc = norm(look.disc);
      // The sun's own view, moved in whole dots of the shadow picture, so that shadows do not crawl while you walk.
      const R = M.look(sun, [0, 0, 0]), f = norm([at[0] - eye[0], 0, at[2] - eye[2]]), mid = M.pt(R, [at[0] + f[0] * 9, 0, at[2] + f[2] * 9]), dot1 = 72 / this.S, snap = v => Math.round(v / dot1) * dot1, Lm = M.mul(M.ortho(36, 1, 150), M.mul(M.trs(-snap(mid[0]), -snap(mid[1]), -mid[2] - 75), R));
      const lit = this.sides(Lm), seen = this.sides(V), grass = LEVELS[this.level].grass; let shown = 0, tris = 0;
      const draw = d => { const m = d.mesh; gl.bindVertexArray(m.vao); if (m.count === undefined) gl.drawArrays(gl.TRIANGLES, 0, m.n); else gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, d.share === undefined ? m.count : Math.ceil(m.count * d.share * grass)); }, wind = [0, 0, 0, 0], live = who ? [who[0], who[1], who[2], 1] : wind, rugs = u => { gl.uniform4fv(u.uRug, rug ? rug[0] : wind); gl.uniform4fv(u.uRugs, rug ? rug[1] : [0, 0, 0, -99]); };
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf); gl.viewport(0, 0, this.S, this.S); gl.clear(gl.DEPTH_BUFFER_BIT); const sh = this.p.shadow; gl.useProgram(sh.p); gl.uniformMatrix4fv(sh.u.uVP, false, Lm); gl.uniform1f(sh.u.uT, t); gl.uniform4fv(sh.u.uWho, live); rugs(sh.u); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      for (const d of draws) if (!d.far && d.share === undefined && d.mesh.n && this.sees(lit, d)) { gl.uniformMatrix4fv(sh.u.uM, false, d.m); draw(d); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, hdr ? this.T.scene : null); gl.viewport(0, 0, W, Hh); gl.clearColor(.01, .12, .2, 1); /* the deep sea bed in shaders.js fades to the same colour */ gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); [[0, this.st], [1, this.none], [2, this.wt], [3, this.cs], [6, this.gt]].forEach(([i, x]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE1);
      const common = p => { const u = p.u; gl.useProgram(p.p); gl.uniformMatrix4fv(u.uVP, false, V); gl.uniformMatrix4fv(u.uL, false, Lm); gl.uniform3fv(u.uSun, sun); gl.uniform3fv(u.uDisc, disc); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uT, t); return u; };
      // Front things first and the ground last, so that the chip never paints what will be covered.
      const mine = { copies: [], grass: [], land: [], rest: [] }; for (const d of draws) if (d.mesh.n && this.sees(seen, d)) { shown++; tris += d.mesh.n / 3 * (d.mesh.count === undefined ? 1 : d.share === undefined ? d.mesh.count : Math.ceil(d.mesh.count * d.share * grass)); mine[d.share !== undefined ? 'grass' : d.mesh.count !== undefined ? 'copies' : d.floor ? 'land' : 'rest'].push(d); }
      const ground = (u, on) => { gl.bindTexture(gl.TEXTURE_2D, on ? on.tex : this.none); gl.uniform4f(u.uFloor, on ? on.x : 0, on ? on.z : 0, on ? on.e : 0, 0); if (on) { gl.uniform3fv(u.uG0, on.g0); gl.uniform3fv(u.uG1, on.g1); if (u.uPath) gl.uniform3fv(u.uPath, on.path); } };
      let u = common(this.p.grass); gl.uniform4fv(u.uWho, live); rugs(u); for (const d of mine.grass) { gl.uniformMatrix4fv(u.uM, false, d.m); gl.uniform1f(u.uMist, d.mist || 0); ground(u, d.floor); draw(d); }
      u = common(this.p.model); gl.uniform4fv(u.uWho, live); rugs(u);
      if (who) { const a = M.pt(V, [who[0], who[1] + 1.1, who[2]]), e = norm(sub(eye, who.slice(0, 3))), b = M.pt(V, [who[0] + e[0] * 1.3, who[1] + 1.1 + e[1] * 1.3, who[2] + e[2] * 1.3]); gl.uniform4f(u.uSee, (a[0] * .5 + .5) * W, (a[1] * .5 + .5) * Hh, b[2] * .5 + .5, (who[3] || 1.9) / a[3] / Math.tan(fov / 2) * Hh / 2); } else gl.uniform4f(u.uSee, 0, 0, 0, 1);
      let on = 0; for (const d of [...mine.rest, ...mine.copies, ...mine.land]) { gl.uniformMatrix4fv(u.uM, false, d.m); gl.uniform1f(u.uMist, d.mist || 0); gl.uniform1f(u.uGlow, d.glow || 0); gl.uniform4fv(u.uTint, d.tint || wind); gl.uniform4fv(u.uWho, d.whole ? wind : live); if (d.floor !== on) ground(u, on = d.floor); draw(d); }
      // The sea lies over what is already there and lets the bottom shine through where it is shallow.
      u = common(this.p.water); gl.uniform3fv(u.uC, at); gl.uniform3fv(u.uSea, this.sea); gl.bindVertexArray(this.quad); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      const z = norm(sub(eye, at)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); u = common(this.p.sky); gl.uniform3fv(u.uX, x.map(v => v / P[0])); gl.uniform3fv(u.uY, y.map(v => v / P[5])); gl.uniform3fv(u.uZ, z.map((v, i) => -v + x[i] * P[8] / P[0] + y[i] * P[9] / P[5])); gl.depthFunc(gl.LEQUAL); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthFunc(gl.LESS);
      if (pts.length) { u = this.p.points.u; gl.useProgram(this.p.points.p); gl.uniformMatrix4fv(u.uVP, false, V); gl.uniform1f(u.uH, Hh / Math.tan(fov / 2) / 2); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, pts.length / 8); gl.depthMask(true); gl.disable(gl.BLEND); }
      if (hdr) this.finish(); gl.bindVertexArray(null); this.shown = shown; this.tris = Math.round(tris);
    },
  };
})();
