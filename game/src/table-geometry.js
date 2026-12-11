// The bakery as a table: the brick oven dome is the top wall, dough lanes run
// like conveyors down the field, mixing bowls are the bumper cluster, the
// sugar-spill orbit curves like spilled flour around the dome.
import { FIELD_RIGHT } from './config.js';

export function createGeometry() {
  // Walls: plain segments the ball bounces off. rest = restitution.
  const walls = [
    // Left wall, dome to outlane (down past the drain line so outlane
    // balls cannot drift off the field edge).
    { x1: 16, y1: 504, x2: 16, y2: 1000 },
    { x1: 16, y1: 1000, x2: 16, y2: 1280 },
    // Left outlane/inlane divider.
    { x1: 110, y1: 1000, x2: 110, y2: 1140 },
    // Left inner orbit guide: the dough lane's inner wall.
    { x1: 150, y1: 520, x2: 150, y2: 880 },
    { x1: 150, y1: 880, x2: 230, y2: 980 },
    // Left slingshot body (upper face is the kick face, in slings). The
    // body is a quadrilateral whose underside slopes DOWN toward the
    // flipper, so a ball under it rolls off onto the flipper instead of
    // wedging. History: a two-wall V (vertex 300,1105) trapped a ball at
    // (296,1074); a single underside wall ending low wedged the ball
    // between its end cap and the inlane floor at (200,1137); a closed
    // triangle wedged the ball in the upward V at its bottom vertex
    // (230,1072). A bottom vertex always traps: this shape has none —
    // every exterior corner is reflex, and the underside's low end sits
    // 56 px above the flipper, so a ball (30 px) passes under it freely.
    // r48: the ball grew to 48 px across, and the old underside left only
    // a 43-46 px gap to the inlane floor — a live ball wedged at (271,1137)
    // in the first probe. The underside is raised 25 px: the gap is now
    // 68 px at its tightest, so the 48 px ball passes under it freely.
    { x1: 330, y1: 1025, x2: 330, y2: 1105 },
    { x1: 330, y1: 1105, x2: 215, y2: 1075 },
    { x1: 215, y1: 1075, x2: 215, y2: 990 },
    // Left inlane floor: carries the inlane ball onto the left flipper.
    // It ends level with the flipper surface (y 1165), not at the pivot,
    // so the ball clears the pivot cap instead of wedging against it.
    { x1: 110, y1: 1140, x2: 290, y2: 1165 },
    // Right wall, dome to outlane (also the plunger lane's left wall, upper).
    { x1: 820, y1: 504, x2: 820, y2: 1000 },
    { x1: 820, y1: 1000, x2: 820, y2: 1180 },
    // Right outlane/inlane divider.
    { x1: 770, y1: 1000, x2: 770, y2: 1140 },
    // Right slingshot body (mirrored quadrilateral, same no-bottom-vertex
    // rule as the left; underside raised 25 px in r48 so the 48 px ball
    // clears the inlane floor — see the left note).
    { x1: 550, y1: 1025, x2: 550, y2: 1105 },
    { x1: 550, y1: 1105, x2: 665, y2: 1075 },
    { x1: 665, y1: 1075, x2: 665, y2: 990 },
    // Right inlane floor: carries the inlane ball onto the right flipper.
    // It ends level with the flipper surface (y 1165), not at the pivot,
    // so the ball clears the pivot cap instead of wedging against it.
    { x1: 770, y1: 1140, x2: 590, y2: 1165 },
    // Plunger lane: left wall below the dome opening, outer wall, floor.
    { x1: 820, y1: 560, x2: 820, y2: 1272 },
    { x1: 872, y1: 504, x2: 872, y2: 1272 },
    { x1: 820, y1: 1272, x2: 872, y2: 1272 },
  ];
  // Arcs the ball stays inside: the oven dome (a full circle arc over the top).
  const arcs = [
    { cx: 448, cy: 504, r: 432, a0: Math.PI, sweep: Math.PI },
  ];
  // Pop bumpers: three mixing bowls.
  const bumpers = [
    { id: 0, x: 300, y: 430, r: 40, kick: 430, flash: 0 },
    { id: 1, x: 440, y: 370, r: 40, kick: 430, flash: 0 },
    { id: 2, x: 580, y: 430, r: 40, kick: 430, flash: 0 },
  ];
  // Slingshot kick faces.
  const slings = [
    { x1: 215, y1: 990, x2: 330, y2: 1025, kick: 260, side: 'left', flash: 0 },
    { x1: 665, y1: 990, x2: 550, y2: 1025, kick: 260, side: 'right', flash: 0 },
  ];
  // Rollover sensors: {x, y, r, id, armed}.
  const rollovers = [
    { x: 280, y: 280, r: 16, id: 'top-0', armed: true },
    { x: 440, y: 240, r: 16, id: 'top-1', armed: true },
    { x: 600, y: 280, r: 16, id: 'top-2', armed: true },
    { x: 150, y: 1080, r: 24, id: 'bank', armed: true },
    { x: 720, y: 1080, r: 20, id: 'inlane-r', armed: true },
  ];
  return { walls, arcs, bumpers, slings, rollovers };
}

export const OVEN_MOUTH = { x: 440, y: 340, w: 300, h: 160 };
export const KNEAD_ENTRY = { x: 150, y: 780, r: 70 };
export const ORBIT_ENTRY = { x: 800, y: 700, r: 70 };
export const MYSTERY_TARGET = { x: 760, y: 620, r: 18 };
export const PLUNGER_REST = { x: 846, y: 1245 };
