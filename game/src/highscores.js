// High scores: the bakery's wall of fame. Four named bakers stand above the
// player; the live run's score is slotted in at its earned rank, chasing #1.
import { HIGHSCORE_NAMES, HIGHSCORE_VALUES } from './config.js';

export const BEST_KEY = 'sugarworks-best';

export function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

export function highScoreTable(score) {
  const rows = HIGHSCORE_NAMES.map((name, i) => ({ name, value: HIGHSCORE_VALUES[i], you: false }));
  rows.push({ name: 'YOU', value: score, you: true });
  rows.sort((a, b) => b.value - a.value);
  return rows.slice(0, 5).map((r, i) => ({ ...r, rank: i + 1 }));
}
