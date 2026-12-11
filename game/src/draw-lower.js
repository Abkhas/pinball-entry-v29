// Lower-half density: the flipper zone is a lit bakery — oven mitts, rolling
// pins, flour sacks, jam jars and recipe cards crowd the felt around the
// slingshots, inlanes and flippers. No bare felt down low.
import { PALETTE } from './palette.js';
import { circle, rr } from './draw-table.js';

export function drawLower(ctx, world) {
  ctx.save();
  drawRollingPin(ctx, 300, 665, -0.12);
  drawRollingPin(ctx, 580, 665, 0.12);
  // Mid-band density (y 700-990): the stretch between the SUGAR shelf and
  // the slingshots was bare felt. Lit bakery props crowd it now — rolling
  // pins, flour sacks, jam jars, recipe cards and dough dots — decor only,
  // no collision changes. They steer clear of the knead label (210, 850),
  // the banner band (y 700-788, centre) and the popup column (x 380-500).
  drawRollingPin(ctx, 200, 810, 0.5);
  drawRollingPin(ctx, 680, 810, -0.5);
  drawJamJar(ctx, 350, 830, '#e63973');
  drawJamJar(ctx, 530, 830, '#f5a623');
  drawFlourSack(ctx, 90, 950);
  drawFlourSack(ctx, 790, 950);
  drawRecipeCard(ctx, 150, 960, 'SOURDOUGH');
  drawRecipeCard(ctx, 730, 960, 'MACARON');
  drawDoughDot(ctx, 300, 900, 8);
  drawDoughDot(ctx, 580, 900, 9);
  drawDoughDot(ctx, 660, 860, 7);
  drawDoughDot(ctx, 230, 930, 6);
  drawMitt(ctx, 255, 1120);
  drawMitt(ctx, 625, 1120);
  drawFlourSack(ctx, 60, 1140);
  drawFlourSack(ctx, 730, 1160);
  drawJamJar(ctx, 400, 1050, '#e63973');
  drawJamJar(ctx, 480, 1050, '#f5a623');
  drawRecipeCard(ctx, 360, 1115, 'CROISSANT');
  drawRecipeCard(ctx, 520, 1115, 'BABKA');
  ctx.restore();
}

function drawDoughDot(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#fff8e6';
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d9b878';
  ctx.stroke();
  ctx.fillStyle = 'rgba(245,166,35,0.5)';
  circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.2);
  ctx.fill();
  ctx.restore();
}

function drawRollingPin(ctx, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#c9a86a';
  rr(ctx, -70, -12, 140, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  circle(ctx, -78, 0, 9);
  ctx.fill();
  circle(ctx, 78, 0, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.lineWidth = 2;
  rr(ctx, -70, -12, 140, 24, 12);
  ctx.stroke();
  ctx.restore();
}

function drawMitt(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e63973';
  rr(ctx, -26, -34, 52, 68, 16);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  rr(ctx, -26, 14, 52, 20, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.lineWidth = 2;
  rr(ctx, -26, -34, 52, 68, 16);
  ctx.stroke();
  ctx.fillStyle = '#ffd34d';
  circle(ctx, 0, -12, 7);
  ctx.fill();
  ctx.restore();
}

function drawFlourSack(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.quadraticCurveTo(0, -44, 24, -30);
  ctx.lineTo(28, 26);
  ctx.quadraticCurveTo(0, 36, -28, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.jamDark;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FLOUR', 0, 8);
  ctx.restore();
}

function drawJamJar(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  rr(ctx, -13, -16, 26, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  rr(ctx, -13, -16, 26, 10, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.crustDark;
  ctx.lineWidth = 2;
  rr(ctx, -13, -16, 26, 34, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  circle(ctx, -5, 2, 3);
  ctx.fill();
  ctx.restore();
}

function drawRecipeCard(ctx, x, y, name) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#fff8e6';
  rr(ctx, -34, -20, 68, 40, 5);
  ctx.fill();
  ctx.strokeStyle = '#d9b878';
  ctx.lineWidth = 2;
  rr(ctx, -34, -20, 68, 40, 5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.crustDark;
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 0, -4);
  ctx.fillStyle = '#8a6d3b';
  ctx.font = '10px sans-serif';
  ctx.fillText('2 cups · bake', 0, 10);
  ctx.restore();
}
