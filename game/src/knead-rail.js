// DOUGH KNEAD rail (left): the ball rides a visible rail up the left wall
// and kneads the dough each pass; the 3rd ride pays the KNEAD BONUS.
import { KNEAD_BONUS, KNEAD_VALUE } from './config.js';
import { inZone, startRide } from './ramps.js';
import { KNEAD_ENTRY } from './table-geometry.js';

export const KNEAD_PATH = [
  [160, 780], [240, 580], [180, 440], [150, 320], [240, 310], [280, 380], [230, 470],
];

export function kneadEntry(ball) {
  // The dough lane is a conveyor: it grabs a ball moving through the
  // left-middle (where the orbit ride drops the ball and flipper shots
  // pass), and also one falling down it — the rail carries it up either
  // way. The old zone on the far-left wall never fired in live play: the
  // ball almost never travels up that channel.
  return !ball.riding && ball.rideCooldown <= 0 && Math.abs(ball.vy) > 40 && inZone(ball, KNEAD_ENTRY);
}

export function startKnead(ball) {
  startRide(ball, { path: KNEAD_PATH }, 0.85, 140, 300);
}

export function kneadDone(state) {
  state.kneadPasses += 1;
  const third = state.kneadPasses % 3 === 0;
  // The FIRST pass seats a lock too: the rail is the early way to earn the
  // multiball, and a lock that only ever arrives on the 3rd pass comes
  // after the third recipe is already done. Locks then land on passes
  // 1, 3, 6, 9, ... — the oven ramp stays the other way in.
  const lock = third || state.kneadPasses === 1;
  return { value: third ? KNEAD_BONUS : KNEAD_VALUE, bonus: third, lock };
}
