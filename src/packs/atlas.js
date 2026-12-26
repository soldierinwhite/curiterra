// The horizon: ideas that are charted but not built yet. They are real places on the map, in mist,
// all the way out to questions nobody has answered. Give one `steps` and it becomes playable.
// id | English | age | needs | master (which of KV.STRANDS, if it is a master key)
// num.riemann: proof released 20 November 2026 and certified by the Lean FRO and Mathlib the day after; the review by
// people is still going on. See https://en.wikipedia.org/wiki/Alp%C3%B6ge's_proof_of_the_Riemann_hypothesis and
// https://leanprover-community.github.io/blog/posts/riemann-hypothesis/ (looked up 2026-12-26; look again at a release).
'use strict';
(() => {
  const rows = s => s.trim().split('\n').map(l => { const [id, name, age, needs, master] = l.split('|').map(x => x.trim()); return { id, name, icon: '', age: +age, needs: needs ? needs.split(' ') : [], ...(master ? { master } : {}) }; });
  KV.extend('num', rows(`
    num.place|Place value to 1000|8|num.teens num.skip|number
    num.tables|All times tables|9|num.mult34
    num.frac|Fractions|9|num.div|number
    num.dec|Decimals|10|num.frac num.place
    num.neg|Negative numbers|11|num.sub20
    num.percent|Percentages|11|num.dec|number
    num.prime|Prime numbers|11|num.tables num.div
    alg.var|Unknowns and variables|12|num.neg num.tables
    alg.eq|Equations|13|alg.var num.frac
    alg.func|Functions|15|alg.eq
    geo.area|Area and perimeter|10|num.tables
    geo.pyth|Pythagoras' theorem|14|geo.area alg.eq
    geo.trig|Trigonometry|16|geo.pyth alg.func
    stat.prob|Probability|13|num.percent|number
    stat.bayes|Statistics and inference|17|stat.prob alg.func
    cal.diff|Derivatives|17|alg.func geo.trig
    cal.int|Integrals|18|cal.diff
    lin.alg|Linear algebra|19|alg.func geo.trig
    num.crypto|Number theory and cryptography|20|num.prime alg.func
    num.riemann|The Riemann hypothesis (proved 2026)|25|num.crypto cal.int`));
  KV.extend('sprak', rows(`
    sv.stories|Reading stories alone|8|sv.sentence sv.readlong|read
    sv.write|Writing your own stories|8|sv.readlong|write
    sv.grammar|Parts of speech|9|sv.stories
    sv.source|Judging sources|11|sv.stories|think
    sv.argue|Building an argument|13|sv.write sv.source|think
    sv.lit|Literature|15|sv.grammar sv.argue`));
  KV.extend('log', rows(`
    code.loops|Loops|7|log.path2 log.pattern2
    code.if|If and else|8|code.loops
    code.vars|Variables in code|10|code.if
    code.algo|Algorithms|13|code.vars
    code.ml|Machine learning|18|code.algo
    code.pnp|P = NP? (unsolved)|22|code.algo
    log.proof|Logic and proof|14|log.pattern2|logic`));
  KV.extend('nat', rows(`
    nat.chain|Food chains|7|nat.grow
    nat.states|Solid, liquid, gas|7|nat.float
    nat.cell|Cells|11|nat.chain
    nat.dna|Heredity and DNA|14|nat.cell
    nat.evo|Evolution|13|nat.chain
    nat.neuro|The brain|16|nat.cell
    nat.mind|What is consciousness? (unsolved)|22|nat.neuro
    phy.force|Forces|10|nat.float
    phy.energy|Energy|12|phy.force
    phy.atom|Atoms|12|nat.states
    phy.chem|Chemical reactions|14|phy.atom
    phy.solar|The solar system|8|nat.sky
    phy.rel|Relativity|19|phy.energy phy.solar
    phy.quant|Quantum mechanics|20|phy.atom phy.energy
    phy.grav|Quantum gravity (unsolved)|25|phy.rel phy.quant`));
  KV.extend('eng', rows(`
    eng.talk|Small talk in English|7|eng.things eng.colours
    eng.read|Reading English|9|eng.talk`));
  const isle = (id, name, colour, icon, s) => KV.pack({ id, name, colour, icon, biome: 'bare', nodes: rows(s) });
  isle('mus', 'The Sound Isles', '#2b9fb0', '♪', `
    mus.beat|Beat and pulse|3|
    mus.pitch|High and low|4|mus.beat
    mus.rhythm|Rhythms|5|mus.beat
    mus.notes|Reading music|7|mus.pitch mus.rhythm
    mus.harmony|Harmony|11|mus.notes`);
  isle('soc', 'Harbour of the Heart', '#c9603a', '♥', `
    soc.feel|Feelings|3|
    soc.others|How do others feel?|4|soc.feel|social
    soc.solve|Solving quarrels|5|soc.others|social
    soc.rights|Children's rights|8|soc.solve
    soc.ethics|Ethics|14|soc.rights`);
  isle('hist', 'The Stream of Time', '#8a6a3b', '⌛', `
    hist.day|Yesterday, today, tomorrow|4|
    hist.clock|Telling the time|7|hist.day
    hist.map|Maps|7|hist.day
    hist.stone|The Stone Age|8|hist.map
    hist.viking|The Viking Age|9|hist.stone
    hist.modern|The modern world|13|hist.viking`);
  // Using a computer. What the hands do comes first and needs no reading. Which tool a child has is seen from what they do (touch, a pointer, keys); a browser
  // cannot tell a mouse from a touchpad, so there a grown-up or the child touches a picture of it.
  isle('dig', 'The Machine Isles', '#5b7c99', '↖', `
    dig.point|Point and click|4|
    dig.drag|Drag and drop|4|dig.point
    dig.scroll|Scroll to see more|5|dig.point
    dig.keys|Find the letters on the keyboard|6|dig.point read.letters
    dig.write|Write and mend a word|7|dig.keys read.words
    dig.save|Save it and find it again|7|dig.drag read.words
    dig.safe|Safe on the net: when to ask|7|dig.point`);
})();
