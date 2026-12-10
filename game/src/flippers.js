// Flippers: swept capsules with a fast snap. The flipper is a rotating
// segment; on contact the ball takes the flipper's surface velocity, so a
// snapped flipper throws the ball instead of teleporting it.
import {
  BALL_RADIUS,
  FLIPPER_LEN,
  FLIPPER_POWER,
  FLIPPER_REST,
  FLIPPER_RETURN_S,
  FLIPPER_SNAP_S,
  FLIPPER_UP,
} from './config.js';
import { closestOnSegment } from './vec.js';

export function createFlipper(side, pivotX, pivotY) {
  return {
    side, // 'left' | 'right'
    px: pivotX, py: pivotY,
    len: FLIPPER_LEN,
    angle: side === 'left' ? FLIPPER_REST : Math.PI - FLIPPER_REST,
    target: side === 'left' ? FLIPPER_REST : Math.PI - FLIPPER_REST,
    omega: 0, // rad/s, for the surface-velocity kick
    held: false,
  };
}

export function flipperRestAngle(side) {
  return side === 'left' ? FLIPPER_REST : Math.PI - FLIPPER_REST;
}

export function flipperUpAngle(side) {
  return side === 'left' ? FLIPPER_UP : Math.PI - FLIPPER_UP;
}

export function snap(flipper) {
  flipper.target = flipperUpAngle(flipper.side);
  flipper.held = true;
}

export function release(flipper) {
  flipper.target = flipperRestAngle(flipper.side);
  flipper.held = false;
}

export function flipperTip(flipper) {
  return {
    x: flipper.px + Math.cos(flipper.angle) * flipper.len,
    y: flipper.py + Math.sin(flipper.angle) * flipper.len,
  };
}

export function updateFlipper(flipper, dt) {
  const speed = flipper.target !== flipperRestAngle(flipper.side)
    ? (Math.abs(flipperUpAngle(flipper.side) - flipperRestAngle(flipper.side)) / FLIPPER_SNAP_S)
    : (Math.abs(flipperUpAngle(flipper.side) - flipperRestAngle(flipper.side)) / FLIPPER_RETURN_S);
  const prev = flipper.angle;
  const diff = flipper.target - flipper.angle;
  const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
  flipper.angle += step;
  flipper.omega = step / Math.max(dt, 1e-6);
  if (flipper.held && flipper.angle === flipperUpAngle(flipper.side)) flipper.omega = 0;
  return prev;
}

// Swept-capsule collision: ball vs the flipper segment, with the flipper's
// surface velocity added at the contact point.
export function collideFlipper(ball, flipper) {
  const tip = flipperTip(flipper);
  const c = closestOnSegment(ball.x, ball.y, flipper.px, flipper.py, tip.x, tip.y);
  const dx = ball.x - c.x;
  const dy = ball.y - c.y;
  const d = Math.hypot(dx, dy);
  const min = BALL_RADIUS + 11;
  if (d >= min || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  ball.x = c.x + nx * min;
  ball.y = c.y + ny * min;
  // Surface velocity at the contact point: omega x r from the pivot.
  const rx = c.x - flipper.px;
  const ry = c.y - flipper.py;
  const svx = -flipper.omega * ry;
  const svy = flipper.omega * rx;
  const rvx = ball.vx - svx;
  const rvy = ball.vy - svy;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    ball.vx -= 1.55 * vn * nx;
    ball.vy -= 1.55 * vn * ny;
    // A snapping flipper throws the ball; a resting one just cradles it.
    if (Math.abs(flipper.omega) > 4) {
      ball.vx += svx * 0.55;
      ball.vy += svy * 0.55;
    }
  }
  return true;
}
