// Paperfold Tactics — all drawing: the desk, the graph-paper board,
// folded-paper units with distinct silhouettes, overlays and HUD panels.

import { TILE, TERRAIN } from './data.js';
import { W, H } from './rules.js';

export const TILE_PX = 76;
export const BOARD_X = 40, BOARD_Y = 92;
export const tileCenter = (x, y) => ({
  px: BOARD_X + x * TILE_PX + TILE_PX / 2,
  py: BOARD_Y + y * TILE_PX + TILE_PX / 2,
});

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f),
        b = Math.min(255, (n & 255) * f);
  return `rgb(${r|0},${g|0},${b|0})`;
}

// One folded-paper creature, drawn from flat facets with a crease line.
// cx, cy is the tile centre; s is the half-size; face is +1 (right) or -1.
export function drawFold(ctx, unit, cx, cy, s, face) {
  const c = unit.color, a = unit.accent;
  const F = (pts, fill) => poly(ctx, pts.map(([x, y]) => [cx + x * s * face, cy + y * s]), fill);
  ctx.save();
  ctx.lineJoin = 'round';
  switch (unit.kind) {
    case 'crane': // tall neck, swept wings, red crown
      F([[-0.9, 0.5], [0.1, -0.2], [0.9, 0.5], [0, 0.75]], shade(c, 0.88));
      F([[-0.9, 0.5], [-0.2, -0.85], [0.15, -0.1]], c);
      F([[0.9, 0.5], [0.35, -0.7], [0.1, 0.1]], shade(c, 0.94));
      F([[0.1, -0.1], [0.55, -1.0], [0.95, -0.85], [0.45, -0.25]], c);
      F([[0.55, -1.0], [0.8, -1.12], [0.95, -0.85]], a);
      break;
    case 'frog': // squat body, two eye bumps, wide feet
      F([[-0.85, 0.65], [-0.6, -0.25], [0.6, -0.25], [0.85, 0.65], [0, 0.85]], c);
      F([[-0.6, -0.25], [0, -0.55], [0.6, -0.25], [0, 0.3]], shade(c, 1.12));
      F([[-0.95, 0.8], [-0.45, 0.55], [-0.3, 0.9]], a);
      F([[0.95, 0.8], [0.45, 0.55], [0.3, 0.9]], a);
      for (const ex of [-0.35, 0.35]) {
        ctx.beginPath(); ctx.arc(cx + ex * s, cy - 0.52 * s, 0.17 * s, 0, 7);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx + ex * s, cy - 0.52 * s, 0.08 * s, 0, 7);
        ctx.fillStyle = '#20301f'; ctx.fill();
      }
      break;
    case 'turtle': // domed shell with facet pattern, stubby head
      F([[-0.9, 0.7], [-0.75, -0.3], [0, -0.75], [0.75, -0.3], [0.9, 0.7]], c);
      F([[-0.45, 0.65], [-0.35, -0.2], [0, -0.45], [0.35, -0.2], [0.45, 0.65]], shade(c, 0.8));
      F([[0, -0.45], [0.35, -0.2], [0.45, 0.65], [0, 0.65]], shade(c, 0.92));
      F([[0.75, 0.15], [1.05, 0.3], [0.8, 0.6]], shade(c, 1.15));
      ctx.beginPath(); ctx.arc(cx + 0.92 * s * face, cy + 0.28 * s, 0.2 * s, 0, 7);
      ctx.fillStyle = shade(c, 1.25); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 0.98 * s * face, cy + 0.22 * s, 0.06 * s, 0, 7);
      ctx.fillStyle = '#17352c'; ctx.fill();
      for (const fx of [-0.6, 0.45]) {
        ctx.beginPath(); ctx.ellipse(cx + fx * s, cy + 0.78 * s, 0.22 * s, 0.11 * s, 0, 0, 7);
        ctx.fillStyle = shade(c, 0.7); ctx.fill();
      }
      break;
    case 'fox': // pointed ears, sharp muzzle, big tail
      F([[-0.7, 0.7], [-1.15, -0.5], [-0.35, 0.1]], shade(c, 0.85));
      F([[-0.55, 0.75], [-0.3, -0.35], [0.45, -0.35], [0.6, 0.75]], c);
      F([[-0.3, -0.35], [-0.45, -1.0], [0.0, -0.55]], c);
      F([[0.45, -0.35], [0.55, -1.0], [0.75, -0.45]], shade(c, 0.92));
      F([[0.45, -0.2], [1.05, 0.25], [0.5, 0.55]], shade(c, 1.18));
      F([[0.9, 0.15], [1.05, 0.25], [0.88, 0.38]], '#3a2410');
      break;
    case 'moth': // four soft wings, fuzzy body, antennae
      F([[-0.15, -0.1], [-1.05, -0.85], [-0.95, 0.15], [-0.2, 0.3]], shade(c, 1.1));
      F([[0.15, -0.1], [1.05, -0.85], [0.95, 0.15], [0.2, 0.3]], c);
      F([[-0.2, 0.3], [-0.8, 0.85], [-0.15, 0.8]], shade(c, 0.85));
      F([[0.2, 0.3], [0.8, 0.85], [0.15, 0.8]], shade(c, 0.92));
      F([[-0.16, -0.55], [0.16, -0.55], [0.2, 0.75], [-0.2, 0.75]], a);
      ctx.strokeStyle = a; ctx.lineWidth = 3;
      for (const d of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(cx, cy - 0.55 * s);
        ctx.quadraticCurveTo(cx + d * 0.4 * s, cy - 1.0 * s, cx + d * 0.55 * s, cy - 0.95 * s);
        ctx.stroke();
      }
      break;
    case 'beetle': // dark ink shell, horn, spindly legs
      F([[-0.8, 0.6], [-0.65, -0.4], [0.35, -0.55], [0.8, 0.1], [0.7, 0.6]], c);
      F([[-0.65, -0.4], [0, -0.15], [0.35, -0.55]], shade(c, 1.5));
      F([[0.7, -0.1], [1.1, -0.65], [0.95, 0.15]], a);
      ctx.strokeStyle = a; ctx.lineWidth = 4;
      for (const lx of [-0.55, -0.1, 0.4]) {
        ctx.beginPath(); ctx.moveTo(cx + lx * s, cy + 0.55 * s);
        ctx.lineTo(cx + (lx - 0.2) * s, cy + 0.95 * s); ctx.stroke();
      }
      break;
    case 'wasp': // striped body, pin stinger, glassy wings
      F([[-0.2, -0.2], [-0.95, -0.95], [-0.35, 0.05]], 'rgba(200,230,245,0.75)');
      F([[0.1, -0.25], [0.75, -1.0], [0.55, 0.0]], 'rgba(200,230,245,0.6)');
      F([[-0.75, 0.35], [-0.2, -0.35], [0.55, -0.3], [0.8, 0.3], [0.1, 0.7]], c);
      F([[-0.35, -0.32], [-0.15, 0.62], [0.15, 0.68], [0.05, -0.34]], a);
      F([[0.8, 0.3], [1.2, 0.55], [0.55, 0.55]], '#c0c8d0');
      break;
    case 'brute': // pink eraser block with a paper sleeve
      F([[-0.8, 0.75], [-0.8, -0.55], [0.55, -0.55], [0.8, -0.2], [0.8, 0.75]], c);
      F([[-0.8, -0.55], [0.55, -0.55], [0.8, -0.2], [-0.55, -0.2]], shade(c, 1.15));
      F([[-0.8, 0.15], [0.8, 0.15], [0.8, 0.75], [-0.8, 0.75]], '#fdf6ec');
      F([[-0.8, 0.15], [0.8, 0.15], [0.8, 0.35], [-0.8, 0.35]], a);
      break;
    case 'golem': // stapler body, open jaw full of staple teeth
      F([[-0.95, 0.8], [-0.95, 0.25], [0.95, 0.25], [0.95, 0.8]], shade(c, 0.75));
      F([[-0.95, 0.25], [-0.8, -0.75], [0.75, -0.95], [0.95, -0.35], [0.95, 0.05]], c);
      F([[-0.8, -0.75], [0.75, -0.95], [0.8, -0.6], [-0.65, -0.45]], shade(c, 1.18));
      ctx.fillStyle = '#e8edf2';
      for (let i = 0; i < 5; i++) {
        const tx = cx + (-0.55 + i * 0.3) * s * face;
        poly(ctx, [[tx - 5, cy + 0.05 * s], [tx + 5, cy + 0.05 * s], [tx, cy + 0.32 * s]], '#e8edf2');
      }
      ctx.beginPath(); ctx.arc(cx - 0.55 * s * face, cy - 0.55 * s, 0.11 * s, 0, 7);
      ctx.fillStyle = '#e4572e'; ctx.fill();
      break;
  }
  ctx.restore();
}

function drawTerrain(ctx, tile, x, y, t) {
  const px = BOARD_X + x * TILE_PX, py = BOARD_Y + y * TILE_PX;
  const checker = (x + y) % 2 === 0;
  ctx.fillStyle = checker ? '#fdf8ee' : '#f7ecd7';
  ctx.fillRect(px, py, TILE_PX, TILE_PX);
  // graph-paper ruling
  ctx.strokeStyle = 'rgba(90,140,180,0.20)'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + TILE_PX / 2, py); ctx.lineTo(px + TILE_PX / 2, py + TILE_PX);
  ctx.moveTo(px, py + TILE_PX / 2); ctx.lineTo(px + TILE_PX, py + TILE_PX / 2);
  ctx.stroke();
  const cx = px + TILE_PX / 2, cy = py + TILE_PX / 2;
  if (tile === TILE.BOOK) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(px + 8, py + 14, TILE_PX - 12, TILE_PX - 16);
    const cols = ['#b5524a', '#2e6f8e', '#d9a441'];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = cols[(x + i) % 3];
      ctx.fillRect(px + 7 + i * 3, py + 10 + i * 17, TILE_PX - 16, 15);
      ctx.fillStyle = '#fdf6ec';
      ctx.fillRect(px + 11 + i * 3, py + 13 + i * 17, TILE_PX - 24, 4);
    }
  } else if (tile === TILE.INK) {
    ctx.fillStyle = 'rgba(38,44,92,0.82)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 24, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 20, cy + 14, 12, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 24, cy - 12, 9, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(150,170,255,0.5)';
    ctx.beginPath(); ctx.ellipse(cx - 8, cy - 8, 12, 5, -0.5, 0, 7); ctx.fill();
  } else if (tile === TILE.GAP) {
    ctx.fillStyle = '#4a3421'; ctx.fillRect(px, py, TILE_PX, TILE_PX);
    ctx.fillStyle = '#3a2817';
    for (let i = 0; i < 3; i++) ctx.fillRect(px, py + 12 + i * 26, TILE_PX, 3);
  } else if (tile === TILE.RULER) {
    ctx.fillStyle = '#e8c97a'; ctx.fillRect(px, py + 16, TILE_PX, TILE_PX - 32);
    ctx.strokeStyle = '#a8842f'; ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 17, TILE_PX - 2, TILE_PX - 34);
    ctx.fillStyle = '#7a5c14';
    for (let i = 1; i < 6; i++) ctx.fillRect(px + i * 12, py + 16, 2, i % 2 ? 8 : 13);
  } else if (tile === TILE.CUP) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 26, 30, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2e8b8b';
    ctx.beginPath(); ctx.ellipse(cx, cy, 30, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.ellipse(cx, cy, 23, 23, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath(); ctx.ellipse(cx - 6, cy - 5, 10, 6, -0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2e8b8b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx + 34, cy, 12, -1.2, 1.2); ctx.stroke();
    // steam curls
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    for (const off of [-10, 6]) {
      ctx.beginPath();
      ctx.moveTo(cx + off, cy - 30);
      ctx.quadraticCurveTo(cx + off + 7, cy - 42, cx + off, cy - 52 + Math.sin(t / 500 + off) * 3);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(120,90,50,0.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE_PX - 1, TILE_PX - 1);
}

export function drawBoard(ctx, state, view) {
  // desk
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#6b4a2c'); grad.addColorStop(1, '#4e341e');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(0, 60 + i * 130); ctx.lineTo(1280, 40 + i * 130); ctx.stroke();
  }
  // paper sheet under the board
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(BOARD_X - 14, BOARD_Y - 10, W * TILE_PX + 28, H * TILE_PX + 30);
  ctx.fillStyle = '#fffdf6';
  ctx.fillRect(BOARD_X - 18, BOARD_Y - 16, W * TILE_PX + 28, H * TILE_PX + 30);

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) drawTerrain(ctx, state.grid[y][x], x, y, view.t);

  // move range overlay: translucent teal diamonds, board stays readable
  if (view.reach) {
    for (const k of view.reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      const { px, py } = tileCenter(x, y);
      ctx.fillStyle = 'rgba(20,160,150,0.30)';
      poly(ctx, [[px, py - 32], [px + 32, py], [px, py + 32], [px - 32, py]], 'rgba(20,160,150,0.30)');
      ctx.strokeStyle = 'rgba(10,110,105,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  // attack range ring on targets
  for (const u of view.targets || []) {
    const { px, py } = tileCenter(u.x, u.y);
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px, py, 34, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(228,87,46,0.14)';
    ctx.beginPath(); ctx.arc(px, py, 34, 0, 7); ctx.fill();
  }
  if (view.hover) {
    const px = BOARD_X + view.hover.x * TILE_PX, py = BOARD_Y + view.hover.y * TILE_PX;
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 4;
    ctx.strokeRect(px + 3, py + 3, TILE_PX - 6, TILE_PX - 6);
  }
  // golem slam telegraph
  for (const k of view.telegraph || []) {
    const [x, y] = k.split(',').map(Number);
    const px = BOARD_X + x * TILE_PX, py = BOARD_Y + y * TILE_PX;
    ctx.fillStyle = 'rgba(200,40,40,0.28)'; ctx.fillRect(px, py, TILE_PX, TILE_PX);
    ctx.strokeStyle = 'rgba(200,40,40,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + 14, py + 14); ctx.lineTo(px + TILE_PX - 14, py + TILE_PX - 14);
    ctx.moveTo(px + TILE_PX - 14, py + 14); ctx.lineTo(px + 14, py + TILE_PX - 14);
    ctx.stroke();
  }

  // units, back row first
  const sorted = [...state.units].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const anim = view.anims.get(u.id);
    const pos = anim ? animPos(anim, view.t) : tileCenter(u.x, u.y);
    const bob = u.fly ? Math.sin(view.t / 320 + u.id) * 4 : 0;
    // team ring + shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(pos.px, pos.py + 27, 27, 8, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = u.side === 'hero' ? '#0f8b8d' : '#d64541';
    ctx.lineWidth = u === view.active ? 5 : 3;
    ctx.beginPath(); ctx.ellipse(pos.px, pos.py + 27, 29, 10, 0, 0, 7); ctx.stroke();
    const scale = u.boss ? 40 : 31;
    drawFold(ctx, u, pos.px, pos.py - 4 + bob, scale, u.side === 'hero' ? 1 : -1);
    // HP bar with numbers
    const bw = 52, bx = pos.px - bw / 2, by = pos.py - 52 + bob;
    ctx.fillStyle = 'rgba(30,25,18,0.85)'; ctx.fillRect(bx - 2, by - 2, bw + 4, 13);
    ctx.fillStyle = u.side === 'hero' ? '#37c978' : '#e4572e';
    ctx.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), 9);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(`${u.hp}/${u.maxHp}`, pos.px, by + 8.5);
    if (u === view.active) {
      const bounce = Math.abs(Math.sin(view.t / 240)) * 7;
      poly(ctx, [[pos.px - 10, by - 22 - bounce], [pos.px + 10, by - 22 - bounce], [pos.px, by - 9 - bounce]], '#f2b705');
    }
  }
  // floating combat text
  for (const f of view.floaters) {
    const age = (view.t - f.born) / 1100;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age;
    ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(40,25,10,0.9)';
    ctx.strokeText(f.text, f.px, f.py - age * 46);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.px, f.py - age * 46);
    ctx.globalAlpha = 1;
  }
}

function animPos(anim, t) {
  const p = Math.min(1, (t - anim.start) / anim.dur);
  const e = p * p * (3 - 2 * p);
  const hop = anim.hop ? Math.sin(p * Math.PI) * 46 : 0;
  return {
    px: anim.from.px + (anim.to.px - anim.from.px) * e,
    py: anim.from.py + (anim.to.py - anim.from.py) * e - hop,
  };
}

// Turn-order ribbon across the top: who acts now and who is next.
export function drawTurnBar(ctx, state, view) {
  ctx.fillStyle = 'rgba(43,30,18,0.92)';
  ctx.fillRect(0, 0, 1280, 66);
  ctx.fillStyle = '#f7ecd7'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('PAPERFOLD TACTICS', 24, 30);
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = '#d9c9a8';
  ctx.fillText(state.mapTitle + '  ·  Round ' + state.round, 24, 53);
  ctx.fillStyle = '#f2b705'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TURN', 318, 30);
  ctx.fillText('ORDER →', 318, 48);
  const order = state.order.filter(u => u.hp > 0);
  const start = state.turnIndex % Math.max(1, order.length);
  for (let i = 0; i < Math.min(9, order.length); i++) {
    const u = order[(start + i) % order.length];
    const x = 408 + i * 60, y = 36;
    ctx.fillStyle = i === 0 ? '#f2b705' : 'rgba(253,246,236,0.92)';
    ctx.beginPath(); ctx.arc(x, y, i === 0 ? 25 : 20, 0, 7); ctx.fill();
    ctx.strokeStyle = u.side === 'hero' ? '#0f8b8d' : '#d64541'; ctx.lineWidth = 3; ctx.stroke();
    drawFold(ctx, u, x, y + 3, 15, u.side === 'hero' ? 1 : -1);
  }
  ctx.fillStyle = '#f7ecd7'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(state.objective, 1256, 30);
  const heroes = state.units.filter(u => u.side === 'hero' && u.hp > 0).length;
  const foes = state.units.filter(u => u.side === 'foe' && u.hp > 0).length;
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = '#d9c9a8';
  ctx.fillText(`Folds standing: ${heroes}   ·   Pests left: ${foes}`, 1256, 53);
}

export function drawPanel(ctx, state, view) {
  const x = 824, w = 420;
  ctx.fillStyle = '#fdf6ec';
  ctx.fillRect(x, 92, w, 608);
  ctx.strokeStyle = '#b5524a'; ctx.lineWidth = 3; ctx.strokeRect(x, 92, w, 608);
  ctx.fillStyle = '#b5524a'; ctx.fillRect(x, 92, w, 8);
  let y = 132;
  const line = (text, font = '16px Georgia, serif', color = '#3a2c1c', dy = 24) => {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'left';
    ctx.fillText(text, x + 22, y); y += dy;
  };
  const u = view.panelUnit;
  if (u) {
    drawFold(ctx, u, x + 58, y + 26, 40, u.side === 'hero' ? 1 : -1);
    ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#3a2c1c'; ctx.textAlign = 'left';
    ctx.fillText(u.name, x + 116, y + 16);
    ctx.font = '15px Georgia, serif'; ctx.fillStyle = u.side === 'hero' ? '#0f8b8d' : '#d64541';
    ctx.fillText(u.side === 'hero' ? 'Your fold' : 'Desk pest', x + 116, y + 40);
    y += 78;
    line(`HP ${u.hp}/${u.maxHp}    ATK ${u.atk}    DEF ${u.def}`, 'bold 18px Georgia, serif');
    line(`Move ${u.move}    Range ${u.range}    Speed ${u.speed}${u.fly ? '    Flies' : ''}${u.leap ? '    Leaps' : ''}`);
    if (u.skill) {
      line(u.skill, 'bold 17px Georgia, serif', '#b5524a', 22);
      line(u.skillText, 'italic 15px Georgia, serif', '#5c4a33', 30);
    }
    const tile = state.grid[u.y][u.x];
    line('Standing on: ' + TERRAIN[tile].name, 'bold 15px Georgia, serif', '#2e6f8e', 21);
    line(TERRAIN[tile].blurb, 'italic 14px Georgia, serif', '#5c4a33', 32);
  }
  if (view.forecast) {
    const f = view.forecast;
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(x + 14, y - 6, w - 28, 118);
    ctx.fillStyle = '#f2b705'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('⚔ DAMAGE FORECAST', x + 28, y + 20);
    ctx.fillStyle = '#fdf6ec'; ctx.font = '16px Georgia, serif';
    ctx.fillText(`${f.attackerName} → ${f.defenderName}`, x + 28, y + 46);
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(`${f.dmg} damage   ·   ${f.hit}% hit`, x + 28, y + 74);
    ctx.font = '14px Georgia, serif'; ctx.fillStyle = '#d9c9a8';
    const notes = [];
    if (f.cover) notes.push(`cover ${f.cover}%`);
    if (f.behind) notes.push('flank +4');
    if (f.guarded) notes.push('shell-guarded: halved');
    if (f.counter) notes.push(`counter ${f.counter}`);
    ctx.fillText(notes.length ? notes.join('  ·  ') : 'clean shot, no counter', x + 28, y + 98);
    y += 132;
  }
  if (!view.forecast) {
    line('HOW TO PLAY', 'bold 14px Georgia, serif', '#b5524a', 22);
    line('Click a teal diamond to move, then click a', '15px Georgia, serif', '#5c4a33', 21);
    line('ringed pest to attack — hover it first to see', '15px Georgia, serif', '#5c4a33', 21);
    line('the damage forecast. Books give cover and', '15px Georgia, serif', '#5c4a33', 21);
    line('range; ink sogs you; only flyers cross gaps.', '15px Georgia, serif', '#5c4a33', 32);
  }
  // action buttons
  view.buttons = [];
  for (const b of view.actions || []) {
    ctx.fillStyle = b.primary ? '#0f8b8d' : '#e9dcc3';
    ctx.fillRect(x + 22, y, w - 44, 44);
    ctx.strokeStyle = '#8a6d3f'; ctx.lineWidth = 2; ctx.strokeRect(x + 22, y, w - 44, 44);
    ctx.fillStyle = b.primary ? '#fff' : '#3a2c1c';
    ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(b.label, x + w / 2, y + 29);
    view.buttons.push({ ...b, x: x + 22, y, w: w - 44, h: 44 });
    y += 56;
  }
  // battle log
  y = Math.max(y + 6, 560);
  ctx.fillStyle = '#8a6d3f'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('BATTLE LOG', x + 22, y); y += 20;
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = '#5c4a33';
  for (const entry of state.log.slice(-5)) { ctx.fillText(entry, x + 22, y); y += 19; }
}

export function drawBanner(ctx, title, sub, color = '#0f8b8d') {
  ctx.fillStyle = 'rgba(30,20,12,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fdf6ec'; ctx.fillRect(290, 250, 700, 210);
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.strokeRect(290, 250, 700, 210);
  ctx.fillStyle = color; ctx.font = 'bold 52px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, 640, 340);
  ctx.fillStyle = '#3a2c1c'; ctx.font = '21px Georgia, serif';
  ctx.fillText(sub, 640, 392);
  ctx.font = 'bold 17px Georgia, serif'; ctx.fillStyle = '#b5524a';
  ctx.fillText('Click or press Enter to continue', 640, 432);
}
