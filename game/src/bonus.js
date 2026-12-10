// Bonus: at the end of each ball the table counts the bonus out — recipes,
// locks and banked dough, times the multiplier — and the proof screen keeps
// the exact lines. Every line is computed from the live state, never typed.
import { addScore } from './scoring.js';

export function ballBonus(state) {
  const done = state.recipes.filter((r) => r.done).length;
  const recipePart = done * 10000;
  const lockPart = state.locks * 5000;
  const doughPart = Math.round(state.doughBanked * 0.1);
  const lines = [
    { name: `RECIPES ${done}/6`, value: recipePart },
    { name: `LOCKS ${state.locks}/3`, value: lockPart },
    { name: 'DOUGH SHARE 10%', value: doughPart },
  ];
  const subtotal = recipePart + lockPart + doughPart;
  const total = subtotal * state.multiplier;
  return { lines, subtotal, total };
}

export function awardBallBonus(state, events) {
  const bonus = ballBonus(state);
  if (bonus.total > 0) {
    const value = addScore(state, 'bonus', bonus.total, false);
    events.push({ type: 'bonus', value, lines: bonus.lines });
  }
  return bonus;
}
