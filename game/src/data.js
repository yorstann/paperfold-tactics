// Paperfold Tactics — unit classes, terrain and the three desk maps.
// Everything the battle rules need to know about who fights and where.

export const TILE = { PAPER: 0, BOOK: 1, INK: 2, RULER: 3, GAP: 4, CUP: 5 };

export const TERRAIN = {
  [TILE.PAPER]: { name: 'Graph paper', moveCost: 1, cover: 0, blurb: 'Open paper. No cover.' },
  [TILE.BOOK]:  { name: 'Book stack',  moveCost: 2, cover: 15, blurb: 'High ground: +15 cover, +1 range for ranged folds.' },
  [TILE.INK]:   { name: 'Ink spill',   moveCost: 2, cover: 0, blurb: 'Wet ink: soggy folds take 2 damage at turn start.' },
  [TILE.RULER]: { name: 'Ruler bridge', moveCost: 1, cover: 0, blurb: 'A ruler laid over the desk gap.' },
  [TILE.GAP]:   { name: 'Desk gap',    moveCost: 99, cover: 0, blurb: 'Only flying folds can cross.' },
  [TILE.CUP]:   { name: 'Teacup',      moveCost: 99, cover: 0, blurb: 'A warm teacup. Impassable, smells lovely.' },
};

// Player folds: five silhouettes that read at a glance.
export const HEROES = [
  { kind: 'crane',  name: 'Kiko the Crane',  hp: 16, atk: 6, def: 1, move: 5, range: 2, speed: 9,
    fly: true,  skill: 'Paper Dart', skillText: 'Range 3 shot that ignores cover.',
    color: '#cfe0f2', accent: '#e4572e' },
  { kind: 'frog',   name: 'Pond the Frog',   hp: 20, atk: 7, def: 2, move: 4, range: 1, speed: 7,
    leap: true, skill: 'Splash Hop', skillText: 'Leap 3 tiles, splash 3 damage around the landing.',
    color: '#7bc96f', accent: '#2e7d4f' },
  { kind: 'turtle', name: 'Boro the Turtle', hp: 30, atk: 5, def: 4, move: 3, range: 1, speed: 4,
    guard: true, skill: 'Shell Guard', skillText: 'Adjacent allies take half damage.',
    color: '#4fae9b', accent: '#1f6f5f' },
  { kind: 'fox',    name: 'Sable the Fox',   hp: 18, atk: 8, def: 1, move: 6, range: 1, speed: 10,
    skill: 'Flank Bite', skillText: '+4 damage when striking from behind.',
    color: '#f2994a', accent: '#b85c14' },
  { kind: 'moth',   name: 'Luma the Moth',   hp: 15, atk: 4, def: 1, move: 4, range: 2, speed: 8,
    fly: true, heal: 7, skill: 'Mend Fold', skillText: 'Heal an ally for 7, or sting for 4.',
    color: '#c9a7eb', accent: '#7b4bb5' },
];

// Enemy desk pests, led on the last map by the Staple Golem.
export const FOES = {
  beetle: { kind: 'beetle', name: 'Ink Beetle',   hp: 14, atk: 5, def: 2, move: 4, range: 1, speed: 6,
            color: '#3a3f5c', accent: '#161a30' },
  wasp:   { kind: 'wasp',   name: 'Pin Wasp',     hp: 12, atk: 6, def: 0, move: 5, range: 2, speed: 11,
            fly: true, color: '#f2c94c', accent: '#8a6d1a' },
  brute:  { kind: 'brute',  name: 'Eraser Brute', hp: 26, atk: 7, def: 3, move: 3, range: 1, speed: 3,
            color: '#ef8fb5', accent: '#a63d68' },
  golem:  { kind: 'golem',  name: 'Staple Golem', hp: 38, atk: 9, def: 4, move: 3, range: 1, speed: 5,
            boss: true, color: '#9aa5b1', accent: '#4a5560' },
};

// Map legend: . paper  B book  i ink  = ruler  ~ gap  C cup
export const MAPS = [
  {
    title: 'Map 1 — The Ink Spill',
    objective: 'Rout the desk pests!',
    rows: [
      '..........',
      '.BB....ii.',
      '.BB..C.ii.',
      '.....C....',
      '..ii......',
      '..ii...BB.',
      '......BB..',
      '..........',
    ],
    heroes: [[1, 6], [2, 7], [1, 7], [3, 6], [2, 5]],
    foes: [['beetle', 8, 1], ['beetle', 7, 2], ['wasp', 8, 3], ['beetle', 6, 0]],
  },
  {
    title: 'Map 2 — Ruler Bridge',
    objective: 'Cross the gap and rout the pests!',
    rows: [
      '....~~....',
      '.BB.~~.BB.',
      '....~~....',
      '....==....',
      '.ii.==.ii.',
      '....~~....',
      '.BB.~~.C..',
      '....~~....',
    ],
    heroes: [[1, 6], [2, 7], [1, 7], [0, 5], [2, 5]],
    foes: [['wasp', 8, 1], ['beetle', 7, 3], ['brute', 8, 4], ['beetle', 9, 6], ['wasp', 7, 6]],
  },
  {
    title: 'Map 3 — The Staple Golem',
    objective: 'Fold the Staple Golem flat!',
    rows: [
      '..BB....BB',
      '..BB..ii..',
      '......ii..',
      '.C........',
      '.C...BB...',
      '.....BB.i.',
      '..ii......',
      '..ii...BB.',
    ],
    heroes: [[1, 6], [2, 7], [1, 7], [3, 6], [2, 5]],
    foes: [['beetle', 7, 1], ['wasp', 8, 2], ['brute', 7, 4], ['golem', 8, 5], ['beetle', 6, 6]],
  },
];

const LEGEND = { '.': TILE.PAPER, B: TILE.BOOK, i: TILE.INK, '=': TILE.RULER, '~': TILE.GAP, C: TILE.CUP };

export function parseMap(map) {
  return map.rows.map(row => [...row].map(ch => LEGEND[ch] ?? TILE.PAPER));
}
