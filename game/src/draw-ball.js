// The dough ball: a glowing white sugar pearl, the brightest object on the
// table, with a 3-segment curved trail and a shadow displaced down-right.
import { trailPoints } from './ball.js';
import { circle } from './draw-table.js';

export function drawBall(ctx, ball) {
  // Shadow, displaced down-right.
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,21,0.3)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 5, ball.y + 7, ball.r * 0.95, ball.r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Trail: three fading ghosts along the curved path.
  for (const t of trailPoints(ball)) {
    circle(ctx, t.x, t.y, ball.r * 0.85);
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0.05, t.alpha)})`;
    ctx.fill();
  }
  // Glow halo, then the pearl itself.
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 26;
  circle(ctx, ball.x, ball.y, ball.r);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d9b878';
  ctx.stroke();
  // Sugar sparkle + highlight: the ball reads as dough, not a flat disc.
  circle(ctx, ball.x - 5, ball.y - 6, 4.5);
  ctx.fillStyle = 'rgba(255,243,214,0.95)';
  ctx.fill();
  ctx.fillStyle = 'rgba(230,57,115,0.55)';
  circle(ctx, ball.x + 5, ball.y + 4, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(245,166,35,0.6)';
  circle(ctx, ball.x - 2, ball.y + 6, 1.8);
  ctx.fill();
  ctx.restore();
}
