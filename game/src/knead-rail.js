// DOUGH KNEAD rail (left): the ball rides a visible rail up the left wall
// and kneads the dough each pass; the 3rd ride pays the KNEAD BONUS.
import { KNEAD_BONUS, KNEAD_VALUE } from './config.js';
import { inZone, startRide } from './ramps.js';
import { KNEAD_ENTRY } from './table-geometry.js';

export const KNEAD_PATH = [
  [300, 720], [240, 580], [180, 440], [150, 320], [240, 310], [280, 380], [230, 470],
];

export function kneadEntry(ball) {
  // The dough lane is a conveyor: it grabs a ball moving up the left-middle
  // rise corridor (where flipper shots actually pass), and also one
  // falling down it — the rail carries it up either way. The old zone on
  // the far-left wall never fired in live play: the ball almost never
  // travels up that channel.
  return !ball.riding && ball.rideCooldown <= 0 && Math.abs(ball.vy) > 40 && inZone(ball, KNEAD_ENTRY);
}

export function startKnead(ball) {
  startRide(ball, { path: KNEAD_PATH }, 0.85, 140, 300);
}

export function kneadDone(state) {
  state.kneadPasses += 1;
  const third = state.kneadPasses % 3 === 0;
  // Every 3rd ride seats a lock as well as paying the bonus: the rail is
  // the second way to earn the multiball (the oven ramp is the first).
  return { value: third ? KNEAD_BONUS : KNEAD_VALUE, bonus: third, lock: third };
}
