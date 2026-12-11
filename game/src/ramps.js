// Guided rail rides: when a ball enters a ramp mouth moving the right way it
// is captured onto a parametric path, rides it with state, and exits with a
// set velocity. A ride, not a sensor.
import { samplePath } from './vec.js';

export function startRide(ball, ramp, durationS, exitVx, exitVy) {
  ball.riding = { ramp, t: 0, duration: durationS, exitVx, exitVy };
  // Short enough that a ball leaving one ride can catch the next ride's
  // mouth (the orbit drops the ball on the knead rail's entry), long
  // enough that it cannot re-enter the ride it just left.
  ball.rideCooldown = 0.15;
}

export function updateRide(ball, dt) {
  const ride = ball.riding;
  if (!ride) return false;
  ride.t += dt / ride.duration;
  if (ride.t >= 1) {
    ball.riding = null;
    ball.vx = ride.exitVx;
    ball.vy = ride.exitVy;
    return 'done';
  }
  const p = samplePath(ride.ramp.path, ride.t);
  // Velocity along the path, for the trail.
  const p2 = samplePath(ride.ramp.path, Math.min(ride.t + 0.02, 1));
  ball.vx = (p2.x - p.x) * 50;
  ball.vy = (p2.y - p.y) * 50;
  ball.x = p.x;
  ball.y = p.y;
  return 'riding';
}

export function inZone(ball, zone) {
  if (zone.r !== undefined) {
    return Math.hypot(ball.x - zone.x, ball.y - zone.y) < zone.r;
  }
  return (
    ball.x > zone.x - zone.w / 2 && ball.x < zone.x + zone.w / 2 &&
    ball.y > zone.y - zone.h / 2 && ball.y < zone.y + zone.h / 2
  );
}
