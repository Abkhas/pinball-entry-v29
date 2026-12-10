// The dough ball: position, velocity, a 3-segment curved trail and a shadow
// offset, so the ball reads as moving with weight in every still.
import { BALL_RADIUS } from './config.js';

export function createBall(x, y) {
  return {
    x, y, vx: 0, vy: 0, r: BALL_RADIUS,
    trail: [], // {x, y, age}
    riding: null, // {ramp, t} while on a guided rail ride
    rideCooldown: 0, // no re-entry for 0.6 s after a ride ends
    inLane: false,
    cooldown: 0,
    slingCooldown: 0,
    targetGuard: 0,
    scoredSinceFlip: false,
    lastFlipAt: 0,
  };
}

export function pushTrail(ball) {
  ball.trail.unshift({ x: ball.x, y: ball.y });
  if (ball.trail.length > 14) ball.trail.length = 14;
}

export function trailPoints(ball) {
  // 3 ghost segments along the curved path, fading with age.
  const pts = [];
  for (let i = 2; i < ball.trail.length; i += 4) {
    pts.push({ x: ball.trail[i].x, y: ball.trail[i].y, alpha: 0.45 - i * 0.025 });
  }
  return pts.slice(0, 3);
}
