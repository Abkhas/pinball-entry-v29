// Game flow: title -> play -> ball-end bonus -> game-over proof. Wires every
// system: physics events become score, lamps, popups, banners and sounds.
import {
  BALLS_PER_GAME,
  GOLDEN_LOAF_VALUE,
  JACKPOT_VALUE,
  LANE_LEFT,
  ROLLOVER_VALUE,
} from './config.js';
import { bumperValue, tickBumperFlash } from './bumpers.js';
import { slingValue, tickSlingFlash } from './slingshots.js';
import { createBall, pushTrail } from './ball.js';
import { armBallSave, tickBallSave } from './ball-save.js';
import { awardBallBonus } from './bonus.js';
import { drainedBall, handleDrain, inLeftOutlane } from './drain.js';
import { collideFlipper, createFlipper, release, snap, updateFlipper } from './flippers.js';
import { startLoaf, loafDone, loafEntry } from './golden-loaf.js';
import { addPopup, showBanner, tickHud } from './hud.js';
import { startKnead, kneadDone, kneadEntry } from './knead-rail.js';
import { syncLamps } from './lamps.js';
import { startMultiball } from './multiball.js';
import { mysteryHit } from './mystery.js';
import { createNudge, nudge, tiltActive } from './nudge.js';
import { bankDough, inRush, rushBank, rushValue, tickOven } from './oven-timer.js';
import { stepWorld } from './physics.js';
import { createPhysics } from './physics.js';
import { createPlunger, plungerRelease, plungerStart, plungerUpdate } from './plunger.js';
import { buildProof } from './proof.js';
import { createState } from './state.js';
import { awardSkillShot } from './skill-shot.js';
import { createGeometry, MYSTERY_TARGET, PLUNGER_REST } from './table-geometry.js';
import { targetHit } from './targets.js';
import { rolloverPass } from './rollovers.js';
import { addIngredient } from './recipes.js';
import { addScore, noteAimedHit, noteVariedHit, noteWhiff } from './scoring.js';
import { startOrbit, orbitDone, orbitEntry } from './sugar-orbit.js';
import { wizardHit } from './wizard.js';
import { playVoice } from './audio.js';
import { createHud } from './hud.js';
import { updateRide } from './ramps.js';
import { saveBest, readBest } from './highscores.js';

export function createWorld() {
  const state = createState();
  return {
    state,
    geo: createGeometry(),
    physics: createPhysics(),
    flippers: {
      // r48: pivots 10 px further apart than the old 300/580. The drain
      // gap is now ~75 px: the old 55 px gap let a 30 px ball fall through
      // but cradled the 48 px ball on both tips (it balanced at (440,1181)
      // in the first probe). A 75 px gap is wider than twice the
      // ball-plus-flipper contact distance (2 x 35 px), so the big ball
      // falls through instead of bridging.
      left: createFlipper('left', 290, 1180),
      right: createFlipper('right', 590, 1180),
    },
    plunger: createPlunger(),
    nudgeState: createNudge(),
    lamps: new Map(),
    hud: createHud(),
    balls: [],
    events: [],
    best: readBest(),
    ballStartScore: 0,
    ballEndAt: 0,
    mysteryCooldown: 0,
    nowMs: 0,
  };
}

export function startGame(world) {
  const fresh = createState();
  Object.assign(world.state, fresh);
  world.balls = [];
  world.best = readBest();
  world.state.screen = 'play';
  serveBall(world);
}

export function serveBall(world, keepScore = false) {
  const ball = createBall(PLUNGER_REST.x, PLUNGER_REST.y);
  ball.inLane = true;
  ball.freshLaunch = true;
  world.balls = [ball];
  // A ball-save re-serve is the SAME ball continuing: keep its score and
  // clock, or the proof screen's ball-by-ball lines stop adding up (a
  // re-serve used to reset the baseline, so three balls summed to a
  // fraction of the total after 55 saves). It is also the same ball for
  // the skill shot (a re-serve used to pay a fresh GOLDEN launch award
  // every time, farming the ledger) and for the save cap: no fresh save
  // window is armed, the short grace is set by the 'saved' handler.
  if (!keepScore) {
    world.ballStartScore = world.state.score;
    world.state.ballStartMs = world.nowMs;
    world.state.savesThisBall = 0;
    armBallSave(world.state);
  } else {
    ball.freshLaunch = false;
  }
  world.state.screen = 'play';
  return ball;
}

function serveExtraBall(world, x, y) {
  const ball = createBall(x, y);
  ball.vy = 120;
  world.balls.push(ball);
}

function endBall(world) {
  const state = world.state;
  // Unbanked dough is forfeited on the drain.
  if (state.dough > 0) {
    state.doughLost += state.dough;
    state.dough = 0;
  }
  awardBallBonus(state, world.events);
  // The subtotal is taken AFTER the bonus, so the proof screen's
  // ball-by-ball lines sum exactly to the total (the bonus is part of
  // the ball that earned it, not a remainder).
  const subtotal = state.score - world.ballStartScore;
  state.ballScores.push(subtotal);
  state.longestBallMs = Math.max(state.longestBallMs, world.nowMs - state.ballStartMs);
  state.screen = 'ballend';
  world.ballEndAt = world.nowMs + 2400;
}

function gameOver(world) {
  const state = world.state;
  state.proof = buildProof(state);
  state.screen = 'over';
  if (state.score > world.best) {
    world.best = state.score;
    saveBest(state.score);
  }
}

function processEvent(world, ev) {
  const state = world.state;
  const hud = world.hud;
  switch (ev.type) {
    case 'bumper': {
      const value = addScore(state, 'bumper', bumperValue(state));
      state.hits.bumpers += 1;
      const b = world.geo.bumpers[ev.id];
      if (b) b.flash = 1;
      addPopup(hud, ev.x, ev.y - 30, `+${value.toLocaleString('en-US')}`);
      // Bumpers are chaos, not aim: they score but never feed a recipe.
      playVoice('bumper');
      break;
    }
    case 'sling': {
      const value = addScore(state, 'bumper', slingValue());
      state.hits.slings += 1;
      const s = world.geo.slings.find((x) => x.side === ev.side);
      if (s) s.flash = 1;
      addPopup(hud, ev.x, ev.y, `+${value.toLocaleString('en-US')}`);
      playVoice('sling');
      break;
    }
    case 'recipe': {
      // Mid-field, clear of the SUGAR shelf above and the banner band.
      addPopup(hud, 440, 820, `${ev.name} DONE +${ev.value.toLocaleString('en-US')}`, 'big');
      showBanner(hud, `${ev.name} COMPLETE`, ev.rule, 2200, world.nowMs);
      playVoice('lock');
      break;
    }
    case 'wizard-lit': {
      showBanner(hud, 'MASTER BAKER LIT', 'FIVE RUNGS TO THE WIZARD', 2600, world.nowMs);
      playVoice('wizard');
      break;
    }
    case 'multiball': {
      showBanner(hud, 'SUGAR RUSH MULTIBALL', `JACKPOT ${JACKPOT_VALUE.toLocaleString('en-US')} ON THE OVEN RAMP`, 2800, world.nowMs);
      serveExtraBall(world, 420, 380);
      serveExtraBall(world, 500, 380);
      playVoice('jackpot');
      break;
    }
    case 'wizard-start': {
      showBanner(hud, 'MASTER BAKER!', `GOLDEN LOAF ${GOLDEN_LOAF_VALUE.toLocaleString('en-US')} ON THE OVEN RAMP`, 2800, world.nowMs);
      serveExtraBall(world, 420, 380);
      serveExtraBall(world, 500, 380);
      playVoice('wizard');
      break;
    }
    case 'wizard-rung': {
      // Mid-field, below the recipe popup's lane so the two never stack.
      addPopup(hud, 440, 880, `WIZARD RUNG ${ev.rung}/5`, 'big');
      playVoice('lock');
      break;
    }
    case 'saved': {
      showBanner(hud, 'BALL SAVED', '', 1400, world.nowMs);
      serveBall(world, true);
      world.state.ballSaveMs = 5000;
      playVoice('saved');
      break;
    }
    case 'kickback': {
      // Left of the slingshots, clear of the BANK label below.
      addPopup(hud, 90, 960, 'KICKBACK!', 'big');
      playVoice('sling');
      break;
    }
    case 'bank': {
      // Above the left slingshot, clear of its body and the BANK rollover.
      addPopup(hud, 200, 940, `BANKED +${ev.value.toLocaleString('en-US')}`, 'big');
      playVoice('bank');
      break;
    }
    case 'rush-bank': {
      showBanner(hud, 'SUGAR RUSH BANKED', `+${ev.value.toLocaleString('en-US')} — DOUGH DOUBLED`, 2200, world.nowMs);
      playVoice('bank');
      break;
    }
    case 'dough-lost': {
      addPopup(hud, 440, 940, `DOUGH LOST ${ev.value.toLocaleString('en-US')}`, 'bad');
      break;
    }
    case 'skill': {
      // Mid-field, clear of the plunger lane the old spot sat in.
      addPopup(hud, 440, 900, `${ev.tier} +${ev.value.toLocaleString('en-US')}`, 'big');
      playVoice('skill');
      break;
    }
    case 'mystery': {
      // Left of the door, clear of the MYSTERY label under it.
      addPopup(hud, 700, 520, ev.name, 'big');
      playVoice('mystery');
      break;
    }
    case 'bonus': {
      showBanner(hud, `BALL BONUS +${ev.value.toLocaleString('en-US')}`, '', 2000, world.nowMs);
      break;
    }
    default:
      break;
  }
}

function handleRideDone(world, ball, kind) {
  const state = world.state;
  if (kind === 'knead') {
    const { value, bonus, lock } = kneadDone(state);
    const paid = addScore(state, 'ramp', value * (state.rules.rampsTriple ? 3 : 1), false);
    state.hits.ramps += 1;
    // Right of the rail's diagonal, clear of the rail line and the bumpers.
    addPopup(world.hud, 330, 470, bonus ? `KNEAD BONUS +${paid.toLocaleString('en-US')} · LOCK` : lock ? `+${paid.toLocaleString('en-US')} · LOCK` : `+${paid.toLocaleString('en-US')}`);
    if (lock) {
      state.locks = Math.min(3, state.locks + 1);
      state.hits.locks += 1;
      if (state.locks >= 3) startMultiball(state, world.events);
    }
    addIngredient(state, 2, world.events);
    noteVariedHit(state, ball);
    wizardHit(state, 'knead', world.events);
    playVoice('ramp');
  } else if (kind === 'orbit') {
    const { value, first } = orbitDone(state);
    const paid = addScore(state, 'ramp', value * (state.rules.rampsTriple ? 3 : 1), false);
    state.hits.ramps += 1;
    // Below the orbit labels, clear of the orbit path and the GOLDEN LOAF text.
    addPopup(world.hud, 700, 380, first ? `ORBIT +${paid.toLocaleString('en-US')}` : `ORBIT LOOP ${state.orbitChain} +${paid.toLocaleString('en-US')}`);
    addIngredient(state, 1, world.events);
    // Only the first loop of a chain builds the multiplier; repeat loops
    // pay half and hold it (see sugar-orbit.js).
    if (first) noteAimedHit(state, ball);
    else ball.scoredSinceFlip = true;
    wizardHit(state, 'orbit', world.events);
    playVoice('orbit');
  } else if (kind === 'loaf') {
    const res = loafDone(state);
    const mult = state.rules.rampsTriple && res.kind === 'lock' ? 3 : 1;
    const paid = addScore(state, res.kind === 'jackpot' ? 'jackpot' : res.kind === 'wizard' ? 'wizard' : 'ramp', res.value * mult, false);
    state.hits.ramps += 1;
    if (res.kind === 'lock') state.hits.locks += 1;
    // Below the oven mouth, clear of the fire, the rollover labels and the
    // GOLDEN LOAF text above.
    addPopup(world.hud, 440, 470, `${res.label} +${paid.toLocaleString('en-US')}`, 'big');
    addIngredient(state, 3, world.events);
    noteVariedHit(state, ball);
    wizardHit(state, 'loaf', world.events);
    if (res.kind === 'jackpot') {
      showBanner(world.hud, 'JACKPOT!', `+${paid.toLocaleString('en-US')}`, 2000, world.nowMs);
      playVoice('jackpot');
    } else if (res.kind === 'wizard') {
      showBanner(world.hud, 'GOLDEN LOAF!', `+${paid.toLocaleString('en-US')}`, 2000, world.nowMs);
      playVoice('wizard');
    } else {
      playVoice('lock');
      if (inRush(state)) rushBank(state, world.events);
      if (state.locks >= 3) startMultiball(state, world.events);
    }
  }
}

export function stepGame(world, dt, input, nowMs) {
  world.nowMs = nowMs;
  const state = world.state;
  const actions = input.takeActions();

  if (state.screen === 'title') {
    if (actions & 1) startGame(world);
    return;
  }
  if (state.screen === 'over') {
    if (actions & 1) {
      world.state = createState();
      world.balls = [];
      world.best = readBest();
    }
    return;
  }
  if (state.screen === 'ballend') {
    if (nowMs >= world.ballEndAt || (actions & 1)) {
      if (state.ballNumber >= BALLS_PER_GAME) gameOver(world);
      else {
        state.ballNumber += 1;
        serveBall(world);
      }
    }
    return;
  }
  if (state.screen !== 'play') return;

  // P toggles the live proof ledger over the table.
  if (actions & 32) world.showProof = !world.showProof;

  // Nudge.
  if (actions & 16) {
    const res = nudge(world.nudgeState, state, 1, 0, world.balls, nowMs);
    if (res === 'warning') showBanner(world.hud, 'TILT WARNING', '', 1200, nowMs);
    if (res === 'tilt') {
      showBanner(world.hud, 'TILT!', 'FLIPPERS DEAD 5s', 2000, nowMs);
      playVoice('tilt');
    }
  }
  const tilted = tiltActive(world.nudgeState, nowMs);

  // Flippers.
  if (!tilted) {
    if (input.state.leftHeld) snap(world.flippers.left);
    else release(world.flippers.left);
    if (input.state.rightHeld) snap(world.flippers.right);
    else release(world.flippers.right);
  } else {
    release(world.flippers.left);
    release(world.flippers.right);
  }
  updateFlipper(world.flippers.left, dt);
  updateFlipper(world.flippers.right, dt);

  // Plunger: a ball resting in the lane charges on hold, launches on release.
  const laneBall = world.balls.find((b) => b.inLane);
  if (laneBall) {
    if (input.state.plungerHeld && !world.plunger.charging) {
      plungerStart(world.plunger);
    }
    if (world.plunger.charging) {
      plungerUpdate(world.plunger, dt);
      laneBall.vx = 0;
      laneBall.vy = 0;
      laneBall.x = PLUNGER_REST.x;
      laneBall.y = PLUNGER_REST.y;
      if (!input.state.plungerHeld) {
        const charge = plungerRelease(world.plunger, laneBall);
        laneBall.inLane = false;
        // The skill shot pays only on a fresh launch, not on every orbit
        // return to the plunger.
        if (laneBall.freshLaunch) {
          awardSkillShot(state, charge, world.events);
          laneBall.freshLaunch = false;
        }
        addIngredient(state, charge >= 0.75 ? 2 : 1, world.events);
        state.ballStartMs = nowMs;
        armBallSave(state);
      }
    }
  }

  // Guided rides.
  for (const ball of world.balls) {
    if (!ball.riding) continue;
    const res = updateRide(ball, dt);
    if (res === 'done') handleRideDone(world, ball, ball.ridingKind);
    pushTrail(ball);
  }

  // Physics.
  const rawEvents = [];
  stepWorld(world, dt, (ev) => rawEvents.push(ev));
  for (const ev of rawEvents) world.events.push(ev);

  for (const ball of world.balls) {
    if (ball.riding) continue;
    // Flipper contact: a snapping flipper marks a fresh aimed attempt.
    for (const f of [world.flippers.left, world.flippers.right]) {
      if (collideFlipper(ball, f) && Math.abs(f.omega) > 4) {
        ball.lastFlipAt = nowMs;
        ball.scoredSinceFlip = false;
        playVoice('flipper');
      }
    }
    // Whiff: back at the flippers with no aimed hit since the last flip.
    if (ball.y > 1020 && ball.vy > 0 && ball.lastFlipAt > 0 && !ball.scoredSinceFlip) {
      noteWhiff(state, ball);
      ball.lastFlipAt = 0;
    }
    // Kickback in the left outlane.
    if (state.rules.kickback && inLeftOutlane(ball) && ball.vy > 0) {
      ball.vy = -950;
      ball.vx = 120;
      state.rules.kickback = false;
      world.events.push({ type: 'kickback', value: 0 });
    }
    // Ramp entries.
    if (kneadEntry(ball)) {
      startKnead(ball);
      ball.ridingKind = 'knead';
    } else if (orbitEntry(ball)) {
      startOrbit(ball);
      ball.ridingKind = 'orbit';
    } else if (loafEntry(ball)) {
      startLoaf(ball);
      ball.ridingKind = 'loaf';
    }
    // Drop targets.
    const hit = targetHit(ball, state);
    if (hit) {
      const paid = addScore(state, 'bumper', hit.value);
      state.hits.targets += 1;
      // Well above the plate row, so the value never sits on the SUGAR shelf.
      addPopup(world.hud, ball.x, ball.y - 90, `+${paid.toLocaleString('en-US')}`);
      addIngredient(state, 2, world.events);
      noteVariedHit(state, ball);
      playVoice('target');
      if (hit.wordDone) {
        showBanner(world.hud, 'SUGAR!', 'MYSTERY DOOR LIT', 1800, nowMs);
      }
    }
    // Rollovers.
    const roll = rolloverPass(ball, world.geo, state);
    if (roll) {
      if (roll.kind === 'bank') {
        bankDough(state, world.events);
        noteVariedHit(state, ball);
        addIngredient(state, 1, world.events);
        wizardHit(state, 'bank', world.events);
      } else {
        const paid = addScore(state, 'other', ROLLOVER_VALUE);
        state.hits.rollovers += 1;
        // Top-lane stars: below the sensor, clear of the FLOUR / SUGAR /
        // YEAST labels above it. Inlane: above the ball as usual.
        addPopup(world.hud, ball.x, roll.kind === 'top' ? ball.y + 60 : ball.y - 24, `+${paid.toLocaleString('en-US')}`);
        addIngredient(state, 1, world.events);
        noteVariedHit(state, ball);
        playVoice('rollover');
        if (roll.setDone) {
          showBanner(world.hud, 'FLOUR SUGAR YEAST!', '+2,000 SET BONUS', 1600, nowMs);
          addScore(state, 'other', 2000, false);
        }
      }
    }
    // Mystery door.
    world.mysteryCooldown = Math.max(0, world.mysteryCooldown - dt);
    if (world.mysteryCooldown <= 0) {
      const d = Math.hypot(ball.x - MYSTERY_TARGET.x, ball.y - MYSTERY_TARGET.y);
      if (d < MYSTERY_TARGET.r + ball.r) {
        world.mysteryCooldown = 0.5;
        const nx = (ball.x - MYSTERY_TARGET.x) / (d || 1);
        const ny = (ball.y - MYSTERY_TARGET.y) / (d || 1);
        ball.vx = nx * 320;
        ball.vy = ny * 320 - 120;
        mysteryHit(state, world.events);
        noteVariedHit(state, ball);
        addIngredient(state, 1, world.events);
        wizardHit(state, 'mystery', world.events);
      }
    }
    // Back in the plunger lane at rest: it waits for a launch again.
    if (ball.x > LANE_LEFT && ball.y > 1200 && Math.abs(ball.vy) < 60 && !ball.inLane) {
      ball.inLane = true;
      ball.vx = 0;
      ball.vy = 0;
    }
    if (ball.y < 560) ball.inLane = false;
    ball.targetGuard = Math.max(0, (ball.targetGuard || 0) - dt);
    ball.rideCooldown = Math.max(0, (ball.rideCooldown || 0) - dt);
    pushTrail(ball);
  }

  // Drain.
  const dead = drainedBall(world.balls);
  if (dead) {
    const res = handleDrain(world, dead, world.events);
    world.balls = world.balls.filter((b) => b !== dead);
    if (res === 'lost') {
      if (world.balls.length === 0) endBall(world);
    } else if (res === 'multiball-end' || res === 'multiball-ball') {
      if (world.balls.length === 0) endBall(world);
    }
    // 'saved' re-serves a ball inside processEvent; 'kickback' never reaches here.
  }

  tickBallSave(state, dt);
  tickOven(state, dt, world.events);
  tickHud(world.hud, dt, nowMs);
  tickBumperFlash(world.geo, dt);
  tickSlingFlash(world.geo, dt);
  syncLamps(state, world.lamps);

  // Drain the event queue.
  const queue = world.events;
  world.events = [];
  for (const ev of queue) processEvent(world, ev);
}
