// MYSTERY OVEN DOOR — a fixed seven-step award ladder. The lamp names the
// next award; hitting the door takes it and steps the ladder on.
import { addScore } from './scoring.js';

export const MYSTERY_LADDER = [
  { name: '10,000 POINTS', apply: (s) => addScore(s, 'other', 10000, false) },
  { name: 'LIGHT KICKBACK', apply: (s) => { s.rules.kickback = true; return 0; } },
  { name: '+5s BALL SAVE', apply: (s) => { s.ballSaveMs += 5000; return 0; } },
  { name: '25,000 POINTS', apply: (s) => addScore(s, 'other', 25000, false) },
  { name: 'MULTIPLIER x2', apply: (s) => { s.multiplier = Math.max(s.multiplier, 2); return 0; } },
  { name: 'GOLDEN LOAF LIT', apply: (s) => { s.locks = Math.min(3, s.locks + 1); return 0; } },
  { name: '50,000 POINTS', apply: (s) => addScore(s, 'other', 50000, false) },
];

export function mysteryNext(state) {
  return MYSTERY_LADDER[state.mysteryIndex % MYSTERY_LADDER.length];
}

export function mysteryHit(state, events) {
  const award = mysteryNext(state);
  const value = award.apply(state);
  state.mysteryAwarded.push(award.name);
  state.mysteryIndex += 1;
  events.push({ type: 'mystery', name: award.name, value });
  return value;
}
