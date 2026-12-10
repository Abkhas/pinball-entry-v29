// Ball save: a grace window after every launch (longer once the SOURDOUGH
// rung is earned). A drain inside the window returns the ball to the plunger
// instead of costing a ball.
import { BALL_SAVE_MS } from './config.js';

export function armBallSave(state) {
  state.ballSaveMs = state.ballSaveTotalMs;
  state.ballSaveTotalMs = BALL_SAVE_MS + state.rules.saveBonusMs;
}

export function tickBallSave(state, dt) {
  if (state.ballSaveMs > 0) state.ballSaveMs = Math.max(0, state.ballSaveMs - dt * 1000);
}

export function ballSaveActive(state) {
  return state.ballSaveMs > 0;
}

export function consumeBallSave(state) {
  state.ballSaveMs = 0;
  state.ballsSaved += 1;
}
