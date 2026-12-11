// SUGAR-SPILL orbit ramp (right): a looping ride around the dome that builds
// the multiplier one step per loop.
import { ORBIT_VALUE } from './config.js';
import { inZone, startRide } from './ramps.js';
import { ORBIT_ENTRY } from './table-geometry.js';

export const ORBIT_PATH = [
  [820, 700], [860, 480], [840, 280], [720, 150], [480, 100],
  [260, 140], [140, 260], [80, 430], [90, 600], [150, 720],
];

export function orbitEntry(ball) {
  return !ball.riding && ball.rideCooldown <= 0 && ball.vy < -60 && inZone(ball, ORBIT_ENTRY);
}

export function startOrbit(ball) {
  startRide(ball, { path: ORBIT_PATH }, 1.15, -40, 320);
}

// The orbit builds the multiplier one step per loop — but only the first
// loop of a chain. Repeat loops pay half the previous one (8000, 4000,
// 2000, 1000, then 500): looping the same rail is cheap and stagnant, so
// rebuilding the multiplier takes a varied shot. Any other aimed hit resets
// the chain (see noteVariedHit in scoring.js).
export function orbitDone(state) {
  state.orbitLoops += 1;
  const first = state.orbitChain === 0;
  const value = orbitCurrentValue(state);
  state.orbitChain += 1;
  return { value, first };
}

export function orbitCurrentValue(state) {
  return Math.max(100, ORBIT_VALUE >> Math.min(state.orbitChain, 4));
}
