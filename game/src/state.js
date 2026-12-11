// The whole run, in one plain object. Every system reads and writes this.
import {
  BALLS_PER_GAME,
  BALL_SAVE_MS,
  OVEN_TIMER_S,
  RECIPE_NAMES,
  SUGAR_LETTERS,
} from './config.js';

export function createState() {
  return {
    screen: 'title', // title | play | ballend | over
    score: 0,
    ballNumber: 1,
    ballsLeft: BALLS_PER_GAME,
    multiplier: 1,
    // Recipes: the ladder. done[i] lights the pip; active is the first undone.
    recipes: RECIPE_NAMES.map((name) => ({ name, done: false })),
    ingredient: 0,
    // Rules unlocked by recipe rungs.
    rules: { multFloor: 1, saveBonusMs: 0, bumpersDouble: false, extraNudge: false, kickback: false, rampsTriple: false },
    // Oven timer / dough economy.
    ovenTimer: OVEN_TIMER_S,
    dough: 0,
    doughBanked: 0,
    doughLost: 0,
    // Locks + multiball.
    locks: 0,
    multiball: false,
    multiballBalls: 0,
    jackpotLit: false,
    jackpotCollected: 0,
    // Wizard: lit when all recipes done and one sugar rush banked; rungs 0..5.
    wizardLit: false,
    wizardRungs: 0,
    wizardActive: false,
    wizardCollected: 0,
    rushBanked: false,
    // Drop targets spell SUGAR (5 letters).
    sugar: SUGAR_LETTERS.map((letter) => ({ letter, down: false })),
    starDown: false, // the 6th plate (a star) drops too, so it cannot farm
    sugarCompletions: 0,
    // Mystery door ladder.
    mysteryIndex: 0,
    mysteryAwarded: [],
    // Rails: knead passes, orbit loops.
    kneadPasses: 0,
    orbitLoops: 0,
    orbitChain: 0, // consecutive orbit loops with no varied shot between
    loafRides: 0,
    // Top rollovers.
    rollovers: [false, false, false],
    rolloverSets: 0,
    // Ball save / tilt / nudge.
    ballSaveMs: 0,
    ballSaveTotalMs: BALL_SAVE_MS,
    nudges: 0,
    tiltWarnings: 0,
    tilted: false,
    tiltUntil: 0,
    // Counters for the proof ledger.
    tally: { dough: 0, recipe: 0, ramp: 0, bumper: 0, jackpot: 0, wizard: 0, bonus: 0, other: 0 },
    hits: { bumpers: 0, slings: 0, targets: 0, ramps: 0, rollovers: 0, locks: 0 },
    ballScores: [],
    longestBallMs: 0,
    ballStartMs: 0,
    ballsSaved: 0,
    savesThisBall: 0, // ball saves used on the current ball: capped at 5, so the oven log can never report a save chain in the dozens
    skillShot: null,
    // Proof ledger, filled at game over.
    proof: null,
  };
}
