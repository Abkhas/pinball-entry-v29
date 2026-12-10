// Fixed-timestep sim: gravity, circle-vs-segment walls, circle-vs-arc dome,
// restitution, speed cap. Substeps of 1/240 s so a fast ball never tunnels.
import {
  BALL_RADIUS,
  FIELD_BOTTOM,
  GRAVITY,
  MAX_SPEED,
  RESTITUTION,
  SUBSTEPS,
  WALL_RESTITUTION,
} from './config.js';
import { clamp, closestOnSegment } from './vec.js';

export function createPhysics() {
  return { accumulator: 0 };
}

function collideSegment(ball, s) {
  const c = closestOnSegment(ball.x, ball.y, s.x1, s.y1, s.x2, s.y2);
  const dx = ball.x - c.x;
  const dy = ball.y - c.y;
  const d = Math.hypot(dx, dy);
  if (d >= BALL_RADIUS || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  ball.x = c.x + nx * BALL_RADIUS;
  ball.y = c.y + ny * BALL_RADIUS;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const rest = s.rest ?? WALL_RESTITUTION;
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
  }
  return true;
}

// Circle arc wall the ball stays inside (the dome): push the ball back in.
function collideArcInside(ball, a) {
  const dx = ball.x - a.cx;
  const dy = ball.y - a.cy;
  const d = Math.hypot(dx, dy);
  if (d === 0) return false;
  const ang = Math.atan2(dy, dx);
  if (!angleIn(ang, a.a0, a.sweep)) return false;
  const maxD = a.r - BALL_RADIUS;
  if (d <= maxD) return false;
  const nx = dx / d;
  const ny = dy / d;
  ball.x = a.cx + nx * maxD;
  ball.y = a.cy + ny * maxD;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn > 0) {
    ball.vx -= (1 + WALL_RESTITUTION) * vn * nx;
    ball.vy -= (1 + WALL_RESTITUTION) * vn * ny;
  }
  return true;
}

function angleIn(ang, a0, sweep) {
  const norm = (v) => {
    while (v < 0) v += 2 * Math.PI;
    while (v >= 2 * Math.PI) v -= 2 * Math.PI;
    return v;
  };
  const d = norm(ang - a0);
  return sweep >= 0 ? d <= sweep : d >= 2 * Math.PI + sweep;
}

function collideCircle(ball, c, kick) {
  const dx = ball.x - c.x;
  const dy = ball.y - c.y;
  const d = Math.hypot(dx, dy);
  const min = BALL_RADIUS + c.r;
  if (d >= min || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  ball.x = c.x + nx * min;
  ball.y = c.y + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + RESTITUTION) * vn * nx;
    ball.vy -= (1 + RESTITUTION) * vn * ny;
  }
  if (kick) {
    ball.vx += nx * kick;
    ball.vy += ny * kick;
  }
  return true;
}

export function stepBall(ball, dt, geo, onEvent) {
  ball.vy += GRAVITY * dt;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) {
    ball.vx *= MAX_SPEED / sp;
    ball.vy *= MAX_SPEED / sp;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  for (const s of geo.walls) collideSegment(ball, s);
  for (const a of geo.arcs) collideArcInside(ball, a);
  for (const b of geo.bumpers) {
    if (ball.cooldown <= 0 && collideCircle(ball, b, b.kick)) {
      ball.cooldown = 0.09;
      onEvent({ type: 'bumper', id: b.id, x: b.x, y: b.y });
    }
  }
  for (const s of geo.slings) {
    if (ball.slingCooldown <= 0) {
      // The kick fires along the face's OUTWARD normal — the direction
      // from the face to the ball — never through the face into the body.
      // The old fixed normal pointed into the body on the left sling, so
      // the kick drove the ball through the face; the next collision then
      // resolved it to the wrong side and it wedged inside the body at
      // (315,1111). Kicking toward the ball keeps it outside, always.
      const c = closestOnSegment(ball.x, ball.y, s.x1, s.y1, s.x2, s.y2);
      const dx = ball.x - c.x;
      const dy = ball.y - c.y;
      const d = Math.hypot(dx, dy);
      if (d < BALL_RADIUS && d > 0) {
        const nx = dx / d;
        const ny = dy / d;
        ball.x = c.x + nx * BALL_RADIUS;
        ball.y = c.y + ny * BALL_RADIUS;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= (1 + WALL_RESTITUTION) * vn * nx;
          ball.vy -= (1 + WALL_RESTITUTION) * vn * ny;
        }
        ball.vx += nx * s.kick;
        ball.vy += ny * s.kick * 0.4;
        ball.slingCooldown = 0.12;
        onEvent({ type: 'sling', side: s.side, x: ball.x, y: ball.y });
      }
    }
  }
  ball.cooldown = Math.max(0, (ball.cooldown || 0) - dt);
  ball.slingCooldown = Math.max(0, (ball.slingCooldown || 0) - dt);
  if (ball.y > FIELD_BOTTOM) ball.y = FIELD_BOTTOM;
}

export function stepWorld(world, dt, onEvent) {
  // Fixed 1/240 s steps, several per frame when the tab stutters.
  world.physics.accumulator += dt;
  const step = 1 / 240;
  let n = 0;
  while (world.physics.accumulator >= step && n < 12) {
    for (const ball of world.balls) {
      if (ball.riding) continue;
      stepBall(ball, step, world.geo, onEvent);
    }
    world.physics.accumulator -= step;
    n += 1;
  }
  if (n === 12) world.physics.accumulator = 0;
}

export function clampSpeed(ball) {
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) {
    ball.vx *= MAX_SPEED / sp;
    ball.vy *= MAX_SPEED / sp;
  }
  return ball;
}
