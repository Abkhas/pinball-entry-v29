// Lamp state: one level per named insert, 0 off .. 3 jackpot. The draw code
// asks here so every lamp on the table reads the same way.
import { lampColor } from './palette.js';

export function createLamps() {
  return new Map();
}

export function setLamp(lamps, name, level) {
  lamps.set(name, level);
}

export function lampLevel(lamps, name) {
  return lamps.get(name) ?? 0;
}

export function lampFill(lamps, name) {
  return lampColor(lampLevel(lamps, name)).fill;
}

export function lampGlow(lamps, name) {
  return lampColor(lampLevel(lamps, name)).glow;
}

// Recompute every insert from the live state each frame, so lamps can never
// disagree with the rules that light them.
export function syncLamps(state, lamps) {
  state.recipes.forEach((r, i) => setLamp(lamps, `recipe-${i}`, r.done ? 2 : i === activeRecipe(state) ? 1 : 0));
  setLamp(lamps, 'lock', state.locks >= 3 ? 3 : state.locks > 0 ? 2 : 0);
  setLamp(lamps, 'jackpot', state.jackpotLit ? 3 : state.loafRides > 0 ? 1 : 0);
  setLamp(lamps, 'wizard', state.wizardActive ? 3 : state.wizardLit ? 2 : 0);
  setLamp(lamps, 'multiball', state.multiball ? 3 : state.locks === 2 ? 1 : 0);
  setLamp(lamps, 'ballsave', state.ballSaveMs > 0 ? 2 : 0);
  setLamp(lamps, 'kickback', state.rules.kickback ? 2 : 0);
  setLamp(lamps, 'mystery', 1);
  state.sugar.forEach((t, i) => setLamp(lamps, `sugar-${i}`, t.down ? 2 : 0));
  state.rollovers.forEach((on, i) => setLamp(lamps, `roll-${i}`, on ? 2 : 0));
  setLamp(lamps, 'rush', state.ovenTimer <= 15 ? 3 : state.ovenTimer <= 30 ? 1 : 0);
  setLamp(lamps, 'bank', state.dough > 0 ? 2 : 0);
}

export function activeRecipe(state) {
  return state.recipes.findIndex((r) => !r.done);
}
