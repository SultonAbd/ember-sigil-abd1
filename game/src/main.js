// Boot, input and the frame loop. Mouse clicks land on the hitboxes render.js
// recorded last frame; keys mirror every mouse action (1-9 cards, Enter/Space
// end turn, M map, D deck, Esc cancel, H help, M mute is Shift+M... no: plain
// M is the map, so mute lives on the 0 key and the title hint says so).

import { FIELD } from './config.js';
import { CARDS, cardCost } from './cards.js';
import { World } from './world.js';
import { render, ui } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';
import { seedFromUrl } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = seedFromUrl();
const world = new World(seed);
world.showHelp = false;
world.showDeck = false;
world.showMap = false;
world.relicInfo = null;
try { world.best = JSON.parse(localStorage.getItem('ember-sigil.best') || 'null'); } catch { world.best = null; }

const shot = params.get('shot');
if (shot) {
  window.__shotInfo = stageShot(shot, world);
  window.__shotReady = false;
}
window.__world = world;

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  view = {
    scale,
    ox: (canvas.width - FIELD.width * scale) / 2,
    oy: (canvas.height - FIELD.height * scale) / 2,
  };
}
addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function drainEvents() {
  for (const name of world.events) if (sfx[name]) sfx[name]();
  world.events.length = 0;
  status.textContent = world.message || '';
}

function selectOrPlay(uid) {
  const c = world.combat;
  if (!c) return;
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  if (cardCost(card) > c.energy) {
    world.message = 'Not enough Energy for that card.';
    sfx.error();
    return;
  }
  if (c.selected === uid) {
    const def = CARDS[card.id];
    if (def.target === 'enemy') {
      const first = c.enemies.findIndex((e) => !e.dead);
      world.playCard(uid, first);
    } else {
      world.playCard(uid, null);
    }
    return;
  }
  c.selected = uid;
  sfx.select();
  const def = CARDS[card.id];
  world.message = def.target === 'enemy'
    ? `${def.name}: click an enemy to strike.`
    : `${def.name}: click again to play.`;
}

function act(action, data) {
  ensureAudio();
  if (action !== 'relicInfo') world.relicInfo = null;
  switch (action) {
    case 'start': world.showDeck = false; world.showMap = false; world.startRun(); break;
    case 'help': world.showHelp = !world.showHelp; sfx.select(); break;
    case 'node': world.enterNode(data); break;
    case 'card': selectOrPlay(data); break;
    case 'enemy': {
      const c = world.combat;
      if (c && c.selected !== null) {
        const card = c.hand.find((h) => h.uid === c.selected);
        if (card && CARDS[card.id].target === 'enemy') world.playCard(c.selected, data);
        else if (card) world.playCard(c.selected, null);
      } else {
        const enemy = c?.enemies[data];
        if (enemy) {
          world.message = `${enemy.def.name}: intent ${enemy.intent.label} (${world.intentText(enemy)}). Select a card first.`;
          sfx.hover();
        }
      }
      break;
    }
    case 'endTurn': world.endTurn(); break;
    case 'rewardCard': world.pickReward(data); break;
    case 'rewardSkip': world.pickReward(null); break;
    case 'buyCard': world.buyCard(data); break;
    case 'buyRelic': world.buyRelic(); break;
    case 'buyHeal': world.buyHeal(); break;
    case 'shopRemoveMode': world.shop.removing = true; sfx.select(); break;
    case 'shopBack': world.shop.removing = false; break;
    case 'removeCard': world.removeCard(data); break;
    case 'leaveRoom': world.backToMap(); break;
    case 'restHeal': world.restHeal(); break;
    case 'restUpgradeMode': world.restMode = 'upgrade'; sfx.select(); break;
    case 'restBack': world.restMode = null; break;
    case 'restUpgrade': world.restUpgrade(data); break;
    case 'eventChoice': world.chooseEvent(data); break;
    case 'claimTreasure': world.claimTreasure(); break;
    case 'deck': world.showDeck = !world.showDeck; world.showMap = false; sfx.select(); break;
    case 'mapToggle':
      if (world.screen !== 'map') { world.showMap = !world.showMap; world.showDeck = false; }
      sfx.select();
      break;
    case 'closeOverlay': world.showDeck = false; world.showMap = false; break;
    case 'relicInfo': world.relicInfo = world.relicInfo === data ? null : data; sfx.hover(); break;
    default: break;
  }
  drainEvents();
}

canvas.addEventListener('pointermove', (event) => {
  ui.mouse = toGame(event);
});
canvas.addEventListener('pointerdown', (event) => {
  ui.mouse = toGame(event);
  const boxes = ui.hitboxes;
  for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    if (ui.mouse.x >= b.x && ui.mouse.x <= b.x + b.w && ui.mouse.y >= b.y && ui.mouse.y <= b.y + b.h) {
      act(b.action, b.data);
      return;
    }
  }
  if (world.combat) world.combat.selected = null;
  world.relicInfo = null;
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
  ensureAudio();
  if (key === 'escape') {
    if (world.showDeck || world.showMap) act('closeOverlay');
    else if (world.combat?.selected !== null && world.combat) world.combat.selected = null;
    else if (world.screen === 'shop' && world.shop?.removing) act('shopBack');
    else if (world.screen === 'rest' && world.restMode === 'upgrade') act('restBack');
    return;
  }
  if (key === '0') { const muted = toggleMute(); world.message = muted ? 'Sound off.' : 'Sound on.'; return; }
  if (key === 'd' && world.screen !== 'title') { act('deck'); return; }
  if (key === 'm' && world.screen !== 'title' && world.screen !== 'map') { act('mapToggle'); return; }
  if (key === 'h' && world.screen === 'title') { act('help'); return; }
  if (key === 'enter' || key === ' ') {
    if (world.screen === 'title' || world.screen === 'win' || world.screen === 'lose') act('start');
    else if (world.screen === 'combat' && !world.showDeck && !world.showMap) act('endTurn');
    else if (world.screen === 'treasure') act('claimTreasure');
    else if (world.screen === 'event' && world.event?.done) act('leaveRoom');
    return;
  }
  const num = Number(key);
  if (Number.isInteger(num) && num >= 1 && num <= 9) {
    if (world.screen === 'combat' && world.combat) {
      const card = world.combat.hand[num - 1];
      if (card) act('card', card.uid);
    } else if (world.screen === 'reward' && num <= 3) act('rewardCard', num - 1);
    else if (world.screen === 'event' && !world.event?.done && num <= 3) act('eventChoice', num - 1);
    else if (world.screen === 'map') {
      const node = world.availableNodes()[num - 1];
      if (node) act('node', node.id);
    }
  }
});

let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) world.update(dt);
  else world.update(0); // staged scenes hold their pose; ambient time is set by shots.js
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0a14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  render(ctx, world);
  drainEvents();
  frames += 1;
  if (shot && frames >= 4) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
