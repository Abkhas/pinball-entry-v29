// The top HUD band: title, big score, ball count, multiplier, best, ball-save
// countdown and the tilt meter — plus popups, banners and the title overlay.
import { fmt } from './hud.js';
import { PALETTE } from './palette.js';
import { circle, rr } from './draw-table.js';

export function drawHud(ctx, world) {
  const { state } = world;
  ctx.save();
  ctx.fillStyle = '#fff8e6';
  ctx.fillRect(0, 0, 1152, 72);
  ctx.fillStyle = PALETTE.crustDark;
  ctx.fillRect(0, 70, 1152, 3);
  // Title.
  ctx.fillStyle = PALETTE.jamDark;
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUGARWORKS', 16, 46);
  ctx.fillStyle = PALETTE.crust;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('THE MIDNIGHT BAKERY', 16, 64);
  // Score, centre.
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCORE', 480, 24);
  ctx.fillStyle = '#3a2415';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(fmt(state.score), 480, 60);
  // Ball + multiplier, right of score.
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BALL ${state.ballNumber}/3`, 660, 30);
  ctx.fillText(`BEST ${fmt(Math.max(world.best, state.score))}`, 660, 52);
  const mx = 800;
  ctx.fillStyle = state.multiplier >= 4 ? '#a91e4e' : '#f5a623';
  rr(ctx, mx, 14, 92, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`x${state.multiplier}`, mx + 46, 45);
  // Ball-save pill.
  if (state.ballSaveMs > 0) {
    ctx.fillStyle = '#2fae7d';
    rr(ctx, 910, 14, 120, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`SAVE ${Math.ceil(state.ballSaveMs / 1000)}s`, 970, 43);
  }
  // Tilt meter: three pips.
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TILT', 1050, 30);
  for (let i = 0; i < 3; i++) {
    circle(ctx, 1062 + i * 24, 48, 7);
    ctx.fillStyle = i < world.nudgeState.warnings ? '#c0392b' : '#d9c9a3';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.crustDark;
    ctx.stroke();
  }
  ctx.restore();
  drawPopups(ctx, world);
  drawBanner(ctx, world);
}

function drawPopups(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const p of world.hud.popups) {
    const rise = p.age * 40;
    const alpha = p.age > 1 ? Math.max(0, 1.4 - p.age) : 1;
    ctx.globalAlpha = alpha;
    ctx.font = p.kind === 'big' ? 'bold 24px sans-serif' : 'bold 18px sans-serif';
    // Cream halo so a value stays legible over the fire, the shelf or a rail.
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,248,230,0.9)';
    ctx.strokeText(p.text, p.x, p.y - rise);
    ctx.fillStyle = p.kind === 'bad' ? '#c0392b' : p.kind === 'big' ? '#a91e4e' : '#3a2415';
    ctx.fillText(p.text, p.x, p.y - rise);
  }
  ctx.restore();
}

function drawBanner(ctx, world) {
  const b = world.hud.banner;
  if (!b || world.nowMs > b.until) return;
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,21,0.82)';
  // Slim, low in the mid-field: the old 576x110 slab at y 560 covered the
  // whole SUGAR row. This one sits in the empty band below it.
  rr(ctx, 196, 700, 480, 88, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 3;
  rr(ctx, 196, 700, 480, 88, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.text, 436, 736);
  if (b.sub) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(b.sub, 436, 766);
  }
  ctx.restore();
}

export function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,21,0.55)';
  ctx.fillRect(0, 0, 1152, 1280);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, 276, 480, 600, 300, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 4;
  rr(ctx, 276, 480, 600, 300, 20);
  ctx.stroke();
  ctx.fillStyle = PALETTE.jamDark;
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUGARWORKS', 576, 560);
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('THE MIDNIGHT BAKERY', 576, 596);
  ctx.font = '18px sans-serif';
  ctx.fillText('Bake the recipes. Bank the dough. Light the oven.', 576, 640);
  ctx.fillStyle = '#a91e4e';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO START', 576, 700);
  ctx.fillStyle = PALETTE.crust;
  ctx.font = '15px sans-serif';
  ctx.fillText('Z / ← left flipper · / / → right flipper · SPACE plunger · N nudge', 576, 740);
  ctx.restore();
}
