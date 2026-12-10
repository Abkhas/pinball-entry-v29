// The right panel: recipe card, dough bank with the bank-vs-risk choice,
// mystery ladder, high-score table, skill tiers and controls. Dense edge HUD.
import { fmt } from './hud.js';
import { PALETTE } from './palette.js';
import { lampFill } from './lamps.js';
import { RECIPE_RULES } from './config.js';
import { highScoreTable } from './highscores.js';
import { rushValue, inRush } from './oven-timer.js';
import { mysteryNext } from './mystery.js';
import { wizardRungName, WIZARD_RUNG_NAMES } from './wizard.js';
import { circle, rr } from './draw-table.js';

const PX = 892;
const PW = 252;

export function drawPanel(ctx, world) {
  const { state } = world;
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(PX, 72, PW, 1200);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(PX, 72, 3, 1200);
  let y = 92;
  y = drawRecipes(ctx, world, y);
  y = drawBank(ctx, world, y);
  y = drawMysteryPanel(ctx, world, y);
  y = drawHighScores(ctx, world, y);
  y = drawSkillTiers(ctx, world, y);
  y = drawControls(ctx, world, y);
  drawFooter(ctx, world, y);
  ctx.restore();
}

function section(ctx, x, y, title) {
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x, y);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(x, y + 6, PW - 24, 2);
  return y + 24;
}

function drawRecipes(ctx, world, y) {
  const { state } = world;
  y = section(ctx, PX + 12, y, 'RECIPES — 6 TO THE WIZARD');
  state.recipes.forEach((r, i) => {
    const active = !r.done && state.recipes.slice(0, i).every((x) => x.done);
    const rowY = y + i * 34;
    circle(ctx, PX + 24, rowY + 4, 9);
    ctx.fillStyle = lampFill(world.lamps, `recipe-${i}`);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.crustDark;
    ctx.stroke();
    ctx.fillStyle = r.done ? PALETTE.jamDark : active ? '#3a2415' : '#8a6d3b';
    ctx.font = `bold ${active ? 15 : 14}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(r.name, PX + 40, rowY + 9);
    ctx.fillStyle = '#8a6d3b';
    ctx.font = '11px sans-serif';
    ctx.fillText(r.done ? '✓ DONE' : RECIPE_RULES[i], PX + 40, rowY + 22);
  });
  y += 6 * 34 + 8;
  // Fairness rule, printed as a pill on the panel.
  ctx.fillStyle = '#2fae7d';
  rr(ctx, PX + 12, y, PW - 24, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RECIPES KEEP ACROSS A DRAIN', PX + PW / 2, y + 19);
  return y + 44;
}

function drawBank(ctx, world, y) {
  const { state } = world;
  y = section(ctx, PX + 12, y, 'DOUGH BANK');
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RISING DOUGH', PX + 12, y + 8);
  ctx.fillStyle = PALETTE.jamDark;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(fmt(state.dough), PX + PW - 12, y + 12);
  // Oven timer dial.
  const cx = PX + 36;
  const cy = y + 52;
  circle(ctx, cx, cy, 24);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.stroke();
  ctx.strokeStyle = inRush(state) ? '#c0392b' : '#f5a623';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, -Math.PI / 2, -Math.PI / 2 + (state.ovenTimer / 60) * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.ceil(state.ovenTimer)}s`, cx, cy + 5);
  // The choice, printed in full.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2fae7d';
  rr(ctx, PX + 72, y + 28, PW - 84, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('BANK IT — LEFT INLANE', PX + 80, y + 44);
  ctx.fillStyle = inRush(state) ? '#c0392b' : '#a91e4e';
  rr(ctx, PX + 72, y + 56, PW - 84, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`RISK IT — OVEN ${fmt(rushValue(state))}`, PX + 80, y + 72);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Drain forfeits unbanked dough.', PX + 12, y + 96);
  ctx.fillText(`Banked so far: ${fmt(state.doughBanked)}`, PX + 12, y + 112);
  return y + 128;
}

function drawMysteryPanel(ctx, world, y) {
  const { state } = world;
  y = section(ctx, PX + 12, y, 'MYSTERY OVEN DOOR');
  const next = mysteryNext(state);
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`NEXT: ${next.name}`, PX + 12, y + 10);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Awards taken: ${state.mysteryAwarded.length}`, PX + 12, y + 28);
  if (state.wizardLit) {
    ctx.fillStyle = state.wizardActive ? '#a91e4e' : '#f5a623';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(
      state.wizardActive ? 'MASTER BAKER ACTIVE' : `WIZARD: ${wizardRungName(state)} ${state.wizardRungs}/5`,
      PX + 12,
      y + 48,
    );
  }
  return y + (state.wizardLit ? 64 : 44);
}

function drawHighScores(ctx, world, y) {
  const { state } = world;
  y = section(ctx, PX + 12, y, 'HIGH SCORES');
  const rows = highScoreTable(state.score);
  rows.forEach((r, i) => {
    const rowY = y + i * 22;
    ctx.fillStyle = r.you ? '#ffe9a8' : 'transparent';
    if (r.you) {
      rr(ctx, PX + 8, rowY - 14, PW - 16, 20, 5);
      ctx.fill();
    }
    ctx.fillStyle = r.you ? '#a91e4e' : '#3a2415';
    ctx.font = `bold ${r.you ? 14 : 13}px sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`${r.rank}. ${r.name}`, PX + 12, rowY + 2);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(r.value), PX + PW - 12, rowY + 2);
  });
  return y + 5 * 22 + 10;
}

function drawSkillTiers(ctx, world, y) {
  y = section(ctx, PX + 12, y, 'SKILL SHOT');
  const tiers = ['SIMMER 5,000', 'BAKE 15,000', 'GOLDEN 30,000'];
  tiers.forEach((name, i) => {
    const lit = world.plunger.charging && world.plunger.charge * 3 > i;
    const rowY = y + i * 24;
    circle(ctx, PX + 24, rowY, 8);
    ctx.fillStyle = lit ? '#ffd34d' : '#d9c9a3';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.crustDark;
    ctx.stroke();
    ctx.fillStyle = '#3a2415';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(name, PX + 40, rowY + 4);
  });
  return y + 3 * 24 + 10;
}

function drawControls(ctx, world, y) {
  y = section(ctx, PX + 12, y, 'CONTROLS');
  ctx.fillStyle = '#3a2415';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    'Z / ←  left flipper',
    '/ / →  right flipper',
    'SPACE  hold = plunger',
    'N  nudge (watch TILT)',
    'P  proof ledger',
  ];
  lines.forEach((l, i) => ctx.fillText(l, PX + 12, y + 8 + i * 20));
  return y + 8 + 5 * 20 + 16;
}

function drawFooter(ctx, world, y) {
  const { state } = world;
  y = section(ctx, PX + 12, y, 'MASTER BAKER — 5 RUNGS');
  WIZARD_RUNG_NAMES.forEach((name, i) => {
    const done = i < state.wizardRungs;
    const rowY = y + i * 22;
    circle(ctx, PX + 24, rowY, 8);
    ctx.fillStyle = done ? '#ffd34d' : state.wizardLit ? '#f5c04a' : '#d9c9a3';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.crustDark;
    ctx.stroke();
    ctx.fillStyle = done ? PALETTE.jamDark : '#3a2415';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(name, PX + 40, rowY + 4);
  });
  const fy = y + 5 * 22 + 12;
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '12px sans-serif';
  ctx.fillText('GOOD GAMES CLEAR 3,000,000', PX + 12, fy);
  ctx.fillText('LOCKS 3/3 → SUGAR RUSH MULTIBALL', PX + 12, fy + 18);
  ctx.fillText('JACKPOT 250,000 · LOAF 500,000', PX + 12, fy + 36);
}
