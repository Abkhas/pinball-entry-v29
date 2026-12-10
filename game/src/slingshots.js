// Slingshots: the kick faces above the flippers. A hit fires the ball back
// down the table and flashes the slingshot lamp.
import { SLING_VALUE } from './config.js';

export const SLING_FLASH_DECAY = 4.5;

export function slingValue() {
  return SLING_VALUE;
}

export function tickSlingFlash(geo, dt) {
  for (const s of geo.slings) {
    s.flash = Math.max(0, s.flash - dt * SLING_FLASH_DECAY);
  }
}
