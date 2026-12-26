// A tiny WebGL2 renderer: flat-shaded colour meshes, one sun with soft shadows, sea, sky, glowing points.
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

  const HEAD = '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n';
  const LIGHT = `uniform highp sampler2DShadow uSh;uniform mat4 uL;uniform vec3 uSun,uEye;uniform float uT;
    float shade(vec3 w){vec4 q=uL*vec4(w,1.);vec3 p=q.xyz*.5+.5;if(p.x<.01||p.y<.01||p.x>.99||p.y>.99||p.z>1.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)/1700.,p.z-.0012));return s/9.;}
    const vec3 SKY=vec3(.62,.80,.86),HOR=vec3(.98,.86,.68);
    vec3 haze(vec3 c,vec3 w){float d=length(w-uEye);return mix(c,mix(HOR,SKY,.45),smoothstep(55.,230.,d)*.92);}
    vec3 tone(vec3 c){c=c*1.08;c=c*(1.+c*.12)/(1.+c*.42);return pow(c,vec3(1./2.1));}`;
  const VS = HEAD + `layout(location=0)in vec3 P;layout(location=1)in vec3 N;layout(location=2)in vec4 C;uniform mat4 uVP,uM;uniform float uT;uniform vec4 uWho;out vec3 w,n;out vec3 c;
    void main(){vec4 q=uM*vec4(P,1.);float s=C.a;q.xz+=s*vec2(sin(uT*1.4+q.x*.45+q.z*.3),cos(uT*1.1+q.z*.5))*.16;vec2 v=q.xz-uWho.xz;float d=length(v),y=q.y-uWho.y;if(s>0.&&uWho.w>0.&&d<1.1&&y>.04&&y<1.1){float k=(1.1-d)*min(y,.6)*smoothstep(1.1,.7,y);q.xz+=v/max(d,.05)*k*1.1;q.y-=k*.45;}w=q.xyz;n=mat3(uM)*N;c=C.rgb;gl_Position=uVP*q;}`;
  const FS = HEAD + LIGHT + `in vec3 w,n;in vec3 c;uniform vec4 uTint;uniform float uMist,uGlow,uDet;uniform vec4 uWho,uSee;out vec4 o;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    // Whatever hides the walker opens up in a round window: a fine grid of dots, so it needs no sorting.
    void window(){if(uWho.w<=0.||w.y<uWho.y+.45)return;float d=distance(gl_FragCoord.xy,uSee.xy)/uSee.w;if(d>1.||gl_FragCoord.z>uSee.z)return;ivec2 p=ivec2(gl_FragCoord.xy)&3;int k=((p.x^p.y)&1)*8+(p.y&1)*4+(((p.x^p.y)>>1)&1)*2+(p.y>>1&1);if(float(k)<14.*(1.-smoothstep(.55,1.,d)))discard;}
    void main(){window();vec3 b=c*c;if(uDet>0.){vec2 q=w.xz+w.y*.7;float a=ns(q*.55)*.5+ns(q*2.3)*.3+ns(q*vec2(9.,7.))*.2;b*=mix(1.,.72+.56*a,uDet);}b=mix(b,uTint.rgb*uTint.rgb,uTint.a);vec3 N=normalize(n);float s=shade(w+N*.06);float l=max((dot(N,uSun)+.18)/1.18,0.);
    vec3 amb=mix(vec3(.40,.34,.36),vec3(.56,.68,.82),N.y*.5+.5);vec3 k=b*(amb+vec3(1.6,1.28,.88)*l*mix(vec3(.10,.07,.10),vec3(1.),s));
    float r=pow(1.-max(dot(N,normalize(uEye-w)),0.),3.);k+=r*b*vec3(.5,.45,.35);k+=b*uGlow;
    float g=dot(k,vec3(.3,.6,.1));k=mix(k,mix(vec3(g),vec3(.66,.78,.84),.72),uMist);o=vec4(tone(haze(k,w)),1.);}`;
  const SVS = HEAD + `layout(location=0)in vec3 P;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(P,1.);}`, SFS = HEAD + `void main(){}`;
  const WVS = HEAD + `layout(location=0)in vec2 P;uniform mat4 uVP;uniform vec3 uC;out vec3 w;void main(){w=vec3(P.x*420.+uC.x,0.,P.y*420.+uC.z);gl_Position=uVP*vec4(w,1.);}`;
  const WFS = HEAD + LIGHT + `in vec3 w;uniform vec4 uI[28];uniform int uN;out vec4 o;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=w.xz;float d=1e3;for(int i=0;i<uN;i++){float e=length(p-uI[i].xy)-uI[i].z;d=min(d,e);}
    float a=ns(p*.35+uT*.12)+.5*ns(p*.9-uT*.2);d+=(a-.75)*1.1;
    vec3 deep=vec3(.012,.115,.17),mid=vec3(.02,.27,.31),sh=vec3(.16,.56,.50);
    vec3 c=mix(deep,mid,smoothstep(26.,5.,d));c=mix(c,sh,smoothstep(5.,.2,d));c*=.82+.3*a;
    float ring=smoothstep(.16,.0,abs(d-.55-.25*sin(uT*.9)))+.55*smoothstep(.13,.0,abs(d-2.-.5*sin(uT*.6+1.)));
    c=mix(c,vec3(.86,.95,.92),clamp(ring,0.,1.)*.8);
    vec3 V=normalize(uEye-w);float f=pow(1.-max(V.y,0.),4.);c=mix(c,mix(SKY,HOR,f)*.9,f*.75);
    vec3 n=normalize(vec3(ns(p*1.3+uT*.5)-.5,2.2,ns(p*1.3+9.-uT*.4)-.5));float sp=pow(max(dot(reflect(-uSun,n),V),0.),90.);c+=vec3(1.,.85,.6)*sp*.9;
    c+=step(.80,ns(p*vec2(.8,2.4)+vec2(uT*.25,0.)))*.028;
    c*=.62+.38*shade(w);o=vec4(tone(haze(c*1.25,w)),1.);}`;
  const KVS = HEAD + `layout(location=0)in vec2 P;out vec2 u;void main(){u=P;gl_Position=vec4(P,.9999,1.);}`;
  const KFS = HEAD + `in vec2 u;uniform float uP,uT,uA;out vec4 o;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float y=u.y*.5+.5+uP;vec3 c=mix(vec3(.99,.86,.66),vec3(.50,.76,.84),smoothstep(.45,1.15,y));float d=length((u-vec2(.45,.62-uP*2.))*vec2(uA,1.));c=mix(c,vec3(1.,.88,.56),.8*exp(-d*2.6));c=mix(c,vec3(1.,.96,.80),.9*exp(-max(d-.1,0.)*13.));c=mix(c,vec3(1.,.995,.94),smoothstep(.12,.095,d));vec2 q=vec2(u.x*2.2+uT*.012,y*5.);float k=ns(q)*.5+ns(q*2.1+3.)*.28+ns(q*4.3-uT*.01)*.15+ns(q*8.7)*.07;c=mix(c,mix(vec3(1.,.88,.76),vec3(1.),smoothstep(.5,1.,y)),smoothstep(.5,.78,k)*.75*smoothstep(.42,.7,y));o=vec4(c,1.);}`;
  const PVS = HEAD + `layout(location=0)in vec4 P;layout(location=1)in vec4 C;uniform mat4 uVP;uniform float uH;out vec4 c;void main(){gl_Position=uVP*vec4(P.xyz,1.);gl_PointSize=min(P.w*uH/gl_Position.w,420.);c=C;}`;
  // Alpha below zero marks an additive glow; above zero is soft mist.
  const PFS = HEAD + `in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;if(c.a<0.){float g=pow(1.-d,2.2)-c.a*0.;float k=smoothstep(.32,.2,d);o=vec4((c.rgb*g+k*vec3(1.,1.,.9))*-c.a,0.);}else{float a=c.a*smoothstep(1.,.15,d);o=vec4(c.rgb*a,a);}}`;

  KV.GL = {
    init(canvas) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }); if (!gl) return false; this.c = canvas;
      const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u }; };
      try { this.main = prog(VS, FS); this.shad = prog(SVS, SFS); this.water = prog(WVS, WFS); this.sky = prog(KVS, KFS); this.pts = prog(PVS, PFS); } catch (e) { console.error('shader', e); return false; }
      const quad = gl.createBuffer(); this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.pb = gl.createBuffer(); this.pv = gl.createVertexArray(); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
      const S = this.S = 2048; this.st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.st); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      this.sf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.st, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.enable(gl.DEPTH_TEST); return true;
    },
    mesh(geo) {
      const gl = this.gl, a = new Float32Array(geo.v), vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
      for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }
      // the smallest easy ball around the model, to skip it when it is off screen
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < a.length; i += 10) for (let k = 0; k < 3; k++) { const v = a[i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
      return { vao, n: a.length / 10, mid: lo.map((v, k) => (v + hi[k]) / 2), rad: a.length ? Math.hypot(...hi.map((v, k) => v - lo[k])) / 2 : 0 };
    },
    size(q) { const c = this.c, d = Math.min(devicePixelRatio || 1, q || 1.75), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } },
    // The six sides of what a camera sees; a ball outside one of them cannot be in the picture.
    sides(V) { const row = i => [V[i], V[4 + i], V[8 + i], V[12 + i]], w = row(3), out = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const p = row(i).map((v, k) => w[k] + s * v), l = Math.hypot(p[0], p[1], p[2]); out.push(p.map(v => v / l)); } return out; },
    sees(S, { mesh: { mid, rad }, m }) { const x = m[0] * mid[0] + m[4] * mid[1] + m[8] * mid[2] + m[12], y = m[1] * mid[0] + m[5] * mid[1] + m[9] * mid[2] + m[13], z = m[2] * mid[0] + m[6] * mid[1] + m[10] * mid[2] + m[14], k = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])), r = rad * k + .4; for (const p of S) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r) return false; return true; },
    // draws: {mesh, m, mist, glow, tint, far}; pts: flat array of 8 floats per point
    frame({ eye, at, fov, t, draws, pts, isles, q, shift, who }) {
      const gl = this.gl; this.size(q); const W = this.c.width, Hh = this.c.height; if (!W || !Hh) return;
      const P = M.persp(fov, W / Hh, .5, 600); if (shift) { P[8] = shift[0]; P[9] = shift[1]; }
      const V = this.vp = M.mul(P, M.look(eye, at)), sun = norm([.55, .72, .42]);
      const c = [Math.round(at[0]), 0, Math.round(at[2])], Lm = M.mul(M.ortho(34, 1, 140), M.look(c.map((x, i) => x + sun[i] * 70), c));
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf); gl.viewport(0, 0, this.S, this.S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.shad.p); gl.uniformMatrix4fv(this.shad.u.uVP, false, Lm); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      const lit = this.sides(Lm), seen = this.sides(V); let shown = 0; for (const d of draws) if (!d.far && this.sees(lit, d)) { gl.uniformMatrix4fv(this.shad.u.uM, false, d.m); gl.bindVertexArray(d.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, d.mesh.n); }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.st);
      const common = p => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, V); gl.uniformMatrix4fv(p.u.uL, false, Lm); gl.uniform3fv(p.u.uSun, sun); gl.uniform3fv(p.u.uEye, eye); gl.uniform1f(p.u.uT, t); gl.uniform1i(p.u.uSh, 0); return p.u; };
      let u = common(this.main); gl.uniform4fv(u.uWho, who ? [...who, 1] : [0, 0, 0, 0]);
      if (who) { const a = M.pt(V, [who[0], who[1] + 1.1, who[2]]), e = norm(sub(eye, who)), b = M.pt(V, [who[0] + e[0] * 1.3, who[1] + 1.1 + e[1] * 1.3, who[2] + e[2] * 1.3]); gl.uniform4f(u.uSee, (a[0] * .5 + .5) * W, (a[1] * .5 + .5) * Hh, b[2] * .5 + .5, 1.9 / a[3] / Math.tan(fov / 2) * Hh / 2); }
      for (const d of draws) { if (!this.sees(seen, d)) continue; shown++; gl.uniformMatrix4fv(u.uM, false, d.m); gl.uniform1f(u.uMist, d.mist || 0); gl.uniform1f(u.uGlow, d.glow || 0); gl.uniform1f(u.uDet, d.det || 0); gl.uniform4fv(u.uTint, d.tint || [0, 0, 0, 0]); gl.bindVertexArray(d.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, d.mesh.n); }
      u = common(this.water); gl.uniform3fv(u.uC, at); gl.uniform4fv(u.uI, isles); gl.uniform1i(u.uN, isles.length / 4); gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.useProgram(this.sky.p); gl.uniform1f(this.sky.u.uT, t); const dir = norm(sub(at, eye)); gl.depthFunc(gl.LEQUAL); gl.uniform1f(this.sky.u.uP, dir[1] * .9 + .1); gl.uniform1f(this.sky.u.uA, W / Hh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthFunc(gl.LESS);
      if (pts.length) { gl.useProgram(this.pts.p); gl.uniformMatrix4fv(this.pts.u.uVP, false, V); gl.uniform1f(this.pts.u.uH, Hh / Math.tan(fov / 2) / 2); gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, pts.length / 8); gl.depthMask(true); gl.disable(gl.BLEND); }
      gl.bindVertexArray(null); this.shown = shown;
    },
  };
})();
