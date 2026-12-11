// SUGARWORKS — the midnight bakery. Boot, the one loop, wiring only: the
// world advances in fixed 1/60 s steps and the draw modules paint what is
// there. The game moves between title, play, ball-end bonus and the proof.
import { CANVAS_H, CANVAS_W } from './config.js';
import { createInput } from './input.js';
import { createWorld, stepGame } from './game.js';
import { drawTable } from './draw-table.js';
import { drawLower } from './draw-lower.js';
import { drawFeatures } from './draw-features.js';
import { drawFlippers } from './draw-flippers.js';
import { drawBall } from './draw-ball.js';
import { drawHud, drawTitle } from './draw-hud.js';
import { drawPanel } from './draw-panel.js';
import { drawProof } from './draw-proof.js';
import { buildProof } from './proof.js';
import { ensureAudio } from './audio.js';

const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const world = createWorld();
const input = createInput(canvas);

// Live state for the capture driver and for playtesting: score, recipes,
// locks, ball position and screen — read-only, never a staged state.
function snapshot() {
  const s = world.state;
  return {
    screen: s.screen,
    score: s.score,
    ball: s.ballNumber,
    multiplier: s.multiplier,
    recipes: s.recipes.filter((r) => r.done).length,
    locks: s.locks,
    dough: s.dough,
    ovenTimer: s.ovenTimer,
    multiball: s.multiball,
    wizardLit: s.wizardLit,
    wizardRungs: s.wizardRungs,
    wizardActive: s.wizardActive,
    rushBanked: s.rushBanked,
    banner: !!(world.hud.banner && world.nowMs <= world.hud.banner.until),
    balls: world.balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), riding: !!b.riding, inLane: b.inLane })),
    ballSaveMs: s.ballSaveMs,
    proof: s.proof,
    tally: s.tally,
    hits: s.hits,
    loafRides: s.loafRides,
    kneadPasses: s.kneadPasses,
    orbitLoops: s.orbitLoops,
  };
}
window.__sugar = snapshot;

function draw() {
  const s = world.state;
  drawTable(ctx, world);
  if (s.screen !== 'title') {
    drawLower(ctx, world);
    drawFeatures(ctx, world);
    drawFlippers(ctx, world);
    for (const ball of world.balls) drawBall(ctx, ball);
  }
  drawPanel(ctx, world);
  drawHud(ctx, world);
  if (s.screen === 'title') drawTitle(ctx, world);
  if (s.screen === 'over') drawProof(ctx, world);
  if (world.showProof && s.screen === 'play') drawProof(ctx, world, buildProof(s), true);
}

let accumulator = 0;
let last = performance.now();

function frame(now) {
  requestAnimationFrame(frame);
  accumulator += Math.min((now - last) / 1000, MAX_FRAME);
  last = now;
  while (accumulator >= STEP) {
    stepGame(world, STEP, input, now);
    accumulator -= STEP;
  }
  draw();
  if (world.state.screen === 'play') {
    status.textContent = `Score ${world.state.score}. Ball ${world.state.ballNumber} of 3.`;
  }
}

document.addEventListener('pointerdown', ensureAudio, { once: true });
document.addEventListener('keydown', ensureAudio, { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) last = performance.now();
});

status.textContent = 'SUGARWORKS. Press Space or click to start.';
requestAnimationFrame(frame);
