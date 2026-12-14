// Paperfold Tactics — battle rules: movement, damage, hit chance and enemy AI.
// Pure functions over the battle state; no drawing, no input.

import { TILE, TERRAIN } from './data.js';

export const W = 10, H = 8;
export const key = (x, y) => x + ',' + y;
export const inBoard = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// Deterministic seeded RNG so a battle always unfolds the same way.
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function unitAt(units, x, y) {
  return units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
}

// Tiles a unit can reach this turn, with the path cost to each (Dijkstra).
// Flying folds ignore terrain cost but cannot land on the teacup;
// the frog may leap over anything within 3 tiles.
export function reachableTiles(state, unit) {
  const best = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inBoard(x, y)) continue;
      const tile = state.grid[y][x];
      if (tile === TILE.CUP) continue;
      if (!unit.fly && tile === TILE.GAP) continue;
      const step = unit.fly ? 1 : TERRAIN[tile].moveCost;
      const cost = cur.cost + step;
      if (cost > unit.move) continue;
      const occupant = unitAt(state.units, x, y);
      if (occupant && occupant.side !== unit.side) continue; // cannot pass enemies
      if (best.has(key(x, y)) && best.get(key(x, y)) <= cost) continue;
      best.set(key(x, y), cost);
      queue.push({ x, y, cost });
    }
  }
  // Occupied tiles are pass-through only, never a landing spot.
  for (const u of state.units) {
    if (u !== unit && u.hp > 0) best.delete(key(u.x, u.y));
  }
  return best;
}

// Effective attack range: high ground stretches ranged folds by one.
export function attackRange(state, unit) {
  const onBook = state.grid[unit.y][unit.x] === TILE.BOOK;
  return unit.range + (onBook && unit.range > 1 ? 1 : 0);
}

export function targetsInRange(state, unit, fromX = unit.x, fromY = unit.y) {
  const range = attackRange(state, { ...unit, x: fromX, y: fromY });
  return state.units.filter(u =>
    u.hp > 0 && u.side !== unit.side &&
    Math.abs(u.x - fromX) + Math.abs(u.y - fromY) <= range &&
    Math.abs(u.x - fromX) + Math.abs(u.y - fromY) >= 1);
}

// Damage preview: what the forecast panel shows before you commit.
export function forecast(state, attacker, defender, skill = false) {
  const tile = state.grid[defender.y][defender.x];
  let cover = TERRAIN[tile].cover;
  if (skill && attacker.kind === 'crane') cover = 0; // Paper Dart ignores cover
  const behind = attacker.kind === 'fox' && defender.facing !== undefined &&
    Math.sign(attacker.x - defender.x) === -defender.facing;
  let raw = attacker.atk - defender.def + (behind ? 4 : 0);
  if (skill && attacker.kind === 'crane') raw += 2;
  // Boro's shell: allies next to the turtle take half.
  const guarded = defender.side === 'hero' && state.units.some(u =>
    u.hp > 0 && u.kind === 'turtle' && u !== defender && dist(u, defender) === 1);
  let dmg = Math.max(1, raw);
  if (guarded) dmg = Math.max(1, Math.floor(dmg / 2));
  const hit = Math.max(35, Math.min(100, 92 - cover - (defender.fly ? 8 : 0)));
  const counter = defender.hp - dmg > 0 &&
    dist(attacker, defender) <= attackRange(state, defender)
    ? Math.max(1, Math.floor((defender.atk - attacker.def) / 2)) : 0;
  return { dmg, hit, cover, behind, guarded, counter };
}

// Resolve one attack. Returns an event describing exactly what happened,
// including why a shot missed, so the log can tell the player.
export function resolveAttack(state, attacker, defender, skill = false) {
  const f = forecast(state, attacker, defender, skill);
  const roll = Math.floor(state.rng() * 100);
  const events = [];
  if (roll < f.hit) {
    defender.hp = Math.max(0, defender.hp - f.dmg);
    events.push({ type: 'hit', attacker, defender, dmg: f.dmg, behind: f.behind, guarded: f.guarded });
    if (defender.hp === 0) events.push({ type: 'ko', unit: defender });
  } else {
    const why = f.cover > 0 ? `the book stack gave ${f.cover}% cover`
      : defender.fly ? 'the target fluttered aside' : 'the fold twisted in the air';
    events.push({ type: 'miss', attacker, defender, why });
  }
  if (defender.hp > 0 && f.counter > 0 && roll < f.hit) {
    attacker.hp = Math.max(0, attacker.hp - f.counter);
    events.push({ type: 'counter', attacker: defender, defender: attacker, dmg: f.counter });
    if (attacker.hp === 0) events.push({ type: 'ko', unit: attacker });
  }
  return events;
}

// Enemy AI: pick the reachable tile + target that deals the most expected
// damage, preferring to finish wounded heroes; otherwise advance on the
// nearest hero. The golem telegraphs a staple slam when heroes cluster.
export function planEnemyTurn(state, unit) {
  const heroes = state.units.filter(u => u.hp > 0 && u.side === 'hero');
  if (!heroes.length) return { type: 'wait' };
  const reach = reachableTiles(state, unit);
  let best = null;
  for (const k of reach.keys()) {
    const [x, y] = k.split(',').map(Number);
    for (const hero of heroes) {
      const d = Math.abs(hero.x - x) + Math.abs(hero.y - y);
      if (d < 1 || d > attackRange(state, { ...unit, x, y })) continue;
      const f = forecast(state, { ...unit, x, y }, hero);
      const expected = f.dmg * f.hit / 100 + (f.dmg >= hero.hp ? 6 : 0) - (f.counter || 0) * 0.4;
      if (!best || expected > best.score) best = { type: 'attack', x, y, target: hero, score: expected };
    }
  }
  if (best) return best;
  // No shot: walk toward the nearest hero, stopping on cover when possible.
  let bestTile = { x: unit.x, y: unit.y }, bestScore = -Infinity;
  for (const k of reach.keys()) {
    const [x, y] = k.split(',').map(Number);
    const nearest = Math.min(...heroes.map(h => Math.abs(h.x - x) + Math.abs(h.y - y)));
    const coverBonus = TERRAIN[state.grid[y][x]].cover / 10;
    const score = -nearest * 2 + coverBonus;
    if (score > bestScore) { bestScore = score; bestTile = { x, y }; }
  }
  return { type: 'move', x: bestTile.x, y: bestTile.y };
}
