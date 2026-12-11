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
  state.savesThisBall += 1;
}

// Saves per ball are capped: after three saves on one ball the next drain
// costs the ball, however much save time is nominally left. Without the cap
// a ball that drains inside the short post-save grace window re-arms
// forever, and the oven log reports dozens of saves in one game.
export const SAVES_PER_BALL = 5;

export function saveLeft(state) {
  return state.savesThisBall < SAVES_PER_BALL;
}
