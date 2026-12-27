// The learning engine. No graphics here: it can be tested, replaced or reused on its own.
//
//  * WHERE is the learner?   Knowledge Space Theory: a key is held or not, and only the
//                            "outer fringe" (all prerequisites held) is offered next.
//  * HOW SURE are we?        Bayesian Knowledge Tracing: p = probability the idea is known.
//  * HOW HARD should it be?  Difficulty drifts so about 4 of 5 first tries succeed (the ZPD).
//  * WHAT if it is too hard? Find the weakest idea underneath, strengthen it, come back.
//  * WILL it last?           Expanding review intervals. Keys are never taken away.
'use strict';
(() => {
  const DAY = 864e5, IV = [1, 3, 7, 16, 35, 90], MASTER = .93, SLIP = .08, DUSTY = 3, CAKED = 5, BRIGHT = 2 / 3;
  const ROW = 3, MANY = 5, SEEN = 40, FLAT = 3, REST = 7; // limits that keep practice varied and short, see docs/DEPTH.md
  const EXPLAIN = ['with', 'film', 'start'];
  const HELP = 'h hr hm helped w day t days mark flat rest c kk seen'.split(' '); // what is kept about extra help, see `helped`
  const sig = x => 1 / (1 + Math.exp(-x)), H = p => -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
  // Two records of one key made into one: the better key counts, and nothing that was shown is forgotten.
  // What was tried on either side counts: how often each kind was met, how often help was needed, and that it was enough for today.
  const tried = (p, q) => { const o = {}, top = k => Math.max(p[k] || 0, q[k] || 0); for (const k of ['helped', 'days', ...Math.max(p.k, q.k) < 2 ? ['rest'] : []]) if (top(k)) o[k] = top(k); if (p.day && p.day === q.day) o.t = top('t'); if (p.c || q.c) { o.c = { ...p.c }; for (const k in q.c) o.c[k] = Math.max(o.c[k] || 0, q.c[k]); } return o; };
  const both = (p, q) => { if (!p || !q) return p || q; const first = p.k !== q.k ? p.k > q.k : p.last !== q.last ? p.last > q.last : p.n > q.n; return { ...(first ? p : q), b: p.b | q.b, ...tried(p, q), ...(p.m || q.m ? { m: 1 } : {}), ...(p.up || q.up ? { up: p.up | q.up } : {}), r: Math.max(p.r, q.r) }; };
  // A detour is of use while the key it set out from is not won, or has gone dusty, and the way to the helper key is open.
  const useful = (d, n) => { const f = d && n[keyOf(d.from)]; return !!d && KV.nodes[d.from]?.outline === false && !!KV.nodes[d.to]?.needs.every(q => n[q]?.k) && !(f?.k === 2 && !(f.g >= DUSTY)); };
  // A key goes with the archipelago it is named after, wherever it was earned.
  const keyOf = id => KV.nodes[id]?.key || id, packOf = id => KV.nodes[keyOf(id)]?.pack.id, bits = (a, b) => { const o = { ...a }; for (const id in b) o[id] = (o[id] || 0) | b[id]; return o; };

  KV.pointer ??= true; // whether this device has a mouse or a touchpad: main.js finds out
  KV.Engine = class {
    constructor(state, now) { this.s = state; this.now = now || (() => Date.now()); this.adopt(); }

    // The version of a saved game. When its shape changes: raise V and add UP[old] = s => { ...; s.v = old + 1; }.
    static V = 1; static UP = {};
    // The one door for every saved game, from this device or from a backup. Null if it cannot be read; never throws.
    static open(s) {
      try {
        if (!s || !s.n || typeof s.n !== 'object' || Array.isArray(s.n) || !Array.isArray(s.log) || !KV.L[s.lang] || KV.ANIMALS && !KV.ANIMALS.includes(s.animal) || !/^\w{2,20}$/.test(s.id) || !(s.v >= 1 && s.v <= this.V)) return null;
        s = JSON.parse(JSON.stringify(s)); while (s.v < this.V) this.UP[s.v](s);
        return { ...this.fresh({}), ageAt: s.born, ...s, name: String(s.name || '').slice(0, 24), age: +s.age || 5, color: +s.color || 0, log: s.log.filter(Array.isArray) };
      } catch { return null; }
    }
    // The same player from two devices, made into one. A key held on either side is held, all history is kept, and choices such as the hat
    // come from where they played last. A restart counts for both: what the other side had won before it is gone there too, unless it was undone.
    static merge(a, b) {
      a = this.open(a); b = this.open(b); if (!a || !b || a.id !== b.id) return null;
      const was = KV.lang; if (was !== a.lang) KV.load(a.lang); try { return this.join(new this(a).s, new this(b).s); } finally { if (was !== a.lang) KV.load(was); }
    }
    static join(a, b) {
      const top = k => { const o = {}; for (const s of [a, b]) for (const i in s[k]) o[i] = Math.max(o[i] || 0, s[k][i]); return o; }, since = top('since'), undone = top('undone'), live = k => since[k] > (undone[k] || 0) ? since[k] : 0;
      const last = s => Math.max(0, ...s.log.slice(-1).map(r => r[0]), ...Object.values(s.since)), [old, now] = last(a) > last(b) ? [b, a] : [a, b];
      const heard = s => { const news = k => (s.since[k] || 0) < live(k) ? live(k) : 0, all = news('*'), cut = id => Math.max(all, news(packOf(id))), log = s.log.filter(r => r[0] > cut(r[1])), n = {};
        // What was won before a restart that this side had not heard of is gone; what was won after it stays.
        for (const id in s.n) { if (!cut(id)) { n[id] = s.n[id]; continue; } const mine = log.filter(r => keyOf(r[1]) === id), won = src => mine.some(r => r[5] === src); if (!mine.length) continue;
          const was = { ...s.n[id] }; for (const x of HELP) delete was[x]; n[id] = won('k') ? s.n[id] : { ...was, k: won('s') ? 1 : 0, p: .15, d: .15, r: 0, b: 0, m: 0, up: 0, g: 0, iv: 0, due: 0 }; }
        return { ...s, n, log, ...(all ? { placed: false, shells: {}, lv: null, world: 'home' } : {}), ...(all || Object.keys(since).some(news) ? { detour: null } : {}) }; }, x = heard(old), y = heard(now), n = { ...y.n };
      for (const id in x.n) n[id] = both(x.n[id], n[id]);
      const rows = new Map([...x.log, ...y.log].map(r => [JSON.stringify(r), r]));
      return { ...y, name: y.name || x.name, n, shells: bits(x.shells, y.shells), since, undone, before: null, detour: useful(y.detour, n) ? y.detour : null, films: { ...x.films, ...y.films }, placed: x.placed || y.placed, log: [...rows.values()].sort((p, q) => p[0] - q[0]) };
    }
    // Islands may have been renamed, split or joined since this game was saved (`was` in the packs), or become one more place for another
    // key (`key`). Keys move along.
    adopt() {
      const s = this.s, W = KV.was || {}, weak = (a, b) => a.k !== b.k ? (a.k < b.k ? a : b) : a.p < b.p ? a : b, got = {};
      for (const o in W) { if (s.n[o]) { for (const id of new Set(W[o].map(keyOf))) got[id] = got[id] ? weak(got[id], s.n[o]) : s.n[o]; delete s.n[o]; }
        for (const m of [s.films, s.shells]) if (m?.[o] !== undefined) { for (const id of W[o]) m[id] ??= m[o]; delete m[o]; } }
      for (const id in s.n) if (keyOf(id) !== id) { got[keyOf(id)] = both(got[keyOf(id)], s.n[id]); delete s.n[id]; }
      for (const id in got) s.n[id] = both(JSON.parse(JSON.stringify(got[id])), s.n[id]);
      if (Object.keys(W).length) for (const r of s.log) if (W[r[1]]) r[1] = W[r[1]][0];
      const d = s.detour; if (d) { d.from = W[d.from]?.[0] || d.from; d.to = W[d.to]?.[0] || d.to; if (KV.nodes[d.from]?.outline !== false || KV.nodes[d.to]?.outline !== false) s.detour = null; }
    }
    // The age was true on the day it was chosen, and grows with the years. No birthday is asked for.
    get age() { return this.s.age + Math.max(0, Math.floor((this.now() - (this.s.ageAt || this.s.born)) / (365.25 * DAY))); }

    static fresh(o) {
      return { v: 1, id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10), name: '', animal: 'fox', color: 0, lang: 'sv', age: 5,
        ageAt: Date.now(), born: Date.now(), n: {}, log: [], shells: {}, hat: 0, placed: false, detour: null, path: null, world: 'home', since: {}, undone: {}, ...o };
    }

    // p: belief, d: difficulty 0..1, r: current step, b: Bloom levels shown (bitmask), k: 0 no key, 1 silver, 2 gold
    // What is known belongs to the key, not to the island: a key that can be earned in several places is one and the same.
    st(id) {
      id = this.key(id); return this.s.n[id] ||= { p: this.prior(id),
        d: .15, r: 0, run: 0, b: 0, k: 0, n: 0, ok: 0, rec: [], why: {}, iv: 0, due: 0, last: 0 };
    }
    // Before we have seen a child try something: how likely, given their level in that subject?
    key(id) { return KV.nodes[id]?.key || id; }
    prior(id) { const n = KV.nodes[this.key(id)]; return KV.clamp(sig(((this.s.lv?.[n.pack.id] ?? this.age) - n.age - .5) * 1.5), .03, .95); }
    hasKey(id) { return this.st(id).k > 0; }
    // An island opens when its keys are held, enough of them shine, and the ways of answering it asks for are earned. One that somebody has begun, or won, never closes again.
    isOpen(id) { const n = KV.nodes[id], s = this.s.n[this.key(id)]; return !n.outline && n.needs.every(q => this.hasKey(q)) && (!!s?.k || n.steps.slice(0, 3).every(q => this.canUse(id, q)) && (!!s?.n || this.bright(n.needs))); }
    // Dust is mistakes on a key already won that right answers have not made up for: `g` goes up by one for each mistake and down by one for each right
    // answer, between 0 and CAKED. From DUSTY on the key is dusty. Time never does this: a key that has waited long only gets a review.
    // An island for a mouse or a touchpad, on a device that has none: it waits. Nobody is led there, and nothing is asked about it.
    lacks(id) { return KV.nodes[id]?.hand === 'pointer' && !KV.pointer; }
    dusty(id) { const s = this.s.n[this.key(id)]; return !!s?.k && s.g >= DUSTY; }
    dull(id) { return this.dusty(id) ? .4 + .6 * (this.st(id).g - DUSTY) / (CAKED - DUSTY) : 0; }
    bright(needs) { return needs.filter(q => !this.dusty(q)).length >= needs.length * BRIGHT - 1e-9; }
    // Dusty keys, first those that hold a door shut.
    dust() { const shut = new Set(this.playable().filter(id => !this.isOpen(id) && KV.nodes[id].needs.every(q => this.hasKey(q))).flatMap(id => KV.nodes[id].needs)), w = q => shut.has(this.key(q)) ? 0 : 1; return this.keys().filter(q => this.dusty(q)).sort((a, b) => w(a) - w(b)).map(q => ({ id: this.where(q), shut: !w(q) })); }
    status(id) {
      if (KV.nodes[id].outline) return 'outline';
      const s = this.st(id);
      if (s.k && !this.isShaky(id) && s.k === 2 && s.due && s.due < this.now()) return 'due';
      if (s.k === 2) return 'gold'; if (s.k === 1) return 'silver';
      return this.isOpen(id) ? 'open' : 'locked';
    }
    isShaky(id) { return !!this.s.detour && this.key(this.s.detour.to) === this.key(id); }
    playable() { return KV.order.filter(id => !KV.nodes[id].outline); }
    // One island for each key that can be earned.
    keys() { const seen = new Set(); return this.playable().filter(id => !seen.has(this.key(id)) && seen.add(this.key(id))); }
    // The world the learner is in, and the best island there or elsewhere to earn or practise a key.
    get world() { const w = this.s.world; return w && w !== 'home' && KV.routes.some(r => r.id === w) ? w : 'home'; }
    canTravel(to) { const way = KV.way(this.world, to); return !!way && way.every(s => s.door === 'hub' || this.flies(KV.routes.find(r => r.id === s.to))); }
    flies(route) { return !route.closed && route.needs.every(q => this.hasKey(q)) && (this.bright(route.needs) || Object.keys(this.s.n).some(q => KV.nodes[q]?.world === route.id && this.s.n[q].n)); }
    spots(id) { const l = KV.places4(this.key(id)).filter(q => !KV.nodes[q].outline), v = q => (this.isOpen(q) ? 4 : 0) + (KV.nodes[q].pack.id === this.s.path ? 2 : 0) + (KV.nodes[q].world === this.world ? 1 : 0) + (q === id ? .5 : 0); return l.sort((a, b) => v(b) - v(a)); }
    where(id) { return this.spots(id)[0]; }
    // An open island on the way to a key that is still locked away.
    reach(id, seen = new Set()) { id = this.key(id); if (seen.has(id)) return null; seen.add(id); const l = this.spots(id), open = l.find(q => this.isOpen(q)); if (open) return open;
      for (const q of l) for (const x of KV.nodes[q].needs) { const r = !this.hasKey(x) && this.reach(x, seen); if (r) return r; } return null; }
    fringe() { return this.playable().filter(id => !this.hasKey(id) && this.isOpen(id)); }
    due() { return this.keys().filter(id => this.status(id) === 'due').map(id => this.where(id)); }

    // ---- belief -------------------------------------------------------------------------
    believe(id, ok, guess, learn) {
      const s = this.st(id), g = KV.clamp(guess, .03, .5), p = s.p;
      let q = ok ? p * (1 - SLIP) / (p * (1 - SLIP) + (1 - p) * g) : p * SLIP / (p * SLIP + (1 - p) * (1 - g));
      if (learn) q += (1 - q) * (ok ? .15 : .06);
      s.p = KV.clamp(q, .02, .99);
      const n = KV.nodes[id];
      // Knowing something is evidence for everything beneath it; missing it caps everything above it.
      if (ok) for (const [a, d] of n.above) { const t = this.st(a); t.p = Math.max(t.p, Math.min(.97, s.p * Math.pow(.97, d))); }
      else for (const [c] of n.below) { if (KV.nodes[c].outline) continue; const t = this.st(c); if (!t.k) t.p = Math.min(t.p, Math.max(.02, s.p + .04)); }
    }

    // ---- finding the starting place -------------------------------------------------------
    // The question that asks about an island before anything has been earned: only listening and tapping, never a way of
    // answering that needs a key. Sums that are typed later are asked with choices here. Null: this island cannot be asked.
    placeStep(id) {
      if (KV.nodes[id].hand) return null; // what the hands can do is seen on the island itself
      for (const s of KV.nodes[id].steps.slice(0, 3).reverse()) { if (s.g === 'trace') continue; const q = s.typed ? { ...s, typed: false } : s; if (!KV.toolOf(q)) return q; }
      return null;
    }
    // Ask the question whose answer tells us most about the whole map, varying the subject.
    placeNext(asked) {
      const list = this.keys().filter(id => this.placeStep(id));
      if (!asked.length) // a warm start: something the child very probably can do
        return list.filter(id => KV.nodes[id].pack.warm !== false).sort((a, b) => Math.abs(this.st(a).p - .88) - Math.abs(this.st(b).p - .88))[0];
      const max = this.age < 5 ? 8 : 12, tail = asked.slice(-3);
      if (asked.length >= max || (asked.length >= 5 && tail.every(a => !a.ok))) return null;
      let best = null, top = .45;
      for (const id of list) {
        if (asked.filter(a => a.id === id).length > 0) continue;
        const n = KV.nodes[id], rel = [...n.above.keys(), ...n.below.keys()].filter(q => !KV.nodes[q].outline);
        let v = H(this.st(id).p) * (1 + .12 * Math.min(8, rel.reduce((t, q) => t + H(this.st(q).p), 0)));
        v *= Math.pow(.72, asked.filter(a => KV.nodes[a.id].pack.id === n.pack.id).length);
        if (this.s.path === n.pack.id) v *= 1.5;
        if (v > top) { top = v; best = id; }
      }
      return best;
    }
    // Each answer also re-estimates the child's level in every subject (a small Bayesian grid, as in item
    // response theory; answers from other subjects count for less). Age is only the first guess.
    placeAnswer(id, res) {
      // The scale reaches as far as the islands that can be played: today about age 12, more as harder ones are built.
      const top = Math.max(12, ...this.playable().map(q => KV.nodes[q].age + 2));
      this.write(id, res, 'p'); const A = this.asked ||= []; A.push({ id, ok: res.ok, g: res.guess }); this.s.lv = {};
      for (const p of new Set(this.playable().map(q => KV.nodes[q].pack.id))) {
        let sum = 0, tot = 0;
        for (let L = 1.5; L <= top; L += .25) {
          let v = -((L - Math.min(top - 3, this.age)) ** 2) / (2 * 1.5 ** 2);
          for (const a of A) { const n = KV.nodes[a.id], k = sig((L - n.age - .2) * 2.2), r = k * (1 - SLIP) + (1 - k) * a.g; v += Math.log(a.ok ? r : 1 - r) * (n.pack.id === p ? 1 : .4); }
          const w = Math.exp(v); sum += w * L; tot += w;
        }
        this.s.lv[p] = sum / tot;
      }
      for (const q of this.playable()) if (!this.st(q).k) this.st(q).p = this.prior(q);
      for (const a of A) this.believe(a.id, a.ok, a.g, false);
    }
    // Hand out silver keys: "we think you can already do this". They open doors and are checked in play.
    placeDone() {
      const got = [];
      for (const id of this.playable()) { const s = this.st(id);
        if (!s.k && s.p >= .74 && (KV.nodes[id].hand ? !this.lacks(id) && this.age >= KV.nodes[id].age + 5 : this.placeStep(id)) && KV.nodes[id].needs.every(q => this.hasKey(q))) { s.k = 1; got.push(id); this.write(id, { ok: 1 }, 's'); } }
      this.s.placed = true; this.asked = null; return got;
    }

    // ---- choosing the next puzzle -----------------------------------------------------------
    // Ways of answering this learner has earned so far.
    tools() { return KV.TOOLS.filter(t => { const n = KV.toolFrom(t.id); return n && this.hasKey(n); }).map(t => t.id); }
    canUse(id, step) { const t = KV.toolOf(step), n = t && KV.toolFrom(t); return !t || !!n && (this.key(n) === this.key(id) || this.hasKey(n)); }
    // -> { step, i, d, more }: `more` is there for an extra step, counted from 1, and `i` is then the usual step it leads up to.
    nextStep(id) {
      const base = this.road(id), n = KV.nodes[id]; if (!n.more) return base;
      const s = this.st(id), K = KV.kindOf, met = q => s.c?.[K(q)] || 0, tail = s.kk || [], can = q => this.canUse(id, q);
      const extra = n.more.map((step, j) => ({ step, i: step.to, d: Math.min(s.d, .3), more: j + 1, at: j })).filter(x => can(x.step)), usual = n.steps.map((step, i) => ({ step, i, d: s.d, at: Math.abs(i - base.i) })).filter(x => can(x.step));
      // The kind met least, and not the one that came last.
      const least = l => l.sort((a, b) => (tail.at(-1) === K(a.step)) - (tail.at(-1) === K(b.step)) || met(a.step) - met(b.step) || a.at - b.at)[0], out = x => x && { step: x.step, i: x.i, d: x.d, ...(x.more ? { more: x.more } : {}) };
      if (s.k === 2) return s.due && s.due < this.now() ? out(least([...usual, ...extra.filter(x => !x.step.free)])) : base; // a review: whatever has been met least
      // At most three of a kind in a row. At most five in all while another kind within reach has been met less, but what gold still lacks may always be asked.
      const row = q => tail.length >= ROW && tail.every(x => x === K(q)), low = Math.min(...[...usual.filter(x => x.i <= s.r + 1), ...extra].filter(x => !row(x.step)).map(x => met(x.step))), tired = q => s.p <= .85 && met(q) >= Math.max(MANY, low + 1) || row(q), fit = l => l.filter(x => !tired(x.step));
      if (s.h) { const l = fit(extra), x = least(l.filter(x => x.i <= base.i + 1)) || least(l); if (x) return out(x); }
      return tired(base.step) ? out(least(fit(usual).filter(x => x.i <= s.r + 1)) || least(fit(extra))) || base : base;
    }
    // A puzzle for that step that this learner has not met lately, or else the one that was longest ago.
    draw(id, { step, d }, R) {
      const s = this.st(id), seen = s.seen || []; let best, age = 99; for (let i = 0; i < 12 && age >= 0; i++) { const k = KV.puzzle(step, d, R, this.tools()); if (!KV.nodes[id].more) return k; k.sig = KV.sig(k); const at = seen.indexOf(k.sig); if (at < age) { best = k; age = at; } }
      return best;
    }
    // A puzzle that was shown or done together has been met, but says nothing about what is known.
    met(id, sig) { const s = this.st(id); if (sig) s.seen = [...(s.seen || []).filter(x => x !== sig), sig].slice(-SEEN); }
    // The usual road: only `steps`.
    road(id) {
      const steps = KV.nodes[id].steps, s = this.st(id); let i = Math.min(s.r, steps.length - 1);
      if (s.missRep) { // just missed: show the same idea through another medium, no harder than now
        const alt = steps.map((_, j) => j).filter(j => j <= i && steps[j].rep !== s.missRep && this.canUse(id, steps[j]));
        if (alt.length) i = alt[alt.length - 1]; else i = Math.max(0, i - 1);
      }
      // A key is earned by doing, not by recognising: if only that is missing, ask for it.
      if (!s.m && s.p > .85 && !s.missRep && !KV.makes(steps[i]) && steps.some(KV.makes)) { const j = steps.map((q, j) => j).filter(j => KV.makes(steps[j])).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0]; if (j !== undefined) i = j; }
      // Nor is it earned while a kind of thinking is left out, which can happen when it was begun in another place or a step was skipped.
      else if (s.p > .85 && !s.missRep) { const left = steps.slice(0, 3).map(q => q.b).filter(b => !(s.b >> b - 1 & 1)); if (left.length && !left.includes(steps[i].b)) { const j = steps.map((q, j) => j).filter(j => left.includes(steps[j].b) && this.canUse(id, steps[j])).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0]; if (j !== undefined) i = j; } }
      // Never ask for a way of answering that has not been earned.
      if (!this.canUse(id, steps[i])) { const j = steps.map((_, j) => j).filter(j => this.canUse(id, steps[j])).sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0]; if (j !== undefined) i = j; }
      return { step: steps[i], i, d: s.d };
    }
    // A quest is a handful of puzzles, with an older idea mixed in when one is due (interleaving).
    questPlan(id) {
      const len = this.s.len || (this.age < 5 ? 4 : this.age < 8 ? 5 : 7), plan = Array(len).fill(id);
      const old = [...this.dust().map(o => o.id), ...this.due()].filter(q => this.key(q) !== this.key(id) && !this.resting(q) && !this.lacks(q));
      if (old.length && len > 3) plan[Math.floor(len / 2)] = old[0];
      return plan;
    }

    // ---- getting better at a key that is won ----------------------------------------------------
    // `up` remembers, once and for ever, each way in which somebody got better after gold. Bits 0 to 5: a new level of thinking. 6 to 9: still
    // known at the review after 7, 16, 35 and 90 days. 10: used to win a key in another subject. Every key remembers it; on master keys each grows a
    // leaf. Time, speed, number of tries and days in a row never count.
    better(id, bit, ev) { id = this.key(id); const s = this.st(id); if (s.up & bit) return; s.up = (s.up || 0) | bit; if (KV.nodes[id].master) (ev.up ||= []).push({ key: id, bit }); }
    leaves(id) { id = this.key(id); let u = KV.nodes[id].master ? this.st(id).up || 0 : 0, c = 0; for (; u; u >>= 1) c += u & 1; return c; }

    // ---- learning from an answer --------------------------------------------------------------
    // res: {ok: right on the first try, guess, rep, b: Bloom level, i: step index, why: prerequisite a wrong option pointed at,
    //       more: which extra step it was, sig: which puzzle}
    answer(id, res) {
      const s = this.st(id), n = KV.nodes[id], deep = n.more && s.k < 2;
      if (n.more) { const K = KV.kindOf(this.stepOf(id, res)); (s.c ||= {})[K] = (s.c[K] || 0) + 1; s.kk = [...s.kk || [], K].slice(-ROW);
        this.met(id, res.sig); }
      if (!deep) return this.weigh(id, res);
      this.count(s); const ev = res.more ? this.helped(id, res) : this.weigh(id, res); if (s.t === this.cap && s.k < 2) this.growth(s); return ev;
    }

    stepOf(id, { more, i }) { const n = KV.nodes[id]; return more ? n.more[more - 1] : n.steps[i]; }
    // ---- extra help ----------------------------------------------------------------------------
    // Islands may have `more`: extra steps for whoever gets stuck. They open after two misses in a row, or three among five, and close again after two
    // right answers. The child is never told: it is simply the next puzzle. An extra step counts as evidence and practice, but the learner stays on the
    // same usual step, and gold is only won on the usual road.
    //   h: help is open   hr, hm: right in a row and misses there   helped: times opened   w: an explanation that waits (see EXPLAIN)
    //   c: how often each kind was met   kk: the last three kinds   seen: puzzles met lately   day, t: today, puzzles today
    //   days: days tried   mark, flat: how far it had grown, and days without growth   rest: leave it in peace until then
    helped(id, res) {
      const s = this.st(id), ev = { id, ok: res.ok }, own = this.own(id, res);
      this.write(id, res, 'q'); s.n++; s.last = this.now(); if (this.stepOf(id, res).free) return ev; // nothing could go wrong, so it says nothing about what is known
      this.believe(id, res.ok, res.guess, true); s.rec = [...s.rec, res.ok ? 1 : 0].slice(-5); if (res.ok) { s.ok++; if (own) s.b |= 1 << res.b - 1; }
      if (res.ok && s.g) this.polish(id, -1, ev);
      if (!s.h) { if (!res.ok && this.stuck(s)) this.openHelp(s); return ev; } // it came for the sake of variety; now help may be needed
      s.hr = res.ok ? (s.hr || 0) + 1 : 0; s.hm = (s.hm || 0) + (res.ok ? 0 : 1);
      if (s.hr >= 2) Object.assign(s, { h: 0, hr: 0, hm: 0, missRep: null, d: Math.min(s.d, .25) });
      else if (!res.ok && (s.hm >= 3 || s.rec.filter(x => !x).length >= 4)) this.under(id, ev); // it did not help: look underneath
      return ev;
    }
    // Kinds of thinking that the usual road never asks for do not light a gem.
    own(id, res) { return !res.more || KV.nodes[id].steps.some(q => q.b === res.b); }
    // A helper key that needs a mouse is no help on a device without one: then a new way may be found.
    get det() { const d = this.s.detour; return d && !this.lacks(d.to) ? d : null; }
    under(id, ev) { const s = this.st(id); if (this.det) return; s.hm = s.hr = 0; ev.detour = this.startDetour(id); s.h = ev.detour ? 0 : 1; }
    stuck(s) { return s.rec.slice(-2).join('') === '00' || s.rec.filter(x => !x).length >= 3; }
    openHelp(s) { if (s.h) return; s.h = 1; s.hr = 0; s.helped = (s.helped || 0) + 1; s.w ||= EXPLAIN[s.helped - 1]; }
    // What waits to be explained, if anything: 'with' do one together, 'film' another film, 'start' one together where only the first move is shown,
    // 'again' the first film once more, when the week of rest is over. Asking for it takes it away.
    explain(id) { const s = this.st(id), w = s.w; if (w === 'again' && this.paused(s)) return; delete s.w; return w; }
    // Short and often beats long: after so many puzzles without the key, an island waits until tomorrow. It never closes; only the lights lead elsewhere.
    get cap() { return this.age < 5 ? 8 : 10; }
    count(s) { const d = this.today; if (s.day !== d) { if (s.day && s.t < this.cap) this.growth(s); s.day = d; s.t = 0; s.days = (s.days || 0) + 1; } s.t++; }
    get today() { const d = new Date(this.now()); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); }
    // Three days in which nothing grew: more of the same is no cure, so it rests for a week and then starts from the first film.
    growth(s) { let b = s.b, g = (s.m ? 1 : 0) + s.r + Math.floor(s.p * 4); for (; b; b >>= 1) g += b & 1; if (g > (s.mark || 0)) { s.mark = g; s.flat = 0; } else if ((s.flat = (s.flat || 0) + 1) >= FLAT) Object.assign(s, { flat: 0, mark: 0, rest: this.now() + REST * DAY, w: 'again' }); }
    resting(id) { const s = this.s.n[this.key(id)]; return !!s && s.k < 2 && (this.paused(s) && !this.isShaky(id) || s.day === this.today && s.t >= this.cap); }
    paused(s) { return s.rest > this.now() && s.rest <= this.now() + REST * DAY; } // never longer than that, also when a clock has been wrong

    polish(id, by, ev) { const s = this.st(id), was = this.dusty(id); s.g = KV.clamp((s.g || 0) + by, 0, CAKED); if (was && !this.dusty(id)) { ev.shine = this.key(id); if (this.s.detour && this.key(this.s.detour.from) === ev.shine) this.s.detour = null; } }
    weigh(id, res) {
      const s = this.st(id), n = KV.nodes[id], ev = { id, ok: res.ok }, deep = n.more && s.k < 2, own = this.own(id, res), higher = own && s.k === 2 && res.ok && !(s.b >> res.b - 1 & 1);
      this.believe(id, res.ok, res.guess, true); this.write(id, res, 'q');
      s.n++; s.last = this.now(); s.rec = [...s.rec, res.ok ? 1 : 0].slice(-5);
      if (res.ok) {
        s.ok++; if (own) s.b |= 1 << (res.b - 1); if (KV.makes(n.steps[res.i]) && !res.more) s.m = 1; s.d = Math.min(1, s.d + .13); s.missRep = null;
        s.run++; if (s.run >= (s.d > .5 ? 1 : 2) && s.r < n.steps.length - 1 && res.i >= s.r && !res.more) { s.r++; s.run = 0; s.d = Math.max(.1, s.d - .15); }
      } else {
        s.run = 0; s.d = Math.max(0, s.d - .45); s.missRep = res.rep;
        const w = res.why && this.key(res.why); if (w && n.above.has(w)) s.why[w] = (s.why[w] || 0) + 1;
        if (s.rec.slice(-2).join('') === '00' && !res.more) s.r = Math.max(0, s.r - 1);
      }
      if (s.k) this.polish(id, res.ok ? -1 : 1, ev);
      if (higher) this.better(id, 1 << res.b - 1, ev);
      if (s.k === 2 && s.due && s.due < this.now()) { // a spaced review
        if (res.ok && s.iv >= 2) this.better(id, 1 << s.iv + 4, ev);
        s.iv = res.ok ? Math.min(IV.length - 1, s.iv + 1) : Math.max(0, s.iv - 2);
        s.due = this.now() + IV[s.iv] * DAY; ev.review = true;
      }
      const need = n.steps.slice(0, 3).reduce((m, q) => m | 1 << (q.b - 1), 0);
      const solid = s.p >= MASTER && s.rec.slice(-3).join('').endsWith('11') && (!deep || s.rec.slice(-3).every(x => x) && s.rec.filter(x => !x).length < 2);
      if (s.k < 2 && solid && s.n >= 4 && (s.b & need) === need && (s.m || !n.steps.some(KV.makes))) { s.k = 2; s.g = 0; s.iv = 0; for (const x of ['w', 'rest', 'h', 'hr', 'hm', 'flat', 'mark']) delete s[x]; s.due = this.now() + IV[0] * DAY; ev.key = true; this.write(id, { ok: 1 }, 'k'); for (const q of n.needs) if (KV.nodes[q].pack.id !== n.pack.id && this.st(q).k === 2) this.better(q, 1024, ev); if (this.s.detour && this.key(this.s.detour.from) === this.key(id)) this.s.detour = null; } // no helper needed any more
      const det = this.det;
      if (det && this.isShaky(id) && solid && --det.left <= 0) { ev.back = det.from; this.s.detour = null; Object.assign(this.st(det.from), { rec: [], d: .1, r: 0, missRep: null }, KV.nodes[det.from].more ? { h: 0, hr: 0, hm: 0 } : {}); }
      // With extra help there is something to try first, unless wrong answers have pointed twice at the same idea underneath.
      else if (deep && s.k < 2) { const w = !res.ok && res.why && this.key(res.why); if (w && s.why[w] >= 2 && !det) this.under(id, ev); else if (!res.ok && this.stuck(s)) this.openHelp(s); }
      else if (!res.ok && !det && (s.k < 2 || this.dusty(id)) && s.rec.length >= 4 && s.rec.filter(x => !x).length >= 3) ev.detour = this.startDetour(id);
      return ev;
    }

    // Struggling? Look underneath for the idea most likely to be missing.
    startDetour(id) {
      const n = KV.nodes[id], s = this.st(id); let best = null, top = -1;
      for (const [a, dist] of n.above) { const q = this.where(a); if (!q || !this.isOpen(q) || this.resting(q) || this.lacks(q)) continue; const t = this.st(q), v = (1 - t.p) * (t.k === 1 ? 1.6 : 1) + .15 * Math.min(3, s.why[a] || 0) + .12 / dist; if (v > top) { top = v; best = q; } }
      s.rec = []; s.why = {};
      if (!best) { s.d = 0; s.r = 0; return null; }
      const t = this.st(best); t.p = Math.min(t.p, .6); t.rec = []; t.d = .1;
      this.s.detour = { from: id, to: best, left: 2 };
      return best;
    }

    // ---- where should the lights lead? ---------------------------------------------------------
    recommend() {
      const out = [], add = (id, why) => { if (id && !this.resting(id) && !this.lacks(id) && !out.some(o => o.id === id)) out.push({ id, why }); };
      if (this.det) add(this.det.to, 'detour');
      const dust = this.dust(); if (dust[0]?.shut) add(dust[0].id, 'dust');
      const due = this.due(); if (due.length > 2) add(due[0], 'due');
      const last = this.s.log.length ? KV.nodes[this.s.log[this.s.log.length - 1][1]]?.pack.id : null;
      this.fringe().map(id => { const n = KV.nodes[id], s = this.st(id);
        return { id, v: (s.n ? .8 : 0) + s.p - .08 * Math.max(0, n.age - this.age) - (n.pack.id === last && !s.n ? .35 : 0) + (n.world === this.world ? .4 : 0) + (n.hand && !n.needs.length ? .3 : 0) /* here everything else is answered with it */ + .02 * Math.min(10, [...n.below.keys()].filter(q => !KV.nodes[q].outline).length) + this.onPath(n) }; })
        .sort((a, b) => b.v - a.v).forEach(o => add(o.id, 'new'));
      dust.forEach(o => add(o.id, 'dust')); due.forEach(id => add(id, 'due'));
      const held = this.keys().filter(id => this.hasKey(id)).map(id => this.where(id)).filter(id => this.isOpen(id));
      held.filter(id => this.st(id).k === 1).forEach(id => add(id, 'check'));
      held.filter(id => this.st(id).k === 2 && this.st(id).r < KV.nodes[id].steps.length - 1).forEach(id => add(id, 'deeper'));
      return out;
    }

    // A chosen path steers the lights: its own islands first, then whatever those islands need from elsewhere.
    onPath(n) { const p = this.s.path; return !p ? 0 : n.pack.id === p ? 2 : [...n.below.keys()].some(q => KV.nodes[q].pack.id === p && !KV.nodes[q].outline && !this.hasKey(q)) ? 1 : 0; }

    // Start over: one archipelago, or everything. The old state is kept so that a grown-up can undo it.
    restart(pack) {
      const s = this.s, at = this.now(), out = id => !pack || packOf(id) === pack, before = JSON.stringify({ pack: pack || null, at, n: s.n, lv: s.lv, gone: s.log.filter(r => out(r[1])), shells: s.shells, placed: s.placed, detour: s.detour, world: s.world });
      if (pack) { for (const id in s.n) if (out(id)) { delete s.n[id]; if (KV.nodes[id]) this.st(id).p = .15; } s.log = s.log.filter(r => !out(r[1])); }
      else Object.assign(s, { n: {}, lv: null, log: [], shells: {}, placed: false, world: 'home' });
      s.detour = null; s.before = before; s.since = { ...s.since, [pack || '*']: at };
    }
    // What was there comes back, and what has been learned since the restart stays.
    undoRestart() {
      const s = this.s; if (!s.before) return; const { pack, at, gone, ...old } = JSON.parse(s.before), cur = s.n; s.n = {};
      for (const id in old.n) if (!pack || packOf(id) === pack) s.n[id] = cur[id]?.n || cur[id]?.k ? both(old.n[id], cur[id]) : old.n[id];
      for (const id in cur) s.n[id] ??= cur[id];
      if (!pack) { if (!s.log.length) s.world = old.world || 'home'; s.lv = s.lv || old.lv; s.shells = bits(old.shells, s.shells); s.placed = s.placed || old.placed; }
      s.log = [...gone, ...s.log].sort((a, b) => a[0] - b[0]); s.before = null; if (at) s.undone = { ...s.undone, [pack || '*']: at }; this.adopt();
      s.detour = [s.detour, old.detour].find(d => useful(d, s.n)) || null;
    }

    // log row: [time, node, bloom, ok, medium, source: p placement, q quest, k gold key, s silver key]
    // Long histories lose their oldest answers, never the moments a key was won.
    write(id, res, src) { const L = this.s.log; L.push([this.now(), id, res.b || 0, res.ok ? 1 : 0, res.rep || '', src]); if (L.length > 6000) { let cut = 1000; this.s.log = L.filter(r => r[5] === 'k' || r[5] === 's' || cut-- <= 0); } }
  };
})();
