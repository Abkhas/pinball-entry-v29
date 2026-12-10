// The proof screen: a rich document, not a number chase. Named lines, the
// story of how the score was won, and the equation tying the lines to the
// total — every line sums exactly.
import { fmt } from './hud.js';
import { PALETTE } from './palette.js';
import { highScoreTable } from './highscores.js';
import { rr } from './draw-table.js';

export function drawProof(ctx, world, proofOverride, live = false) {
  const { state } = world;
  const proof = proofOverride ?? state.proof;
  if (!proof) return;
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,21,0.72)';
  ctx.fillRect(0, 0, 1152, 1280);
  // The ledger sheet.
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 156, 120, 840, 1040, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 4;
  rr(ctx, 156, 120, 840, 1040, 20);
  ctx.stroke();
  const cx = 576;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.jamDark;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(live ? 'LEDGER — SO FAR' : 'BAKERY CLOSED', cx, 180);
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(live ? 'LIVE TALLY — PRESS P TO CLOSE' : 'FINAL LEDGER — HOW THE SCORE WAS WON', cx, 212);
  // The total.
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('FINAL SCORE', cx, 256);
  ctx.fillStyle = '#a91e4e';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(fmt(proof.total), cx, 322);
  // The lines.
  let y = 368;
  ctx.textAlign = 'left';
  for (const line of proof.lines) {
    ctx.fillStyle = '#3a2415';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(line.name, 216, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(line.value), 936, y);
    ctx.textAlign = 'left';
    y += 34;
  }
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(216, y - 8, 720, 2);
  y += 16;
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('TOTAL', 216, y);
  ctx.textAlign = 'right';
  ctx.fillText(fmt(proof.total), 936, y);
  ctx.textAlign = 'left';
  y += 34;
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Equation: ${proof.equation}`, 216, y);
  // Two columns: ball-by-ball on the left, run stats on the right.
  y += 48;
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('THE RUN, BALL BY BALL', 216, y);
  ctx.fillText('OVEN LOG', 560, y);
  let by = y + 28;
  ctx.fillStyle = '#3a2415';
  ctx.font = '17px sans-serif';
  proof.balls.forEach((b, i) => {
    ctx.fillText(`Ball ${i + 1}`, 216, by);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(b), 500, by);
    ctx.textAlign = 'left';
    by += 26;
  });
  const stats = [
    `Recipes completed: ${proof.recipesDone}/6`,
    `Knead passes: ${proof.kneadPasses} · Orbit loops: ${proof.orbitLoops}`,
    `Oven rides: ${proof.loafRides} · Sugar words: ${proof.sugarWords}`,
    `Balls saved: ${proof.ballsSaved} · Dough lost: ${fmt(proof.doughLost)}`,
    `Jackpots: ${fmt(proof.jackpotCollected)} · Wizard: ${fmt(proof.wizardCollected)}`,
  ];
  let sy = y + 28;
  stats.forEach((s) => {
    ctx.fillText(s, 560, sy);
    sy += 26;
  });
  // High-score table.
  const hy = Math.max(by, sy) + 34;
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('HIGH SCORES — YOU ARE CHASING #1', 216, hy);
  const rows = highScoreTable(state.score);
  rows.forEach((r, i) => {
    const rowY = hy + 28 + i * 26;
    if (r.you) {
      ctx.fillStyle = '#ffe9a8';
      rr(ctx, 206, rowY - 18, 740, 24, 6);
      ctx.fill();
    }
    ctx.fillStyle = r.you ? '#a91e4e' : '#3a2415';
    ctx.font = `bold ${r.you ? 18 : 17}px sans-serif`;
    ctx.fillText(`${r.rank}. ${r.name}`, 216, rowY);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(r.value), 936, rowY);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(live ? 'PRESS P TO CLOSE THE LEDGER' : 'PRESS SPACE FOR A NEW GAME', cx, 1120);
  ctx.restore();
}
