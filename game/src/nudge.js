// Nudge + tilt: the player can shove the table to save a ball, but three
// hard nudges inside two seconds earn a tilt warning, and a second warning
// tilts the table — flippers dead for five seconds, shown on the meter.
export const TILT_LIMIT = 3;
export const TILT_WINDOW_MS = 2000;
export const TILT_DEAD_MS = 5000;

export function createNudge() {
  return { recent: [], warnings: 0, tiltedUntil: 0 };
}

export function nudge(nudgeState, state, dx, dy, balls, nowMs) {
  if (nowMs < nudgeState.tiltedUntil) return 'tilted';
  for (const ball of balls) {
    ball.vx += dx * 260;
    ball.vy += dy * 160;
  }
  nudgeState.recent.push(nowMs);
  nudgeState.recent = nudgeState.recent.filter((t) => nowMs - t < TILT_WINDOW_MS);
  const limit = TILT_LIMIT + (state.rules.extraNudge ? 1 : 0);
  if (nudgeState.recent.length >= limit) {
    nudgeState.recent = [];
    nudgeState.warnings += 1;
    state.tiltWarnings = nudgeState.warnings;
    if (nudgeState.warnings >= 2) {
      nudgeState.tiltedUntil = nowMs + TILT_DEAD_MS;
      nudgeState.warnings = 0;
      state.tilted = true;
      state.tiltUntil = nudgeState.tiltedUntil;
      return 'tilt';
    }
    return 'warning';
  }
  return 'ok';
}

export function tiltActive(nudgeState, nowMs) {
  if (nowMs >= nudgeState.tiltedUntil) return false;
  return true;
}
