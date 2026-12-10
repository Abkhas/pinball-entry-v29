// OVEN TIMER vs SUGAR RUSH — the bank-vs-risk economy. The timer counts down
// like a bank clock. Bank the rising dough through the left inlane before the
// timer ends, or risk it on the SUGAR RUSH hurry-up: the oven ramp lit with an
// escalating value. Drain forfeits whatever dough is unbanked.
import { OVEN_TIMER_S, RUSH_WINDOW_S } from './config.js';
import { addScore } from './scoring.js';

export function tickOven(state, dt, events) {
  if (state.screen !== 'play') return;
  state.ovenTimer -= dt;
  if (state.ovenTimer <= 0) {
    if (state.dough > 0) {
      state.doughLost += state.dough;
      events.push({ type: 'dough-lost', value: state.dough });
      state.dough = 0;
    }
    state.ovenTimer = OVEN_TIMER_S;
    events.push({ type: 'timer-reset', value: 0 });
  }
}

export function rushValue(state) {
  // Escalating hurry-up value: 100,000 at the window's start, falling as the
  // timer runs out — the risk is priced on screen.
  const left = Math.max(0, state.ovenTimer);
  return Math.round((50000 + left * 4000) / 1000) * 1000;
}

export function inRush(state) {
  return state.ovenTimer <= RUSH_WINDOW_S;
}

// Banking through the left inlane: dough moves to the score, exactly.
export function bankDough(state, events) {
  if (state.dough <= 0) return 0;
  const banked = state.dough;
  state.dough = 0;
  state.doughBanked += banked;
  const value = addScore(state, 'dough', banked, false);
  events.push({ type: 'bank', value, banked });
  return value;
}

// Hitting the lit oven ramp during the rush banks the dough doubled.
export function rushBank(state, events) {
  const doubled = state.dough * 2;
  state.dough = 0;
  state.doughBanked += doubled;
  state.rushBanked = true;
  const value = addScore(state, 'dough', doubled, false);
  state.ovenTimer = OVEN_TIMER_S;
  events.push({ type: 'rush-bank', value });
  return value;
}
