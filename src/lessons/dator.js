// Lessons: the mouse and the touchpad. Both are always shown, because nobody can see from here which of them a child has.
'use strict';
(() => {
  const { film, say } = KV.Film, J = { fx: 'jump' }, G = { fx: 'glow' };
  // The computer on the stage: a screen with the arrow in it, and below it what lies under the hand.
  const screen = { s: ['@rect.white', 50, 30, 60, { z: 0 }] }, both = (what, y = 78) => ({ m: ['mouse.' + what, 34, y, 19], t: ['pad.' + what, 66, y, 19] });

  film('dig.point', v => { const w = v.one('groda', 'katt', 'anka', 'kanin'); return [
    say('This is a mouse as well. But it does not eat cheese!', { m: ['mouse.none', 66, 60, 26], a: ['mus', 30, 62, 20], o: ['ost', 30, 86, 11] }, { at: 'm' }),
    say('Slide it around on the table, and the arrow moves along.', { a: null, o: null, ...screen, p: ['pointer', 34, 32, 7, { z: 9 }], m: ['mouse.point', 34, 78, 19] }, { at: 'p' }),
    say('Some computers have a touchpad. There you slide with one finger.', { t: ['pad.point', 66, 78, 19], p: [0, 62, 20] }, { at: 't' }),
    say('Put the arrow on the star. Look, it lights up!', { x: ['stjärna', 40, 23, 13, G], p: [0, 42, 27] }, { at: 'x' }),
    say('Now press once, on the mouse button or on the pad. Click!', { x: null, w: [w, 60, 25, 14], p: [0, 62, 29], ...both('press') }, { at: 'm' }),
    say('{A} jumps! The arrow was on it when you pressed.', { w: [0, , , , J] }, { at: 'w', o: { A: w + '.the' } }),
    say('Did you miss? Then nothing happens.', { w: [0, 36, 24], p: [0, 54, 32], ...both('press') }, { at: 'p' }),
    say('Move the arrow a little, and press again.', { w: [0, , , , J], p: [0, 38, 28] }, { at: 'p' }),
  ]; });

  // What is dragged is "den" in Swedish, so only words of that kind play here.
  film('dig.drag', v => { const [a, b] = v.one([['boll', 'låda'], ['nalle', 'låda'], ['bil', 'hus'], ['katt', 'hus']]); return [
    say('{A} wants to go to {b}. We help!', { ...screen, a: [a, 30, 24, 13, { z: 5 }], b: [b, 70, 24, 17, { z: 3 }], p: ['pointer', 50, 40, 7, { z: 9 }] }, { at: 'a', o: { A: a + '.the', b: b + '.the' } }),
    say('Put the arrow on {a} and press the button down.', { p: [0, 32, 28], a: [0, , , , G], ...both('press') }, { at: 'p', o: { a: a + '.the' } }),
    say('Do not let go! Keep the button down while you drag.', { p: [0, 52, 28], a: [0, 50, 24], ...both('hold') }, { at: 'm' }),
    say('Look, {a} comes along, all the way.', { p: [0, 72, 24], a: [0, 70, 20] }, { at: 'a', o: { a: a + '.the' } }),
    say('Now let go. There it stays!', { p: [0, 80, 36], a: [0, 70, 25, 11, J], ...both('none') }, { at: 'b' }),
    say('Did you let go too early? Then it waits where it is.', { a: [0, 48, 28, 13, { fx: 'shake' }], p: [0, 56, 36] }, { at: 'a' }),
    say('That does not matter! Just take it again and go on.', { p: [0, 72, 28], a: [0, 70, 25, 11, J], ...both('hold') }, { at: 'a' }),
  ]; });

  // All three live in one tall picture, which moves up behind the window.
  film('dig.scroll', v => { const up = v.one('fågel', 'uggla', 'apa'), mid = v.one('katt', 'ko', 'hund'), low = v.one('igelkott', 'groda', 'räv'); return [
    say('Here is a tall picture. At the very top we see {a}.', { ...screen, u: [up, 50, 24, 14], d: [mid, 50, 46, 14, { o: 0 }], l: [low, 50, 68, 14, { o: 0 }] }, { at: 'u', o: { a: up + '.a' } }),
    say('But the picture goes on further down! The rest is only hidden.', { e: ['#❔', 50, 40, 7, J] }, { at: 'e' }),
    say('Roll the wheel on the mouse with your finger.', { e: null, m: ['mouse.roll', 34, 78, 21, G] }, { at: 'm' }),
    say('On a touchpad you slide two fingers up or down.', { t: ['pad.roll', 66, 78, 21, G] }, { at: 't' }),
    say('The picture is scrolling! There is {a}.', { u: [0, 50, 4, , { o: 0 }], d: [0, 50, 24, , { o: 1 }], l: [0, 50, 46] }, { at: 'd', o: { a: mid + '.a' } }),
    say('A little more. Right at the bottom lives {a}!', { d: [0, 50, 4, , { o: 0 }], l: [0, 50, 26, , { o: 1 }] }, { at: 'l', o: { a: low + '.a' } }),
    say('And up again the same way. {A} is still there!', { l: [0, 50, 48, , { o: 0 }], u: [0, 50, 24, , { o: 1, fx: 'jump' }] }, { at: 'u', o: { A: up + '.the' } }),
  ]; });
})();
