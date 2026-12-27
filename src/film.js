// Little spoken films. Lysa explains one idea out loud while things move on a stage; no reading needed.
// A film is a list of beats: one spoken sentence, and where everything on the stage should be while she says it.
// See AGENTS.md, "Add a lesson".
'use strict';
(() => {
  const e = KV.esc, S = KV.Sound, el = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), F = KV.Film = { of: {} };
  const INK = { red: '#e0483b', blue: '#3b7fe0', yellow: '#f5b921', green: '#3fa35c', white: '#ffffff', purple: '#8b5cd6', orange: '#f08a2c' };
  // ---- for authors -------------------------------------------------------------------------------------------
  // beats is a list, or a recipe v => list that casts the lesson anew each time it plays:
  //   v.one('katt', 'ko', 'groda') one of them; v.some(2, [...]) different ones; v.n is which version this is (0 first).
  // Version 0 always takes the first choice, so put the clearest example first. There are F.VERSIONS of each lesson.
  F.VERSIONS = 12;
  F.film = (id, beats) => { F.of[id] = beats; };
  const cast = n => { let i = 0; const step = [1, 11, 13, 17], at = L => n * step[i++ % 4] % L.length; return { n, one: (...L) => { L = L.flat(); return L[at(L)]; }, some: (k, L) => { const a = at(L); return [...Array(k)].map((_, j) => L[(a + j) % L.length]); } }; };
  F.beats = (id, n = 0) => (typeof F.of[id] === 'function' ? F.of[id](cast(n % F.VERSIONS)) : F.of[id]).flat();
  // An island may have a second film, 'num.bond10~2'. It belongs to the island before the wave.
  F.isle = id => id.split('~')[0];
  F.all = () => KV.order.flatMap(id => [id, id + '~2']).filter(id => F.of[id]);
  F.versions = id => typeof F.of[id] === 'function' ? F.VERSIONS : 1;
  // put: { name: [look, x, y, size, {r, w, h, o, fx}] }. x and y are percent of the stage, size is percent of its width.
  // Leave out what does not change ([0, 70, 50] just moves it); null takes it away. opts: at, fresh, bg, o, en.
  F.say = (text, put = {}, opts = {}) => ({ text, put, ...opts });
  // Count things one at a time: a number is said and that thing jumps.
  F.count = (names, from = 1) => names.map((n, i) => ({ n: from + i, put: { [n]: [0, , , , { fx: 'jump' }] }, at: n }));
  // n of the same thing side by side, called name1, name2, ...
  F.row = (look, n, y, size, { x = 50, gap = size * 1.15, name = look } = {}) => Object.fromEntries([...Array(n)].map((_, i) => [name + (i + 1), [look, +(x + (i - (n - 1) / 2) * gap).toFixed(2), y, size]]));

  // ---- drawing -----------------------------------------------------------------------------------------------
  const poly = { triangle: '50,8 94,88 6,88', star: '50,4 62,37 97,38 69,59 79,93 50,73 21,93 31,59 3,38 38,37' }, u = n => `calc(var(--u)*${n})`;
  const box = (w, h, inner, vb = '0 0 100 100', c = '') => `<svg viewBox="${vb}" class="${c}" style="width:${u(w)};height:${u(h)}" preserveAspectRatio="none">${inner}</svg>`;
  const look = (v, s, o) => { const [k, ...a] = v.split('.'); if (v[0] === '#') return `<span style="font-size:${u(s * .86)}">${e(v.slice(1))}</span>`; if (v[0] === '=') return `<b class="ftxt" style="font-size:${u(s)}">${e(v.slice(1))}</b>`;
    if (v[0] === '@') { const [f, c = 'red'] = v.slice(1).split('.'); return box(s, f === 'rect' ? s * .55 : s, `<g fill="${INK[c]}" stroke="#0002" stroke-width="3" stroke-linejoin="round">${{ circle: '<circle cx="50" cy="50" r="46"/>', square: '<path d="M4 4h92v92H4z"/>', rect: '<path d="M2 4h96v92H2z"/>', heart: '<path d="M50 94C-18 48 16 0 50 26 84 0 118 48 50 94z"/>' }[f] || `<polygon points="${poly[f]}"/>`}</g>`); }
    if (v[0] === '~') return box(s, s, KV.GLYPH[v.slice(1)].map(d => `<path class="froad" d="${d}"/>`).join('') + KV.GLYPH[v.slice(1)].map((d, i) => `<path class="fink" pathLength="1" style="animation-delay:${.5 + i * .85}s" d="${d}"/>`).join(''), '-6 -6 112 112', 'fcard');
    switch (k) {
      case 'dot': return `<i class="fdot" style="width:${u(s)};height:${u(s)};background:${INK[a[0] || 'red']}"></i>`;
      case 'ring': return `<i class="fring" style="width:${u(o.w || s)};height:${u(o.h || s)}"></i>`;
      case 'basket': return box(s, s * .5, '<path d="M8 20h184l-22 70H30z" fill="#b9793f"/><path d="M2 8h196v18H2z" fill="#d79a58"/><path d="M42 28l8 60M82 28l3 60M118 28l-3 60M158 28l-8 60M20 48h160M26 69h148" stroke="#8f5a2c" stroke-width="3" opacity=".5" fill="none"/>', '0 0 200 92');
      case 'bag': return box(s, s, '<path d="M20 34q-16 60 30 62 46-2 30-62z" fill="#e8b06a"/><path d="M24 20h52l4 16H20z" fill="#c98d50"/>');
      case 'cloak': return box(s, s * .75, '<path d="M14 80Q6 20 60 12q54 8 46 68-14-12-23 0-12-13-23 0-12-13-23 0-10-12-23 0z" fill="#5a55d6"/><circle cx="46" cy="44" r="7" fill="#fff"/><circle cx="74" cy="44" r="7" fill="#fff"/>', '0 0 120 90');
      case 'arrow': return box(s, s, '<path d="M6 34h48V12l40 38-40 38V66H6z" fill="#fff" stroke="#24323a" stroke-width="4" stroke-linejoin="round"/>');
      case 'clap': return `<span class="fclaps">${`<i style="width:${u(s)};height:${u(s)}"></i>`.repeat(+a[0])}</span>`;
      case 'ten': { const n = +a[0], m = +a[1] || 0; return `<span class="ften" style="--s:${u(s / 5.6)}">${[...Array(Math.max(1, Math.ceil((n + m) / 10)) * 10)].map((_, i) => `<i class="${i < n ? 'on' : i < n + m ? 'on two' : ''}"></i>`).join('')}</span>`; }
      case 'line': { const lo = +a[0], hi = +a[1], ev = +a[2] || 1; return `<span class="fline" style="width:${u(s)};font-size:${u(3.4)}">${[...Array(hi - lo + 1)].map((_, i) => `<i style="left:${i / (hi - lo) * 100}%">${(i + lo) % ev ? '' : `<b>${i + lo}</b>`}</i>`).join('')}</span>`; }
      case 'grid': return `<span class="fgrid" style="width:${u(s)};--w:${a[0]};--h:${a[1]}">${'<i></i>'.repeat(a[0] * a[1])}</span>`;
      case 'me': return `<span style="display:block;width:${u(s)}">${KV.face(KV.me?.animal || 'fox', KV.me?.color)}</span>`;
      case 'mouse': case 'pad': return `<span style="display:block;width:${u(s)}">${KV.gear(a[0] || 'none', k)}</span>`; // mouse.press, pad.roll: what the hand does
      case 'pointer': return box(s, s * 1.3, '<path d="M6 4v82l21-19 16 38 18-8-16-36 29-2z" fill="#fff" stroke="#24323a" stroke-width="6" stroke-linejoin="round"/>', '0 0 80 110');
      case 'key': return `<span style="display:block;width:${u(s)}">${KV.keySvg('#d9452f')}</span>`;
    }
    return `<span style="font-size:${u(s * .86)}">${KV.W[v]?.pic || e(v)}</span>`; };
  const LYSA = '<svg viewBox="0 0 120 110"><g class="wings"><path d="M40 52Q2 40 8 8q30 2 42 34zM80 52q38-12 32-44-30 2-42 34z" fill="#fff" opacity=".85"/></g><circle cx="60" cy="62" r="36" fill="#fff3b8"/><circle cx="60" cy="62" r="30" fill="#fffbe6"/><ellipse cx="47" cy="58" rx="8" ry="10" fill="#2a2330"/><ellipse cx="73" cy="58" rx="8" ry="10" fill="#2a2330"/><circle cx="50" cy="54" r="3" fill="#fff"/><circle cx="76" cy="54" r="3" fill="#fff"/><ellipse cx="36" cy="70" rx="5" ry="3.500" fill="#ffb3a0"/><ellipse cx="84" cy="70" rx="5" ry="3.500" fill="#ffb3a0"/><ellipse class="mouth" cx="60" cy="74" rx="6" ry="4.500" fill="#b5493c"/></svg>';

  // What is spoken and shown for one beat, in the player's language.
  // Slots in o: 'katt' cat, 'katt.a' a cat, 'katt.the' the cat, 'katt.s' cats, [3, 'katt'] three cats, 3 three.
  const num = n => KV.L[KV.lang].nums?.[n] || String(n), slot = v => { if (typeof v === 'number') return num(v); if (Array.isArray(v)) return v[0] === 1 ? KV.cnt(1, v[1]) : num(v[0]) + ' ' + KV.pl(v[1]); const [id, f] = String(v).split('.'); return !KV.W[id] ? v : f === 'a' ? KV.a(id) : f === 'the' ? KV.def(id) : f === 's' ? KV.pl(id) : KV.sg(id); };
  F.words = b => { if (b.n !== undefined) return { say: String(b.n), cap: '' }; const o = b.o || {}, s = KV.t(b.text).replace(/([.!?] )?\{(\w+)\}/g, (m, stop = '', k, at) => !(k in o) ? m : stop + (stop || !at ? KV.cap(slot(o[k])) : slot(o[k]))), f = b.en && (KV.W[b.en] ? KV.lex(b.en, 'en').sg : b.en); return f ? { say: [{ s: s + ' ' }, { s: f, lang: 'en' }], cap: s + ' ' + f } : { say: s, cap: s }; };
  // Every line that lessons speak in one language, for recording: [{ s, name }].
  // `id` is the island a line belongs to; a line that several islands share belongs to 'common'.
  F.lines = l => { KV.load(l); const seen = new Map(), out = []; for (const f of F.all()) for (let n = 0, id = F.isle(f); n < F.versions(f); n++) for (const b of F.beats(f, n)) { const w = F.words(b).say; for (const p of Array.isArray(w) ? w : [{ s: w }]) { const s = p.s.trim(); if ((p.lang || l) !== l) continue; const o = seen.get(s); if (o) { if (o.id !== id) o.id = 'common'; } else { const o = { s, id, name: KV.t(KV.nodes[id].name) }; seen.set(s, o); out.push(o); } } } return out; };
  // Other languages that the films of an island say words in.
  F.tongues = id => [...new Set([id, id + '~2'].filter(f => F.of[f]).flatMap(f => F.beats(f, 0)).filter(b => b.en).map(() => 'en'))];
  // The whole stage after each beat, as plain data: used to draw, to test and to look at a film as still pictures.
  F.frames = (id, n) => { let on = {}; return F.beats(id, n).map(b => { if (b.fresh) on = {}; on = { ...on }; for (const k in on) on[k] = { ...on[k], fx: undefined }; for (const [k, v] of Object.entries(b.put || {})) { if (!v) { delete on[k]; continue; } const [l, x, y, s, o] = v, was = on[k] || {}; on[k] = { ...was, ...o, look: l || was.look, x: x ?? was.x, y: y ?? was.y, s: s ?? was.s, fx: o?.fx }; } return { on, beat: b }; }); };
  F.paint = (stage, f) => { const has = {}; stage.querySelectorAll('.act').forEach(a => { if (!a.classList.contains('bye')) has[a.dataset.k] = a; });
    stage.dataset.bg = f.beat.bg || (f.beat.fresh ? 'day' : stage.dataset.bg || 'day');
    for (const k in has) if (!f.on[k]) { has[k].classList.add('bye'); setTimeout(() => has[k].remove(), 420); }
    let i = 0; for (const [k, a] of Object.entries(f.on)) { let d = has[k]; const sig = [a.look, a.s, a.w, a.h].join('|'), first = !d; if (first) { d = document.createElement('div'); d.className = 'act'; d.dataset.k = k; d.innerHTML = '<div class="in"></div>'; d.onclick = () => { S.fx('tap'); d.firstChild.classList.remove('jump'); void d.offsetWidth; d.firstChild.classList.add('jump'); }; stage.append(d); }
      const inn = d.firstChild; if (d.sig !== sig) { inn.innerHTML = look(a.look, a.s, a); d.sig = sig; } d.style.left = a.x + '%'; d.style.top = a.y + '%'; d.style.opacity = a.o ?? 1; d.style.rotate = (a.r || 0) + 'deg'; d.style.zIndex = a.z ?? (/^(ring|basket|grid|line)/.test(a.look) ? 1 : 2);
      inn.className = 'in'; void inn.offsetWidth; if (first) { inn.classList.add('new'); inn.style.animationDelay = Math.min(.9, i++ * .07) + 's'; } else { inn.style.animationDelay = ''; if (a.fx) inn.classList.add(a.fx); } }
    const L = stage.querySelector('.lysa'), at = f.beat.at, p = Array.isArray(at) ? at : f.on[at] ? [f.on[at].x + (f.on[at].x > 78 ? -1 : 1) * ((f.on[at].w || f.on[at].s) * .5 + 5), f.on[at].y - 13] : [9, 15]; if (L) { L.style.left = KV.clamp(p[0], 6, 94) + '%'; L.style.top = KV.clamp(p[1], 10, 88) + '%'; } };

  F.LYSA = LYSA;
  // Play a film from start to end. Resolves true when it was watched or skipped, false when the player left.
  let run = 0; F.close = () => { run++; const h = el('film'); if (h && !h.hidden) { h.hidden = true; h.innerHTML = ''; S.stop(); } };
  F.play = async (id, version = 0) => { if (!F.of[id]) return true; F.close(); const me = ++run, h = el('film'), n = KV.nodes[F.isle(id)], fr = F.frames(id, version); let skip, again; await Promise.race([KV.voicesFor(n.id), wait(4000)]); if (me !== run) return false; h.style.setProperty('--c', n.pack.colour);
    h.innerHTML = `<div class="cinema"><div class="stage3"><div class="hill a"></div><div class="hill b"></div><i class="cloud"></i><i class="cloud two"></i><div class="lysa">${LYSA}</div></div><p class="cap" aria-live="polite"></p><div class="reel"><button type="button" class="round" data-a="again" aria-label="${e(KV.t('Listen again'))}">${KV.icon('undo')}</button><div class="bar3"><i></i></div><button type="button" class="go" data-a="skip" aria-label="${e(KV.t('Continue'))}">${KV.icon('right')}</button></div></div>`; h.hidden = false;
    const stage = h.querySelector('.stage3'), cap = h.querySelector('.cap'), bar = h.querySelector('.bar3 i'), ly = h.querySelector('.lysa'), done = new Promise(r => { skip = () => r(true); }); h.querySelector('[data-a=skip]').onclick = () => { S.fx('tap'); skip(); }; h.querySelector('[data-a=again]').onclick = () => { S.fx('tap'); again = 1; S.stop(); };
    const roll = async () => { for (let i = 0; i < fr.length; i++) { if (me !== run) return false; const w = F.words(fr[i].beat); F.paint(stage, fr[i]); cap.textContent = w.cap; bar.style.width = (i + 1) / fr.length * 100 + '%'; ly.classList.add('talk'); if (fr[i].beat.n !== undefined) S.fx('pop', fr[i].beat.n - 1); await wait(180);
        if (me !== run) return false; const t0 = Date.now(), quiet = S.mute || !S.hasVoice(KV.lang) && !S.recorded(w.say), least = fr[i].beat.n !== undefined ? 750 : quiet ? 900 + w.cap.length * 62 : 1500; await S.say(w.say); ly.classList.remove('talk'); while (!again && me === run && Date.now() - t0 < least) await wait(60); if (me !== run) return false; if (again) { again = 0; i = -1; stage.querySelectorAll('.act').forEach(a => a.remove()); continue; } await wait(fr[i].beat.n !== undefined ? 60 : 320); } await wait(500); return true; };
    const ok = await Promise.race([done, roll()]); if (me !== run) return false; F.close(); return ok; };
})();
