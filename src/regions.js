// The building kit for regions. A region is what an archipelago looks and feels like: a short recipe, no code.
// Everything else is the same everywhere (light, water, bridges, gates, keys, Lysa, hosts, buttons, sounds), so that a new region
// belongs to the same world from the first day. What makes it worth the journey is its `own`: one thing that is found only there.
// How to choose colours, and what must stay the same: docs/DESIGN.md.
//
//   KV.region('meadow', {
//     grass: [two greens], rock: [light, middle, dark], path: colour,
//     own: 'hive',                      what is found only here (it must also stand in the plan)
//     tunes: ['jetty'],                 tunes from music.js that like to be played here
//     plan: [[how many, what, { size: [from, to], at: [from, to], gap, colours, each, wide, tint }], ...] })
//
// what: a plant from KV.Build.KINDS (copied, so many are cheap) or a building from KV.Build (`block`, `cottage`, `hive` ...).
// at: how far out, as a share of the island. gap: free room around it. colours: picks one, or with `each` a patch of so many flowers.
'use strict';
(() => {
  KV.regions = {};
  KV.region = (id, def) => { KV.regions[id] = { tunes: [], plan: [], ...def }; };

  KV.region('home', { grass: ['#86b84f', '#98c65a'], rock: ['#c6a79a', '#ab8d84', '#8f7976'], path: '#e2cfa6', tunes: ['jetty', 'path'] }); // the island in the middle; its buildings are placed in world.js
  KV.region('bare', { grass: ['#a9b3a6', '#b4bdb0'], rock: ['#a5a5a8', '#8c8c92', '#74747b'], path: '#c9c9c2', plan: [[3, 'stone', { size: [.4, .9], at: [.3, .8], gap: .5 }]] }); // charted, waiting in the mist

  KV.region('granite', { grass: ['#8fae5b', '#a3b866'], rock: ['#c3a398', '#a98a83', '#8d7775'], path: '#d9c6a6', own: 'heather', tunes: ['skerries', 'jetty'], plan: [
    [1, 'cottage', { at: [.62, .7], gap: 1.9 }], [4, 'spruce', { size: [.8, 1.2], at: [.55, .86], gap: 1 }], [2, 'pine', { size: [.8, 1], at: [.5, .84], gap: 1 }], [4, 'stone', { size: [.35, .8], at: [.5, .9], gap: .7 }],
    [7, 'heather', { colours: ['#b04c94', '#c56aa8', '#9d5bb0'], each: 8, size: 1.15, wide: .7 }], [3, 'daisy', { colours: ['#fffdf7', '#ffd75c'], each: 9 }]] });

  KV.region('birch', { grass: ['#b6b24a', '#cbb552'], rock: ['#a7a39b', '#8c8a86', '#74716f'], path: '#dcc794', own: 'mushroom', tunes: ['path', 'rain'], plan: [
    [8, 'birch', { size: [.85, 1.2], at: [.5, .87], gap: .9 }], [5, 'mushroom', { at: [.5, .85], gap: .4 }], [2, 'stone', { size: [.3, .55], at: [.55, .9], gap: .6 }],
    [5, 'daisy', { colours: ['#ffcf45', '#fffdf7', '#ff9d5c'], each: 9 }], [3, 'lupin', { colours: ['#8e63d2', '#e26aa5'], each: 6 }]] });

  KV.region('shapes', { grass: ['#8fcfab', '#a3dcb9'], rock: ['#a9a4c8', '#8d88b4', '#716c98'], path: '#e5dcf0', own: 'block', tunes: ['rain', 'dusk'], plan: [
    [8, 'block', { at: [.5, .82], gap: 1 }], [2, 'round', { size: .95, at: [.6, .8], gap: 1, tint: [1.6, 1.35, 2.6] }], [6, 'daisy', { colours: ['#ffffff', '#b79cf0', '#8fd0ff'], each: 9 }]] });

  KV.region('meadow', { grass: ['#79b84e', '#8cc659'], rock: ['#a79f8a', '#8d8672', '#736d5d'], path: '#d8c48d', own: 'hive', tunes: ['jetty', 'lullaby'], plan: [
    [4, 'round', { size: [.85, 1.15], at: [.58, .85], gap: 1.1 }], [2, 'bush', { size: [.9, 1.2], at: [.5, .86], gap: .5 }], [8, 'daisy', { colours: ['#fffdf7', '#f47c9b', '#8c7be0', '#ff9b54'], each: 9 }],
    [5, 'lupin', { colours: ['#7f6be0', '#e26aa5', '#5b8fe8'], each: 8 }], [2, 'stone', { size: [.4, .6], at: [.5, .8], gap: .6 }], [1, 'hive', { at: [.6, .8], gap: .8 }]] });

  KV.region('machine', { grass: ['#7fb39a', '#93c4a8'], rock: ['#b9b3ad', '#98938f', '#777475'], path: '#d9cdb8', own: 'cog', tunes: ['rain', 'jetty'], plan: [
    [4, 'cog', { at: [.5, .82], gap: 1.1 }], [3, 'round', { size: [.8, 1.05], at: [.56, .85], gap: 1 }], [3, 'bush', { size: [.8, 1.1], at: [.5, .86], gap: .5 }],
    [6, 'daisy', { colours: ['#fffdf7', '#ffb84d', '#7fc4e8'], each: 9 }], [2, 'lupin', { colours: ['#5b8fe8', '#e8a23c'], each: 7 }], [2, 'stone', { size: [.35, .6], at: [.5, .85], gap: .6 }]] });

  KV.region('english', { grass: ['#6fae5c', '#7dba66'], rock: ['#e9e4d6', '#d3ccba', '#b5ae9d'], path: '#cfc8bb', own: 'phone', tunes: ['dusk', 'path'], plan: [
    [1, 'phone', { at: [.55, .7], gap: 1.2 }], [1, 'cottage', { at: [.62, .7], gap: 1.8, colour: '#e8e0cd' }], [4, 'round', { size: [.7, .9], at: [.55, .86], gap: .9 }],
    [6, 'bush.1', { size: [.9, 1.3], at: [.5, .86], gap: .5, colours: ['#ff8fb4', '#fff4ee', '#f0607a'] }], [4, 'daisy', { colours: ['#fffdf7', '#ff8fb4'], each: 9 }]] });
})();
