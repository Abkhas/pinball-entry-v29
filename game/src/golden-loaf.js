// GOLDEN LOAF oven ramp (top): the rail-riding capture through the oven
// mouth. Banks a recipe step, counts a lock, and is the jackpot lane in
// multiball and the GOLDEN LOAF lane in the wizard.
import { GOLDEN_LOAF_VALUE, JACKPOT_VALUE, LOAF_VALUE } from './config.js';
import { inZone, startRide } from './ramps.js';
import { OVEN_MOUTH } from './table-geometry.js';

export const LOAF_PATH = [
  [440, 330], [440, 230], [470, 160], [540, 150], [590, 210], [600, 300], [620, 420],
];

export function loafEntry(ball) {
  // A scoop: any ball passing through the oven mouth with pace is captured,
  // rising in or falling back through it.
  return !ball.riding && ball.rideCooldown <= 0 && Math.abs(ball.vy) > 20 && inZone(ball, OVEN_MOUTH);
}

export function startLoaf(ball) {
  startRide(ball, { path: LOAF_PATH }, 0.9, 200, 380);
}

// The oven ride's payoff depends on the mode: jackpot in multiball, golden
// loaf in the wizard, a lock and a recipe step otherwise.
export function loafDone(state) {
  state.loafRides += 1;
  if (state.wizardActive) {
    state.wizardCollected += GOLDEN_LOAF_VALUE;
    return { value: GOLDEN_LOAF_VALUE, kind: 'wizard', label: 'GOLDEN LOAF' };
  }
  if (state.multiball) {
    if (state.jackpotLit) {
      state.jackpotCollected += JACKPOT_VALUE;
      state.jackpotLit = false;
      return { value: JACKPOT_VALUE, kind: 'jackpot', label: 'JACKPOT' };
    }
    return { value: LOAF_VALUE, kind: 'ride', label: 'OVEN RIDE' };
  }
  state.locks = Math.min(3, state.locks + 1);
  return { value: LOAF_VALUE, kind: 'lock', label: `LOCK ${state.locks}/3` };
}
