// Lessons for Nature Cove. Each is a recipe: v casts it a little differently every time it plays.
'use strict';
(() => {
  const { film, say } = KV.Film;
  // A sentence from a cast, put on the stage: it is written beside the animal or thing it belongs to.
  const act = (line, put, opts) => ({ ...line, put, ...opts });
  const JUMP = [0, , , , { fx: 'jump' }], SHAKE = [0, , , , { fx: 'shake' }];

  film('nat.float', v => {
    const AIR = say('{b} floats on top! There is air inside.'), WING = say('{b} floats on top! There is air in its feathers.');
    const [s, drop] = v.one([['sten', say('Here is some water. What happens if I drop a stone?')], ['nyckel', say('Here is some water. What happens if I drop a key?')], ['#🥄', say('Here is some water. What happens if I drop a spoon?')]]);
    const [b, why] = v.one([['boll', AIR], ['anka', WING], ['äpple', AIR], ['svan', WING]]), big = v.one('båt', '#🚢', '#⛴️');
    const [x, y, z] = v.one([['sten', 'nyckel', 'äpple'], ['#🥄', 'löv', 'boll'], ['nyckel', 'boll', 'snäcka'], ['löv', 'sten', '#🥄'], ['äpple', '#🥄', 'löv']]);
    return [
      act(drop, { s: [s, 30, 20, 12] }, { bg: 'water', at: 's' }),
      say('Plop! It sinks all the way down.', { s: [0, 30, 88, , { r: 40 }] }, { at: [44, 74] }),
      say('And {b}?', { b: [b, 68, 20, 12] }, { at: 'b', o: { b: b + '.a' } }),
      act(why, { b: [0, 68, 50, , { fx: 'jump' }] }, { at: 'b', o: { b: b + '.the' } }),
      say('A big boat is heavy, but it floats too. It is hollow, like a bowl.', { b: null, s: null, o: [big, 50, 44, 32] }, { at: 'o' }),
      say('Guess first. Then try it in the bath!', { x: [x, 24, 24, 9], y: [y, 50, 24, 9], z: [z, 76, 24, 9], o: null }, { at: [50, 50] }),
    ]; });

  film('nat.animals', v => {
    const [c, hello] = v.one([['ko', say('Moo! It is {a}. {a} is an animal.')], ['får', say('Baa! It is {a}. {a} is an animal.')], ['elefant', say('Toot! It is {a}. {a} is an animal.')]]);
    // who, its food, what it says, how it eats, and another animal at the end (never one that was just eaten)
    const EAT = say('Munch, munch! {c} eats leaves. {d} eats {f}.');
    const [d, f, hi, eat, last, bg] = v.one([
      ['hund', 'ben', say('Woof! It is {a}. {a} is an animal too.'), say('Munch, munch! {c} eats leaves. {d} chews {f}.'), 'fisk', 'water'],
      ['apa', 'banan', say('Ooh-ooh, ah-ah! It is {a}. {a} is an animal too.'), EAT, 'fågel', 'day'],
      ['katt', 'fisk', say('Miaow! It is {a}. {a} is an animal too.'), EAT, 'orm', 'day'],
      ['gris', 'äpple', say('Oink! It is {a}. {a} is an animal too.'), EAT, 'val', 'water']]);
    const [m, honk] = v.one([['bil', say('Beep, beep! Here comes {m}. Would you like {f}?')], ['cykel', say('Ding, ding! Here comes {m}. Would you like {f}?')], ['robot', say('Beep, boop! Here comes {m}. Would you like {f}?')]]);
    const at = [50, 36], o = { c: c + '.the', d: d + '.the', f: f + '.a', m: m + '.a' };
    return [
      say('Shh! Somebody is hiding here. Who can it be?', { c: [c, 28, 66, 15], d: [d, 72, 66, 15], k1: ['cloak', 28, 64, 30, { z: 3 }], k2: ['cloak', 72, 64, 30, { z: 3 }] }, { bg: v.one('day', 'dusk'), at: [50, 28] }),
      act(hello, { k1: null, c: [0, , , 18, { fx: 'jump' }] }, { at, o: { a: c + '.a' } }),
      act(hi, { k2: null, d: [0, , , 18, { fx: 'jump' }] }, { at, o: { a: d + '.a' } }),
      say('Animals get hungry. Look, here is some food!', { g: ['#🌿', 43.5, 74, 9], b: [f, 56.5, 74, 9] }, { at }),
      act(eat, { g: [0, 32, 78, , { z: 3 }], b: [0, 68, 78, , { z: 3 }], c: SHAKE, d: SHAKE }, { at, o }),
      act(honk, { g: null, c: [0, 14], d: [0, 86], a: [m, 50, 70, 20], b: [0, 50, 44, 11] }, { at: [68, 30], o }),
      say('No, {m} never gets hungry. {m} is not an animal.', { b: [0, 82, 78, 9], a: SHAKE }, { at: [68, 30], o }),
      say('But {a} is an animal. And so is a tiny bee!', { f: [last, 32, 78, 16], b: ['bi', 72, 34, 8] }, { fresh: true, bg, at: [50, 28], o: { a: last + '.a' } }),
    ]; });

  film('nat.body', v => {
    const BAKED = say('The ear hears: ding! Somebody has been baking.');
    const [c, sound, hear, feel] = v.one([
      ['kaka', '#🔔', BAKED, say('The hand feels carefully. It is round and warm.')],
      ['glass', '#🚚', say('The ear hears: ding-a-ling! A van is playing a tune.'), say('The hand feels carefully. Brr, it is cold!')],
      ['äpple', 'träd', say('The ear hears: thud! Something fell from a tree.'), say('The hand feels carefully. It is round and smooth.')],
      ['pizza', '#🔔', BAKED, say('The hand feels carefully. It is warm and a little sticky.')],
      ['jordgubbe', 'bi', say('The ear hears: buzz! A bee is flying among the flowers.'), say('The hand feels carefully. It is small and soft.')]]);
    return [
      say('Something is hidden under here. What can it be?', { c: [c, 50, 66, 12], k: ['cloak', 50, 64, 30, { z: 3 }] }, { bg: v.one('day', 'dusk'), at: [50, 28] }),
      act(hear, { e: ['öra', 22, 62, 15], b: [sound, 77, 50, 10], k: JUMP }, { at: [50, 28] }),
      say('The nose sniffs. Mmm, it smells so good!', { b: null, e: [0, 14, 20, 12], n: ['näsa', 78, 62, 15] }, { at: [50, 28] }),
      act(feel, { n: [0, 32, 20, 12], h: ['hand', 24, 66, 15], k: SHAKE }, { at: [80, 50] }),
      say('Now we may look! The eye sees {c}!', { k: null, h: [0, 50, 20, 12], o: ['öga', 24, 62, 15], c: [0, , , 18, { fx: 'jump' }] }, { at: [76, 54], o: { c: c + '.a' } }),
      say('And the mouth tastes. Yum, yum!', { o: [0, 68, 20, 12], c: [0, 46, 66, 13], m: ['mun', 62, 66, 16] }, { at: [84, 50] }),
      say('Oops! Now {c} is all gone.', { c: null, m: [0, 50, 66, 20, { fx: 'jump' }] }, { at: [76, 54], o: { c: c + '.the' } }),
      say('Ears, nose, hands, eyes and mouth help you discover the world!', { m: [0, 86, 20, 12], y: ['me', 50, 66, 24], e: JUMP, n: JUMP, h: JUMP, o: JUMP }, { at: [76, 58] }),
    ]; });

  film('nat.homes', v => {
    const [w, den, home] = v.one([
      ['räv', say('And the fox lives in the forest. Here is its den.'), { l: ['#🕳️', 33, 80, 11] }],
      ['björn', say('And the bear lives in the forest. Here is its cave.'), { l: ['#🕳️', 31, 80, 17] }],
      ['igelkott', say('And the hedgehog lives in the forest. It sleeps under the leaves.'), { l: ['löv', 30, 82, 9], l2: ['löv', 37, 85, 9, { r: 70 }], l3: ['löv', 34, 75, 9, { r: -50 }] }],
      ['uggla', say('And the owl lives in the forest, in a hollow tree.'), { t1: ['träd', 16, 52, 30], l: ['#🕳️', 16, 47, 10, { z: 3 }] }]]);
    const c = v.one('ko', 'gris', 'får', 'höna', 'häst'), f = v.one('fisk', '#🐠', '#🐡');
    const [g, and] = v.one([['groda', say('And the frog? It can breathe up here.')], ['#🐢', say('And the turtle? It can breathe up here.')]]);
    return [
      say('Splash! The fish lives in the water. It swims with its fins.', { f: [f, 28, 78, 14], s: ['snäcka', 78, 88, 6] }, { bg: 'water', at: [50, 30] }),
      say('{c} lives on the farm. The farmer looks after all the animals.', { h: ['hus', 20, 58, 26], c: [c, 48, 70, 16], g: ['#🌿', 63, 78, 8], p: ['#🧑‍🌾', 80, 68, 18] }, { fresh: true, at: [52, 32], o: { c: c + '.the' } }),
      act(den, { t1: ['gran', 13, 54, 22], t2: ['gran', 87, 54, 22], v: [w, 48, 70, 15], ...home }, { fresh: true, at: [58, 36] }),
      say('One day the fish comes to visit {w}. Hello, hello!', { f: [f, 66, 72, 13], v: JUMP }, { at: [58, 36], o: { w: w + '.the' } }),
      say('Oh no! The fish cannot breathe up here.', { f: SHAKE }, { at: [58, 36] }),
      say('Quick, back to the water! Ahh, home again.', { f: [f, 28, 78, 14, { fx: 'jump' }] }, { fresh: true, bg: 'water', at: [50, 32] }),
      act(and, { s: ['sten', 74, 66, 24], g: [g, 74, 44, 14, { z: 3 }] }, { at: [50, 28] }),
      say('Plop! It can live both on land and in water.', { g: [0, 50, 78, , { fx: 'jump' }] }, { at: [50, 34] }),
    ]; });

  // The child stands there, small, from the start, and has grown when the film is over.
  film('nat.grow', v => {
    const BABY = say('Look! Out of the egg comes a little {b}.'), BIG = say('It eats and grows, and now it is very big!');
    // egg size, the baby, the grown animal
    const [egg, baby, hatch, old, grown, b] = v.one([
      [12, ['#🐣', 14, 70, 14, { fx: 'jump' }], say('Crack! Out of the egg comes a little chick.'), ['höna', 14, 66, 20, { fx: 'jump' }], say('It eats and grows, and now it is a big hen.')],
      [12, ['krokodil', 14, 74, 9, { fx: 'jump' }], BABY, ['krokodil', 14, 64, 23, { fx: 'jump' }], BIG, 'krokodil'],
      [6, ['#🐛', 14, 76, 9, { fx: 'jump' }], say('Look! Out of the tiny egg comes a little caterpillar.'), ['fjäril', 14, 56, 16, { fx: 'jump' }], say('It eats and grows, and one day it is a butterfly!')],
      [12, ['orm', 14, 74, 9, { fx: 'jump' }], BABY, ['orm', 14, 66, 21, { fx: 'jump' }], BIG, 'orm']]);
    const t = v.one('sten', 'boll', 'sko');
    const [seed, first, rain, tree, years] = v.one([
      [['#🌰', 60, 74, 9], say('An egg, a chestnut and {t}. What will happen to them?'), say('The chestnut is a seed. It needs water. Here comes the rain!'), ['träd', 60, 54, 30, { fx: 'jump' }], say('It grows for many years. Now it is a big tree!')],
      [['dot.yellow', 60, 78, 4], say('An egg, a seed and {t}. What will happen to them?'), say('The seed is thirsty. Here comes the rain!'), ['blomma', 60, 60, 24, { fx: 'jump' }], say('It grows all summer. Now it is a big flower!')]]);
    return [
      act(first, { e: ['ägg', 14, 70, egg], y: ['me', 36, 74, 10], s: seed, t: [t, 88, 70, 13] }, { at: [50, 34], o: { t: t + '.a' } }),
      act(hatch, { e: baby }, { at: [28, 46], o: { b } }),
      act(grown, { e: old }, { at: [31, 42] }),
      act(rain, { r: ['regn', 60, 26, 16], s: SHAKE }, { at: [76, 44] }),
      say('Look, a little plant! It stretches up towards the sun.', { r: [0, 40, 22, 12], o: ['sol', 76, 20, 14], s: ['#🌱', 60, 70, 13, { fx: 'jump' }] }, { at: [74, 50] }),
      act(years, { r: null, o: [0, 84, 18, 12], s: tree }, { at: [36, 38] }),
      say('And {t}? It just lies there, same as before.', { t: SHAKE }, { at: [88, 46], o: { t: t + '.the' } }),
      say('What is alive can grow. And look, you have grown too!', { e: JUMP, y: [0, 36, 68, 17, { fx: 'jump' }], s: JUMP }, { at: [36, 38] }),
    ]; });

  film('nat.seasons', v => {
    const [m, wear] = v.one([['vante', say('Brr! In winter it is cold. Put your mittens on!')], ['#🧣', say('Brr! In winter it is cold. Put your scarf on!')], ['#🧥', say('Brr! In winter it is cold. Put your coat on!')]]);
    const [g, snow] = v.one([['#⛄', say('In some places it snows. Then you can build a snowman!')], ['#🛷', say('In some places it snows. Then you can go sledging!')], ['#❄️', say('In some places it snows. Catch a snowflake on your tongue!')], ['#⛸️', say('In some places there is ice. Then you can go skating!')]]);
    const [b, spring] = v.one([['#🌷', say('Then comes spring. The flowers peep out!')], ['fågel', say('Then comes spring. The birds sing all day!')], ['får', say('Then comes spring. Look, little lambs are born!')]]);
    const [i, many] = v.one([['glass', 'glass'], ['vattenmelon', 'vattenmelon'], ['jordgubbe', 'jordgubbe.s']]);
    const [y, wind] = v.one([[47, say('Whoosh! The wind blows. Oops, one landed on your head!')], [69, say('Whoosh! The wind blows. Oops, one landed on your nose!')]]);
    const at = [50, 30];
    return [
      act(wear, { y: ['me', 50, 66, 20], m: [m, 27, 68, 14] }, { bg: 'snow', at }),
      act(snow, { g: [g, 77, 64, 20] }, { at }),
      act(spring, { m: null, g: null, b1: [b, 18, 70, 12], b2: [b, 32, 74, 10], b3: [b, 78, 70, 14], y: JUMP }, { bg: 'day', at }),
      say('Then comes summer. Phew, it is hot! {i}, please!', { b1: null, b2: null, b3: null, s: ['sol', 82, 20, 16], u: ['#🏖️', 21, 64, 22], i: [i, 70, 66, 13] }, { at, o: { i: many } }),
      say('Then comes autumn. Look, the leaves are turning red!', { s: null, u: null, i: null, t: ['träd', 79, 50, 35], l1: ['löv', 71, 46, 8, { z: 3 }], l2: ['löv', 79, 32, 8, { z: 3 }], l3: ['löv', 87, 46, 8, { z: 3 }] }, { at }),
      act(wind, { l1: [0, 18, 80, , { r: -60 }], l2: [0, 50, y, , { r: -20 }], l3: [0, 32, 72, , { r: -120 }] }, { at: [28, 38] }),
      say('And then? Then it is winter again!', { t: null, l1: null, l2: null, l3: null, m: [m, 27, 68, 14], y: JUMP }, { bg: 'snow', at }),
      say('The seasons go round and round: winter, spring, summer, autumn.', { a: [g, 50, 20, 16], b: [b, 78, 50, 16], c: ['#🏖️', 50, 80, 16], d: ['löv', 22, 50, 16], r: ['ring', 50, 50, 56, { w: 56, h: 37.5 }] }, { fresh: true, bg: 'plain', at: [50, 50] }),
    ]; });

  // The globe is seen with north up and the sun to the left. Europe and Africa ride from the sunny left edge (🌏), over
  // the middle (🌍), to the dark right edge (🌎): the way the earth really turns. n lies over the globe: a half moon, bright towards the sun and dark on the night side.
  // That part is the same every time; only where we live, who is with us and what we fly in change.
  film('nat.sky', v => {
    const [h, day] = v.one([['hus', say('Now it is day. The sun shines on our house.')], ['#🏕️', say('Now it is day. The sun shines on our tent.')], ['#🏰', say('Now it is day. The sun shines on our castle.')]]);
    const pet = v.one('', 'katt', 'hund', 'kanin'), ship = v.one('raket', '#🛸');
    // We and the pet stand on the globe at x and ride with it; k makes them new ones, so that they do not slide back.
    const ride = (x, o = 1, k = '') => ({ ['y' + k]: ['me', x, 50, 9, { z: 4, o }], ['p' + k]: pet && [pet, x * .7 + 19.2, 64, 6, { z: 4, o }] });
    return [
      act(day, { s: ['sol', 80, 22, 18], h: [h, 34, 58, 28], y: ['me', 64, 70, 15], p: pet && [pet, 80, 76, 10] }, { bg: 'day', at: [54, 30] }),
      say('Now it is night. Where did the sun go?', { s: null, m: ['måne', 80, 22, 14], t: ['stjärna', 22, 18, 6] }, { bg: 'night', at: [54, 30] }),
      say('Come, let us fly out into space! There is the earth, where we live.', { j: ['#🌏', 64, 50, 30], k: [ship, 26, 66, 18] }, { fresh: true, bg: 'space', at: [30, 28] }),
      say('There is the sun! It was shining all the time.', { k: [0, 42, 18, 10], s: ['sol', 18, 50, 26] }, { at: [40, 80] }),
      say('Facing the sun, it is day. On the other side it is night.', { k: null, s: [0, , , , { fx: 'glow' }], n: ['#🌗', 64, 50, 30, { z: 3, o: .5 }], ...ride(56) }, { at: [40, 20] }),
      say('But the earth turns, slowly, slowly. And we ride along.', { j: ['#🌍'], ...ride(64) }, { at: [40, 20] }),
      say('Now we have turned away from the sun. Good night!', { j: ['#🌎'], ...ride(72, .7), z: ['stjärna', 86, 17, 7] }, { at: [40, 20] }),
      say('The earth keeps turning. Look, it is day again!', { j: ['#🌏'], y: null, p: null, z: null, ...ride(56, 1, 2), s: [0, , , , { fx: 'glow' }] }, { at: [40, 20] }),
    ]; });
})();
