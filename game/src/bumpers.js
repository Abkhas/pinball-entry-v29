// Mixing-bowl pop bumpers: three bowls that flash on a hit and kick the ball
// away. The flash decays each frame; the value doubles once the MACARON rung
// is earned.
import { BUMPER_VALUE } from './config.js';

export const BUMPER_FLASH_DECAY = 4.5;

export function bumperValue(state) {
  return BUMPER_VALUE * (state.rules.bumpersDouble ? 2 : 1);
}

export function tickBumperFlash(geo, dt) {
  for (const b of geo.bumpers) {
    b.flash = Math.max(0, b.flash - dt * BUMPER_FLASH_DECAY);
  }
}
