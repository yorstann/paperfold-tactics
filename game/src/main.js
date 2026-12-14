// Paperfold Tactics — game state, turn flow and input.
// Origami heroes defend the desk from ink pests across three maps.

import { HEROES, FOES, MAPS, TILE, parseMap } from './data.js';
import { W, H, key, dist, makeRng, unitAt, reachableTiles, targetsInRange,
         forecast, resolveAttack, planEnemyTurn } from './rules.js';
import { TILE_PX, BOARD_X, BOARD_Y, tileCenter, drawBoard, drawTurnBar,
         drawPanel, drawBanner } from './render.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

let nextId = 1;
function spawn(template, side, x, y) {
  return { ...template, id: nextId++, side, x, y, maxHp: template.hp,
           facing: side === 'hero' ? 1 : -1 };
}

const state = {
  mapIndex: 0, grid: [], units: [], order: [], turnIndex: 0, round: 1,
  mapTitle: '', objective: '', log: [], rng: makeRng(20261214),
  phase: 'move', // move | action | skill | enemy | banner | over
  banner: null, slamTelegraph: [], staging: false,
};

const view = {
  t: 0, reach: null, targets: [], hover: null, active: null, panelUnit: null,
  forecast: null, forecastArrow: null, actions: [], buttons: [], anims: new Map(), floaters: [],
  telegraph: [],
};

function loadMap(index, keepHeroHp = null) {
  const map = MAPS[index];
  state.mapIndex = index;
  state.grid = parseMap(map);
  state.mapTitle = map.title;
  state.objective = map.objective;
  state.round = 1;
  state.slamTelegraph = [];
  const heroes = HEROES.map((h, i) => {
    const u = spawn(h, 'hero', map.heroes[i][0], map.heroes[i][1]);
    if (keepHeroHp && keepHeroHp[i] > 0) u.hp = Math.min(u.maxHp, keepHeroHp[i] + 6);
    return u;
  });
  const foes = map.foes.map(([kind, x, y]) => spawn(FOES[kind], 'foe', x, y));
  state.units = [...heroes, ...foes];
  state.order = [...state.units].sort((a, b) => b.speed - a.speed || a.id - b.id);
  state.turnIndex = 0;
  state.log = [map.title + ' — ' + map.objective];
  beginTurn();
}

function activeUnit() {
  const alive = state.order.filter(u => u.hp > 0);
  return alive[state.turnIndex % alive.length];
}

function log(text) { state.log.push(text); }

function floater(unit, text, color) {
  const { px, py } = tileCenter(unit.x, unit.y);
  view.floaters.push({ text, color, px, py: py - 40, born: performance.now() });
}

function beginTurn() {
  // Skip the dead in the initiative order.
  let guard = 0;
  while (activeUnit().hp <= 0 && guard++ < 40) state.turnIndex++;
  const unit = activeUnit();
  view.active = unit;
  view.panelUnit = unit;
  view.forecast = null;
  view.forecastArrow = null;
  view.telegraph = state.slamTelegraph;
  // Wet ink sogs a fold that starts its turn standing in it.
  if (state.grid[unit.y][unit.x] === TILE.INK && !unit.fly) {
    unit.hp = Math.max(1, unit.hp - 2);
    floater(unit, '-2 ink!', '#5c6ee0');
    log(`${unit.name} is soggy from the ink (-2 HP).`);
  }
  if (unit.side === 'hero') {
    state.phase = 'move';
    view.reach = reachableTiles(state, unit);
    view.targets = [];
    view.actions = skillAction(unit, 'move');
  } else {
    state.phase = 'enemy';
    view.reach = null; view.targets = []; view.actions = [];
    if (!state.staging) setTimeout(() => enemyAct(unit), 650);
  }
}

function skillAction(unit, phase) {
  const actions = [];
  if (unit.kind === 'frog' && phase === 'move')
    actions.push({ id: 'skill', label: '🐸 Splash Hop (leap + splash)', primary: false });
  if (phase === 'action') {
    if (unit.kind === 'crane')
      actions.push({ id: 'skill', label: '🎯 Paper Dart (range 3, ignores cover)', primary: false });
    if (unit.kind === 'moth')
      actions.push({ id: 'skill', label: '✚ Mend Fold (heal ally 7)', primary: false });
  }
  actions.push({ id: 'wait', label: phase === 'move' ? 'Stay here' : 'End turn', primary: true });
  return actions;
}

function endTurn() {
  view.reach = null; view.targets = []; view.forecast = null; view.forecastArrow = null; view.actions = [];
  const alive = state.order.filter(u => u.hp > 0);
  state.turnIndex++;
  if (state.turnIndex >= alive.length) { state.turnIndex = 0; state.round++; }
  if (checkEnd()) return;
  beginTurn();
}

function checkEnd() {
  const heroesAlive = state.units.some(u => u.side === 'hero' && u.hp > 0);
  const foesAlive = state.units.some(u => u.side === 'foe' && u.hp > 0);
  if (!heroesAlive) {
    state.phase = 'over';
    state.banner = { title: 'THE DESK FALLS', sub: 'Every fold is crumpled. The pests keep the desk… this time.',
                     color: '#d64541', next: () => loadMap(0) };
    return true;
  }
  if (!foesAlive) {
    state.phase = 'banner';
    if (state.mapIndex < MAPS.length - 1) {
      const hp = HEROES.map((h, i) => state.units[i].hp);
      state.banner = { title: 'MAP CLEAR!', sub: 'The folds shake off the ink and march on. (+6 HP each)',
                       color: '#0f8b8d', next: () => loadMap(state.mapIndex + 1, hp) };
    } else {
      state.phase = 'over';
      const standing = state.units.filter(u => u.side === 'hero' && u.hp > 0).length;
      state.banner = { title: 'DESK SAVED!', sub: 'The Staple Golem is folded flat beneath the folds.',
                       stats: `Victory in ${state.round} rounds  ·  ${standing}/5 folds standing  ·  3 maps cleared`,
                       color: '#b8860b', next: () => loadMap(0) };
    }
    return true;
  }
  return false;
}

function animateMove(unit, x, y, hop = false) {
  view.anims.set(unit.id, { from: tileCenter(unit.x, unit.y), to: tileCenter(x, y),
                            start: performance.now(), dur: hop ? 520 : 380, hop });
  unit.x = x; unit.y = y;
}

function applyEvents(events) {
  for (const e of events) {
    if (e.type === 'hit') {
      floater(e.defender, '-' + e.dmg, '#e4572e');
      log(`${e.attacker.name} hits ${e.defender.name} for ${e.dmg}` +
          (e.behind ? ' — flank bite!' : '') + (e.guarded ? ' (shell-guarded)' : '') + '.');
    } else if (e.type === 'miss') {
      floater(e.defender, 'MISS', '#8a6d3f');
      log(`${e.attacker.name} misses ${e.defender.name} — ${e.why}.`);
    } else if (e.type === 'counter') {
      floater(e.defender, '-' + e.dmg, '#b5524a');
      log(`${e.attacker.name} counters for ${e.dmg}.`);
    } else if (e.type === 'ko') {
      floater(e.unit, 'CRUMPLED!', '#d64541');
      log(`${e.unit.name} is crumpled flat!`);
    }
  }
}

function heroAttack(target, skill = false) {
  const unit = activeUnit();
  applyEvents(resolveAttack(state, unit, target, skill));
  setTimeout(endTurn, 550);
}

function enemyAct(unit) {
  if (state.phase !== 'enemy' || unit.hp <= 0) { if (!checkEnd()) beginTurn(); return; }
  // The golem's telegraphed slam lands first.
  if (unit.boss && state.slamTelegraph.length) {
    let hitAny = false;
    for (const k of state.slamTelegraph) {
      const [x, y] = k.split(',').map(Number);
      const victim = unitAt(state.units, x, y);
      if (victim && victim.side === 'hero') {
        victim.hp = Math.max(0, victim.hp - 6);
        floater(victim, '-6 SLAM!', '#d64541');
        hitAny = true;
        if (victim.hp === 0) log(`${victim.name} is crumpled by the slam!`);
      }
    }
    log(hitAny ? 'The Staple Golem slams the marked tiles!' : 'The slam craters empty paper.');
    state.slamTelegraph = [];
    view.telegraph = [];
    if (checkEnd()) return;
    setTimeout(endTurn, 700);
    return;
  }
  const plan = planEnemyTurn(state, unit);
  const finish = () => {
    if (plan.type === 'attack' && plan.target.hp > 0) {
      applyEvents(resolveAttack(state, unit, plan.target));
    }
    // Golem marks its next slam on the densest hero cluster.
    if (unit.boss) {
      const heroes = state.units.filter(u => u.side === 'hero' && u.hp > 0);
      let bestTile = null, bestCount = 0;
      for (const h of heroes) {
        let count = 0;
        for (const o of heroes) if (Math.abs(o.x - h.x) <= 1 && Math.abs(o.y - h.y) <= 1) count++;
        if (count > bestCount) { bestCount = count; bestTile = h; }
      }
      if (bestTile && bestCount >= 2) {
        state.slamTelegraph = [];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const x = bestTile.x + dx, y = bestTile.y + dy;
          if (x >= 0 && y >= 0 && x < W && y < H) state.slamTelegraph.push(key(x, y));
        }
        log('⚠ The Golem raises its jaw — red tiles slam next turn!');
      }
    }
    setTimeout(endTurn, 620);
  };
  if (plan.x !== unit.x || plan.y !== unit.y) {
    animateMove(unit, plan.x, plan.y);
    setTimeout(finish, 430);
  } else finish();
}

// ---- input ---------------------------------------------------------------
function tileFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (1280 / rect.width);
  const my = (e.clientY - rect.top) * (720 / rect.height);
  const x = Math.floor((mx - BOARD_X) / TILE_PX);
  const y = Math.floor((my - BOARD_Y) / TILE_PX);
  return { mx, my, tile: x >= 0 && y >= 0 && x < W && y < H ? { x, y } : null };
}

canvas.addEventListener('mousemove', e => {
  const { tile } = tileFromEvent(e);
  view.hover = tile;
  view.forecast = null;
  view.forecastArrow = null;
  if (!tile) return;
  const hovered = unitAt(state.units, tile.x, tile.y);
  if (hovered) view.panelUnit = hovered;
  const unit = activeUnit();
  if ((state.phase === 'action' || state.phase === 'skill') && hovered &&
      hovered.side === 'foe' && view.targets.includes(hovered)) {
    const f = forecast(state, unit, hovered, state.phase === 'skill');
    view.forecast = { ...f, attackerName: unit.name, defenderName: hovered.name,
                      defenderHp: hovered.hp };
    view.forecastArrow = f.behind ? { from: unit, to: hovered } : null;
  }
});

canvas.addEventListener('click', e => {
  if (state.phase === 'banner' || state.phase === 'over') {
    const next = state.banner.next; state.banner = null; next(); return;
  }
  const { mx, my, tile } = tileFromEvent(e);
  for (const b of view.buttons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      pressAction(b.id); return;
    }
  }
  if (!tile || state.phase === 'enemy') return;
  const unit = activeUnit();
  const clicked = unitAt(state.units, tile.x, tile.y);

  if (state.phase === 'move') {
    if (clicked === unit) { toActionPhase(); return; }
    if (view.reach && view.reach.has(key(tile.x, tile.y))) {
      animateMove(unit, tile.x, tile.y, unit.leap);
      setTimeout(toActionPhase, 400);
    }
  } else if (state.phase === 'action') {
    if (clicked && clicked.side === 'foe' && view.targets.includes(clicked)) heroAttack(clicked);
  } else if (state.phase === 'skill') {
    if (unit.kind === 'crane' && clicked && view.targets.includes(clicked)) heroAttack(clicked, true);
    else if (unit.kind === 'moth' && clicked && clicked.side === 'hero' && view.targets.includes(clicked)) {
      clicked.hp = Math.min(clicked.maxHp, clicked.hp + unit.heal);
      floater(clicked, '+' + unit.heal, '#37c978');
      log(`${unit.name} mends ${clicked.name} (+${unit.heal} HP).`);
      setTimeout(endTurn, 550);
    } else if (unit.kind === 'frog' && view.reach && view.reach.has(key(tile.x, tile.y))) {
      animateMove(unit, tile.x, tile.y, true);
      setTimeout(() => {
        for (const u of state.units) {
          if (u.hp > 0 && u.side === 'foe' && dist(u, unit) === 1) {
            u.hp = Math.max(0, u.hp - 3);
            floater(u, '-3 splash', '#2e8b8b');
            if (u.hp === 0) log(`${u.name} is crumpled by the splash!`);
          }
        }
        log(`${unit.name} splash-hops into the fray!`);
        setTimeout(endTurn, 550);
      }, 540);
    }
  }
});

function toActionPhase() {
  const unit = activeUnit();
  state.phase = 'action';
  view.reach = null;
  view.targets = targetsInRange(state, unit);
  view.actions = skillAction(unit, 'action');
  if (!view.targets.length && unit.kind !== 'crane' && unit.kind !== 'moth') {
    // Nothing to hit: still let the player end the turn deliberately.
  }
}

function pressAction(id) {
  const unit = activeUnit();
  if (id === 'wait') {
    if (state.phase === 'move') toActionPhase();
    else endTurn();
  } else if (id === 'skill') {
    state.phase = 'skill';
    if (unit.kind === 'frog') {
      view.reach = new Map();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (Math.abs(x - unit.x) + Math.abs(y - unit.y) <= 3 &&
            state.grid[y][x] !== TILE.CUP && state.grid[y][x] !== TILE.GAP &&
            !unitAt(state.units, x, y)) view.reach.set(key(x, y), 0);
      }
      view.actions = [{ id: 'wait', label: 'Cancel hop', primary: true }];
    } else if (unit.kind === 'crane') {
      view.targets = state.units.filter(u => u.hp > 0 && u.side === 'foe' && dist(u, unit) <= 3);
      view.actions = [{ id: 'wait', label: 'Cancel dart', primary: true }];
    } else if (unit.kind === 'moth') {
      view.targets = state.units.filter(u => u.hp > 0 && u.side === 'hero' && u !== unit && dist(u, unit) <= 2);
      view.actions = [{ id: 'wait', label: 'Cancel mend', primary: true }];
    }
  }
}

window.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (state.phase === 'banner' || state.phase === 'over')) {
    const next = state.banner.next; state.banner = null; next();
  }
  if (e.key === 'r' || e.key === 'R') loadMap(0);
});

// ---- screenshot staging: real battle states, posed for the dossier ------
// ?shot=1..4 renders a deterministic mid-battle moment (used for screenshots).
// Order for the dossier: 1 golem slam, 2 flank forecast, 3 ruler bridge, 4 victory.
function stageShot(n) {
  state.staging = true;
  if (n === 2) {
    loadMap(0);
    const by = k => state.units.find(u => u.kind === k);
    Object.assign(by('fox'), { x: 7, y: 3, hp: 14 });
    Object.assign(by('crane'), { x: 4, y: 2, hp: 16 });
    Object.assign(by('turtle'), { x: 4, y: 4, hp: 26 });
    Object.assign(by('frog'), { x: 3, y: 5, hp: 20 });
    Object.assign(by('moth'), { x: 3, y: 3, hp: 12 });
    const beetles = state.units.filter(u => u.kind === 'beetle');
    Object.assign(beetles[0], { x: 6, y: 3, hp: 9 });
    Object.assign(beetles[1], { x: 7, y: 4, hp: 14 });
    Object.assign(by('wasp'), { x: 8, y: 2, hp: 12 });
    state.round = 3;
    state.turnIndex = state.order.filter(u => u.hp > 0).indexOf(by('fox'));
    state.log = ['Kiko the Crane hits Ink Beetle for 5.',
                 'Pin Wasp misses Luma the Moth — the target fluttered aside.',
                 'Sable the Fox circles behind the beetle…'];
    beginTurn();
    // Pose: fox has moved, beetle targeted, forecast up.
    state.phase = 'action';
    view.reach = null;
    view.targets = targetsInRange(state, by('fox'));
    view.actions = skillAction(by('fox'), 'action');
    view.panelUnit = by('fox');
    const f = forecast(state, by('fox'), beetles[0]);
    view.forecast = { ...f, attackerName: by('fox').name, defenderName: beetles[0].name,
                      defenderHp: beetles[0].hp };
    view.forecastArrow = f.behind ? { from: by('fox'), to: beetles[0] } : null;
    view.hover = { x: 6, y: 3 };
  } else if (n === 3) {
    loadMap(1);
    const by = k => state.units.find(u => u.kind === k);
    Object.assign(by('crane'), { x: 4, y: 2, hp: 13 });
    Object.assign(by('fox'), { x: 4, y: 3, hp: 18 });
    Object.assign(by('frog'), { x: 3, y: 4, hp: 17 });
    Object.assign(by('turtle'), { x: 2, y: 4, hp: 30 });
    Object.assign(by('moth'), { x: 3, y: 2, hp: 15 });
    state.round = 2;
    state.turnIndex = state.order.filter(u => u.hp > 0).indexOf(by('crane'));
    state.log = ['The crane rides the desk-gap updraft.',
                 'Eraser Brute lumbers toward the ruler bridge.'];
    beginTurn(); // crane active, full move range over the gap
    view.panelUnit = by('crane');
  } else if (n === 1) {
    loadMap(2);
    const by = k => state.units.find(u => u.kind === k);
    Object.assign(by('turtle'), { x: 6, y: 5, hp: 21 });
    Object.assign(by('fox'), { x: 6, y: 4, hp: 11 });
    Object.assign(by('crane'), { x: 7, y: 3, hp: 16 });
    Object.assign(by('frog'), { x: 5, y: 6, hp: 14 });
    Object.assign(by('moth'), { x: 5, y: 4, hp: 9 });
    Object.assign(by('brute'), { x: 8, y: 3, hp: 19 });
    Object.assign(by('golem'), { x: 8, y: 5, hp: 31 });
    state.round = 4;
    state.slamTelegraph = ['5,4', '6,4', '7,4', '5,5', '6,5', '7,5', '5,6', '6,6', '7,6'];
    state.turnIndex = state.order.filter(u => u.hp > 0).indexOf(by('crane'));
    state.log = ['⚠ The Golem raises its jaw — red tiles slam next turn!',
                 'Boro the Turtle shell-guards the cluster.'];
    beginTurn();
    state.phase = 'skill';
    view.reach = null;
    view.targets = state.units.filter(u => u.hp > 0 && u.side === 'foe' && dist(u, by('crane')) <= 3);
    view.actions = [{ id: 'wait', label: 'Cancel dart', primary: true }];
    view.panelUnit = by('crane');
    const f = forecast(state, by('crane'), by('golem'), true);
    view.forecast = { ...f, attackerName: by('crane').name, defenderName: by('golem').name,
                      defenderHp: by('golem').hp };
    view.hover = { x: 8, y: 5 };
  } else if (n === 4) {
    loadMap(2);
    const by = k => state.units.find(u => u.kind === k);
    Object.assign(by('fox'), { x: 7, y: 5, hp: 8 });
    Object.assign(by('crane'), { x: 6, y: 3, hp: 10 });
    Object.assign(by('turtle'), { x: 6, y: 6, hp: 15 });
    Object.assign(by('frog'), { x: 5, y: 5, hp: 12 });
    Object.assign(by('moth'), { x: 5, y: 4, hp: 7 });
    for (const u of state.units) if (u.side === 'foe') u.hp = 0;
    state.round = 6;
    state.log = ['Sable the Fox hits Staple Golem for 8 — flank bite!',
                 'Staple Golem is crumpled flat!'];
    state.phase = 'over';
    view.active = null; view.reach = null; view.targets = []; view.actions = [];
    view.panelUnit = by('fox');
    state.banner = { title: 'DESK SAVED!', sub: 'The Staple Golem is folded flat beneath the folds.',
                     stats: 'Victory in 6 rounds  ·  5/5 folds standing  ·  3 maps cleared',
                     color: '#b8860b', next: () => loadMap(0) };
  }
}

const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(shot); else loadMap(0);

function frame(t) {
  view.t = t;
  view.floaters = view.floaters.filter(f => t - f.born < 1200);
  drawBoard(ctx, state, view);
  drawTurnBar(ctx, state, view);
  drawPanel(ctx, state, view);
  if (state.banner) drawBanner(ctx, state.banner, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
