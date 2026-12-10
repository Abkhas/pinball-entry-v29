// Plunger: hold to charge, release to launch. The charge gauge shows three
// lit tiers — SIMMER / BAKE / GOLDEN — and the tier at release is the skill
// shot. The lane is strong enough to reach the orbit on a full pull.
import { PLUNGER_REST } from './table-geometry.js';

export function createPlunger() {
  return { charging: false, charge: 0, chargeTime: 0 };
}

export function plungerStart(plunger) {
  plunger.charging = true;
  plunger.chargeTime = 0;
  plunger.charge = 0;
}

export function plungerUpdate(plunger, dt) {
  if (!plunger.charging) return;
  plunger.chargeTime += dt;
  // Full charge in 1.1 s, then it holds at the top.
  plunger.charge = Math.min(1, plunger.chargeTime / 1.1);
}

export function plungerRelease(plunger, ball) {
  plunger.charging = false;
  const charge = plunger.charge;
  plunger.charge = 0;
  ball.vx = 0;
  ball.vy = -(800 + charge * 1300);
  ball.x = PLUNGER_REST.x;
  ball.inLane = true;
  return charge;
}

export function skillTier(charge) {
  if (charge >= 0.75) return 2; // GOLDEN
  if (charge >= 0.45) return 1; // BAKE
  return 0; // SIMMER
}

export const SKILL_NAMES = ['SIMMER', 'BAKE', 'GOLDEN'];
