// Multiball: three oven-ramp locks seat three dough balls, then the SUGAR
// RUSH multiball serves three balls at once with the JACKPOT lit on the oven
// ramp. Locks survive a drain.
import { JACKPOT_VALUE } from './config.js';

export const LOCKS_NEEDED = 3;

export function lockCount(state) {
  return state.locks;
}

export function locksFull(state) {
  return state.locks >= LOCKS_NEEDED;
}

// Called when the third lock seats: open multiball, serve two extra balls.
export function startMultiball(state, events) {
  state.multiball = true;
  state.multiballBalls = 3;
  state.jackpotLit = true;
  state.locks = 0;
  events.push({ type: 'multiball', value: 0 });
}

// One ball drained during multiball: the party shrinks; at one ball left the
// multiball is over and the jackpot light goes out.
export function multiballDrain(state) {
  if (!state.multiball) return false;
  state.multiballBalls -= 1;
  if (state.multiballBalls <= 1) {
    state.multiball = false;
    state.jackpotLit = false;
    state.multiballBalls = 0;
    return true;
  }
  return false;
}

export function jackpotValue() {
  return JACKPOT_VALUE;
}
