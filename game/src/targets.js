// SUGAR drop targets: five plates on a wooden shelf. Knocking a plate down
// scores and feeds the active recipe; spelling SUGAR lights the mystery door.
import { TARGET_VALUE } from './config.js';

export const TARGET_RECTS = [
  { x: 250, y: 560, w: 56, h: 40 },
  { x: 318, y: 560, w: 56, h: 40 },
  { x: 386, y: 560, w: 56, h: 40 },
  { x: 454, y: 560, w: 56, h: 40 },
  { x: 522, y: 560, w: 56, h: 40 },
  { x: 590, y: 560, w: 56, h: 40 },
];
// The word is SUGAR (5 letters) on six plates: the 6th plate is a spare star.
export const TARGET_LETTERS = ['S', 'U', 'G', 'A', 'R', '★'];

export function targetHit(ball, state) {
  if (ball.targetGuard > 0) return null;
  for (let i = 0; i < TARGET_RECTS.length; i++) {
    const isDown = i < 5 ? state.sugar[i].down : state.starDown;
    if (isDown) continue;
    const r = TARGET_RECTS[i];
    const cx = Math.max(r.x, Math.min(ball.x, r.x + r.w));
    const cy = Math.max(r.y, Math.min(ball.y, r.y + r.h));
    let dx = ball.x - cx;
    let dy = ball.y - cy;
    let d = Math.hypot(dx, dy);
    if (d < ball.r) {
      if (i < 5) state.sugar[i].down = true;
      else state.starDown = true;
      // A ball whose centre is inside the plate has no bounce direction:
      // push it straight up out of the plate.
      if (d === 0) {
        dx = 0;
        dy = -1;
        d = 1;
      }
      const nx = dx / d;
      const ny = dy / d;
      ball.x = cx + nx * ball.r;
      ball.y = cy + ny * ball.r;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.5 * vn * nx;
        ball.vy -= 1.5 * vn * ny;
      }
      ball.targetGuard = 0.2;
      const wordDone = state.sugar.every((t) => t.down);
      if (wordDone) {
        state.sugar.forEach((t) => (t.down = false));
        state.starDown = false;
        state.sugarCompletions += 1;
      }
      return { value: TARGET_VALUE, index: i, wordDone };
    }
  }
  return null;
}
