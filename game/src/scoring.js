// Scoring: every point lands in exactly one ledger category, so the proof
// screen's arithmetic sums exactly. The multiplier steps UP on aimed shots
// and DOWN on a whiff — never a hidden timer decay.
import { RECIPE_VALUE } from './config.js';

export const MULT_MAX = 5;

export function addScore(state, category, base, mult = true) {
  const value = Math.round(base * (mult ? state.multiplier : 1));
  state.score += value;
  state.tally[category] = (state.tally[category] || 0) + value;
  // A tenth of every scored point rises as dough, waiting to be banked.
  if (category !== 'dough' && category !== 'bonus') {
    state.dough += Math.round(value * 0.1);
  }
  return value;
}

export function stepUp(state) {
  if (state.multiplier < MULT_MAX) state.multiplier += 1;
}

export function stepDown(state) {
  const floor = state.rules.multFloor;
  if (state.multiplier > floor) state.multiplier -= 1;
}

// A whiff: the ball left a flipper and came back to the flipper zone without
// a single aimed hit in between. The multiplier steps down one rung.
export function noteWhiff(state, ball) {
  if (!ball.scoredSinceFlip) stepDown(state);
  ball.scoredSinceFlip = false;
}

export function noteAimedHit(state, ball) {
  ball.scoredSinceFlip = true;
  stepUp(state);
}

// A varied aimed hit (any rail, target, mystery door or bank lane that is
// not the orbit) resets the orbit chain, so the next orbit loop pays full
// value and builds the multiplier again.
export function noteVariedHit(state, ball) {
  state.orbitChain = 0;
  noteAimedHit(state, ball);
}

export function recipeCompleteScore(state) {
  return addScore(state, 'recipe', RECIPE_VALUE, false);
}
