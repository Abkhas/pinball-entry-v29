// The table itself: cream felt, the brick oven dome, conveyor dough lanes,
// the drain trough and the apron. Drawn first; everything else sits on it.
import { CANVAS_H, CANVAS_W, FIELD_BOTTOM, FIELD_LEFT, FIELD_RIGHT, FIELD_TOP, LANE_LEFT, LANE_RIGHT } from './config.js';
import { PALETTE } from './palette.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function drawTable(ctx, world) {
  const W = CANVAS_W;
  const H = CANVAS_H;
  // Cabinet surround.
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, 0, 8, H);
  ctx.fillRect(W - 8, 0, 8, H);
  // Playfield felt: warm cream with a soft vertical gradient.
  const g = ctx.createLinearGradient(0, FIELD_TOP, 0, FIELD_BOTTOM);
  g.addColorStop(0, '#fff6dd');
  g.addColorStop(0.55, '#ffe9bd');
  g.addColorStop(1, '#f7dca6');
  ctx.fillStyle = g;
  ctx.fillRect(FIELD_LEFT, FIELD_TOP, FIELD_RIGHT - FIELD_LEFT, FIELD_BOTTOM - FIELD_TOP);
  // Flour dusting: deterministic speckles so the felt never reads empty.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 260; i++) {
    const x = 30 + ((i * 137.5) % 820);
    const y = 90 + ((i * 211.3) % 1140);
    const r = 1 + ((i * 7) % 3);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawOvenDome(ctx, world);
  drawConveyorLanes(ctx);
  drawDrain(ctx);
  drawApron(ctx);
  drawWalls(ctx);
}

// The brick oven dome: the arch the ball orbits under, brick courses and a
// glowing mouth at the top centre.
function drawOvenDome(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(448, 504, 432, Math.PI, 2 * Math.PI);
  ctx.lineTo(880, 504);
  ctx.lineTo(16, 504);
  ctx.closePath();
  const g = ctx.createRadialGradient(448, 240, 40, 448, 300, 460);
  g.addColorStop(0, '#ffdf8a');
  g.addColorStop(0.5, '#f7c65e');
  g.addColorStop(1, '#e8a83e');
  ctx.fillStyle = g;
  ctx.fill();
  // Brick courses following the dome.
  ctx.strokeStyle = 'rgba(138,90,43,0.45)';
  ctx.lineWidth = 3;
  for (let r = 400; r <= 432; r += 16) {
    ctx.beginPath();
    ctx.arc(448, 504, r, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  for (let a = 0; a < 12; a++) {
    const ang = Math.PI + (a / 11) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(448 + Math.cos(ang) * 380, 504 + Math.sin(ang) * 380);
    ctx.lineTo(448 + Math.cos(ang) * 432, 504 + Math.sin(ang) * 432);
    ctx.stroke();
  }
  // The oven mouth: a dark arched opening with fire glow.
  ctx.beginPath();
  ctx.moveTo(380, 330);
  ctx.lineTo(380, 220);
  ctx.quadraticCurveTo(440, 130, 500, 220);
  ctx.lineTo(500, 330);
  ctx.closePath();
  const fire = ctx.createLinearGradient(0, 130, 0, 330);
  fire.addColorStop(0, '#ff9d00');
  fire.addColorStop(0.6, '#c0392b');
  fire.addColorStop(1, '#5f1d12');
  ctx.fillStyle = fire;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#8a5a2b';
  ctx.stroke();
  ctx.restore();
}

// Dough lanes run like conveyor belts down the field: chevron guides on the
// left orbit lane and the plunger lane.
function drawConveyorLanes(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(138,90,43,0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(83, 540);
  ctx.lineTo(83, 960);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(846, 560);
  ctx.lineTo(846, 1200);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(138,90,43,0.5)';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOUGH LANE', 83, 560);
  ctx.save();
  ctx.translate(846, 900);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('PLUNGER', 0, 0);
  ctx.restore();
  ctx.restore();
}

function drawDrain(ctx) {
  // The drain trough: dark, open, between the flippers.
  ctx.fillStyle = '#3a2415';
  rr(ctx, 380, 1224, 120, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 440, 1250);
}

function drawApron(ctx) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(FIELD_LEFT, 1264, FIELD_RIGHT - FIELD_LEFT, 8);
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S U G A R W O R K S', 180, 1256);
}

function drawWalls(ctx) {
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(FIELD_LEFT, 504);
  ctx.lineTo(FIELD_LEFT, 1264);
  ctx.moveTo(LANE_LEFT, 504);
  ctx.lineTo(LANE_LEFT, 1272);
  ctx.moveTo(LANE_RIGHT, 504);
  ctx.lineTo(LANE_RIGHT, 1272);
  ctx.stroke();
}
