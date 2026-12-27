// Pointing, dragging and scrolling: the widgets for src/puzzles/pointer.js. Here the way of answering is itself what is learned, so
// - a press beside everything, a thing let go too early or a press where one should hold is a slip, and gets a tip. Only every fourth slip counts as a try;
//   the wrong button gets a tip and never counts, and whoever chooses the wrong thing hears what that was (`wrong`), not how to use the hand;
// - a finger on the screen is not an answer, and never a mistake: whoever uses one is told what is practised here;
// - a press by Lysa, by the keyboard or by a helping device (never by a hand on the mouse) works for everything, one thing after the other.
'use strict';
(() => {
  const t = KV.t, S = KV.Sound, UI = KV.UI, div = c => { const e = document.createElement('div'); e.className = c; return e; }, wait = ms => new Promise(r => setTimeout(r, ms));
  // A thing in the field. Its name is there for a screen reader.
  const thing = (o, c) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'it2 ' + c; b.innerHTML = KV.vis(o.v); b.draggable = false; b.setAttribute('aria-label', o.v.t === 'pic' ? KV.sg(o.v.id) : t('Choice')); set(b, o.x, o.y, o.s); return b; };
  const set = (b, x, y, s) => { b.style.left = x + '%'; b.style.top = y + '%'; if (s) b.style.setProperty('--s', s); };
  const TREE = '<svg class="tree" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true"><circle cx="86" cy="13" r="6" fill="#fff3b8"/><ellipse cx="12" cy="22" rx="9" ry="4" fill="#ffffffcc"/><ellipse cx="20" cy="20" rx="7" ry="4" fill="#ffffffcc"/><ellipse cx="82" cy="52" rx="10" ry="4" fill="#ffffffcc"/><ellipse cx="91" cy="54" rx="7" ry="3" fill="#ffffffcc"/><ellipse cx="26" cy="42" rx="22" ry="20" fill="#5fa648"/><ellipse cx="74" cy="40" rx="22" ry="20" fill="#5fa648"/><ellipse cx="50" cy="28" rx="30" ry="26" fill="#5fa648"/><ellipse cx="38" cy="62" rx="24" ry="18" fill="#5fa648"/><ellipse cx="66" cy="64" rx="24" ry="18" fill="#5fa648"/><ellipse cx="32" cy="36" rx="16" ry="13" fill="#79bd58"/><ellipse cx="62" cy="26" rx="18" ry="14" fill="#79bd58"/><ellipse cx="72" cy="56" rx="14" ry="11" fill="#79bd58"/><ellipse cx="46" cy="56" rx="16" ry="12" fill="#79bd58"/><path d="M46 60Q45 180 40 256h20Q55 180 54 60z" fill="#8a6242"/><path d="M47 118Q34 112 20 122l0 4Q36 120 47 130zM53 160Q68 152 86 164l0 4Q68 160 53 172zM47 204Q36 198 26 205l0 4Q36 206 46 215z" fill="#8a6242"/><ellipse cx="18" cy="120" rx="8" ry="6" fill="#6fb452"/><ellipse cx="88" cy="163" rx="8" ry="6" fill="#6fb452"/><ellipse cx="24" cy="204" rx="6" ry="5" fill="#6fb452"/><path d="M0 252q25-7 50-2t50-1v51H0z" fill="#7fb95a"/><path d="M0 262q30-4 55 0t45-2v40H0z" fill="#7a5539"/><path d="M42 258Q34 272 22 274M50 258q1 14-4 24M58 258q8 14 22 14" stroke="#8a6242" stroke-width="2.4" fill="none"/><ellipse cx="50" cy="278" rx="25" ry="15" fill="#4a3324"/></svg>'; // the tall picture: a tree from its crown down to the burrow under its roots
  // By hand, or by Lysa, the keyboard or a helping device.
  const byHand = ev => ev.isTrusted && ev.detail > 0;
  const field = (box, api, c, k) => { const F = div('field ' + c); let slips = 0, finger = false, told = 0; box.append(F);
    F.addEventListener('pointerdown', ev => { finger = ev.pointerType === 'touch' || ev.pointerType === 'pen'; if (finger && ev.timeStamp - told > 6000) { told = ev.timeStamp; S.ask(t('Here we practise with the mouse or the touchpad.')); } }, true);
    // The other button, or two fingers at once: the browser's own menu stays away. And two fingers that pinch do not make the page bigger.
    F.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); if (!finger && ev.button === 2) api.tip?.(k.how === 'over' ? k.hint : t('Try the other button, or just one finger.')); }); F.addEventListener('wheel', ev => { api.busy?.(); if (ev.ctrlKey) ev.preventDefault(); }, { passive: false }); F.addEventListener('pointermove', () => api.busy?.());
    return { F, finger: () => finger, slip(e, what) { if (++slips % 4) api.tip?.(what); else api.miss(e); } }; };

  // Whoever is being helped sees the next thing glow, also when the last one was right.
  const shine = (F, e) => { const g = F.querySelector('.glow'); if (g && g !== e) { g.classList.remove('glow'); e?.classList.add('glow'); } };

  // ---- pointing ------------------------------------------------------------------------------
  UI.aim = (k, box, api) => { const { F, finger, slip } = field(box, api, 'meadow' + (k.night ? ' night' : ''), k), got = k.things.map(() => false); let over, clock, past = 0;
    const done = i => { if (got[i] || over) return; const o = k.things[i], b = els[i]; got[i] = true; b.classList.remove('dim', 'near'); b.classList.add('lit'); if (o.to) { b.innerHTML = KV.vis(o.to); b.classList.add('grown'); } S.fx('pop', got.filter(Boolean).length); if (k.things.every((o, j) => !o.want || got[j])) { over = true; api.win(b); } else shine(F, next()); }, next = () => els[k.things.findIndex((o, i) => o.want && !got[i])] || null;
    const els = k.things.map((o, i) => { const b = thing(o, k.how === 'over' ? 'dim' : '');
      if (k.how === 'over') { const off = () => { clearTimeout(clock); if (b.classList.contains('near') && !over && ++past % 3 === 0) api.tip?.(k.hint); /* swept past three times */ b.classList.remove('near'); }; b.onpointerenter = ev => { if (ev.pointerType !== 'mouse' || got[i] || over) return; b.classList.add('near'); clearTimeout(clock); clock = setTimeout(() => done(i), 320); }; b.onpointerleave = off; }
      b.onclick = ev => { ev.stopPropagation(); if (over || byHand(ev) && (finger() || k.how === 'over')) return; if (!o.want) return api.miss(b, 0, k.wrong?.(i)); done(i); }; return b; });
    F.append(...els); F.onclick = ev => { if (!over && !finger() && k.how === 'press' && byHand(ev)) slip(F, k.hint); };
    return { next, act: () => k.how === 'over' ? 'point' : 'press' }; };

  // ---- dragging ------------------------------------------------------------------------------
  UI.drag = (k, box, api) => { const { F, finger, slip } = field(box, api, k.open ? 'meadow own' : 'meadow', k), home = k.things.map(o => [o.x, o.y]), at = home.map(p => [...p]), put = k.things.map(() => null); let held = null, picked = null, over;
    const put2 = (i, x, y) => { at[i] = [x, y]; set(els[i], x, y); }, rect = e => e.getBoundingClientRect(), lift = i => els.forEach((b, j) => b.classList.toggle('held', i === j));
    // Where a thing lies when it has arrived: in the goal, a little beside the ones that came before.
    const rest = (i, g) => { const n = put.filter(x => x === g).length, G = k.goals[g]; put[i] = g; els[i].classList.add('in'); put2(i, G.x + (k.things.filter(o => o.to === g).length > 1 ? [-1, 1, 0][n % 3] : 0) * G.s * .22, G.y + G.s * .12); };
    const next = () => { if (over) return null; if (k.open) return !go.disabled ? go : picked !== null ? F : els[put.indexOf(null)]; if (picked !== null) return k.things[picked].to === undefined ? els[picked] : goals[k.things[picked].to]; const i = k.things.findIndex((o, i) => o.to !== undefined && put[i] === null); return i < 0 ? null : els[i]; };
    const back = i => { put2(i, ...home[i]); }, full = () => k.things.every((o, i) => o.to === undefined || put[i] === o.to);
    const drop = (i, g) => { if (over || put[i] !== null) return; const o = k.things[i]; if (k.open) { put[i] = 0; els[i].classList.add('in'); S.fx('pop', put.filter(x => x !== null).length); ready(); return; }
      if (o.to === g) { rest(i, g); S.fx('pop', put.filter(x => x !== null).length); if (full()) { over = true; api.win(goals[g]); } else shine(F, next()); } else { back(i); api.miss(goals[g], 0, k.wrong?.(i, g)); } };
    const goals = k.goals.map((o, g) => { const b = thing(o, 'goal'); b.onclick = ev => { ev.stopPropagation(); if (over || byHand(ev) || picked === null) return; const i = picked; picked = null; lift(null); drop(i, g); }; return b; });
    const els = k.things.map((o, i) => { const b = thing(o, 'free'); let from = null, far = 0;
      const free = () => !over && (put[i] === null || k.open);
      b.onclick = ev => { ev.stopPropagation(); if (over || byHand(ev) || !free()) return; picked = picked === i ? null : i; lift(picked); };
      b.onpointerdown = ev => { if (!free() || finger() || ev.button) return; const r = rect(b), q = rect(F); from = [ev.clientX - r.left - r.width / 2, ev.clientY - r.top - r.height / 2, q]; far = 0; held = i; picked = null; b.setPointerCapture?.(ev.pointerId); lift(i); S.fx('tap'); };
      b.onpointermove = ev => { if (!from) return; const [dx, dy, q] = from, x = KV.clamp((ev.clientX - dx - q.left) / q.width * 100, 0, 100), y = KV.clamp((ev.clientY - dy - q.top) / q.height * 100, 0, 100); far = Math.max(far, Math.hypot(x - at[i][0], (y - at[i][1]) * q.height / q.width)); if (far > 1.5) set(b, x, y); from.now = [x, y]; };
      const up = ok => { if (!from) return; const now = from.now, q = from[2]; from = null; held = null; lift(null); if (!ok) return set(b, ...at[i]);
        if (k.open && put[i] !== null && now) far = 9; // in one's own picture a small move is a move, and nothing can be wrong
        if (far <= 1.5 || !now) { set(b, ...at[i]); return k.open ? put[i] === null && api.tip?.(k.hint) : slip(b, k.hint); } // pressed and let go at once
        if (k.open) { at[i] = now; if (now[0] > 21) { if (put[i] === null) drop(i); } else { put[i] = null; b.classList.remove('in'); back(i); ready(); } return; }
        const away = k.goals.map(g => { const x = Math.abs(now[0] - g.x), y = Math.abs(now[1] - g.y) * q.height / q.width; return x < g.s * .62 && y < g.s * .62 ? Math.hypot(x, y) : 1e9; }), near = away.some(a => a < 1e9) ? away.indexOf(Math.min(...away)) : -1; if (near >= 0) return drop(i, near); put2(i, ...now); if (Math.abs(now[0] - home[i][0]) + Math.abs(now[1] - home[i][1]) > 6 && k.things[i].to !== undefined) slip(b, t('Oops, you let go a little too early. Take it again and go on!')); };
      b.onpointerup = () => up(true); b.onpointercancel = () => up(false); return b; });
    F.append(...goals, ...els); let go; const ready = () => { const no = put.filter(x => x !== null).length < k.open; go.classList.toggle('ripe', !no && (go.disabled || go.classList.contains('ripe'))); go.disabled = no; };
    if (k.open) { go = document.createElement('button'); go.type = 'button'; go.className = 'go'; go.innerHTML = KV.icon('check'); go.setAttribute('aria-label', t('Done')); go.onclick = ev => { ev.stopPropagation(); if (over || go.disabled) return; over = true; api.win(F); }; F.onclick = ev => { if (over || byHand(ev) || picked === null) return; const i = picked, n = put.filter(x => x !== null).length; picked = null; lift(null); put2(i, 40 + n * 22 % 50, 45 + n * 17 % 40); drop(i); }; F.append(go); ready(); }
    return { act: () => picked === null ? 'press' : 'hold',
      // Lysa takes the thing along in her hand.
      along: e => { if (picked === null || e === els[picked]) return; const r = rect(e), q = rect(F); set(els[picked], (r.left + r.width / 2 - q.left) / q.width * 100, (r.top + r.height / 2 - q.top) / q.height * 100); },
      next }; };

  // ---- scrolling -----------------------------------------------------------------------------
  UI.scroll = (k, box, api) => { const { F, finger, slip } = field(box, api, 'window', k), V = div('view'), P = div('page'), hand = div('carried'); let step = 0, over, gliding = 0; V.tabIndex = 0; V.setAttribute('aria-label', t('A tall picture. Scroll to see more.')); P.style.height = k.tall * 100 + '%'; hand.hidden = true;
    const els = k.things.map((o, i) => { const b = thing(o, ''); b.onclick = ev => { ev.stopPropagation(); if (over || byHand(ev) && finger()) return;
      if (i !== k.order[step]) { if (step < k.order.length - 1 && i === k.order[k.order.length - 1]) return api.tip?.(k.hint); return api.miss(b, 0, k.wrong?.(i, step)); }
      if (++step === k.order.length) { over = true; hand.hidden = true; return api.win(b); } S.fx('pop', 3); b.classList.add('gone'); hand.innerHTML = KV.vis(o.v); hand.hidden = false; again(); if (k.then) api.say?.(k.then); }; return b; });
    // Somebody who is stuck sees which way to go: the picture of the wheel stands at that edge.
    const edges = [0, 1].map(d => { const e = div('edge ' + (d ? 'down' : 'up')); e.innerHTML = KV.gear('roll', d ? 'down' : 'up'); e.onclick = ev => { ev.stopPropagation(); if (!over) glide(d ? 1 : -1); }; return e; });
    const span = () => V.scrollHeight - V.clientHeight, seen = i => { const y = k.things[i].y / 100 * V.scrollHeight - V.scrollTop, m = V.clientHeight * .12; return y > m && y < V.clientHeight - m; };
    const glide = async d => { const me = ++gliding, a = V.scrollTop, i = k.order[step], b = KV.clamp(k.things[i].y / 100 * V.scrollHeight - V.clientHeight / 2, 0, span()); for (let n = 1; n <= 24 && me === gliding && V.isConnected; n++) { V.scrollTop = a + (b - a) * (1 - Math.cos(n / 24 * Math.PI)) / 2; await wait(40); } if (me === gliding) V.scrollTop = b; };
    const next = () => over ? null : seen(k.order[step]) ? els[k.order[step]] : edges[+(k.things[k.order[step]].y / 100 * V.scrollHeight > V.scrollTop + V.clientHeight / 2)];
    const again = () => shine(F, next()); V.addEventListener('scroll', again, { passive: true }); V.addEventListener('wheel', () => gliding++, { passive: true });
    P.innerHTML = TREE; P.append(...els); V.append(P); F.append(V, ...edges, hand); V.scrollTop = k.from * span(); F.onclick = ev => { if (!over && !finger() && byHand(ev)) slip(F, seen(k.order[step]) ? t('Put the arrow on {a} and press!', { a: KV.def(k.things[k.order[step]].v.id) }) : k.hint); };
    return { next, along: e => edges.forEach(x => x.classList.toggle('glow', x === e)), act: () => over || seen(k.order[step]) ? 'press' : 'roll', pause: () => gliding ? 1250 : 0 }; };
})();
