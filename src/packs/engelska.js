// A second language, listening first. The same pattern can teach any language to anyone.
KV.pack({
  id: 'eng', name: 'English Bay', colour: '#d23c78', biome: 'english', icon: 'Hi!', not: ['en'], warm: false,
  nodes: [
    { id: 'eng.animals', name: 'Animals in English', icon: 'cat', age: 5, needs: ['sv.hear?'], home: 'Say good morning in English.',
      steps: [{ b: 1, g: 'hear', rep: 'hear', tag: 'gård vatten', foreign: 'en' }, { b: 2, g: 'sayit', foreign: 'en', rep: 'hear', tag: 'gård vatten' }, { b: 3, g: 'hear', rep: 'hear', tag: 'djur', foreign: 'en' }] },
    { id: 'eng.colours', name: 'Colours in English', icon: 'red', age: 5, needs: ['sv.hear?', 'log.same'], home: 'Find something red and something blue.',
      steps: [{ b: 1, g: 'hearcolour', foreign: 'en', rep: 'hear' }, { b: 3, g: 'hearcolour', foreign: 'en', rep: 'hear' }] },
    { id: 'eng.numbers', name: 'Counting in English', icon: 'one', age: 5.4, needs: ['eng.animals', 'num.digit10'], home: 'Count the stairs in English.',
      steps: [{ b: 1, g: 'hearnum', foreign: 'en', rep: 'hear', max: 5 }, { b: 3, g: 'hearnum', foreign: 'en', rep: 'hear', max: 9, typed: true }] },
    { id: 'eng.things', name: 'Things and food in English', icon: 'apple', age: 5.8, needs: ['eng.animals'], home: 'Set the table in English.',
      steps: [{ b: 1, g: 'hear', rep: 'hear', tag: 'mat', foreign: 'en' }, { b: 2, g: 'sayit', foreign: 'en', rep: 'hear', tag: 'mat kläder' }, { b: 3, g: 'hear', rep: 'hear', tag: 'sak kläder fordon', foreign: 'en' }] },
  ],
});
