// Voice and sound effects. The tunes are in music.js.
'use strict';
(() => {
  let ac, out, music, band, voices = [], claude = null, seq = 0;
  const load = () => { try { voices = speechSynthesis.getVoices(); } catch { } };
  try { load(); speechSynthesis.addEventListener('voiceschanged', load); } catch { }
  try { window.claude?.use?.('tts').then(t => { claude = t; }).catch(() => { }); } catch { }
  // Who is speaking. Lysa explains, helps and counts. The host of an island asks for things, and says what was wrong and thank you. Some hosts are big and deep, others small and quick; it
  // follows from how they look (`folk` in models.js) and so never changes. The numbers are for the voices of the device, which all sound like Lysa otherwise.
  const CAST = { lysa: { rate: 1.05, pitch: 1.08 }, big: { rate: .98, pitch: .72, low: 1 }, small: { rate: 1.12, pitch: 1.4, low: 1 } }, WOMAN = /sofie|hillevi|hedvig|alva|adri|leah|sonia|libby|hazel|susan|zira|maisie|kate|serena|samantha|karen|moira|tessa/i, MAN = /mattias|bengt|oskar|willem|luke|ryan|thomas|george|daniel|david|mark|oliver|arthur|alex/i;
  const S = KV.Sound = {
    host: null, now: null, // the island whose host gives the exercise, and who is speaking at this moment
    role: who => !who || who === 'hub' ? 'lysa' : KV.rng('f' + who).int(0, 3) % 2 ? 'small' : 'big',
    // What belongs to the exercise itself is said by whoever gives it. Where there is no host, as at home, it is Lysa.
    ask(text) { return this.say(text, this.host); },
    mute: false, musicOn: true,
    wake() { if (!ac) { try { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination); music = ac.createGain(); music.gain.value = .5; music.connect(out); this.play();
      // A hum that nobody can hear keeps the loudspeaker or the headset awake. Otherwise it falls asleep between two sentences, and the first sound of the next is lost.
      const hum = ac.createOscillator(), low = ac.createGain(); hum.frequency.value = 40; low.gain.value = .0004; hum.connect(low).connect(ac.destination); hum.start(); } catch { ac = null; } } ac?.resume?.(); },
    note(f, at = 0, len = .5, v = .3, type = 'triangle', to) { if (!ac || this.mute) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(to || out); o.start(t); o.stop(t + len + .05); },
    fx(n, k = 0) { const P = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], N = this.note.bind(this);
      ({ tap: () => N(660, 0, .08, .12), pop: () => N(P[k % 10], 0, .22, .25), good: () => [0, 2, 3, 5].forEach((i, j) => N(P[i], j * .08, .5, .26)), hmm: () => { N(392, 0, .25, .16, 'sine'); N(349, .16, .35, .16, 'sine'); }, step: () => N(110 + Math.random() * 30, 0, .06, .1, 'sine'), leaf: () => { N(784, 0, .5, .18, 'sine'); N(1047, .12, .7, .18, 'sine'); }, shell: () => { N(1319, 0, .3, .2); N(1976, .07, .45, .18); },
        key: () => [0, 3, 5, 7, 8, 9].forEach((i, j) => { N(P[i], j * .11, 1.1, .24); N(P[i] / 2, j * .11, 1.1, .12, 'sine'); }), gate: () => { N(98, 0, .7, .3, 'sawtooth'); [0, 2, 4, 5].forEach((i, j) => N(P[i], .3 + j * .1, .8, .2)); }, hop: () => { N(330, 0, .16, .1, 'sine'); N(494, .05, .16, .1, 'sine'); }, bounce: () => { const v = Math.min(1, k / 9); N(150 + v * 60, 0, .13, .12 + v * .3, 'sine'); N(300 + v * 90, 0, .05, .05 + v * .1); }, splash: () => [0, 1, 2, 3].forEach(i => N(700 - i * 120 + Math.random() * 80, i * .035, .12, .09, 'sine')), drum: () => { N(160, 0, .22, .6, 'sine'); N(90, 0, .3, .5, 'sine'); } })[n]?.(); },
    play() { band ||= new KV.Music.Player(ac, music, () => !this.mute && this.musicOn && !document.hidden); band.start(); },
    // Best voice for a language; natural ones first. Some are spoken by an online service: only if a grown-up allowed that.
    // `any` looks at them all, `low` prefers a man's voice among those that are equally good.
    voiceFor(l, any, low) { load(); const code = (KV.L[l]?.speech || l).toLowerCase(), base = code.split('-')[0], rank = v => (/natural|online|premium|enhanced|siri/i.test(v.name) ? 4 : 0) + (v.lang.toLowerCase().replace('_', '-') === code ? 1 : 0) + ((low ? MAN : WOMAN).test(v.name) ? .5 : 0); return voices.filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === base && (any || v.localService !== false || KV.may('voice'))).sort((a, b) => rank(b) - rank(a))[0] || null; },
    hasVoice(l) { return !!this.voiceFor(l) || !!claude && KV.may('voice'); },
    // Is there a recording of the whole of this? `text` as in say().
    recorded(text, l = KV.lang) { return (Array.isArray(text) ? text : [{ s: String(text) }]).filter(p => /[\p{L}\p{N}]/u.test(p.s)).every(p => this.lines[p.lang || l]?.[p.s.trim()]); },
    // Will a child hear what is said in an exercise? No when the sound is off, when there is no voice, or when the voice has turned out to be silent. Then the words are shown, for whoever sits beside.
    // That some films are recorded does not help here: a recording counts only for its own sentence.
    dumb: false, audible(l) { return !this.mute && !this.dumb && this.hasVoice(l); },
    // Is there a better voice that would need the internet?
    better(l) { const best = this.voiceFor(l, 1); return !!best && best.localService === false && !KV.may('voice') || !best && !!claude && !KV.may('voice'); },
    // The music steps back while Lysa speaks. It returns a little later, so that it does not swell between two sentences.
    level(v, wait = 0, soft = .1) { const g = music?.gain; if (!g?.setTargetAtTime) return; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(v, ac.currentTime + wait, soft); },
    stop() { this.level(.5, 1.2, .6); seq++; this.now = null; try { speechSynthesis.cancel(); } catch { } try { claude?.stop?.(); } catch { } this.a?.pause(); this.a = null; },
    // Optional spoken answers. Some browsers do this through an online service, so a grown-up switches it on.
    canListen: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    listen(l) { this.stop(); this.level(.03); return new Promise(r => { try { const x = new (window.SpeechRecognition || webkitSpeechRecognition)(); x.lang = KV.L[l].speech; x.maxAlternatives = 5; x.interimResults = false; x.onresult = e => r([...e.results[0]].map(a => a.transcript)); x.onerror = e => r(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? null : []); x.onend = () => r([]); x.start(); setTimeout(() => { try { x.stop(); } catch { } }, 7000); } catch { r(null); } }).finally(() => this.level(.5, .3, .6)); },
    // Recorded lines, spoken by a person (record.html) or made by a computer beforehand (tools/voice.py): { sv: { 'the exact sentence': audio address } }.
    // What a host says lies under 'sv.big' and 'sv.small'.
    lines: {}, async play1(src) { const me = seq; if (ac?.state === 'running') { let b; try { const d = /^data:[^,]*;base64,(.*)$/s.exec(src); b = await ac.decodeAudioData(d ? Uint8Array.from(atob(d[1]), c => c.charCodeAt(0)).buffer : await (await fetch(src)).arrayBuffer()); } catch { } /* recordings lie in the file as text: nothing is fetched */ if (me !== seq) return; if (b) return new Promise(r => { const n = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination); n.onended = () => r(); this.a = { pause() { try { n.stop(); } catch { } r(); } }; n.start(ac.currentTime + .03); }); }
      return new Promise((r, no) => { const a = this.a = new Audio(src); a.onended = () => r(); a.onerror = no; a.onpause = () => r(); a.play().catch(no); }); },
    // text: string, or [{s, lang}] to mix languages. who: the island whose host says it; without it, Lysa. Resolves when spoken (or after a reading pause if silent).
    async say(text, who) { this.stop(); const me = seq, role = this.role(who), parts = (Array.isArray(text) ? text : [{ s: String(text) }]).filter(p => /[\p{L}\p{N}]/u.test(p.s));
      this.level(.16); this.now = role === 'lysa' ? 'lysa' : who;
      for (const p of parts) { if (me !== seq) return false; await this.one(p.s, p.lang || KV.lang, role); }
      if (me === seq) { this.now = null; this.level(.5, 1.2, .6); } return me === seq; },
    one(s, l, role = 'lysa') { const c = CAST[role], ms = 500 + s.length * 85, wait = t => new Promise(r => setTimeout(r, t)); if (this.mute) return wait(Math.min(ms, 1500)); const from = [l + '.' + role, l].find(q => this.lines[q]?.[s.trim()]), v = this.voiceFor(l, 0, c.low); // a good recording by Lysa is better than a poor voice of the host's own
      if (from) return this.play1(this.lines[from][s.trim()]).catch(() => { delete this.lines[from][s.trim()]; return this.one(s, l, role); });
      if (v) return Promise.race([new Promise(r => { const u = this.u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = c.rate; u.pitch = c.pitch; u.onstart = () => { S.dumb = false; }; u.onend = () => r(); u.onerror = ev => { if (!/cancel|interrupt/.test(ev.error || '')) S.dumb = true; r(); }; speechSynthesis.speak(u); }), wait(ms * 2.2 + 2500).then(() => { if (!speechSynthesis.speaking || speechSynthesis.pending) S.dumb = true; })]);
      if (claude && KV.may('voice')) return Promise.race([claude.speak(s, { language: l, rate: .9 }).catch(() => wait(ms)), wait(ms * 2.5 + 5000)]);
      return wait(ms); },
  };

  KV.service({ id: 'voice', name: 'A better voice for Lysa', about: 'Everything Lysa says is sent to the voice service of the browser, for example puzzles and how many keys there are. The player’s name is never sent.' });
  KV.service({ id: 'listen', name: 'Answer by voice', ready: () => S.canListen, cannot: 'This browser cannot recognise speech.', about: 'Adds a microphone button. It listens only when pressed, and a misheard answer never counts as wrong. Some browsers send the sound to an online service to recognise it.' });
})();
