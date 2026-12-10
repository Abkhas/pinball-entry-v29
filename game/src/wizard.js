// MASTER BAKER wizard: five rungs above the recipes. Once lit (all six
// recipes done + one sugar rush banked), five lanes light in turn — orbit,
// knead rail, oven ramp, mystery door, bank lane. Completing all five opens
// the wizard multiball: GOLDEN LOAF pays 500,000 on the oven ramp.
import { GOLDEN_LOAF_VALUE } from './config.js';

export const WIZARD_RUNG_NAMES = ['ORBIT', 'KNEAD RAIL', 'OVEN RAMP', 'MYSTERY', 'BANK LANE'];

export function wizardRungName(state) {
  return WIZARD_RUNG_NAMES[state.wizardRungs] ?? 'DONE';
}

export function wizardHit(state, kind, events) {
  if (!state.wizardLit || state.wizardActive || state.multiball) return false;
  const want = WIZARD_RUNG_NAMES[state.wizardRungs];
  const hit =
    (want === 'ORBIT' && kind === 'orbit') ||
    (want === 'KNEAD RAIL' && kind === 'knead') ||
    (want === 'OVEN RAMP' && kind === 'loaf') ||
    (want === 'MYSTERY' && kind === 'mystery') ||
    (want === 'BANK LANE' && kind === 'bank');
  if (!hit) return false;
  state.wizardRungs += 1;
  events.push({ type: 'wizard-rung', rung: state.wizardRungs, value: 0 });
  if (state.wizardRungs >= 5) {
    state.wizardActive = true;
    events.push({ type: 'wizard-start', value: 0 });
  }
  return true;
}

export function wizardJackpotValue() {
  return GOLDEN_LOAF_VALUE;
}
