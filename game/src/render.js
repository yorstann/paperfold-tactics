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

// Display face for titles/banners (system fonts only — no network assets).
export const DISPLAY = '"Trebuchet MS", Verdana, Geneva, sans-serif';
export const BODY = 'Georgia, "Times New Roman", serif';

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  // Dark facet outline: pale folds (the crane!) stay readable on cream paper.
  ctx.strokeStyle = 'rgba(38,24,12,0.85)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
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
  // Soft drop shadow so the fold lifts off the paper.
  ctx.fillStyle = 'rgba(40,26,12,0.30)';
  ctx.beginPath(); ctx.ellipse(cx + 3, cy + 0.92 * s, 0.9 * s, 0.22 * s, 0, 0, 7); ctx.fill();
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
    case 'golem': { // a stapler, unmistakably: hinged top arm, open mouth,
      // base plate, and a magazine strip of metal staples in the jaw.
      // Local +x is the nose/front, -x is the hinge at the back.
      // base plate the stapler stands on
      F([[-1.02, 0.82], [-1.02, 0.48], [0.92, 0.48], [1.08, 0.82]], shade(c, 0.62));
      F([[-1.02, 0.48], [0.92, 0.48], [0.98, 0.62], [-0.96, 0.62]], shade(c, 0.85));
      // dark open mouth between base and top arm
      F([[-0.92, 0.46], [0.98, 0.46], [1.02, 0.02], [-0.72, 0.16]], '#1d232c');
      // long top arm, nose raised, sloping down to the hinge
      F([[-1.02, 0.18], [-0.98, -0.52], [-0.58, -0.86], [0.62, -0.98],
         [1.06, -0.58], [1.06, -0.02], [0.68, 0.06], [-0.68, 0.20]], c);
      F([[-0.98, -0.52], [-0.58, -0.86], [0.62, -0.98], [0.78, -0.72],
         [-0.45, -0.60]], shade(c, 1.28));
      // red brand stripe along the arm
      F([[-0.66, -0.40], [0.58, -0.54], [0.66, -0.24], [-0.58, -0.10]], '#e02b1d');
      // nose plate at the front where staples fire out
      F([[0.72, -0.92], [1.06, -0.58], [1.06, -0.02], [0.72, 0.04]], shade(c, 0.78));
      // hinge bolt joining arm to base at the back
      ctx.beginPath(); ctx.arc(cx - 0.86 * s * face, cy + 0.30 * s, 0.17 * s, 0, 7);
      ctx.fillStyle = '#6b7885'; ctx.fill();
      ctx.strokeStyle = '#2e363e'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - 0.86 * s * face, cy + 0.30 * s, 0.07 * s, 0, 7);
      ctx.fillStyle = '#2e363e'; ctx.fill();
      // magazine rail under the arm, then the staple strip hanging from it:
      // short silver U-staples with dark edges, evenly spaced like a real strip
      ctx.strokeStyle = '#39424d'; ctx.lineWidth = Math.max(3, 0.10 * s); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 0.28 * s * face, cy + 0.13 * s);
      ctx.lineTo(cx + 0.92 * s * face, cy + 0.03 * s);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const lx = -0.12 + i * 0.19;
        const tx = cx + lx * s * face;
        const top = cy + (0.12 - i * 0.016) * s, bot = top + 0.24 * s;
        for (const [col, w] of [['#39424d', 0.11], ['#eef3f8', 0.065]]) {
          ctx.strokeStyle = col; ctx.lineWidth = Math.max(2.5, w * s);
          ctx.beginPath();
          ctx.moveTo(tx - 0.055 * s, top);
          ctx.lineTo(tx - 0.055 * s, bot);
          ctx.lineTo(tx + 0.055 * s, bot);
          ctx.lineTo(tx + 0.055 * s, top);
          ctx.stroke();
        }
      }
      // loose staples scattered at its feet
      for (const [sx, sy] of [[-0.75, 0.94], [0.2, 1.0], [0.85, 0.92]]) {
        const tx = cx + sx * s * face, ty = cy + sy * s;
        ctx.strokeStyle = '#39424d'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty); ctx.lineTo(tx - 6, ty + 7);
        ctx.lineTo(tx + 6, ty + 7); ctx.lineTo(tx + 6, ty);
        ctx.stroke();
        ctx.strokeStyle = '#d7dee6'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty); ctx.lineTo(tx - 6, ty + 7);
        ctx.lineTo(tx + 6, ty + 7); ctx.lineTo(tx + 6, ty);
        ctx.stroke();
      }
      // angry red eye on the nose
      ctx.beginPath(); ctx.arc(cx + 0.60 * s * face, cy - 0.62 * s, 0.18 * s, 0, 7);
      ctx.fillStyle = '#ff2e1f'; ctx.fill();
      ctx.strokeStyle = '#7a1000'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 0.60 * s * face, cy - 0.62 * s, 0.08 * s, 0, 7);
      ctx.fillStyle = '#3a1408'; ctx.fill();
      break;
    }
  }
  // Fold creases across the body — it is paper, after all.
  ctx.strokeStyle = 'rgba(58,44,28,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 0.55 * s * face, cy + 0.55 * s);
  ctx.lineTo(cx + 0.1 * s * face, cy - 0.35 * s);
  ctx.lineTo(cx + 0.6 * s * face, cy + 0.45 * s);
  ctx.stroke();
  ctx.restore();
}

function drawTerrain(ctx, tile, x, y, t) {
  const px = BOARD_X + x * TILE_PX, py = BOARD_Y + y * TILE_PX;
  const checker = (x + y) % 2 === 0;
  ctx.fillStyle = checker ? '#fffaf0' : '#f3dfba';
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
    // A spilled-ink puddle: deep violet, flat, irregular splat edge with
    // droplets — terrain, never a creature or a grey cloud.
    const seed = x * 7 + y * 13;
    const blob = (bx, by, rx, ry, wob) => {
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const r = 1 + wob * Math.sin(seed + i * 2.7) + wob * 0.6 * Math.cos(seed * 2 + i * 4.1);
        const vx = bx + Math.cos(ang) * rx * r, vy = by + Math.sin(ang) * ry * r;
        if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath(); ctx.fill();
    };
    ctx.fillStyle = 'rgba(43,32,110,0.82)';
    blob(cx, cy + 4, 36, 25, 0.16);
    ctx.fillStyle = 'rgba(24,17,72,0.88)';
    blob(cx - 4, cy + 2, 25, 16, 0.20);
    ctx.fillStyle = 'rgba(43,32,110,0.85)';
    for (const [dx, dy, dr] of [[-32, -18, 4.5], [30, -22, 3.5], [34, 16, 5], [-30, 22, 3], [8, -30, 3]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, dr, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(190,200,255,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 20, cy - 6);
    ctx.quadraticCurveTo(cx - 6, cy - 13, cx + 10, cy - 8); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = `bold 12px ${DISPLAY}`; ctx.textAlign = 'center';
    ctx.fillText('INK', cx, cy + 24);
  } else if (tile === TILE.GAP) {
    ctx.fillStyle = '#4a3421'; ctx.fillRect(px, py, TILE_PX, TILE_PX);
    ctx.fillStyle = '#3a2817';
    for (let i = 0; i < 3; i++) ctx.fillRect(px, py + 12 + i * 26, TILE_PX, 3);
  } else if (tile === TILE.RULER) {
    // A school ruler laid over the gap: saturated yellow, centimetre ticks
    // AND numbers, heavy cast shadow — readable at a glance, tint or not.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(px + 4, py + 26, TILE_PX, TILE_PX - 30);
    ctx.fillStyle = '#f5b301'; ctx.fillRect(px, py + 10, TILE_PX, TILE_PX - 20);
    ctx.fillStyle = '#ffd23e'; ctx.fillRect(px, py + 10, TILE_PX, 8);
    ctx.fillStyle = '#c98a00'; ctx.fillRect(px, py + TILE_PX - 18, TILE_PX, 8);
    ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 3;
    ctx.strokeRect(px + 1.5, py + 11.5, TILE_PX - 3, TILE_PX - 23);
    ctx.fillStyle = '#5c3f00';
    for (let i = 1; i < 6; i++) ctx.fillRect(px + i * 12, py + 10, 3, i % 2 ? 11 : 18);
    for (let i = 1; i < 6; i++) ctx.fillRect(px + i * 12, py + TILE_PX - 10 - (i % 2 ? 9 : 14), 3, i % 2 ? 9 : 14);
    ctx.font = `bold 15px ${DISPLAY}`; ctx.textAlign = 'center';
    ctx.fillStyle = '#5c3f00';
    ctx.fillText(String(x * 2 + y + 3), cx, cy + 6);
  } else if (tile === TILE.CUP) {
    // Terracotta obstacle with a heavy shadow — never teal, which is the
    // friendly ring colour.
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath(); ctx.ellipse(cx + 4, cy + 28, 32, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b5524a';
    ctx.beginPath(); ctx.ellipse(cx, cy, 30, 30, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7c352f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy, 30, 30, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#6e421c';
    ctx.beginPath(); ctx.ellipse(cx, cy, 22, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a9743a';
    ctx.beginPath(); ctx.ellipse(cx - 6, cy - 5, 10, 6, -0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b5524a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx + 34, cy, 12, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = '#7c352f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + 34, cy, 16, -1.1, 1.1); ctx.stroke();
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
  // Washi-tape corners + a coral margin rule: the board is a sheet of
  // craft paper taped to the desk, not a plain grid.
  ctx.fillStyle = 'rgba(255,107,87,0.85)';
  ctx.save(); ctx.translate(BOARD_X - 6, BOARD_Y - 10); ctx.rotate(-0.6);
  ctx.fillRect(-34, -9, 68, 18); ctx.restore();
  ctx.fillStyle = 'rgba(0,168,150,0.85)';
  ctx.save(); ctx.translate(BOARD_X + W * TILE_PX + 4, BOARD_Y - 10); ctx.rotate(0.6);
  ctx.fillRect(-34, -9, 68, 18); ctx.restore();
  ctx.fillStyle = 'rgba(255,107,87,0.55)';
  ctx.fillRect(BOARD_X - 18, BOARD_Y + H * TILE_PX + 8, W * TILE_PX + 28, 6);

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) drawTerrain(ctx, state.grid[y][x], x, y, view.t);

  // Move range: almost no fill — a bold outline on the outer edge of the
  // reachable area plus a corner dot per tile. Units, ink and the ruler
  // bridge stay fully readable underneath.
  if (view.reach) {
    ctx.fillStyle = 'rgba(20,160,150,0.05)';
    for (const k of view.reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillRect(BOARD_X + x * TILE_PX, BOARD_Y + y * TILE_PX, TILE_PX, TILE_PX);
    }
    ctx.fillStyle = 'rgba(8,105,100,0.55)';
    for (const k of view.reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      ctx.beginPath();
      ctx.arc(BOARD_X + x * TILE_PX + TILE_PX / 2, BOARD_Y + y * TILE_PX + TILE_PX / 2, 3, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(8,105,100,0.80)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const k of view.reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      const px = BOARD_X + x * TILE_PX, py = BOARD_Y + y * TILE_PX;
      if (!view.reach.has(`${x},${y - 1}`)) { ctx.moveTo(px, py + 2); ctx.lineTo(px + TILE_PX, py + 2); }
      if (!view.reach.has(`${x},${y + 1}`)) { ctx.moveTo(px, py + TILE_PX - 2); ctx.lineTo(px + TILE_PX, py + TILE_PX - 2); }
      if (!view.reach.has(`${x - 1},${y}`)) { ctx.moveTo(px + 2, py); ctx.lineTo(px + 2, py + TILE_PX); }
      if (!view.reach.has(`${x + 1},${y}`)) { ctx.moveTo(px + TILE_PX - 2, py); ctx.lineTo(px + TILE_PX - 2, py + TILE_PX); }
    }
    ctx.stroke();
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
  // Golem slam telegraph: red wash, thick outer border around the whole
  // marked block, and a hazard badge — drawn before units so HP bars (drawn
  // last) always sit on top of it.
  if (view.telegraph && view.telegraph.length) {
    const marked = new Set(view.telegraph);
    ctx.fillStyle = 'rgba(215,30,30,0.34)';
    for (const k of marked) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillRect(BOARD_X + x * TILE_PX, BOARD_Y + y * TILE_PX, TILE_PX, TILE_PX);
    }
    // Hazard hatching so the danger zone reads even in a tiny thumbnail.
    ctx.save();
    ctx.beginPath();
    for (const k of marked) {
      const [x, y] = k.split(',').map(Number);
      ctx.rect(BOARD_X + x * TILE_PX, BOARD_Y + y * TILE_PX, TILE_PX, TILE_PX);
    }
    ctx.clip();
    ctx.strokeStyle = 'rgba(160,10,10,0.45)'; ctx.lineWidth = 7;
    const txs = [...marked].map(k => +k.split(',')[0]), tys = [...marked].map(k => +k.split(',')[1]);
    const x0 = BOARD_X + Math.min(...txs) * TILE_PX, x1 = BOARD_X + (Math.max(...txs) + 1) * TILE_PX;
    const y0 = BOARD_Y + Math.min(...tys) * TILE_PX, y1 = BOARD_Y + (Math.max(...tys) + 1) * TILE_PX;
    ctx.beginPath();
    for (let d = -((y1 - y0)); d < (x1 - x0); d += 34) {
      ctx.moveTo(x0 + d, y1); ctx.lineTo(x0 + d + (y1 - y0), y0);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    for (const k of marked) {
      const [x, y] = k.split(',').map(Number);
      const px = BOARD_X + x * TILE_PX, py = BOARD_Y + y * TILE_PX;
      if (!marked.has(`${x},${y - 1}`)) { ctx.moveTo(px, py + 3); ctx.lineTo(px + TILE_PX, py + 3); }
      if (!marked.has(`${x},${y + 1}`)) { ctx.moveTo(px, py + TILE_PX - 3); ctx.lineTo(px + TILE_PX, py + TILE_PX - 3); }
      if (!marked.has(`${x - 1},${y}`)) { ctx.moveTo(px + 3, py); ctx.lineTo(px + 3, py + TILE_PX); }
      if (!marked.has(`${x + 1},${y}`)) { ctx.moveTo(px + TILE_PX - 3, py); ctx.lineTo(px + TILE_PX - 3, py + TILE_PX); }
    }
    ctx.stroke();
    // hazard badge at the block's top-left corner
    const xs = [...marked].map(k => +k.split(',')[0]), ys = [...marked].map(k => +k.split(',')[1]);
    const hx = BOARD_X + Math.min(...xs) * TILE_PX + 22, hy = BOARD_Y + Math.min(...ys) * TILE_PX + 22;
    poly(ctx, [[hx, hy - 19], [hx + 19, hy + 15], [hx - 19, hy + 15]], '#ffd23e');
    ctx.fillStyle = '#7a1000'; ctx.font = `bold 24px ${DISPLAY}`; ctx.textAlign = 'center';
    ctx.fillText('!', hx, hy + 11);
    // SLAM! banner across the top of the marked block.
    const cxm = BOARD_X + Math.min(...xs) * TILE_PX + 82;
    const lym = BOARD_Y + Math.min(...ys) * TILE_PX - 14;
    ctx.fillStyle = 'rgba(90,0,0,0.92)';
    ctx.fillRect(cxm - 82, lym - 24, 164, 32);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2.5;
    ctx.strokeRect(cxm - 82, lym - 24, 164, 32);
    ctx.font = `bold 23px ${DISPLAY}`;
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('⚠ SLAM!', cxm, lym);
  }

  // Flank arrow: from attacker to defender when the forecast is a flank.
  if (view.forecastArrow) {
    const a = tileCenter(view.forecastArrow.from.x, view.forecastArrow.from.y);
    const b = tileCenter(view.forecastArrow.to.x, view.forecastArrow.to.y);
    const mx = (a.px + b.px) / 2, my = Math.min(a.py, b.py) - 88;
    ctx.strokeStyle = '#ff8a00'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.px, a.py - 40);
    ctx.quadraticCurveTo(mx, my, b.px, b.py - 46); ctx.stroke();
    poly(ctx, [[b.px - 14, b.py - 62], [b.px + 14, b.py - 62], [b.px, b.py - 40]], '#ff8a00');
    ctx.font = `bold 19px ${DISPLAY}`; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(58,30,0,0.95)';
    ctx.strokeText('FLANK +4', mx, my + 2);
    ctx.fillStyle = '#ffd23e'; ctx.fillText('FLANK +4', mx, my + 2);
  }

  // Units, back row first. HP bars are a separate final pass (below) so a
  // bar can never be covered by — or mistaken for — a neighbouring sprite.
  const sorted = [...state.units].filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  const placed = [];
  for (const u of sorted) {
    const anim = view.anims.get(u.id);
    const pos = anim ? animPos(anim, view.t) : tileCenter(u.x, u.y);
    const bob = u.fly ? Math.sin(view.t / 320 + u.id) * 4 : 0;
    placed.push({ u, pos, bob });
    // team ring + shadow; heroes get a white halo so they pop off the paper
    if (u === view.active) {
      ctx.fillStyle = 'rgba(255,210,62,0.38)';
      ctx.beginPath(); ctx.arc(pos.px, pos.py - 8, 40, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(pos.px, pos.py - 8, 40, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(pos.px, pos.py + 24, 28, 8, 0, 0, 7); ctx.fill();
    if (u.side === 'hero') {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(pos.px, pos.py + 24, 30, 11, 0, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = u.side === 'hero' ? '#0b7a7c' : '#d64541';
    ctx.lineWidth = u === view.active ? 5.5 : 4;
    ctx.beginPath(); ctx.ellipse(pos.px, pos.py + 24, 30, 11, 0, 0, 7); ctx.stroke();
    const scale = u.boss ? 68 : (u.side === 'hero' ? 35 : 31); // boss ~1.8 tiles, heroes pop
    drawFold(ctx, u, pos.px, pos.py - 12 + bob, scale, u.side === 'hero' ? 1 : -1);
    if (u === view.active) {
      const bounce = Math.abs(Math.sin(view.t / 240)) * 7;
      const ay = pos.py - 46 + bob - bounce;
      poly(ctx, [[pos.px - 11, ay - 13], [pos.px + 11, ay - 13], [pos.px, ay]], '#f2b705');
    }
  }
  // HP bars: inside each unit's OWN tile at its bottom edge, drawn after
  // every sprite. Frame colour = side (teal friend, red foe), numbers 13px.
  for (const { u, pos } of placed) {
    const bw = 58, bh = 16;
    const bx = Math.max(BOARD_X + 2, Math.min(BOARD_X + W * TILE_PX - bw - 2, pos.px - bw / 2));
    const by = Math.min(BOARD_Y + H * TILE_PX - bh - 2, pos.py + 19);
    ctx.fillStyle = 'rgba(24,19,13,0.92)';
    ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.strokeStyle = u.side === 'hero' ? '#14b8a6' : '#ef4444';
    ctx.lineWidth = 2.5; ctx.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = u.side === 'hero' ? '#37c978' : '#e4572e';
    ctx.fillRect(bx, by, bw * Math.max(0, u.hp / u.maxHp), bh);
    ctx.fillStyle = '#fff'; ctx.font = `bold 14px ${DISPLAY}`; ctx.textAlign = 'center';
    ctx.fillText(`${u.hp}/${u.maxHp}`, bx + bw / 2, by + 13.5);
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
  ctx.fillStyle = '#f7ecd7'; ctx.font = `bold 23px ${DISPLAY}`; ctx.textAlign = 'left';
  ctx.fillText('PAPERFOLD TACTICS', 24, 30);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#d9c9a8';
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
  const heroes = state.units.filter(u => u.side === 'hero' && u.hp > 0).length;
  const foes = state.units.filter(u => u.side === 'foe' && u.hp > 0).length;
  const boss = state.units.find(u => u.boss && u.hp > 0);
  if (boss) {
    // Boss bar lives in the header, clear of the turn-order ribbon and board.
    const bx = 928, bw = 328;
    ctx.fillStyle = '#fff'; ctx.font = `bold 16px ${DISPLAY}`; ctx.textAlign = 'left';
    ctx.fillText(`★ ${boss.name.toUpperCase()}`, bx, 20);
    ctx.textAlign = 'right';
    ctx.fillText(`${boss.hp}/${boss.maxHp} HP`, bx + bw, 20);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx - 2, 26, bw + 4, 18);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.strokeRect(bx - 2, 26, bw + 4, 18);
    ctx.fillStyle = '#ff3b30';
    ctx.fillRect(bx, 28, bw * Math.max(0, boss.hp / boss.maxHp), 14);
    ctx.font = 'bold 13px Georgia, serif'; ctx.fillStyle = '#d9c9a8'; ctx.textAlign = 'right';
    ctx.fillText(`Folds standing: ${heroes}   ·   Pests left: ${foes}`, 1256, 60);
  } else {
    ctx.fillStyle = '#f7ecd7'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(state.objective, 1256, 30);
    ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#d9c9a8';
    ctx.fillText(`Folds standing: ${heroes}   ·   Pests left: ${foes}`, 1256, 53);
  }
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
    line(TERRAIN[tile].blurb, 'italic 15px Georgia, serif', '#5c4a33', 32);
  }
  if (view.forecast) {
    const f = view.forecast;
    const ko = f.defenderHp !== undefined && f.dmg >= f.defenderHp;
    ctx.fillStyle = '#3a2c1c'; ctx.fillRect(x + 14, y - 6, w - 28, 150);
    ctx.strokeStyle = ko ? '#ef4444' : '#f2b705'; ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y - 6, w - 28, 150);
    ctx.fillStyle = '#f2b705'; ctx.font = `bold 18px ${DISPLAY}`; ctx.textAlign = 'left';
    ctx.fillText('⚔ DAMAGE FORECAST', x + 28, y + 20);
    ctx.fillStyle = '#fdf6ec'; ctx.font = '16px Georgia, serif';
    ctx.fillText(`${f.attackerName} → ${f.defenderName}`, x + 28, y + 46);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`${f.dmg} damage   ·   ${f.hit}% hit`, x + 28, y + 74);
    // The consequence, big: does this kill?
    if (f.defenderHp !== undefined) {
      const left = Math.max(0, f.defenderHp - f.dmg);
      ctx.font = `bold 34px ${DISPLAY}`;
      ctx.fillStyle = ko ? '#ff5a4e' : '#ffd23e';
      ctx.fillText(ko ? `HP ${f.defenderHp} → 0   KO!` : `HP ${f.defenderHp} → ${left}`, x + 28, y + 112);
    }
    ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#d9c9a8';
    const notes = [];
    if (f.cover) notes.push(`cover ${f.cover}%`);
    if (f.behind) notes.push('flank +4');
    if (f.guarded) notes.push('shell-guarded: halved');
    if (f.counter) notes.push(`counter ${f.counter}`);
    ctx.fillText(notes.length ? notes.join('  ·  ') : 'clean shot, no counter', x + 28, y + 136);
    y += 164;
  }
  if (!view.forecast) {
    line('HOW TO PLAY', 'bold 14px Georgia, serif', '#b5524a', 22);
    line('Click an outlined tile to move, then click a', '15px Georgia, serif', '#5c4a33', 21);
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
  y = Math.max(y + 6, 548);
  ctx.fillStyle = '#8a6d3f'; ctx.font = `bold 14px ${DISPLAY}`; ctx.textAlign = 'left';
  ctx.fillText('BATTLE LOG', x + 22, y); y += 23;
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#5c4a33';
  for (const entry of state.log.slice(-4)) { ctx.fillText(entry, x + 22, y); y += 22; }
}

// Victory/defeat banner. On a win it stages the moment: the five folds in a
// row, the golem folded flat beneath them, and the run's stats — no emoji
// trophy, the crane IS the trophy.
export function drawBanner(ctx, banner, state) {
  const { title, sub, color = '#0f8b8d' } = banner;
  const victory = title.includes('DESK SAVED') || title.includes('MAP CLEAR');
  ctx.fillStyle = 'rgba(30,20,12,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  if (victory) {
    // Deterministic paper confetti — folded scraps in hero colours.
    const cols = ['#ff6b57', '#00a896', '#ffd23e', '#2f7fe0', '#9b3dff', '#2fb52e'];
    for (let i = 0; i < 90; i++) {
      const px = (i * 137 + 53) % 1280, py = (i * 211 + 31) % 720, r = 5 + (i % 4) * 3;
      ctx.save(); ctx.translate(px, py); ctx.rotate(i * 0.7);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(-r, r); ctx.lineTo(0, -r); ctx.lineTo(r, r); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  const bx = 240, by = victory ? 168 : 250, bw = 800, bh = victory ? 384 : 210;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(bx + 10, by + 12, bw, bh);
  ctx.fillStyle = '#fdf6ec'; ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.strokeRect(bx, by, bw, bh);
  ctx.textAlign = 'center';
  if (victory && state) {
    const heroes = state.units.filter(u => u.side === 'hero');
    // folded-crane trophy above the title
    const crane = heroes.find(u => u.kind === 'crane') || heroes[0];
    if (crane) drawFold(ctx, crane, 640, by + 58, 44, 1);
    ctx.fillStyle = color; ctx.font = `bold 62px ${DISPLAY}`;
    ctx.fillText(title, 640, by + 152);
    ctx.fillStyle = '#3a2c1c'; ctx.font = '20px Georgia, serif';
    ctx.fillText(sub, 640, by + 188);
    // the five folds take a bow
    heroes.forEach((u, i) => {
      const hx = 640 + (i - 2) * 118;
      ctx.strokeStyle = u.hp > 0 ? '#0f8b8d' : '#b8a888'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(hx, by + 292, 40, 12, 0, 0, 7); ctx.stroke();
      ctx.globalAlpha = u.hp > 0 ? 1 : 0.45;
      drawFold(ctx, u, hx, by + 256, 38, 1);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#5c4a33'; ctx.font = `bold 15px ${DISPLAY}`;
      ctx.fillText(u.hp > 0 ? `${u.hp}/${u.maxHp}` : 'crumpled', hx, by + 322);
    });
    // golem, folded flat
    const golem = state.units.find(u => u.boss);
    if (golem && title.includes('DESK SAVED')) {
      ctx.save();
      ctx.translate(640, by + 340); ctx.scale(1.9, 0.30); ctx.translate(-640, -(by + 340));
      drawFold(ctx, golem, 640, by + 340, 36, -1);
      ctx.restore();
    }
    if (banner.stats) {
      ctx.fillStyle = '#8a6d3f'; ctx.font = `bold 16px ${DISPLAY}`;
      ctx.fillText(banner.stats, 640, by + bh - 16);
    }
  } else {
    ctx.fillStyle = color; ctx.font = `bold 52px ${DISPLAY}`;
    ctx.fillText(title, 640, by + 90);
    ctx.fillStyle = '#3a2c1c'; ctx.font = '21px Georgia, serif';
    ctx.fillText(sub, 640, by + 142);
    ctx.font = 'bold 17px Georgia, serif'; ctx.fillStyle = '#b5524a';
    ctx.fillText('Click or press Enter to continue', 640, by + 182);
  }
}
