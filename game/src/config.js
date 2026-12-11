// SUGARWORKS — the midnight bakery. Table and physics constants.
// Canvas 1152x1280: playfield x 16..880, right panel x 892..1144, HUD band y 0..72.
export const CANVAS_W = 1152;
export const CANVAS_H = 1280;
export const HUD_H = 72;
export const FIELD_LEFT = 16;
export const FIELD_RIGHT = 880;
export const FIELD_TOP = 72;
export const FIELD_BOTTOM = 1272;
export const LANE_LEFT = 820; // plunger lane left wall
export const LANE_RIGHT = 872; // plunger lane outer wall
export const DRAIN_Y = 1252;

export const BALL_RADIUS = 24;
export const GRAVITY = 1750;
export const MAX_SPEED = 2100;
export const RESTITUTION = 0.42;
export const WALL_RESTITUTION = 0.38;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 240;

export const FLIPPER_LEN = 115; // short enough that the drain gap (75px) lets the ball fall through instead of wedging on both tips
export const FLIPPER_REST = 0.2; // radians below horizontal, left flipper — shallow so the throw stays near-vertical through the whole snap
export const FLIPPER_UP = -0.14; // radians above horizontal when snapped
export const FLIPPER_SNAP_S = 0.021; // short snap keeps tip speed high across the small sweep
export const FLIPPER_RETURN_S = 0.16;
export const FLIPPER_POWER = 30; // angular velocity rad/s at snap

export const BALLS_PER_GAME = 3;
export const BALL_SAVE_MS = 8000;
export const BALL_SAVE_BONUS_MS = 5000;
export const OVEN_TIMER_S = 60;
export const RUSH_WINDOW_S = 25;

export const BUMPER_VALUE = 160;
export const SLING_VALUE = 80;
export const ROLLOVER_VALUE = 325;
export const TARGET_VALUE = 800;
export const KNEAD_VALUE = 1600;
export const KNEAD_BONUS = 5000;
export const ORBIT_VALUE = 2500;
export const LOAF_VALUE = 5000;
export const RECIPE_VALUE = 80000;
export const JACKPOT_VALUE = 50000;
export const GOLDEN_LOAF_VALUE = 100000;
export const SKILL_VALUES = [1000, 3000, 6000];

export const RECIPE_NAMES = ['CROISSANT', 'SOURDOUGH', 'MACARON', 'ECLAIR', 'DANISH', 'BABKA'];
export const RECIPE_NEED = [5, 6, 6, 12, 8, 10]; // the 4th recipe needs 12: the exact-3 window stays open long enough for the first knead lock (~0.5m) to land inside it
export const RECIPE_RULES = [
  'MULTIPLIER FLOOR x2',
  'BALL SAVE +5s',
  'BUMPERS PAY DOUBLE',
  'EXTRA NUDGE',
  'KICKBACK LIT',
  'RAMPS PAY x3',
];
export const SUGAR_LETTERS = ['S', 'U', 'G', 'A', 'R'];
export const HIGHSCORE_NAMES = ['MARLA', 'PIPPA', 'OTTO', 'SABLE'];
export const HIGHSCORE_VALUES = [1400000, 420000, 210000, 95000];
