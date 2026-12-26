// Seeing, sorting, patterns and first programming.
KV.pack({
  id: 'log', name: 'Pattern Island', colour: '#5a55d6', biome: 'shapes', icon: '△○□',
  nodes: [
    { id: 'log.same', name: 'The same', icon: '△△', age: 2.8, needs: [], home: 'Match socks from the laundry.',
      steps: [{ b: 1, g: 'same', rep: 'see' }, { b: 2, g: 'colour', rep: 'hear' }, { b: 3, g: 'odd', rep: 'see' }] },
    { id: 'log.sort', master: 'logic', name: 'Sorting', icon: '●○', age: 3.4, needs: ['log.same'], home: 'Sort bricks by colour. Then by shape!',
      steps: [{ b: 2, g: 'sortshape', rep: 'do', by: 'colour' }, { b: 3, g: 'sortshape', rep: 'do', by: 'shape' }, { b: 4, g: 'odd', rep: 'see', words: true }] },
    { id: 'log.shapes', name: 'Shapes', icon: '□', age: 3.8, needs: ['log.same'], home: 'Find circles and squares in the kitchen.',
      steps: [{ b: 1, g: 'shapename', rep: 'hear' }, { b: 2, g: 'turned', rep: 'see' }, { b: 3, g: 'sortshape', rep: 'do', by: 'shape' }] },
    { id: 'log.size', name: 'Small and big', icon: '▂▅█', age: 3.6, needs: ['log.same'], home: 'Line up all the shoes, smallest to biggest.',
      steps: [{ b: 2, g: 'sizeorder', rep: 'do' }, { b: 3, g: 'sizeorder', rep: 'do' }] },
    { id: 'log.where', name: 'On, under, beside', icon: '↧', age: 3.6, needs: ['log.same'], home: 'Hide a teddy and give clues: under, behind, next to.',
      steps: [{ b: 1, g: 'where', rep: 'hear' }, { b: 2, g: 'where', rep: 'hear' }, { b: 3, g: 'where', rep: 'hear' }] },
    { id: 'log.pattern', master: 'logic', name: 'Patterns', icon: '●▲●', age: 4.3, needs: ['log.sort'], home: 'Thread beads: red, blue, red, blue. What next?',
      steps: [{ b: 1, g: 'pattern', rep: 'see', forms: ['AB'] }, { b: 2, g: 'patternbuild', rep: 'do' }, { b: 3, g: 'pattern', rep: 'see' }, { b: 4, g: 'pattern', rep: 'see', mid: true, see: 'pic' }, { b: 6, g: 'patternmake', rep: 'do' }] },
    { id: 'log.pattern2', name: 'Tricky patterns', icon: '●▲▲', age: 5.6, needs: ['log.pattern', 'log.shapes'], home: 'Clap rhythms: clap, stomp, stomp. Let your child go on.',
      steps: [{ b: 2, g: 'pattern', rep: 'see', forms: ['ABB', 'AAB'] }, { b: 3, g: 'pattern', rep: 'see', forms: ['ABC', 'AABB'] }, { b: 4, g: 'pattern', rep: 'see', forms: ['ABC', 'ABB', 'ABCB'], mid: true }, { b: 6, g: 'patternmake', rep: 'do' }] },
    { id: 'log.path', name: 'Show the way', icon: '→', age: 4.6, needs: ['log.where'], home: 'Play robots: "Two steps, turn!" Swap roles.',
      steps: [{ b: 1, g: 'path', rep: 'do', w: 4, h: 1, min: 1, max: 3 }, { b: 2, g: 'path', rep: 'do', w: 4, h: 3, min: 2, max: 4 }, { b: 3, g: 'path', rep: 'do', w: 4, h: 3, min: 3, max: 5, walls: 2 }] },
    { id: 'log.path2', master: 'logic', name: 'Around the obstacles', icon: '↱', age: 6, needs: ['log.path', 'log.pattern'], home: 'Draw a treasure map with arrows.',
      steps: [{ b: 3, g: 'path', rep: 'do', w: 5, h: 4, min: 4, max: 6, walls: 5 }, { b: 4, g: 'path', rep: 'do', w: 5, h: 4, min: 4, max: 7, walls: 5, short: true }, { b: 5, g: 'path', rep: 'see', w: 5, h: 4, min: 4, max: 6, walls: 4, fix: true }] },
  ],
});
