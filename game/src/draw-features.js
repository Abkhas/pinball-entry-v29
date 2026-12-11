// The scoring features, drawn as the bakery's hardware: mixing-bowl bumpers,
// the SUGAR drop-target shelf, the three rail rides, rollover stars, the
// mystery oven door and the plunger gauge with its three skill tiers.
import { BUMPER_VALUE, GOLDEN_LOAF_VALUE, JACKPOT_VALUE, KNEAD_BONUS, LOAF_VALUE } from './config.js';
import { lampFill } from './lamps.js';
import { PALETTE } from './palette.js';
import { KNEAD_PATH } from './knead-rail.js';
import { ORBIT_PATH } from './sugar-orbit.js';
import { orbitCurrentValue } from './sugar-orbit.js';
import { LOAF_PATH } from './golden-loaf.js';
import { TARGET_LETTERS, TARGET_RECTS } from './targets.js';
import { MYSTERY_TARGET } from './table-geometry.js';
import { mysteryNext } from './mystery.js';
import { rushValue, inRush } from './oven-timer.js';
import { circle, rr } from './draw-table.js';

export function drawFeatures(ctx, world) {
  const { state, geo, lamps } = world;
  drawOrbitPath(ctx, world);
  drawKneadRail(ctx, world);
  drawOvenRamp(ctx, world);
  drawBumpers(ctx, world);
  drawTargets(ctx, world);
  drawRollovers(ctx, world);
  drawMystery(ctx, world);
  drawPlungerGauge(ctx, world);
  drawRampLabels(ctx, world);
}

function drawOrbitPath(ctx, world) {
  ctx.save();
  ctx.strokeStyle = 'rgba(230,57,115,0.55)';
  ctx.lineWidth = 5;
  ctx.setLineDash([4, 14]);
  ctx.beginPath();
  ORBIT_PATH.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.jamDark;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  // Right of the YEAST rollover label and left of the orbit path: the old
  // spot at (730, 255) sat under the path, which struck the sublabel.
  ctx.fillText('SUGAR ORBIT', 700, 300);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`${orbitCurrentValue(world.state).toLocaleString('en-US')} · LOOPS ${world.state.orbitLoops}`, 700, 320);
  ctx.restore();
}

function drawKneadRail(ctx, world) {
  ctx.save();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  KNEAD_PATH.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.stroke();
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  KNEAD_PATH.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.stroke();
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  // Below the rail's lowest point: the old spot at (210, 660) sat on the
  // rail line, which crossed the sublabel's number.
  ctx.fillText('KNEAD RAIL', 210, 850);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`PASS ${world.state.kneadPasses % 3}/3 · 1st + 3rd LOCK · 3rd +${KNEAD_BONUS.toLocaleString('en-US')}`, 210, 870);
  ctx.restore();
}

function drawOvenRamp(ctx, world) {
  const { state } = world;
  ctx.save();
  ctx.strokeStyle = state.jackpotLit || state.wizardActive ? '#ffffff' : '#f5a623';
  ctx.lineWidth = state.jackpotLit || state.wizardActive ? 7 : 5;
  ctx.beginPath();
  LOAF_PATH.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.stroke();
  ctx.fillStyle = state.wizardActive ? '#a91e4e' : state.jackpotLit ? '#a91e4e' : PALETTE.crustDark;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOLDEN LOAF', 640, 190);
  ctx.font = 'bold 14px sans-serif';
  const val = state.wizardActive
    ? GOLDEN_LOAF_VALUE
    : state.jackpotLit
      ? JACKPOT_VALUE
      : LOAF_VALUE;
  ctx.fillText(
    state.jackpotLit || state.wizardActive ? `JACKPOT ${val.toLocaleString('en-US')}` : `${val.toLocaleString('en-US')} · LOCK ${state.locks}/3`,
    640,
    210,
  );
  ctx.restore();
}

function drawBumpers(ctx, world) {
  for (const b of world.geo.bumpers) {
    ctx.save();
    if (b.flash > 0) {
      ctx.shadowColor = '#ffd34d';
      ctx.shadowBlur = 30 * b.flash;
    }
    // Mixing bowl: white bowl, pink rim, flour top.
    circle(ctx, b.x, b.y, b.r);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = b.flash > 0 ? '#ffd34d' : PALETTE.jam;
    ctx.stroke();
    circle(ctx, b.x, b.y, b.r - 12);
    ctx.fillStyle = '#ffe9f2';
    ctx.fill();
    ctx.fillStyle = PALETTE.crustDark;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MIX', b.x, b.y + 5);
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = PALETTE.jamDark;
    ctx.fillText(`${BUMPER_VALUE}`, b.x, b.y + b.r + 16);
    ctx.restore();
  }
}

function drawTargets(ctx, world) {
  const { state } = world;
  ctx.save();
  // Wooden shelf behind the plates.
  ctx.fillStyle = '#a06a35';
  rr(ctx, 238, 548, 420, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUGAR — SPELL IT TO LIGHT THE MYSTERY DOOR', 448, 540);
  TARGET_RECTS.forEach((r, i) => {
    const down = i < 5 && state.sugar[i].down;
    const y = down ? r.y + 14 : r.y;
    ctx.fillStyle = down ? '#c9a86a' : '#fff8e6';
    rr(ctx, r.x, y, r.w, r.h, 6);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = down ? '#8a6d3b' : PALETTE.jam;
    ctx.stroke();
    ctx.fillStyle = down ? '#8a6d3b' : PALETTE.jamDark;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(TARGET_LETTERS[i], r.x + r.w / 2, y + 30);
  });
  ctx.restore();
}

function drawRollovers(ctx, world) {
  const { state, geo } = world;
  ctx.save();
  geo.rollovers.forEach((r) => {
    const on = r.id.startsWith('top-') ? state.rollovers[Number(r.id.split('-')[1])] : false;
    circle(ctx, r.x, r.y, r.r);
    ctx.fillStyle = on ? '#ffd34d' : 'rgba(255,255,255,0.65)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#8a5a2b';
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    if (r.id.startsWith('top-')) {
      ctx.fillText(['FLOUR', 'SUGAR', 'YEAST'][Number(r.id.split('-')[1])], r.x, r.y - r.r - 6);
    }
    if (r.id === 'bank') ctx.fillText('BANK', r.x, r.y - r.r - 6);
  });
  ctx.restore();
}

function drawMystery(ctx, world) {
  const next = mysteryNext(world.state);
  ctx.save();
  circle(ctx, MYSTERY_TARGET.x, MYSTERY_TARGET.y, MYSTERY_TARGET.r + 6);
  ctx.fillStyle = lampFill(world.lamps, 'mystery');
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.stroke();
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', MYSTERY_TARGET.x, MYSTERY_TARGET.y + 6);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('MYSTERY', MYSTERY_TARGET.x, MYSTERY_TARGET.y - 30);
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = PALETTE.jamDark;
  ctx.fillText(`NEXT: ${next.name}`, MYSTERY_TARGET.x, MYSTERY_TARGET.y + 38);
  ctx.restore();
}

function drawPlungerGauge(ctx, world) {
  const p = world.plunger;
  ctx.save();
  // Charge fill in the lane.
  if (p.charging) {
    ctx.fillStyle = '#f5a623';
    const h = p.charge * 120;
    ctx.fillRect(828, 1245 - h, 36, h);
  }
  ctx.restore();
}

function drawRampLabels(ctx, world) {
  const { state } = world;
  ctx.save();
  ctx.textAlign = 'center';
  if (inRush(state)) {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`SUGAR RUSH ${rushValue(state).toLocaleString('en-US')} — OVEN RAMP!`, 448, 640);
  }
  ctx.restore();
}
