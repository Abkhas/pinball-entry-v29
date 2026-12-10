// Rollovers: top-lane stars (FLOUR / SUGAR / YEAST) and the inlane sensors.
// The left inlane IS the bank lane: rolling through it banks the dough.
import { ROLLOVER_VALUE } from './config.js';

export const ROLLOVER_NAMES = ['FLOUR', 'SUGAR', 'YEAST'];

export function rolloverPass(ball, geo, state) {
  for (const r of geo.rollovers) {
    const d = Math.hypot(ball.x - r.x, ball.y - r.y);
    if (d < r.r + ball.r) {
      if (!r.armed) continue;
      r.armed = false;
      if (r.id === 'bank') return { value: ROLLOVER_VALUE, kind: 'bank', id: r.id };
      if (r.id === 'inlane-r') return { value: ROLLOVER_VALUE, kind: 'inlane', id: r.id };
      const i = Number(r.id.split('-')[1]);
      state.rollovers[i] = true;
      const setDone = state.rollovers.every(Boolean);
      if (setDone) {
        state.rollovers = [false, false, false];
        state.rolloverSets += 1;
      }
      return { value: ROLLOVER_VALUE, kind: 'top', id: r.id, setDone };
    }
    if (d > r.r + ball.r + 30) r.armed = true;
  }
  return null;
}
