// Using a computer. What the hands do comes first and needs no reading.
// `hand: 'pointer'`: such an island needs a mouse or a touchpad. Where there is none, nobody is led there and nothing is asked about it (engine.js); a finger
// on the screen already points by itself. The islands that build on these are charted in atlas.js.
KV.pack({
  id: 'dig', name: 'The Machine Isles', colour: '#5b7c99', biome: 'machine', icon: '↖', warm: false,
  nodes: [
    { id: 'dig.point', name: 'Point and click', icon: '↖', age: 4, needs: [], hand: 'pointer', home: 'Let your child move the arrow to something on the screen. Take your time, and do not take over the mouse.',
      steps: [{ b: 1, g: 'aimover', rep: 'see' }, { b: 2, g: 'aimclick', rep: 'hear' }, { b: 3, g: 'aimplant', rep: 'do' }] },
    { id: 'dig.drag', name: 'Drag and drop', icon: '✥', age: 4, needs: ['dig.point'], hand: 'pointer', home: 'Open a drawing program and draw a long line together without letting go.',
      steps: [{ b: 1, g: 'dragto', rep: 'see' }, { b: 2, g: 'dragwhere', rep: 'hear' }, { b: 3, g: 'dragtidy', rep: 'do' }, { b: 6, g: 'dragscene', rep: 'do' }] },
    { id: 'dig.scroll', name: 'Scroll to see more', icon: '↕', age: 5, needs: ['dig.point'], hand: 'pointer', home: 'Together, look at a long web page with pictures. What is at the very bottom?',
      steps: [{ b: 1, g: 'scrolldown', rep: 'see' }, { b: 2, g: 'scrollfind', rep: 'hear' }, { b: 3, g: 'scrollfetch', rep: 'do' }] },
  ],
});
