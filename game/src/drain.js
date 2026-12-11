// The drain: the open gap between the flippers. A ball that falls through
// costs a ball — unless the ball save is running, the kickback fires in the
// left outlane, or multiball still has balls in play.
import { DRAIN_Y, LANE_LEFT } from './config.js';
import { ballSaveActive, consumeBallSave, saveLeft } from './ball-save.js';
import { multiballDrain } from './multiball.js';

export function drainedBall(balls) {
  return balls.find((b) => !b.riding && b.y > DRAIN_Y && b.x < LANE_LEFT);
}

export function inLeftOutlane(ball) {
  return ball.x < 110 && ball.y > 1050 && ball.y < DRAIN_Y;
}

export function handleDrain(world, ball, events) {
  const state = world.state;
  if (ballSaveActive(state) && saveLeft(state)) {
    consumeBallSave(state);
    events.push({ type: 'saved', value: 0 });
    return 'saved';
  }
  if (state.multiball) {
    const ended = multiballDrain(state);
    events.push({ type: 'multiball-drain', value: 0, ended });
    return ended ? 'multiball-end' : 'multiball-ball';
  }
  return 'lost';
}
