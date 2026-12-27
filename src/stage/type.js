// Typing a number on the stage: number stones lie on the table, and what is pressed jumps up as a big numeral on the slate beside the question (under it on a tall screen).
// The blue stone takes the last one back, the green one says that it is done.
'use strict';
(() => {
  const { Look, Solid } = KV, TILT = .42, T = .24, CHALK = '#fff8e6';
  // A smooth stone that leans towards whoever looks, with its sign lying in the middle of it.
  const stone = (l, w, d, col, scale = 1) => { const a = TILT - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), y0 = d / 2 * Math.sin(TILT) - .05, k = Math.min(scale, (w - .16) / l.w, (d - .02) / l.h), hh = l.h * k / 2, y = y0 + (T - .004) * Math.cos(TILT), z = (T - .004) * Math.sin(TILT); return { w, d, h: T + y0, kind: 'stone', parts: [Look.part(`stone${w.toFixed(2)},${d.toFixed(2)},${col}`, () => Solid.slab(w, d, T, { r: .27, col, bevel: .1 }), { y: y0, rx: TILT }), ...l.parts.map(p => ({ ...p, y: y - hh * c, z: z - hh * s, s: k, rx: a }))] }; };
  const sign = (key, d) => ({ w: .5, h: .5, parts: [Look.part('type.' + key, () => Solid.paths([[d, '#fffdf6', 8]], { high: .5, deep: .07, soft: .05 }))] });
  const digit = (c, col, high) => Look.letters(`type${high ? 'big' : ''}${c}${col}`, [[[String(c), col]]], high ? { high, deep: .12, cells: 48 } : { high: .74, deep: .06 });

  KV.Stage.kinds.type = {
    play(K, k, box, api) { const { Sound: S, World: W, t } = KV, { wide, TOP } = K, five = k.pad === 5, keys = wide ? five ? [[1, 2, 3, 4, 5, 'x', 'ok']] : [[1, 2, 3, 4, 5, 'x'], [6, 7, 8, 9, 0, 'ok']] : five ? [[1, 2, 3, 4, 5], ['x', 'ok']] : [[1, 2, 3, 4, 5], [6, 7, 8, 9, 0], ['x', 'ok']]; let s = '', on = [], wrong = false;
      const cw = wide ? five ? .92 : 1.02 : .89, w = cw - .13, d = wide ? .8 : .76, rd = 1.04, SW = wide ? 2.1 : 2.3, SH = wide ? 1.35 : 1.15, HI = wide ? 1.16 : .98, a = -.42, row = k.show?.t === 'row', su = wide ? row ? 2.5 : 2.2 : 0, sv = wide ? .75 : -.4, sh = wide ? .62 : .3, first = wide ? -.75 : -1.5, near = -first + (keys.length - 1) * rd + .62;
      K.half = wide ? 3.6 : 2.8; K.near = Math.max(3, near + .15); const show = K.show(k.show, wide ? { u: row ? -1.2 : -1.05, w: row ? 4.8 : 4, h: .62, at: .85, big: 1.35 } : { at: 1.3, h: 1.02 }); K.table(wide ? 7 : 4.66, first + .6, -near);
      // The slate stands on a low bench of its own.
      K.prop([`stage.sill${SW}`, () => Solid.slab(SW + .4, .8, sh, { r: .16, col: '#cf9a5c', wood: .05, bevel: .06 })], su, sv);
      const slate = K.add({ look: { w: SW, h: SH * .9, d: .6, kind: 'board', parts: [Look.part('slate.frame' + SW, () => Solid.board(SW, SH, .12, { r: .16, col: '#d9a866', wood: .04 }), { rx: a }), Look.part('slate.face' + SW, () => Solid.board(SW - .22, SH - .22, .03, { r: .1, col: '#2f4f4a', bevel: .02 }), { y: .11 * Math.cos(a) - .11 * Math.sin(a), z: .11 * Math.sin(a) + .11 * Math.cos(a), rx: a })] }, u: su, v: sv - .05, h: sh, delay: 0 });
      // What is read aloud by a screen reader, and where the sparks fly: not a button, nothing happens when it is touched.
      const e = slate.b = document.createElement('div'); e.className = 'real typed'; e.setAttribute('role', 'img'); e.style.pointerEvents = 'none'; box.append(e);
      const big = (c, col = CHALK) => { const l = digit(c, col, HI); return { ...l, parts: l.parts.map(p => ({ ...p, rx: a })) }; }, y0 = (SH - HI * 1.3) / 2 + .02, at = z => [sv - .05 - (y0 * Math.sin(a) + z * Math.cos(a)), sh + y0 * Math.cos(a) - z * Math.sin(a)], [dv, dh] = at(.13), ask = K.add({ look: big('?', '#8fb0a8'), u: su, v: dv, h: dh, delay: 0 });
      const lay = () => { const z = on.length > 2 ? .84 : 1, l = on.map(q => (q.look.w - .16) * z), sum = l.reduce((a, b) => a + b, 0); let x = su - sum / 2; on.forEach((q, i) => { const u = x + l[i] / 2; x += l[i]; if (q.fresh) { q.fresh = false; q.go(u, dv, dh, { s: z, long: .36, high: .9, then: () => { slate.vs = -1.6; S.fx('pop', on.length); } }); } else q.go(u, dv, dh, { s: z, soft: true }); }); };
      const draw = () => { ask.parts.forEach(p => p.hide = !!s || wrong); e.setAttribute('aria-label', s || '?'); key.ok.lift = s ? .07 : 0; }, away = q => { const f = key[q.c]; q.go(f.home[0], f.home[1], TOP + .2, { s: .3, long: .34, high: .7, then: () => q.gone() }); };
      const press = q => { if (K.over) return; const c = q.c; q.vs = -3.4;
        if (c === 'x') { s = s.slice(0, -1); if (on.length) { away(on.pop()); lay(); } }
        else if (c === 'ok') { if (!s) return; if (s === k.want) { K.over = true; const g = show?.gap; on.forEach((n, i) => n.cheer = W.t + .1 + i * .12); K.burst(su, dv, 1.4, 10); if (g) { const l = digit(s, Solid.INK), a = K.add({ look: Look.board(l, { w: Math.max(.8, l.w + .24), h: .92 }), u: su, v: dv, h: dh, s: .4, calm: true }); a.go(g.u, g.v - .1, g.h, { s: g.s, long: .6, then: () => { show.vs = -2.4; S.fx('pop', 4); } }); } return api.win(e); }
          api.miss(e, k.why?.[s]); slate.shake(); s = ''; const old = on; on = []; wrong = true; old.forEach(n => n.shake()); K.later(420, () => { old.forEach(away); wrong = false; draw(); }); }
        else if (s.length < 3) { s += c; const n = K.add({ look: big(c), u: q.u, v: q.v, h: q.h + .2, s: .5, calm: true }); n.c = c; n.fresh = true; on.push(n); lay(); }
        S.fx('tap'); draw(); };
      const key = {}; keys.forEach((row, r) => row.forEach((c, i) => { const wideKey = !wide && typeof c === 'string', W1 = wideKey ? cw * 2 - .13 : w, u = wideKey ? (i ? 1 : -1) * cw * 1.25 : (i - (row.length - 1) / 2) * cw, look = c === 'x' ? stone(sign('undo', KV.icon('undo').match(/ d="([^"]+)"/)[1]), W1, d, '#4f8fd0', 1) : c === 'ok' ? stone(sign('ok', 'M12 52l24 26 52-58'), W1, d, '#3fa35c', 1.1) : stone(digit(c, Solid.INK), W1, d, '#fff3d6', 1.05);
        const q = key[c] = K.add({ look, u, v: first - r * rd, delay: .05 + (r * 5 + i) * .03 }); q.c = c; })); for (const c of five ? [1, 2, 3, 4, 5, 'x', 'ok'] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok']) K.button(key[c], 'num' + (c === 'ok' ? ' okk' : ''), c === 'x' ? t('Undo') : c === 'ok' ? t('Done') : String(c), press);
      if (row && wide) K.tick = () => { K.stand = K.at(-(K.half + .8), 2); K.tick = null; }; // the learner would hide the first number
      draw(); return { pause: () => 120, next: () => (s === k.want ? key.ok : k.want.startsWith(s) ? key[k.want[s.length]] : key.x).b }; },
  };
})();
