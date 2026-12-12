// All painting: the candle-lit Cinder Vault, Wren and her foes as procedural
// canvas creatures, fanned hand of painted cards, the branching room map, and
// every panel (title, reward, shop, rest, event, deck, win/lose). Rendering also
// records hitboxes into `ui` so main.js can route clicks and keys to world.js.

import { FIELD, FONT, FONT_UI, HERO, PALETTE as P, RUN } from './config.js';
import { CARDS, RELICS, cardCost, cardName, cardText } from './cards.js';
import { HERO_POS } from './world.js';

export const ui = { hitboxes: [], hover: null, mouse: { x: -99, y: -99 } };

const TAU = Math.PI * 2;
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, str, x, y, size, color = P.parchment, align = 'center', font = FONT, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, size, color, lineH = size * 1.25, font = FONT_UI) {
  ctx.font = `600 ${size}px ${font}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if (ctx.measureText(line ? `${line} ${w}` : w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineH, size, color, 'center', font, '600'));
  return lines.length;
}
function hit(x, y, w, h, action, data = null) {
  ui.hitboxes.push({ x, y, w, h, action, data });
}
function panel(ctx, x, y, w, h, fill = 'rgba(23,16,38,0.92)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 18);
  ctx.strokeStyle = 'rgba(232,184,75,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 13);
  ctx.strokeStyle = 'rgba(232,184,75,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
function button(ctx, x, y, w, h, label, action, data = null, opts = {}) {
  const hovered = ui.mouse.x >= x && ui.mouse.x <= x + w && ui.mouse.y >= y && ui.mouse.y <= y + h;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.disabled) { grad.addColorStop(0, '#3a3350'); grad.addColorStop(1, '#292240'); }
  else if (opts.primary) { grad.addColorStop(0, hovered ? '#ffb03c' : '#e8893c'); grad.addColorStop(1, hovered ? '#e86a2c' : '#c24e24'); }
  else { grad.addColorStop(0, hovered ? '#453468' : '#322452'); grad.addColorStop(1, hovered ? '#35275a' : '#241a3d'); }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = opts.disabled ? 'rgba(167,155,196,0.35)' : 'rgba(255,217,122,0.8)';
  ctx.lineWidth = hovered && !opts.disabled ? 2.5 : 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.disabled ? P.muted : opts.primary ? '#2a1408' : P.parchment, 'center', FONT_UI, '800');
  if (!opts.disabled) hit(x, y, w, h, action, data);
  return hovered;
}

// ---- backdrop ----------------------------------------------------------
function backdrop(ctx, world, variant = 'vault') {
  const { width: W, height: H } = FIELD;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#120c22');
  sky.addColorStop(0.55, '#241536');
  sky.addColorStop(1, '#170f28');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Great arched window with a blood moon, centre-back.
  const wx = W / 2, wy = 300;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx - 210, 560);
  ctx.lineTo(wx - 210, 260);
  ctx.quadraticCurveTo(wx - 210, 60, wx, 44);
  ctx.quadraticCurveTo(wx + 210, 60, wx + 210, 260);
  ctx.lineTo(wx + 210, 560);
  ctx.closePath();
  ctx.clip();
  const win = ctx.createLinearGradient(0, 40, 0, 560);
  win.addColorStop(0, '#2c1e52');
  win.addColorStop(0.6, '#5a2a4e');
  win.addColorStop(1, '#8a3b34');
  ctx.fillStyle = win;
  ctx.fillRect(wx - 220, 30, 440, 540);
  const moon = ctx.createRadialGradient(wx + 60, wy - 130, 8, wx + 60, wy - 130, 120);
  moon.addColorStop(0, 'rgba(255,230,190,0.95)');
  moon.addColorStop(0.42, 'rgba(255,190,120,0.85)');
  moon.addColorStop(0.5, 'rgba(255,150,90,0.25)');
  moon.addColorStop(1, 'rgba(255,150,90,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(wx + 60, wy - 130, 120, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffe9c4';
  ctx.beginPath(); ctx.arc(wx + 60, wy - 130, 52, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(210,150,110,0.5)';
  for (const [cx, cy, r] of [[-18, -12, 11], [20, 16, 8], [8, -30, 6]]) {
    ctx.beginPath(); ctx.arc(wx + 60 + cx, wy - 130 + cy, r, 0, TAU); ctx.fill();
  }
  // distant spires
  ctx.fillStyle = 'rgba(18,10,32,0.85)';
  for (let i = 0; i < 7; i++) {
    const sx = wx - 200 + i * 62, sh = 130 + ((i * 53) % 90);
    ctx.beginPath();
    ctx.moveTo(sx, 560); ctx.lineTo(sx + 16, 560 - sh); ctx.lineTo(sx + 26, 560 - sh - 34);
    ctx.lineTo(sx + 36, 560 - sh); ctx.lineTo(sx + 52, 560); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(232,184,75,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(wx - 210, 560); ctx.lineTo(wx - 210, 260);
  ctx.quadraticCurveTo(wx - 210, 60, wx, 44);
  ctx.quadraticCurveTo(wx + 210, 60, wx + 210, 260);
  ctx.lineTo(wx + 210, 560);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,12,36,0.8)';
  ctx.lineWidth = 7;
  for (const dx of [-105, 0, 105]) { ctx.beginPath(); ctx.moveTo(wx + dx, 70); ctx.lineTo(wx + dx, 560); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(wx - 210, 330); ctx.lineTo(wx + 210, 330); ctx.stroke();

  // Pillars with capitals and hanging banners.
  for (const px of [58, 196, W - 196, W - 58]) {
    const g = ctx.createLinearGradient(px - 34, 0, px + 34, 0);
    g.addColorStop(0, '#1c1332'); g.addColorStop(0.5, '#37265c'); g.addColorStop(1, '#160e2a');
    ctx.fillStyle = g;
    ctx.fillRect(px - 30, 70, 60, 510);
    ctx.fillStyle = '#453068';
    ctx.fillRect(px - 40, 52, 80, 24);
    ctx.fillRect(px - 40, 556, 80, 24);
    ctx.fillStyle = 'rgba(232,184,75,0.5)';
    ctx.fillRect(px - 40, 76, 80, 3);
    ctx.fillRect(px - 40, 553, 80, 3);
  }
  for (const [bx, hue] of [[127, 350], [W - 127, 265]]) {
    const sway = Math.sin(world.time * 0.9 + bx) * 4;
    ctx.fillStyle = `hsl(${hue} 45% 26%)`;
    ctx.beginPath();
    ctx.moveTo(bx - 34, 84); ctx.lineTo(bx + 34, 84);
    ctx.lineTo(bx + 30 + sway, 268); ctx.lineTo(bx + sway, 238); ctx.lineTo(bx - 30 + sway, 268);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(232,184,75,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.save();
    ctx.translate(bx + sway * 0.5, 158);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = P.gold; ctx.lineWidth = 3;
    ctx.strokeRect(-17, -17, 34, 34);
    ctx.restore();
    ctx.fillStyle = P.emberHi;
    ctx.beginPath(); ctx.arc(bx + sway * 0.5, 158, 6, 0, TAU); ctx.fill();
  }

  // Stone floor in perspective with a worn sigil circle.
  const floor = ctx.createLinearGradient(0, 560, 0, H);
  floor.addColorStop(0, '#2b1d47');
  floor.addColorStop(1, '#130b24');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, W, H - 560);
  ctx.strokeStyle = 'rgba(155,123,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = (W / 10) * i;
    ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.55, 560); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const y = 560 + (i + 1) * (i + 1) * 13;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.save();
  ctx.translate(W / 2, 648);
  ctx.scale(1, 0.32);
  ctx.strokeStyle = 'rgba(255,150,70,0.28)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,90,0.16)';
  ctx.beginPath(); ctx.arc(0, 0, 282, 0, TAU); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + world.time * 0.02;
    ctx.fillStyle = 'rgba(255,190,90,0.4)';
    ctx.beginPath(); ctx.arc(Math.cos(a) * 306, Math.sin(a) * 306, 6, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // Candles on the floor line.
  for (const cx of [150, 330, 950, 1130]) {
    const flick = 0.8 + Math.sin(world.time * 11 + cx) * 0.14 + Math.sin(world.time * 23 + cx * 2) * 0.08;
    const glow = ctx.createRadialGradient(cx, 548, 2, cx, 548, 62 * flick);
    glow.addColorStop(0, 'rgba(255,190,90,0.5)');
    glow.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, 548, 62 * flick, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(cx - 5, 548, 10, 26);
    ctx.fillStyle = '#ffb03c';
    ctx.beginPath();
    ctx.ellipse(cx, 540, 5 * flick, 10 * flick, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.ellipse(cx, 543, 2.4, 5, 0, 0, TAU); ctx.fill();
  }

  // Drifting embers.
  for (let i = 0; i < 46; i++) {
    const seed = i * 137.5;
    const x = ((seed * 7.3) % W) + Math.sin(world.time * 0.5 + seed) * 22;
    const y = H - (((seed * 3.1) + world.time * (14 + (i % 5) * 5)) % (H - 60));
    const a = 0.25 + 0.55 * Math.abs(Math.sin(world.time * 1.7 + seed));
    ctx.fillStyle = `rgba(255,${150 + (i % 4) * 22},70,${a})`;
    ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 3) * 0.7, 0, TAU); ctx.fill();
  }
  if (variant === 'dark') { ctx.fillStyle = 'rgba(8,5,16,0.45)'; ctx.fillRect(0, 0, W, H); }
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 400, 420, 640, 400, 880);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(4,2,10,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

// ---- creatures ---------------------------------------------------------
function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.2, 0, 0, TAU); ctx.fill();
}
function eyes(ctx, x, y, gap, r, color = '#ffd97a') {
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x - gap, y, r, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x + gap, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}
function cloak(ctx, x, y, w, h, c1, c2, sway) {
  const g = ctx.createLinearGradient(x, y - h, x, y);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.32, y - h * 0.86);
  ctx.quadraticCurveTo(x, y - h * 1.02, x + w * 0.32, y - h * 0.86);
  ctx.quadraticCurveTo(x + w * 0.58, y - h * 0.3, x + w * 0.52 + sway, y);
  ctx.quadraticCurveTo(x + w * 0.2, y - h * 0.07, x, y);
  ctx.quadraticCurveTo(x - w * 0.2, y - h * 0.07, x - w * 0.52 + sway, y);
  ctx.quadraticCurveTo(x - w * 0.58, y - h * 0.3, x - w * 0.32, y - h * 0.86);
  ctx.closePath(); ctx.fill();
}

function drawHero(ctx, world, x = HERO_POS.x, y = HERO_POS.y, scale = 1) {
  const bob = Math.sin(world.time * 2.1) * 3;
  const sway = Math.sin(world.time * 1.6) * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 6, 74);
  // ember cape behind
  cloak(ctx, -16, 2, 150, 196, '#7a2b2e', '#3d1420', sway - 8);
  // legs / boots
  ctx.fillStyle = '#241a3d';
  ctx.fillRect(-26, -58, 17, 56);
  ctx.fillRect(10, -58, 17, 56);
  ctx.fillStyle = '#171126';
  ctx.fillRect(-32, -8, 26, 10);
  ctx.fillRect(6, -8, 26, 10);
  // tunic + belt
  const tunic = ctx.createLinearGradient(0, -168, 0, -52);
  tunic.addColorStop(0, '#3d5a73'); tunic.addColorStop(1, '#22364a');
  ctx.fillStyle = tunic;
  ctx.beginPath();
  ctx.moveTo(-34, -160); ctx.lineTo(34, -160); ctx.lineTo(28, -54); ctx.lineTo(-28, -54);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-30, -92, 60, 13);
  ctx.fillStyle = P.gold;
  ctx.fillRect(-8, -92, 16, 13);
  // chest sigil
  ctx.save();
  ctx.translate(0, -128 + bob * 0.3);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = P.emberHi; ctx.lineWidth = 3;
  ctx.strokeRect(-11, -11, 22, 22);
  ctx.restore();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(0, -128 + bob * 0.3, 4.5, 0, TAU); ctx.fill();
  // pauldrons
  for (const sx of [-40, 40]) {
    const pg = ctx.createRadialGradient(sx - 6, -166, 4, sx, -158, 30);
    pg.addColorStop(0, '#c9d4e8'); pg.addColorStop(1, '#5a6a8a');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(sx, -156, 19, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(232,184,75,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // sword arm (right, raised toward foes)
  const armA = -0.85 + Math.sin(world.time * 2.1) * 0.05;
  ctx.save();
  ctx.translate(42, -150);
  ctx.rotate(armA);
  ctx.strokeStyle = '#2c4660'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, 22); ctx.stroke();
  ctx.translate(38, 24);
  ctx.rotate(0.55);
  const blade = ctx.createLinearGradient(0, 0, 0, -118);
  blade.addColorStop(0, '#8a9ab8'); blade.addColorStop(0.6, '#e8eefc'); blade.addColorStop(1, '#ffb03c');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-5, 0); ctx.lineTo(0, -124); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.gold;
  ctx.fillRect(-17, -4, 34, 7);
  ctx.fillStyle = '#4a2c18';
  ctx.fillRect(-4, 3, 8, 20);
  ctx.fillStyle = P.ember;
  ctx.beginPath(); ctx.arc(0, 27, 6, 0, TAU); ctx.fill();
  ctx.restore();
  // shield arm (left)
  ctx.strokeStyle = '#2c4660'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-42, -148); ctx.lineTo(-58, -104); ctx.stroke();
  ctx.save();
  ctx.translate(-66, -96 + bob * 0.4);
  const sg = ctx.createLinearGradient(-30, -46, 30, 52);
  sg.addColorStop(0, '#7a4a8e'); sg.addColorStop(1, '#3a2458');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(-30, -44); ctx.lineTo(30, -44); ctx.lineTo(30, 6);
  ctx.quadraticCurveTo(30, 40, 0, 54);
  ctx.quadraticCurveTo(-30, 40, -30, 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.gold; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = P.emberHi; ctx.lineWidth = 3; ctx.strokeRect(-13, -13, 26, 26);
  ctx.restore();
  ctx.restore();
  // hooded head
  ctx.save();
  ctx.translate(0, bob);
  const hood = ctx.createRadialGradient(-8, -206, 8, 0, -188, 52);
  hood.addColorStop(0, '#8e3a3e'); hood.addColorStop(1, '#4a1c28');
  ctx.fillStyle = hood;
  ctx.beginPath();
  ctx.moveTo(-34, -146);
  ctx.quadraticCurveTo(-40, -216, 0, -228);
  ctx.quadraticCurveTo(40, -216, 34, -146);
  ctx.quadraticCurveTo(16, -160, 0, -158);
  ctx.quadraticCurveTo(-16, -160, -34, -146);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.ellipse(2, -188, 19, 23, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a2430';
  ctx.beginPath(); ctx.ellipse(2, -204, 19, 11, 0, Math.PI, 0); ctx.fill();
  eyes(ctx, 3, -188, 7, 2.6, '#5a3428');
  ctx.strokeStyle = '#a86a52'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(3, -176, 6, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,120,0.45)';
  ctx.beginPath(); ctx.arc(-10, -178, 5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(16, -178, 5, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawEnemyArt(ctx, world, enemy) {
  const { art, hue, boss } = enemy.def;
  const bob = Math.sin(world.time * 2 + enemy.seed) * (boss ? 4 : 5);
  const lungeX = enemy.lunge > 0 ? -Math.sin((0.45 - enemy.lunge) / 0.45 * Math.PI) * 46 : 0;
  const x = enemy.pos.x + lungeX;
  const y = enemy.pos.y + bob * 0.4;
  const s = boss ? 1.2 : enemy.def.elite ? 1.12 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  shadow(ctx, 0, 8 - bob * 0.4, boss ? 105 : 72);
  const main = `hsl(${hue} 52% 40%)`;
  const dark = `hsl(${hue} 55% 22%)`;
  const light = `hsl(${hue} 70% 62%)`;

  if (art === 'imp') {
    cloak(ctx, 0, 0, 104, 128, main, dark, Math.sin(world.time * 3 + enemy.seed) * 4);
    // tail with spade tip
    ctx.strokeStyle = dark; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(30, -18);
    ctx.quadraticCurveTo(78, -6 + Math.sin(world.time * 4) * 8, 84, -52); ctx.stroke();
    ctx.fillStyle = P.ember;
    ctx.beginPath(); ctx.moveTo(84, -72); ctx.lineTo(96, -48); ctx.lineTo(72, -48); ctx.closePath(); ctx.fill();
    // horns + head
    ctx.fillStyle = '#e8dcc0';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 20, -138); ctx.quadraticCurveTo(sx * 46, -156, sx * 40, -182);
      ctx.quadraticCurveTo(sx * 26, -162, sx * 12, -150); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = light;
    ctx.beginPath(); ctx.ellipse(0, -124, 30, 27, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = main;
    ctx.beginPath(); ctx.ellipse(0, -104, 17, 11, 0, 0, TAU); ctx.fill();
    eyes(ctx, 0, -128, 11, 4, '#ffe27a');
    ctx.fillStyle = '#fff';
    for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(dx - 4, -108); ctx.lineTo(dx, -96); ctx.lineTo(dx + 4, -108); ctx.closePath(); ctx.fill(); }
    // little pitchfork
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-52, -6); ctx.lineTo(-58, -118); ctx.stroke();
    ctx.strokeStyle = '#c9d4e8'; ctx.lineWidth = 4;
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(-58 + dx, -116); ctx.lineTo(-58 + dx, -142); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-70, -116); ctx.lineTo(-46, -116); ctx.stroke();
  } else if (art === 'hound') {
    // quadruped ash hound, head toward hero
    const body = ctx.createLinearGradient(0, -110, 0, -30);
    body.addColorStop(0, '#5a4a42'); body.addColorStop(1, '#2e2422');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(8, -72, 76, 38, 0, 0, TAU); ctx.fill();
    // ember cracks
    ctx.strokeStyle = 'rgba(255,140,60,0.85)'; ctx.lineWidth = 2.5;
    for (const [cx, cy, len] of [[-10, -84, 30], [26, -64, 24], [48, -88, 18]]) {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + len * 0.5, cy + 8); ctx.lineTo(cx + len, cy - 4); ctx.stroke();
    }
    for (const [lx, lz] of [[-44, 0], [-26, 1], [44, 1], [62, 0]]) {
      ctx.fillStyle = lz ? '#3a2e2a' : '#241c1a';
      ctx.fillRect(lx, -52, 15, 52);
      ctx.fillRect(lx - 4, -8, 22, 8);
    }
    // tail
    ctx.strokeStyle = '#3a2e2a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(80, -88);
    ctx.quadraticCurveTo(118, -104 + Math.sin(world.time * 5 + enemy.seed) * 10, 124, -66); ctx.stroke();
    // head
    ctx.fillStyle = '#4a3a34';
    ctx.beginPath(); ctx.ellipse(-72, -96, 34, 27, 0.25, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-96, -88); ctx.lineTo(-132, -74); ctx.lineTo(-128, -58); ctx.lineTo(-92, -66);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    for (const dx of [-124, -112, -100]) { ctx.beginPath(); ctx.moveTo(dx, -66); ctx.lineTo(dx + 4, -52); ctx.lineTo(dx + 8, -66); ctx.closePath(); ctx.fill(); }
    // ears + mane spikes
    ctx.fillStyle = '#2e2422';
    for (const [ex, ey, a] of [[-58, -122, -0.4], [-38, -118, 0.1], [-16, -108, 0.5], [6, -104, 0.8]]) {
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, -30); ctx.lineTo(9, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    eyes(ctx, -82, -102, 1, 4.5, '#ffb03c');
    ctx.fillStyle = P.ember;
    ctx.beginPath(); ctx.arc(-130, -72, 5, 0, TAU); ctx.fill();
  } else if (art === 'wraith') {
    // floating glass shards around a veiled core
    const hover = Math.sin(world.time * 2.4 + enemy.seed) * 8;
    ctx.translate(0, hover - 18);
    cloak(ctx, 0, 34, 118, 178, 'rgba(120,210,225,0.5)', 'rgba(40,90,130,0.55)', Math.sin(world.time * 2) * 6);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + world.time * 0.35;
      const rx = Math.cos(a) * 74, ry = -96 + Math.sin(a) * 62;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(a + Math.PI / 2);
      const g = ctx.createLinearGradient(0, -26, 0, 26);
      g.addColorStop(0, 'rgba(210,250,255,0.95)'); g.addColorStop(1, 'rgba(90,180,220,0.55)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(11, 8); ctx.lineTo(0, 30); ctx.lineTo(-11, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(225,250,255,0.92)';
    ctx.beginPath(); ctx.ellipse(0, -138, 24, 30, 0, 0, TAU); ctx.fill();
    eyes(ctx, 0, -142, 9, 4, '#1c4a66');
    ctx.strokeStyle = '#1c4a66'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, -120, 6, 9, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#bff2ff';
    ctx.beginPath(); ctx.arc(0, -84, 10 + Math.sin(world.time * 4) * 2, 0, TAU); ctx.fill();
  } else if (art === 'revenant') {
    cloak(ctx, 0, 0, 132, 196, '#2e4a30', '#16281c', Math.sin(world.time * 1.4) * 3);
    // bark torso
    ctx.fillStyle = '#4a3626';
    ctx.beginPath();
    ctx.moveTo(-34, -158); ctx.lineTo(34, -158); ctx.lineTo(26, -40); ctx.lineTo(-26, -40);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,8,0.7)'; ctx.lineWidth = 3;
    for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(dx, -152); ctx.quadraticCurveTo(dx + 6, -96, dx - 4, -46); ctx.stroke(); }
    // branch arms with thorns
    for (const sx of [-1, 1]) {
      ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 15; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx * 32, -146);
      ctx.quadraticCurveTo(sx * 78, -118 + Math.sin(world.time * 2 + sx) * 6, sx * 88, -66); ctx.stroke();
      ctx.strokeStyle = '#cfe8b8'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const tx = sx * (52 + i * 11), ty = -128 + i * 17;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + sx * 14, ty - 12); ctx.stroke();
      }
      ctx.fillStyle = '#7ee08a';
      ctx.beginPath(); ctx.ellipse(sx * 88, -60, 12, 7, sx * 0.6, 0, TAU); ctx.fill();
    }
    // antler skull
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath(); ctx.ellipse(0, -182, 25, 29, 0, 0, TAU); ctx.fill();
    ctx.fillRect(-13, -162, 26, 16);
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sx * 16, -202);
      ctx.quadraticCurveTo(sx * 48, -228, sx * 56, -262); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx * 38, -224); ctx.lineTo(sx * 62, -238); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx * 48, -244); ctx.lineTo(sx * 70, -250); ctx.stroke();
    }
    eyes(ctx, 0, -186, 10, 4.5, '#7ee08a');
    ctx.fillStyle = '#2e2422';
    ctx.beginPath(); ctx.moveTo(0, -172); ctx.lineTo(-5, -160); ctx.lineTo(5, -160); ctx.closePath(); ctx.fill();
  } else if (art === 'golem') {
    // bell-bodied golem
    const bell = ctx.createLinearGradient(-70, -210, 70, 0);
    bell.addColorStop(0, '#e8c87a'); bell.addColorStop(0.5, '#a87c34'); bell.addColorStop(1, '#6e4e1e');
    ctx.fillStyle = bell;
    ctx.beginPath();
    ctx.moveTo(-34, -206);
    ctx.quadraticCurveTo(0, -228, 34, -206);
    ctx.quadraticCurveTo(58, -120, 74, -34);
    ctx.lineTo(84, -12); ctx.lineTo(-84, -12); ctx.lineTo(-74, -34);
    ctx.quadraticCurveTo(-58, -120, -34, -206);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,46,14,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,170,0.55)'; ctx.lineWidth = 4;
    for (const yy of [-168, -118, -64]) {
      ctx.beginPath(); ctx.moveTo(-58, yy); ctx.quadraticCurveTo(0, yy + 16, 58, yy); ctx.stroke();
    }
    // crown loop + clapper feet
    ctx.strokeStyle = '#a87c34'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -224, 17, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#4a3626';
    ctx.beginPath(); ctx.arc(-38, -2, 17, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(38, -2, 17, 0, TAU); ctx.fill();
    // stone arms
    for (const sx of [-1, 1]) {
      ctx.strokeStyle = '#7a7268'; ctx.lineWidth = 24; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx * 58, -168);
      ctx.quadraticCurveTo(sx * 104, -120, sx * 98, -58 + Math.sin(world.time * 1.8 + sx) * 5); ctx.stroke();
      ctx.fillStyle = '#8a8278';
      ctx.beginPath(); ctx.arc(sx * 98, -48 + Math.sin(world.time * 1.8 + sx) * 5, 21, 0, TAU); ctx.fill();
    }
    // face slit
    ctx.fillStyle = '#2a1c0c';
    rr(ctx, -30, -196, 60, 26, 12); ctx.fill();
    eyes(ctx, 0, -183, 14, 5, '#ffb03c');
    ctx.fillStyle = 'rgba(42,28,12,0.85)';
    ctx.beginPath(); ctx.ellipse(0, -96, 17, 24, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(0, -96, 7 + Math.sin(world.time * 3) * 1.5, 0, TAU); ctx.fill();
  } else if (art === 'duchess') {
    cloak(ctx, 0, 0, 150, 212, '#5a3a7e', '#2c1a48', Math.sin(world.time * 1.5) * 4);
    // gown sheen
    ctx.fillStyle = 'rgba(200,170,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(-16, -168); ctx.lineTo(16, -168); ctx.lineTo(44, -6); ctx.lineTo(-44, -6);
    ctx.closePath(); ctx.fill();
    // mirror fan
    ctx.save();
    ctx.translate(-72, -118 + Math.sin(world.time * 2.2) * 5);
    ctx.rotate(-0.5);
    for (let i = 0; i < 5; i++) {
      const a = -0.7 + i * 0.35;
      ctx.save(); ctx.rotate(a);
      const g = ctx.createLinearGradient(0, 0, 0, -74);
      g.addColorStop(0, '#9b7bff'); g.addColorStop(1, '#e6dcff');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, -74); ctx.lineTo(11, -74); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = P.gold;
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
    ctx.restore();
    // pale face, tall hair, crown shards
    ctx.fillStyle = '#f2e6f5';
    ctx.beginPath(); ctx.ellipse(0, -188, 23, 29, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#241436';
    ctx.beginPath(); ctx.ellipse(0, -214, 30, 26, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-27, -182, 9, 34, 0.15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(27, -182, 9, 34, -0.15, 0, TAU); ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(i * 15, -232); ctx.rotate(i * 0.22);
      ctx.fillStyle = 'rgba(220,240,255,0.92)';
      ctx.beginPath(); ctx.moveTo(0, -30 - (2 - Math.abs(i)) * 8); ctx.lineTo(7, 4); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    eyes(ctx, 0, -190, 9, 3.4, '#7a3aa8');
    ctx.strokeStyle = '#b04a6e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -172, 7, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = '#c9a8ff';
    ctx.beginPath(); ctx.arc(0, -146, 7, 0, TAU); ctx.fill();
  } else if (art === 'saint') {
    // The Hollow Saint: halo, mask, wings, bell-tolling grandeur.
    for (const sx of [-1, 1]) {
      const flap = Math.sin(world.time * 1.3) * 7;
      const wg = ctx.createLinearGradient(sx * 30, -230, sx * 190, -60);
      wg.addColorStop(0, 'rgba(240,230,210,0.95)');
      wg.addColorStop(1, 'rgba(150,130,170,0.55)');
      ctx.fillStyle = wg;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(sx * 26, -196 + i * 12);
        ctx.quadraticCurveTo(sx * (120 + i * 18), -252 + i * 30 + flap, sx * (176 - i * 8), -128 + i * 40 + flap);
        ctx.quadraticCurveTo(sx * 96, -128 + i * 34, sx * 30, -120 + i * 16);
        ctx.closePath(); ctx.fill();
      }
    }
    cloak(ctx, 0, 0, 168, 252, '#e8e0cc', '#8a7a68', Math.sin(world.time * 1.2) * 3);
    ctx.fillStyle = 'rgba(120,90,50,0.35)';
    ctx.beginPath();
    ctx.moveTo(-20, -196); ctx.lineTo(20, -196); ctx.lineTo(40, -8); ctx.lineTo(-40, -8);
    ctx.closePath(); ctx.fill();
    // arms raised in judgement
    for (const sx of [-1, 1]) {
      ctx.strokeStyle = '#d8ccb2'; ctx.lineWidth = 17; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx * 38, -188);
      ctx.quadraticCurveTo(sx * 92, -206, sx * 104, -258 + Math.sin(world.time * 1.6 + sx) * 6); ctx.stroke();
      ctx.fillStyle = '#f2e8d2';
      ctx.beginPath(); ctx.arc(sx * 106, -264 + Math.sin(world.time * 1.6 + sx) * 6, 12, 0, TAU); ctx.fill();
    }
    // halo
    ctx.save();
    ctx.shadowColor = '#ffd97a'; ctx.shadowBlur = 26;
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(0, -292, 54, 16, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    // hollow mask
    ctx.fillStyle = '#f7efda';
    ctx.beginPath(); ctx.ellipse(0, -238, 30, 40, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,70,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#171126';
    ctx.beginPath(); ctx.ellipse(-12, -246, 6.5, 10, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -246, 6.5, 10, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -216, 8, 13, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, -272); ctx.lineTo(6, -252); ctx.lineTo(16, -236); ctx.stroke();
    // chest bell
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.moveTo(-17, -158); ctx.quadraticCurveTo(0, -178, 17, -158);
    ctx.lineTo(22, -128); ctx.lineTo(-22, -128); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a5518';
    ctx.beginPath(); ctx.arc(0, -124, 7, 0, TAU); ctx.fill();
  }
  if (enemy.flash > 0) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.75, enemy.flash * 2.4)})`;
    ctx.fillRect(-190, -330, 380, 360);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

// ---- cards -------------------------------------------------------------
function motifArt(ctx, motif, hue, w, h, t) {
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, `hsl(${hue} 58% 30%)`);
  g.addColorStop(0.6, `hsl(${hue} 62% 18%)`);
  g.addColorStop(1, `hsl(${hue} 55% 10%)`);
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  // moon + spires in every painting, tinted per card
  ctx.fillStyle = `hsla(${hue + 24} 90% 82% / 0.9)`;
  ctx.beginPath(); ctx.arc(w * 0.26, -h * 0.26, h * 0.17, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(10,6,20,0.75)';
  for (let i = 0; i < 4; i++) {
    const sx = -w / 2 + i * (w / 3.4);
    ctx.beginPath();
    ctx.moveTo(sx, h / 2); ctx.lineTo(sx + w * 0.09, h * (0.02 - (i % 2) * 0.16));
    ctx.lineTo(sx + w * 0.18, h / 2); ctx.closePath(); ctx.fill();
  }
  ctx.save();
  ctx.shadowColor = `hsl(${hue} 95% 65%)`;
  ctx.shadowBlur = 16;
  const ink = `hsl(${hue} 92% 74%)`;
  const pale = '#fff6e0';
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const flame = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x, y - 34 * s);
    ctx.quadraticCurveTo(x + 20 * s, y - 6 * s, x + 12 * s, y + 16 * s);
    ctx.quadraticCurveTo(x, y + 28 * s, x - 12 * s, y + 16 * s);
    ctx.quadraticCurveTo(x - 20 * s, y - 8 * s, x, y - 34 * s);
    ctx.fill();
    ctx.fillStyle = pale;
    ctx.beginPath(); ctx.ellipse(x, y + 12 * s, 6 * s, 10 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = ink;
  };
  const sword = (x, y, a, s = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    ctx.fillStyle = pale;
    ctx.beginPath(); ctx.moveTo(-5, 18); ctx.lineTo(0, -46); ctx.lineTo(5, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.gold; ctx.fillRect(-16, 16, 32, 6);
    ctx.fillStyle = '#4a2c18'; ctx.fillRect(-3.5, 22, 7, 17);
    ctx.restore(); ctx.fillStyle = ink;
  };
  const shield = (x, y, s = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(-26, -30); ctx.lineTo(26, -30); ctx.lineTo(26, 4);
    ctx.quadraticCurveTo(26, 30, 0, 42);
    ctx.quadraticCurveTo(-26, 30, -26, 4); ctx.closePath();
    ctx.fillStyle = 'rgba(20,14,38,0.72)'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 5; ctx.stroke();
    ctx.save(); ctx.rotate(Math.PI / 4); ctx.strokeRect(-11, -11, 22, 22); ctx.restore();
    ctx.restore();
  };
  switch (motif) {
    case 'slash': sword(-6, 4, 0.8, 1.15); ctx.beginPath(); ctx.arc(0, 0, 44, -0.4, 1.5); ctx.stroke(); break;
    case 'shield': case 'veil': case 'oath': shield(0, 0, 1.15); break;
    case 'jab': case 'dagger': sword(0, 0, 2.6, 0.95); break;
    case 'fangs':
      for (const dx of [-20, 20]) { ctx.beginPath(); ctx.moveTo(dx - 13, -36); ctx.quadraticCurveTo(dx, 14, dx + 4, 42); ctx.quadraticCurveTo(dx + 14, 8, dx + 13, -36); ctx.closePath(); ctx.fillStyle = pale; ctx.fill(); }
      break;
    case 'step':
      ctx.strokeStyle = ink;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-26 + i * 26, 22 - i * 20, 17, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke(); }
      break;
    case 'flame': case 'stoke': flame(0, 2, 1.25); flame(-34, 18, 0.7); flame(34, 18, 0.7); break;
    case 'arc': sword(0, 8, 1.25, 1.3); ctx.beginPath(); ctx.arc(0, 8, 52, -1.2, 0.9); ctx.stroke(); break;
    case 'coals': case 'burst':
      for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 16, 18 + Math.sin(a) * 16); ctx.lineTo(Math.cos(a) * 50, 18 + Math.sin(a) * 50); ctx.stroke(); }
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#ff7a3c' : '#ffb03c';
        ctx.beginPath(); ctx.arc(-42 + i * 17, 34 - (i % 2) * 7, 8.5, 0, TAU); ctx.fill();
      }
      flame(0, 0, 0.85); break;
    case 'seam': case 'shatter':
      ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(-14, -12); ctx.lineTo(10, 2); ctx.lineTo(-8, 48); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-42, -26); ctx.moveTo(10, 2); ctx.lineTo(42, -8); ctx.stroke(); break;
    case 'hex': case 'design':
      ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; const px = Math.cos(a) * 36, py = Math.sin(a) * 36; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.stroke(); break;
    case 'heart':
      ctx.fillStyle = 'hsl(348 72% 46%)';
      ctx.beginPath();
      ctx.moveTo(0, 38); ctx.bezierCurveTo(-52, 2, -34, -42, -12, -42);
      ctx.bezierCurveTo(-3, -42, 0, -32, 0, -26);
      ctx.bezierCurveTo(0, -32, 3, -42, 12, -42);
      ctx.bezierCurveTo(34, -42, 52, 2, 0, 38); ctx.fill();
      flame(0, -6, 0.42); break;
    case 'riposte': sword(-16, 2, 0.7); shield(30, 10, 0.72); break;
    case 'wind':
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-46, -22 + i * 22); ctx.quadraticCurveTo(6, -38 + i * 22, 34, -18 + i * 22); ctx.arc(38, -24 + i * 22, 10, 0.4, TAU - 0.8); ctx.stroke(); }
      break;
    case 'blood':
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(30, 2, 24, 22);
      ctx.quadraticCurveTo(14, 42, 0, 42); ctx.quadraticCurveTo(-14, 42, -24, 22);
      ctx.quadraticCurveTo(-30, 2, 0, -44); ctx.fill(); break;
    case 'meteor':
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-48 + i * 13, -46 + i * 7); ctx.lineTo(-2 + i * 6, -2 + i * 6); ctx.stroke(); }
      ctx.fillStyle = 'hsl(24 62% 34%)';
      ctx.beginPath();
      ctx.moveTo(2, -8); ctx.lineTo(30, -16); ctx.lineTo(46, 8); ctx.lineTo(34, 34); ctx.lineTo(6, 38); ctx.lineTo(-10, 14);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,170,0.85)';
      for (const [cx, cy, r] of [[14, 6, 6], [30, 20, 4.5], [8, 24, 3.5]]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); }
      flame(20, 16, 0.5);
      break;
    case 'phoenix':
      flame(0, 8, 1.05);
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 8, -6); ctx.quadraticCurveTo(sx * 48, -40, sx * 52, 4); ctx.quadraticCurveTo(sx * 30, -8, sx * 10, 14); ctx.closePath(); ctx.fill(); }
      break;
    case 'storm':
      for (let i = 0; i < 3; i++) { const dx = -32 + i * 32; ctx.beginPath(); ctx.moveTo(dx + 8, -44); ctx.lineTo(dx - 12, 2); ctx.lineTo(dx + 2, 2); ctx.lineTo(dx - 8, 44); ctx.lineTo(dx + 16, -6); ctx.lineTo(dx + 2, -6); ctx.closePath(); ctx.fill(); }
      break;
    case 'burden':
      ctx.fillStyle = 'rgba(16,12,28,0.9)';
      ctx.beginPath(); ctx.ellipse(0, 6, 38, 30, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = ink; ctx.stroke();
      eyes(ctx, 0, -2, 13, 4, '#9b7bff'); break;
    default:
      ctx.save(); ctx.rotate(Math.PI / 4); ctx.strokeRect(-26, -26, 52, 52); ctx.restore();
      flame(0, 2, 0.8);
  }
  ctx.restore();
}

const RARITY_COLOR = { starter: '#a79bc4', common: '#c9d4e8', uncommon: '#3fd0c9', rare: '#ffd97a', curse: '#9b7bff' };
const TYPE_COLOR = { attack: P.cardAttack, skill: P.cardSkill, power: P.cardPower };

export function drawCard(ctx, world, card, x, y, w, h, opts = {}) {
  const def = CARDS[card.id];
  const rot = opts.rot || 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (opts.shadow !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = opts.lifted ? 30 : 16;
    ctx.shadowOffsetY = opts.lifted ? 16 : 7;
  }
  const frame = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  frame.addColorStop(0, TYPE_COLOR[def.type]);
  frame.addColorStop(1, '#171126');
  rr(ctx, -w / 2, -h / 2, w, h, 13);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = opts.selected ? '#ffd97a' : opts.playable === false ? 'rgba(167,155,196,0.4)' : 'rgba(255,217,122,0.75)';
  ctx.lineWidth = opts.selected ? 3.5 : 2;
  ctx.stroke();
  rr(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 10);
  ctx.strokeStyle = 'rgba(243,229,195,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // name banner
  text(ctx, cardName(card), 6, -h / 2 + 19, w > 160 ? 17 : 14.5, P.parchment, 'center', FONT, 'bold');
  // art window
  const aw = w - 22, ah = h * 0.42, ay = -h / 2 + 34 + ah / 2;
  ctx.save();
  rr(ctx, -aw / 2, ay - ah / 2, aw, ah, 8);
  ctx.clip();
  ctx.translate(0, ay);
  motifArt(ctx, def.motif, def.hue, aw, ah, world.time);
  ctx.restore();
  rr(ctx, -aw / 2, ay - ah / 2, aw, ah, 8);
  ctx.strokeStyle = 'rgba(232,184,75,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // type ribbon
  const ty = ay + ah / 2 + 13;
  rr(ctx, -w * 0.3, ty - 10, w * 0.6, 20, 9);
  ctx.fillStyle = 'rgba(13,10,20,0.82)';
  ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[def.rarity];
  ctx.lineWidth = 1.2;
  ctx.stroke();
  text(ctx, def.type.toUpperCase(), 0, ty + 1, 11, RARITY_COLOR[def.rarity], 'center', FONT_UI, '800');
  // rules text on parchment
  const py = ty + 16, ph = h / 2 - py - 9;
  rr(ctx, -w / 2 + 10, py, w - 20, ph, 8);
  const pg = ctx.createLinearGradient(0, py, 0, py + ph);
  pg.addColorStop(0, '#f3e5c3'); pg.addColorStop(1, '#ddc69a');
  ctx.fillStyle = pg;
  ctx.fill();
  wrap(ctx, cardText(card), 0, py + ph / 2 - 8, w - 34, w > 160 ? 14.5 : 12.5, '#33241a', w > 160 ? 18 : 15.5);
  // cost orb
  const cx = -w / 2 + 4, cy = -h / 2 + 4, cr = w > 160 ? 21 : 18;
  const orb = ctx.createRadialGradient(cx - 6, cy - 7, 3, cx, cy, cr);
  orb.addColorStop(0, '#ffe9a8'); orb.addColorStop(0.55, '#e8a83c'); orb.addColorStop(1, '#9a5c14');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5a3a0c'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${cardCost(card)}`, cx, cy + 1, cr + 3, '#2a1804', 'center', FONT, 'bold');
  // rarity gem
  ctx.save();
  ctx.translate(w / 2 - 15, -h / 2 + 17);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = RARITY_COLOR[def.rarity];
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();
  if (opts.playable === false) {
    rr(ctx, -w / 2, -h / 2, w, h, 13);
    ctx.fillStyle = 'rgba(10,8,18,0.52)';
    ctx.fill();
  }
  if (opts.price !== undefined) {
    rr(ctx, -44, h / 2 + 6, 88, 30, 9);
    ctx.fillStyle = opts.affordable ? 'rgba(23,16,38,0.94)' : 'rgba(60,24,28,0.94)';
    ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, `◉ ${opts.price}`, 0, h / 2 + 22, 17, opts.affordable ? P.goldHi : '#ff8a8e', 'center', FONT_UI, '800');
  }
  ctx.restore();
}

// ---- HUD ---------------------------------------------------------------
function topBar(ctx, world) {
  ctx.fillStyle = 'rgba(13,10,20,0.78)';
  ctx.fillRect(0, 0, FIELD.width, 52);
  ctx.fillStyle = 'rgba(232,184,75,0.4)';
  ctx.fillRect(0, 52, FIELD.width, 2);
  // HP
  text(ctx, '♥', 34, 27, 24, P.blood, 'center', FONT_UI, 'bold');
  rr(ctx, 56, 15, 210, 22, 10);
  ctx.fillStyle = '#2c1626'; ctx.fill();
  const frac = Math.max(0, world.hp / world.maxHp);
  if (frac > 0) {
    rr(ctx, 58, 17, 206 * frac, 18, 8);
    const g = ctx.createLinearGradient(58, 0, 264, 0);
    g.addColorStop(0, '#c22e3e'); g.addColorStop(1, '#ff7a5c');
    ctx.fillStyle = g; ctx.fill();
  }
  text(ctx, `${world.hp} / ${world.maxHp}`, 161, 27, 16, '#ffffff', 'center', FONT_UI, '800');
  text(ctx, `◉ ${world.gold}`, 330, 27, 19, P.goldHi, 'left', FONT_UI, '800');
  text(ctx, world.floor ? `Floor ${world.floor} / ${RUN.floors}` : 'The Cinder Vault', 640, 27, 18, P.parchment, 'center', FONT, 'bold');
  // relics
  world.relics.forEach((id, i) => {
    const x = 452 + i * 38;
    ctx.beginPath(); ctx.arc(x, 26, 15, 0, TAU);
    ctx.fillStyle = `hsl(${RELICS[id].hue} 55% 30%)`; ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, RELICS[id].icon, x, 27, 15, P.goldHi, 'center', FONT_UI, 'bold');
    hit(x - 16, 10, 32, 32, 'relicInfo', id);
  });
  button(ctx, 1012, 9, 118, 35, `Deck · ${world.deck.length}`, 'deck', null, { size: 15 });
  button(ctx, 1142, 9, 118, 35, 'Map · M', 'mapToggle', null, { size: 15 });
}

function statusChips(ctx, x, y, chips) {
  let cx = x;
  for (const [label, color] of chips) {
    ctx.font = `800 13px ${FONT_UI}`;
    const w = ctx.measureText(label).width + 18;
    rr(ctx, cx, y, w, 24, 11);
    ctx.fillStyle = 'rgba(13,10,20,0.85)'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, label, cx + w / 2, y + 13, 13, color, 'center', FONT_UI, '800');
    cx += w + 7;
  }
  return cx - x;
}

function nameplate(ctx, x, y, name, hp, maxHp, block, chips, boss = false) {
  const w = boss ? 250 : 190;
  text(ctx, name, x, y, boss ? 21 : 17, P.parchment, 'center', FONT, 'bold');
  rr(ctx, x - w / 2, y + 14, w, 17, 8);
  ctx.fillStyle = 'rgba(13,10,20,0.85)'; ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, x - w / 2 + 2, y + 16, (w - 4) * frac, 13, 6);
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#c22e3e'); g.addColorStop(1, '#ff8a5c');
    ctx.fillStyle = g; ctx.fill();
  }
  text(ctx, `${hp} / ${maxHp}`, x, y + 23, 13, '#ffffff', 'center', FONT_UI, '800');
  const all = [];
  if (block > 0) all.push([`⛨ ${block}`, P.teal]);
  all.push(...chips);
  if (all.length) {
    ctx.font = `800 13px ${FONT_UI}`;
    const total = all.reduce((s, [l]) => s + ctx.measureText(l).width + 25, -7);
    statusChips(ctx, x - total / 2, y + 38, all);
  }
}

function intentBubble(ctx, world, enemy) {
  const m = enemy.intent;
  if (!m || enemy.dead) return;
  const label = world.intentText(enemy);
  const kindWord = { attack: 'ATTACK', defend: 'DEFEND', buff: 'BUFF', debuff: 'HEX' }[m.kind];
  const color = { attack: '#ff8a8e', defend: P.teal, buff: P.goldHi, debuff: '#c9a8ff' }[m.kind];
  const x = enemy.pos.x;
  const y = enemy.pos.y - (enemy.def.boss ? 378 : enemy.def.elite ? 302 : 272) + Math.sin(world.time * 2.6 + enemy.seed) * 4;
  const w = Math.max(132, label.length * 13 + 74, (kindWord.length + m.label.length + 3) * 7.4 + 58);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rr(ctx, x - w / 2, y - 27, w, 54, 16);
  ctx.fillStyle = 'rgba(18,12,32,0.94)'; ctx.fill();
  ctx.restore();
  rr(ctx, x - w / 2, y - 27, w, 54, 16);
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 9, y + 27); ctx.lineTo(x + 9, y + 27); ctx.lineTo(x, y + 42);
  ctx.closePath();
  ctx.fillStyle = 'rgba(18,12,32,0.94)'; ctx.fill();
  ctx.strokeStyle = color; ctx.stroke();
  // icon
  ctx.save();
  ctx.translate(x - w / 2 + 27, y);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  if (m.kind === 'attack') {
    ctx.beginPath(); ctx.moveTo(-11, 12); ctx.lineTo(10, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -13); ctx.lineTo(3, -13); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13, 4); ctx.lineTo(-4, 13); ctx.stroke();
  } else if (m.kind === 'defend') {
    ctx.beginPath();
    ctx.moveTo(-11, -13); ctx.lineTo(11, -13); ctx.lineTo(11, 2);
    ctx.quadraticCurveTo(11, 13, 0, 17);
    ctx.quadraticCurveTo(-11, 13, -11, 2); ctx.closePath(); ctx.stroke();
  } else if (m.kind === 'buff') {
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(0, -15); ctx.lineTo(9, -4); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 12, 0.6, TAU - 0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5.5, TAU - 0.6, 0.6, true); ctx.stroke();
  }
  ctx.restore();
  text(ctx, label, x + 14, y - 8, 21, '#ffffff', 'center', FONT_UI, '900');
  text(ctx, `${kindWord} · ${m.label}`, x + 14, y + 14, 11.5, color, 'center', FONT_UI, '800');
}

// ---- combat screen -----------------------------------------------------
function pile(ctx, x, y, count, label, hue) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 2; i >= 0; i--) {
    ctx.save();
    ctx.rotate((i - 1) * 0.07);
    rr(ctx, -34 + i * 3, -48 - i * 3, 68, 96, 9);
    ctx.fillStyle = `hsl(${hue} 48% ${26 - i * 4}%)`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,122,0.65)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
  ctx.save(); ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = P.goldHi; ctx.lineWidth = 2.5;
  ctx.strokeRect(-13, -13, 26, 26);
  ctx.restore();
  ctx.fillStyle = P.emberHi;
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
  ctx.restore();
  text(ctx, `${count}`, x + 30, y - 52, 19, '#ffffff', 'center', FONT_UI, '900');
  text(ctx, label, x, y + 66, 13, P.muted, 'center', FONT_UI, '800');
}

function drawCombat(ctx, world) {
  const c = world.combat;
  backdrop(ctx, world);
  // turn banner
  text(ctx, c.kind === 'boss' ? 'THE HOLLOW SAINT' : c.kind === 'elite' ? 'ELITE ENCOUNTER' : `Floor ${world.floor} — Battle`,
    640, 84, 21, P.goldHi, 'center', FONT, 'bold');
  text(ctx, `Turn ${c.turn}`, 640, 110, 14, P.muted, 'center', FONT_UI, '800');

  drawHero(ctx, world);
  const heroChips = [];
  if (c.heroStr) heroChips.push([`STR ${c.heroStr}`, P.goldHi]);
  if (c.heroWeak) heroChips.push([`Weak ${c.heroWeak}`, '#c9a8ff']);
  if (c.heroVuln) heroChips.push([`Vuln ${c.heroVuln}`, '#ff8a8e']);
  if (c.powers.blockPerTurn) heroChips.push([`Bulwark ${c.powers.blockPerTurn}`, P.teal]);
  if (c.powers.regen) heroChips.push([`Regen ${c.powers.regen}`, P.green]);
  nameplate(ctx, HERO_POS.x, HERO_POS.y + 26, HERO.name, world.hp, world.maxHp, c.heroBlock, heroChips);

  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    const targeted = c.selected !== null && CARDS[c.hand.find((h) => h.uid === c.selected)?.id]?.target === 'enemy';
    if (targeted) {
      const nearMouse = Math.abs(ui.mouse.x - enemy.pos.x) < 120 && ui.mouse.y < enemy.pos.y + 20;
      const pulse = nearMouse ? 0.75 + Math.sin(world.time * 6) * 0.25 : 0.22;
      ctx.save();
      ctx.strokeStyle = `rgba(255,176,60,${pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(enemy.pos.x, enemy.pos.y - 110, enemy.def.boss ? 150 : 104, enemy.def.boss ? 190 : 150, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    drawEnemyArt(ctx, world, enemy);
    const chips = [];
    if (enemy.str) chips.push([`STR ${enemy.str}`, P.goldHi]);
    if (enemy.burn) chips.push([`Burn ${enemy.burn}`, P.emberHi]);
    if (enemy.vuln) chips.push([`Vuln ${enemy.vuln}`, '#c9a8ff']);
    if (enemy.weak) chips.push([`Weak ${enemy.weak}`, '#a79bc4']);
    nameplate(ctx, enemy.pos.x, enemy.pos.y + 26, enemy.def.name, enemy.hp, enemy.maxHp, enemy.block, chips, !!enemy.def.boss);
    intentBubble(ctx, world, enemy);
    hit(enemy.pos.x - 105, enemy.pos.y - 280, 210, 300, 'enemy', c.enemies.indexOf(enemy));
  }

  // energy orb
  const ex = 118, ey = 648;
  const orb = ctx.createRadialGradient(ex - 14, ey - 16, 6, ex, ey, 52);
  orb.addColorStop(0, '#fff0b8'); orb.addColorStop(0.5, '#ffb03c'); orb.addColorStop(1, '#c25e14');
  ctx.save();
  ctx.shadowColor = 'rgba(255,150,50,0.8)'; ctx.shadowBlur = 26;
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(ex, ey, 50, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#7a4410'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ex, ey, 50, 0, TAU); ctx.stroke();
  for (let i = 0; i < c.maxEnergy; i++) {
    const a = -Math.PI / 2 + (i / Math.max(1, c.maxEnergy)) * TAU;
    ctx.fillStyle = i < c.energy ? '#fff6e0' : 'rgba(90,50,10,0.55)';
    ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 40, ey + Math.sin(a) * 40, 5, 0, TAU); ctx.fill();
  }
  text(ctx, `${c.energy}/${c.maxEnergy}`, ex, ey + 2, 34, '#2a1804', 'center', FONT, 'bold');
  text(ctx, 'ENERGY', ex, ey + 70, 13, P.goldHi, 'center', FONT_UI, '900');

  pile(ctx, 232, 656, c.drawPile.length, 'DRAW PILE', 265);
  pile(ctx, 1052, 656, c.discard.length, 'DISCARD', 350);
  if (c.exhaust.length) text(ctx, `Exhausted · ${c.exhaust.length}`, 1052, 596, 13, P.muted, 'center', FONT_UI, '700');

  button(ctx, 1108, 600, 148, 58, 'End Turn ⏎', 'endTurn', null, { primary: true, size: 20 });
  if (world.message) {
    ctx.font = `700 16px ${FONT_UI}`;
    const mw = ctx.measureText(world.message).width + 36;
    rr(ctx, 640 - mw / 2, 140, mw, 32, 15);
    ctx.fillStyle = 'rgba(13,10,20,0.78)'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,184,75,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, world.message, 640, 157, 16, P.parchment, 'center', FONT_UI, '700');
  }
  if (c.log.length) text(ctx, c.log[0], 640, 132, 13.5, 'rgba(203,185,143,0.85)', 'center', FONT_UI, '600');

  // hand of cards, fanned
  const hand = c.hand;
  const cw = 150, ch = 210;
  const spread = Math.min(126, hand.length > 1 ? 660 / hand.length : 0);
  const startX = 676 - ((hand.length - 1) * spread) / 2;
  const layouts = hand.map((card, i) => {
    const mid = (hand.length - 1) / 2;
    const x = startX + i * spread;
    const rot = (i - mid) * 0.055;
    const y = 674 + Math.abs(i - mid) * 8;
    return { card, i, x, y, rot };
  });
  // hover: topmost card under mouse wins
  let hoverIdx = -1;
  for (let i = layouts.length - 1; i >= 0; i--) {
    const L = layouts[i];
    if (Math.abs(ui.mouse.x - L.x) < cw / 2 && ui.mouse.y > L.y - ch / 2 - 30 && ui.mouse.y < FIELD.height) { hoverIdx = i; break; }
  }
  ui.hover = hoverIdx >= 0 ? hand[hoverIdx].uid : null;
  for (const L of layouts) {
    const isHover = L.i === hoverIdx;
    const isSel = c.selected === L.card.uid;
    const lift = isSel ? 64 : isHover ? 44 : 0;
    const scale = isHover || isSel ? 1.13 : 1;
    drawCard(ctx, world, L.card, L.x, L.y - lift, cw * scale, ch * scale, {
      rot: isHover || isSel ? 0 : L.rot,
      selected: isSel,
      lifted: isHover || isSel,
      playable: cardCost(L.card) <= c.energy,
    });
    text(ctx, `${L.i + 1}`, L.x - cw / 2 + 14, L.y - lift + ch / 2 - 16, 13, 'rgba(243,229,195,0.75)', 'center', FONT_UI, '800');
    hit(L.x - cw / 2, L.y - lift - ch / 2, cw, ch, 'card', L.card.uid);
  }
  // targeting arrow from selected card to mouse
  if (c.selected !== null) {
    const sel = layouts.find((L) => L.card.uid === c.selected);
    const def = sel && CARDS[sel.card.id];
    if (sel && def?.target === 'enemy') {
      const x1 = sel.x, y1 = sel.y - 150;
      const x2 = ui.mouse.x, y2 = ui.mouse.y;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,176,60,0.9)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -world.time * 60;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 90, x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffb03c';
      ctx.beginPath(); ctx.arc(x2, y2, 9, 0, TAU); ctx.fill();
      ctx.restore();
      text(ctx, 'Choose a target — click an enemy (Esc to cancel)', 640, 192, 15.5, P.goldHi, 'center', FONT_UI, '800');
    } else if (sel) {
      text(ctx, 'Click the card again to play it (Esc to cancel)', 640, 192, 15.5, P.goldHi, 'center', FONT_UI, '800');
    }
  }
}

// ---- map ---------------------------------------------------------------
const NODE_STYLE = {
  battle: { label: 'Battle', color: '#ff8a8e', icon: '⚔' },
  elite: { label: 'Elite', color: '#ffb03c', icon: '♛' },
  event: { label: 'Mystery', color: '#c9a8ff', icon: '?' },
  rest: { label: 'Rest Site', color: '#7ee08a', icon: '✦' },
  shop: { label: 'Merchant', color: '#ffd97a', icon: '◉' },
  treasure: { label: 'Treasure', color: '#3fd0c9', icon: '◆' },
  boss: { label: 'The Hollow Saint', color: '#ffe9a8', icon: '♟' },
};
export function nodeXY(node) {
  const x = 362 + node.col * 186 + (node.jitterX || 0);
  const y = 700 - node.row * 46.4 + (node.jitterY || 0);
  return { x, y };
}
function drawMap(ctx, world, overlay = false) {
  backdrop(ctx, world, overlay ? 'dark' : 'vault');
  panel(ctx, 150, 66, 980, 700, 'rgba(20,14,36,0.88)');
  text(ctx, 'THE CINDER VAULT', 640, 96, 30, P.goldHi, 'center', FONT, 'bold');
  text(ctx, 'Climb twelve floors. The Hollow Saint tolls at the top — every path ends there.', 640, 124, 15.5, P.parchmentDim, 'center', FONT_UI, '600');
  const available = new Set(world.availableNodes().map((n) => n.id));
  // paths
  for (const node of world.map) {
    const a = nodeXY(node);
    for (const nextId of node.next) {
      const b = nodeXY(world.nodeById(nextId));
      const travelled = node.visited && world.nodeById(nextId).visited;
      const open = world.nodeId === node.id || (world.nodeId === null && node.row === 0);
      ctx.strokeStyle = travelled ? 'rgba(255,190,90,0.95)' : open ? 'rgba(255,217,122,0.55)' : 'rgba(167,155,196,0.28)';
      ctx.lineWidth = travelled ? 4 : 2.5;
      ctx.setLineDash(travelled || open ? [] : [6, 7]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 12, b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const node of world.map) {
    const { x, y } = nodeXY(node);
    const style = NODE_STYLE[node.type];
    const isAvail = available.has(node.id) && world.screen === 'map';
    const isHere = world.nodeId === node.id;
    const r = node.type === 'boss' ? 30 : 21;
    if (isAvail) {
      const pulse = 1 + Math.sin(world.time * 4.5) * 0.16;
      ctx.save();
      ctx.shadowColor = style.color; ctx.shadowBlur = 22;
      ctx.strokeStyle = style.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r * pulse + 6, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    const g = ctx.createRadialGradient(x - 6, y - 8, 3, x, y, r);
    g.addColorStop(0, node.visited ? '#5a4a7e' : '#3a2c5c');
    g.addColorStop(1, '#1c1332');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = isHere ? '#ffffff' : style.color;
    ctx.lineWidth = isHere ? 3.5 : 2.2;
    ctx.stroke();
    text(ctx, style.icon, x, y + 1, node.type === 'boss' ? 30 : 20, node.visited && !isHere ? P.muted : style.color, 'center', FONT_UI, 'bold');
    if (isHere) text(ctx, 'WREN', x, y - r - 14, 12, '#ffffff', 'center', FONT_UI, '900');
    if (node.type === 'boss') text(ctx, 'THE HOLLOW SAINT', x + 148, y + 1, 15, P.goldHi, 'left', FONT, 'bold');
    if (isAvail) {
      hit(x - 30, y - 30, 60, 60, 'node', node.id);
      if (Math.abs(ui.mouse.x - x) < 34 && Math.abs(ui.mouse.y - y) < 34) {
        rr(ctx, x - 84, y - r - 52, 168, 34, 9);
        ctx.fillStyle = 'rgba(13,10,20,0.95)'; ctx.fill();
        ctx.strokeStyle = style.color; ctx.lineWidth = 1.5; ctx.stroke();
        text(ctx, `${style.label} · Floor ${node.row + 1}`, x, y - r - 34, 15, P.parchment, 'center', FONT_UI, '800');
      }
    }
  }
  // legend
  let lx = 196;
  for (const [type, style] of Object.entries(NODE_STYLE)) {
    if (type === 'boss') continue;
    text(ctx, style.icon, lx, 740, 17, style.color, 'center', FONT_UI, 'bold');
    ctx.font = `700 13.5px ${FONT_UI}`;
    const w = ctx.measureText(style.label).width;
    text(ctx, style.label, lx + 14, 740, 13.5, P.parchmentDim, 'left', FONT_UI, '700');
    lx += 34 + w + 26;
  }
  if (world.message && world.screen === 'map') text(ctx, world.message, 640, 146, 15, P.goldHi, 'center', FONT_UI, '700');
  if (overlay) button(ctx, 1108, 96, 140, 44, 'Close · Esc', 'closeOverlay', null, { size: 16 });
}

// ---- other screens -----------------------------------------------------
function drawTitle(ctx, world) {
  backdrop(ctx, world);
  drawHero(ctx, world, 258, 566, 1.22);
  const saint = { def: { art: 'saint', hue: 48, boss: true }, pos: { x: 1032, y: 574 }, seed: 7, flash: 0, lunge: 0 };
  drawEnemyArt(ctx, world, saint);
  text(ctx, 'EMBER SIGIL', 640, 148, 92, P.goldHi, 'center', FONT, 'bold');
  ctx.save();
  ctx.shadowColor = 'rgba(255,140,50,0.75)'; ctx.shadowBlur = 30;
  text(ctx, 'EMBER SIGIL', 640, 148, 92, 'rgba(255,217,122,0.35)', 'center', FONT, 'bold');
  ctx.restore();
  text(ctx, '— a roguelike deckbuilder of the Cinder Vault —', 640, 208, 22, P.parchment, 'center', FONT, 'italic');
  rr(ctx, 352, 232, 576, 76, 16);
  ctx.fillStyle = 'rgba(13,10,20,0.72)'; ctx.fill();
  ctx.strokeStyle = 'rgba(232,184,75,0.3)'; ctx.lineWidth = 1.2; ctx.stroke();
  wrap(ctx, 'Build your deck card by card, read each enemy’s intent, and climb twelve branching floors to face the Hollow Saint. Death ends the run; the vault reshuffles.',
    640, 252, 540, 17, P.parchment, 24);
  button(ctx, 500, 330, 280, 62, 'Begin the Climb ⏎', 'start', null, { primary: true, size: 23 });
  button(ctx, 500, 408, 280, 50, world.showHelp ? 'Hide How to Play' : 'How to Play', 'help', null, { size: 18 });
  if (world.best) {
    text(ctx, `Best run: floor ${world.best.floor}${world.best.won ? ' — the Saint fell!' : ''} · score ${world.best.score}`,
      640, 492, 16, P.goldHi, 'center', FONT_UI, '700');
  }
  if (world.showHelp) {
    panel(ctx, 330, 520, 620, 196);
    const lines = [
      'Click a card (or press 1–9), then click an enemy to strike.',
      'Skills and powers: click the card again to play them.',
      'Enemies telegraph their intent above their heads — plan around it.',
      'Energy refills each turn. End Turn with the button, Enter or Space.',
      'On the map, click a glowing room. M views the map, D your deck.',
      'Rest to heal or upgrade a card. Elites guard relics. Good luck, Wren.',
    ];
    lines.forEach((l, i) => text(ctx, l, 640, 552 + i * 27, 16.5, P.parchment, 'center', FONT_UI, '600'));
  } else {
    // a fan of real cards as the title's promise
    const fan = ['meteor_sigil', 'flame_heart', 'sweeping_coals', 'phoenix_rite', 'glass_dagger'];
    fan.forEach((id, i) => {
      drawCard(ctx, world, { id, up: i === 1, uid: -i }, 640 + (i - 2) * 128, 648 + Math.abs(i - 2) * 14, 132, 186,
        { rot: (i - 2) * 0.09, playable: true });
    });
  }
  text(ctx, 'Keyboard + mouse · 0 mute · a complete run in ~15 minutes', 640, 772, 14, P.muted, 'center', FONT_UI, '600');
}

function relicCard(ctx, world, id, x, y, w = 330) {
  const relic = RELICS[id];
  panel(ctx, x - w / 2, y - 52, w, 104, 'rgba(35,26,58,0.95)');
  ctx.beginPath(); ctx.arc(x - w / 2 + 48, y, 30, 0, TAU);
  ctx.fillStyle = `hsl(${relic.hue} 55% 32%)`; ctx.fill();
  ctx.strokeStyle = P.gold; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, relic.icon, x - w / 2 + 48, y + 1, 30, P.goldHi, 'center', FONT_UI, 'bold');
  text(ctx, relic.name, x - w / 2 + 94, y - 24, 20, P.goldHi, 'left', FONT, 'bold');
  ctx.font = `600 14.5px ${FONT_UI}`;
  const words = relic.text.split(' ');
  let line = '', ly = y + 4;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > w - 112 && line) {
      text(ctx, line, x - w / 2 + 94, ly, 14.5, P.parchmentDim, 'left', FONT_UI, '600');
      ly += 20; line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) text(ctx, line, x - w / 2 + 94, ly, 14.5, P.parchmentDim, 'left', FONT_UI, '600');
}

function drawReward(ctx, world) {
  backdrop(ctx, world, 'dark');
  const r = world.reward;
  panel(ctx, 190, 92, 900, 620);
  text(ctx, 'VICTORY', 640, 150, 46, P.goldHi, 'center', FONT, 'bold');
  text(ctx, `The room falls silent. You gather ◉ ${r.gold} gold.`, 640, 192, 18, P.parchment, 'center', FONT_UI, '600');
  if (r.relic) {
    text(ctx, 'The elite guarded a relic:', 640, 232, 16, P.parchmentDim, 'center', FONT_UI, '700');
    relicCard(ctx, world, r.relic, 640, 302);
  }
  text(ctx, 'Choose a card for your deck — or skip to keep it lean.', 640, r.relic ? 374 : 252, 18, P.parchment, 'center', FONT_UI, '700');
  const cy = r.relic ? 516 : 470;
  r.cards.forEach((card, i) => {
    const x = 640 + (i - 1) * 248;
    const hovered = Math.abs(ui.mouse.x - x) < 96 && Math.abs(ui.mouse.y - cy) < 140;
    drawCard(ctx, world, card, x, cy - (hovered ? 14 : 0), hovered ? 196 : 186, hovered ? 274 : 260, { playable: true, lifted: hovered });
    text(ctx, `${i + 1}`, x, cy + 146, 15, P.muted, 'center', FONT_UI, '800');
    hit(x - 100, cy - 145, 200, 290, 'rewardCard', i);
  });
  button(ctx, 540, 664, 200, 42, 'Skip card', 'rewardSkip', null, { size: 17 });
}

function deckGrid(ctx, world, opts) {
  // opts: {title, subtitle, action, filter, y}
  panel(ctx, 130, 74, 1020, 668);
  text(ctx, opts.title, 640, 118, 32, P.goldHi, 'center', FONT, 'bold');
  if (opts.subtitle) text(ctx, opts.subtitle, 640, 150, 16, P.parchmentDim, 'center', FONT_UI, '600');
  const cards = world.deck;
  const cols = 6;
  const cw = 138, chh = 194;
  cards.slice(0, 18).forEach((card, i) => {
    const x = 640 + ((i % cols) - (cols - 1) / 2) * 158;
    const y = 282 + Math.floor(i / cols) * 208;
    const ok = !opts.filter || opts.filter(card);
    const hovered = ok && Math.abs(ui.mouse.x - x) < cw / 2 && Math.abs(ui.mouse.y - y) < chh / 2;
    drawCard(ctx, world, card, x, y - (hovered ? 10 : 0), cw, chh, { playable: ok, selected: hovered });
    if (ok && opts.action) hit(x - cw / 2, y - chh / 2, cw, chh, opts.action, card.uid);
  });
  if (cards.length > 18) text(ctx, `…and ${cards.length - 18} more`, 640, 716, 15, P.muted, 'center', FONT_UI, '700');
}

function drawShop(ctx, world) {
  backdrop(ctx, world, 'dark');
  const shop = world.shop;
  if (shop.removing) {
    deckGrid(ctx, world, {
      title: 'Remove a Card', subtitle: `The merchant burns one card from your deck for ◉ ${shop.removePrice}. Click it.`,
      action: 'removeCard',
    });
    button(ctx, 540, 700, 200, 44, 'Back', 'shopBack', null, { size: 16 });
    return;
  }
  panel(ctx, 140, 84, 1000, 636);
  text(ctx, 'THE MASKED MERCHANT', 640, 132, 34, P.goldHi, 'center', FONT, 'bold');
  text(ctx, `“Coin for cards, knight. You carry ◉ ${world.gold}.”`, 640, 166, 17, P.parchmentDim, 'center', FONT, 'italic');
  shop.cards.forEach((item, i) => {
    const x = 400 + i * 240;
    if (item.sold) {
      text(ctx, 'SOLD', x, 360, 30, P.muted, 'center', FONT, 'bold');
    } else {
      const hovered = Math.abs(ui.mouse.x - x) < 92 && Math.abs(ui.mouse.y - 360) < 140;
      drawCard(ctx, world, item.card, x, 360 - (hovered ? 12 : 0), 184, 258,
        { playable: world.gold >= item.price, price: item.price, affordable: world.gold >= item.price, lifted: hovered });
      hit(x - 94, 222, 188, 300, 'buyCard', i);
    }
  });
  if (shop.relic && !shop.relicSold) {
    relicCard(ctx, world, shop.relic, 420, 592, 420);
    button(ctx, 660, 568, 150, 48, `Buy ◉ ${shop.relicPrice}`, 'buyRelic', null,
      { size: 17, disabled: world.gold < shop.relicPrice, primary: world.gold >= shop.relicPrice });
  } else if (shop.relicSold) text(ctx, 'Relic sold — may it keep you warm.', 420, 592, 16, P.muted, 'center', FONT_UI, '600');
  button(ctx, 852, 540, 220, 48, `Heal 22 HP · ◉ ${shop.healPrice}`, 'buyHeal', null,
    { size: 16, disabled: world.gold < shop.healPrice || world.hp >= world.maxHp });
  button(ctx, 852, 600, 220, 48, `Remove card · ◉ ${shop.removePrice}`, 'shopRemoveMode', null,
    { size: 16, disabled: world.gold < shop.removePrice });
  button(ctx, 540, 664, 200, 46, 'Leave shop', 'leaveRoom', null, { size: 17 });
}

function drawRest(ctx, world) {
  backdrop(ctx, world, 'dark');
  if (world.restMode === 'upgrade') {
    deckGrid(ctx, world, {
      title: 'Hone a Card', subtitle: 'Choose one card to upgrade for the rest of the run.',
      action: 'restUpgrade', filter: (c) => !c.up,
    });
    button(ctx, 540, 700, 200, 44, 'Back', 'restBack', null, { size: 16 });
    return;
  }
  panel(ctx, 290, 110, 700, 560);
  text(ctx, 'REST SITE', 640, 168, 40, P.goldHi, 'center', FONT, 'bold');
  // campfire
  const fx = 640, fy = 420;
  for (const a of [-0.5, 0.1, 0.6]) {
    ctx.save(); ctx.translate(fx, fy + 44); ctx.rotate(a);
    ctx.fillStyle = '#4a2c18'; rr(ctx, -64, -9, 128, 18, 8); ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 3; i++) {
    const s = 1.5 - i * 0.38;
    const flick = 1 + Math.sin(world.time * 9 + i * 2) * 0.08;
    ctx.fillStyle = ['#c24e24', '#ff7a3c', '#ffb03c'][i];
    ctx.beginPath();
    ctx.moveTo(fx, fy - 96 * s * flick);
    ctx.quadraticCurveTo(fx + 44 * s, fy - 20 * s, fx + 30 * s, fy + 34 * s);
    ctx.quadraticCurveTo(fx, fy + 52 * s, fx - 30 * s, fy + 34 * s);
    ctx.quadraticCurveTo(fx - 44 * s, fy - 20 * s, fx, fy - 96 * s * flick);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath(); ctx.ellipse(fx, fy + 26, 15, 24, 0, 0, TAU); ctx.fill();
  text(ctx, 'A quiet fire in a drowned chapel. The vault, for once, lets you breathe.', 640, 228, 17, P.parchmentDim, 'center', FONT, 'italic');
  const healAmt = Math.round(world.maxHp * 0.3);
  button(ctx, 380, 540, 240, 58, `Rest · heal ${healAmt} HP`, 'restHeal', null, { primary: true, size: 18 });
  button(ctx, 660, 540, 240, 58, 'Hone · upgrade card', 'restUpgradeMode', null, { size: 18 });
  text(ctx, `HP ${world.hp} / ${world.maxHp} · Deck ${world.deck.length} cards`, 640, 632, 16, P.muted, 'center', FONT_UI, '700');
}

function drawEvent(ctx, world) {
  backdrop(ctx, world, 'dark');
  const ev = world.event;
  panel(ctx, 240, 104, 800, 592);
  text(ctx, ev.title.toUpperCase(), 640, 162, 36, P.goldHi, 'center', FONT, 'bold');
  // event vignette art: arch + glyph
  ctx.save();
  rr(ctx, 440, 196, 400, 190, 14);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 196, 0, 386);
  g.addColorStop(0, '#322452'); g.addColorStop(1, '#171126');
  ctx.fillStyle = g; ctx.fillRect(440, 196, 400, 190);
  ctx.fillStyle = 'rgba(255,217,122,0.9)';
  ctx.beginPath(); ctx.arc(730, 246, 30, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(13,10,20,0.85)';
  for (let i = 0; i < 5; i++) {
    const sx = 452 + i * 78;
    ctx.beginPath(); ctx.moveTo(sx, 386); ctx.lineTo(sx + 26, 386 - 70 - (i % 3) * 34); ctx.lineTo(sx + 52, 386); ctx.closePath(); ctx.fill();
  }
  text(ctx, ev.art === 'fountain' ? '♆' : ev.art === 'dealer' ? '☾' : '✦', 640, 292, 84, P.emberHi, 'center', FONT, 'bold');
  ctx.restore();
  rr(ctx, 440, 196, 400, 190, 14);
  ctx.strokeStyle = 'rgba(232,184,75,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  wrap(ctx, ev.body, 640, 424, 640, 18, P.parchment, 25, FONT);
  if (ev.done) {
    text(ctx, ev.done, 640, 506, 19, P.goldHi, 'center', FONT_UI, '800');
    button(ctx, 540, 560, 200, 54, 'Walk on ⏎', 'leaveRoom', null, { primary: true, size: 19 });
  } else {
    ev.choices.forEach((choice, i) => {
      const y = 486 + i * 64;
      const hovered = button(ctx, 390, y, 500, 54, '', 'eventChoice', i, { size: 17 });
      text(ctx, `${i + 1}. ${choice.label}`, 640, y + 19, 18, P.parchment, 'center', FONT_UI, '800');
      text(ctx, choice.detail, 640, y + 40, 14, hovered ? P.goldHi : P.muted, 'center', FONT_UI, '600');
    });
  }
}

function drawTreasure(ctx, world) {
  backdrop(ctx, world, 'dark');
  panel(ctx, 290, 120, 700, 540);
  text(ctx, 'TREASURE', 640, 182, 42, P.goldHi, 'center', FONT, 'bold');
  // chest
  const cx = 640, cy = 360;
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,90,0.55)'; ctx.shadowBlur = 42;
  ctx.fillStyle = '#5a3a22';
  rr(ctx, cx - 120, cy - 30, 240, 110, 12); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#6e482a';
  ctx.beginPath();
  ctx.moveTo(cx - 120, cy - 28);
  ctx.quadraticCurveTo(cx, cy - 118, cx + 120, cy - 28);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.gold; ctx.lineWidth = 4;
  for (const dx of [-84, 0, 84]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy - 84 + Math.abs(dx) * 0.42); ctx.lineTo(cx + dx, cy + 78); ctx.stroke(); }
  rr(ctx, cx - 120, cy - 34, 240, 14, 6);
  ctx.fillStyle = P.gold; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy - 4, 21, 0, TAU);
  ctx.fillStyle = '#ffd97a'; ctx.fill();
  ctx.strokeStyle = '#7a5518'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '⚿', cx, cy - 3, 24, '#5a3a0c', 'center', FONT_UI, 'bold');
  for (let i = 0; i < 14; i++) {
    const a = world.time * 0.7 + i * 2.4;
    ctx.fillStyle = 'rgba(255,217,122,0.9)';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (90 + (i % 4) * 26), cy - 70 + Math.sin(a * 1.3) * 34, 4.5, 0, TAU); ctx.fill();
  }
  text(ctx, `Inside: ◉ ${world.reward.gold} gold${world.reward.relic ? ' and a relic of the old order.' : '.'}`, 640, 486, 19, P.parchment, 'center', FONT_UI, '700');
  if (world.reward.relic) relicCard(ctx, world, world.reward.relic, 640, 556, 420);
  button(ctx, 520, 626, 240, 52, 'Claim & climb ⏎', 'claimTreasure', null, { primary: true, size: 19 });
}

function drawEnd(ctx, world, won) {
  backdrop(ctx, world, won ? 'vault' : 'dark');
  if (won) drawHero(ctx, world, 640, 470, 1.35);
  panel(ctx, 340, won ? 470 : 190, 600, won ? 250 : 420, 'rgba(20,14,36,0.92)');
  const ty = won ? 524 : 262;
  text(ctx, won ? 'THE SAINT FALLS SILENT' : 'THE VAULT KEEPS YOU', 640, ty, won ? 34 : 40, won ? P.goldHi : '#ff8a8e', 'center', FONT, 'bold');
  text(ctx, won ? 'Dawn leaks through the great window. Wren sheathes the ember blade.'
    : `Wren fell on floor ${world.floor} of ${RUN.floors}. The cards scatter; the vault reshuffles.`,
    640, ty + 42, 16.5, P.parchmentDim, 'center', FONT, 'italic');
  const mins = Math.floor(world.elapsed / 60), secs = Math.floor(world.elapsed % 60);
  const rows = [
    ['Floors climbed', `${world.floor} / ${RUN.floors}`],
    ['Enemies slain', `${world.stats.kills}`],
    ['Cards played', `${world.stats.cardsPlayed}`],
    ['Damage dealt', `${world.stats.damageDealt}`],
    ['Deck size', `${world.deck.length} cards · ${world.relics.length} relics`],
    ['Run time', `${mins}:${String(secs).padStart(2, '0')}`],
  ];
  rows.forEach(([k, v], i) => {
    const y = ty + 84 + i * 27;
    if (won && i > 2) return;
    text(ctx, k, 500, y, 16, P.muted, 'left', FONT_UI, '700');
    text(ctx, v, 780, y, 16, P.parchment, 'right', FONT_UI, '800');
  });
  button(ctx, 500, won ? 648 : 540, 280, 56, 'New Run ⏎', 'start', null, { primary: true, size: 21 });
}

function drawFloaters(ctx, world) {
  for (const f of world.floaters) {
    const a = Math.max(0, 1 - f.t / f.life);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 6;
    text(ctx, f.text, f.x, f.y, f.big ? 34 : 24, f.color, 'center', FONT_UI, '900');
    ctx.restore();
  }
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function render(ctx, world) {
  ui.hitboxes = [];
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'map') drawMap(ctx, world);
  else if (world.screen === 'combat') drawCombat(ctx, world);
  else if (world.screen === 'reward') drawReward(ctx, world);
  else if (world.screen === 'shop') drawShop(ctx, world);
  else if (world.screen === 'rest') drawRest(ctx, world);
  else if (world.screen === 'event') drawEvent(ctx, world);
  else if (world.screen === 'treasure') drawTreasure(ctx, world);
  else if (world.screen === 'win') drawEnd(ctx, world, true);
  else if (world.screen === 'lose') drawEnd(ctx, world, false);
  if (world.screen !== 'title') topBar(ctx, world);
  if (world.showDeck) {
    ctx.fillStyle = 'rgba(6,4,12,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    deckGrid(ctx, world, { title: `Your Deck · ${world.deck.length} cards`, subtitle: 'Every card you have gathered this run. Esc or D to close.' });
    button(ctx, 1108, 96, 140, 44, 'Close · Esc', 'closeOverlay', null, { size: 16 });
  } else if (world.showMap && world.screen !== 'map' && world.screen !== 'title') {
    ctx.fillStyle = 'rgba(6,4,12,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawMap(ctx, world, true);
  }
  if (world.relicInfo && RELICS[world.relicInfo]) {
    relicCard(ctx, world, world.relicInfo, 640, 700, 440);
  }
  drawFloaters(ctx, world);
  vignette(ctx);
  ctx.restore();
}
