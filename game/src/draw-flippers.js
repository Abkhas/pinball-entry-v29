// The lower assembly: thick outlined flippers with a visible snap arc, and
// slingshots drawn as rounded 3D hardware with posts and a lamp glow — never
// flat wedges.
import { PALETTE } from './palette.js';
import { flipperTip } from './flippers.js';
import { circle, rr } from './draw-table.js';

export function drawFlippers(ctx, world) {
  drawSlingshots(ctx, world);
  for (const f of [world.flippers.left, world.flippers.right]) {
    drawFlipper(ctx, f);
  }
}

function drawFlipper(ctx, f) {
  const tip = flipperTip(f);
  ctx.save();
  // Snap arc: a swept ghost while the flipper is moving.
  if (Math.abs(f.omega) > 4) {
    ctx.strokeStyle = 'rgba(245,166,35,0.5)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(f.px, f.py, f.len * 0.85, Math.min(f.angle, f.angle - Math.sign(f.omega) * 0.35), Math.max(f.angle, f.angle - Math.sign(f.omega) * 0.35));
    ctx.stroke();
  }
  // Shadow under the flipper.
  ctx.strokeStyle = 'rgba(58,36,21,0.35)';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.px + 3, f.py + 5);
  ctx.lineTo(tip.x + 3, tip.y + 5);
  ctx.stroke();
  // Body: thick cream capsule with a crust outline and a pink rubber band.
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.px, f.py);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(f.px, f.py);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.jam;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(f.px, f.py);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  // Pivot bolt.
  circle(ctx, f.px, f.py, 9);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.stroke();
  ctx.restore();
}

function drawSlingshots(ctx, world) {
  const defs = [
    { pts: [[215, 990], [330, 1025], [330, 1130], [215, 1100]], side: 'left', lamp: [252, 1035] },
    { pts: [[665, 990], [550, 1025], [550, 1130], [665, 1100]], side: 'right', lamp: [628, 1035] },
  ];
  for (const d of defs) {
    const geo = world.geo.slings.find((s) => s.side === d.side);
    const flash = geo ? geo.flash : 0;
    ctx.save();
    if (flash > 0) {
      ctx.shadowColor = '#ffd34d';
      ctx.shadowBlur = 26 * flash;
    }
    // Rounded 3D body: cream face, crust edge, darker base offset.
    ctx.beginPath();
    d.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0] + 3, p[1] + 5) : ctx.lineTo(p[0] + 3, p[1] + 5)));
    ctx.closePath();
    ctx.fillStyle = '#c9a86a';
    ctx.fill();
    ctx.beginPath();
    d.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath();
    ctx.fillStyle = flash > 0 ? '#ffe9a8' : '#fff3d6';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = PALETTE.crustDark;
    ctx.stroke();
    // Posts at the corners.
    for (const p of d.pts) {
      circle(ctx, p[0], p[1], 7);
      ctx.fillStyle = PALETTE.gold;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = PALETTE.crustDark;
      ctx.stroke();
    }
    // Lamp glow on the face.
    circle(ctx, d.lamp[0], d.lamp[1], 9);
    ctx.fillStyle = flash > 0 ? '#ffffff' : '#f5c04a';
    ctx.fill();
    ctx.restore();
  }
}
