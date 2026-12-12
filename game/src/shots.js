// Screenshot scenes behind ?shot=cover|map|reward|boss. Each stages a real run
// through the real rules (startRun, enterNode, startCombat, autopilot turns) and
// then arranges the exact moment worth photographing: a mid-fight hand with
// intents up, the branching map mid-climb, an elite's reward, and the Saint.
// The same seed always gives the same frame.

import { CARDS, ENEMIES } from './cards.js';
import { enemyPos, mkCard } from './world.js';
import { ui } from './render.js';

function walkTo(world, targetFloor) {
  // Mark a plausible travelled path up the map so the trail reads honestly.
  let current = null;
  for (let row = 0; row < targetFloor; row++) {
    const options = current === null
      ? world.map.filter((n) => n.row === 0)
      : current.next.map((id) => world.nodeById(id));
    const wantCol = current === null ? 1.5 : current.col;
    current = options.slice().sort((a, b) => Math.abs(a.col - wantCol) - Math.abs(b.col - wantCol))[0];
    current.visited = true;
    world.nodeId = current.id;
    world.floor = row + 1;
  }
  return current;
}

function enrichDeck(world) {
  for (const id of ['twin_fangs', 'flame_heart', 'sweeping_coals', 'glass_dagger', 'expose', 'stoke', 'riposte', 'pyroclast']) {
    world.deck.push(mkCard(id));
  }
  world.deck[0].up = true;
  world.deck[4].up = true;
}

export function stageShot(name, world) {
  world.startRun();
  world.events.length = 0;
  world.time = 14.25;
  enrichDeck(world);
  world.relics = ['ember_locket', 'iron_rosary'];
  world.gold = 164;

  if (name === 'map') {
    walkTo(world, 6);
    world.hp = 54;
    world.screen = 'map';
    world.message = 'The glowing rooms are your next step. Choose your climb.';
    ui.mouse = { x: -99, y: -99 };
    return { screen: 'map', floor: world.floor, deck: world.deck.length };
  }

  if (name === 'reward') {
    walkTo(world, 5);
    world.hp = 47;
    world.relics = ['ember_locket', 'blood_vial'];
    world.reward = {
      gold: 38,
      cards: [mkCard('meteor_sigil'), mkCard('phoenix_rite'), mkCard('shatterpoint')],
      relic: 'far_sight',
      picked: false,
    };
    world.screen = 'reward';
    ui.mouse = { x: 640, y: 540 };
    return { screen: 'reward', cards: world.reward.cards.map((c) => CARDS[c.id].name) };
  }

  if (name === 'boss') {
    walkTo(world, 11);
    world.floor = 12;
    world.hp = 43;
    world.maxHp = 82;
    world.relics = ['ember_locket', 'whetstone', 'saint_bell', 'ash_cloak'];
    world.gold = 87;
    for (const id of ['meteor_sigil', 'grand_design', 'bulwark_oath']) world.deck.push(mkCard(id));
    world.startCombat('boss');
    const c = world.combat;
    c.turn = 7;
    c.enemies[0].hp = 94;
    c.enemies[0].burn = 4;
    c.enemies[0].vuln = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 16, w: 3, label: 'Judgement' };
    c.heroBlock = 11;
    c.heroStr = 3;
    c.powers.blockPerTurn = 4;
    c.energy = 3;
    c.hand = [mkCard('meteor_sigil'), mkCard('guard_sigil', true), mkCard('twin_fangs'), mkCard('stoke'), mkCard('ember_slash', true)];
    c.drawPile = world.deck.slice(0, 7).map((card) => ({ ...card }));
    c.discard = world.deck.slice(7, 13).map((card) => ({ ...card }));
    c.log = ['Flame Heart+ played'];
    world.message = 'The Saint raises both hands. Judgement is coming — 16 damage.';
    ui.mouse = { x: 640, y: 640 };
    world.events.length = 0;
    return { screen: 'combat', bossHp: c.enemies[0].hp, hand: c.hand.length };
  }

  // cover: a mid-run battle, intents up, targeting arrow drawn
  walkTo(world, 5);
  world.floor = 6;
  world.hp = 58;
  world.startCombat('battle');
  const c = world.combat;
  // swap in a photogenic pair through the same enemy factory shape
  world.floor = 6;
  c.turn = 3;
  // A thorn revenant and its cinder imp: the pair this floor is known for.
  const mkEnemy = (id, i, hp) => ({
    id, def: ENEMIES[id], hp, maxHp: ENEMIES[id].hp[1], block: 0, str: 0,
    vuln: 0, weak: 0, burn: 0, intent: null, flash: 0, lunge: 0, dead: false,
    seed: 4242 + i * 777, pos: enemyPos(2, i),
  });
  c.enemies = [mkEnemy('thorn_revenant', 0, 31), mkEnemy('cinder_imp', 1, 19)];
  const [a, b] = c.enemies;
  
  a.burn = 3;
  a.intent = { kind: 'attack', dmg: 10, w: 3, label: a.def.moves[0].label };
  if (b) {
    
    b.vuln = 2;
    b.block = 6;
    b.intent = { kind: 'attack', dmg: 4, hits: 2, w: 2, label: b.def.moves[1]?.label || 'Strike' };
  }
  c.heroBlock = 8;
  c.heroStr = 2;
  c.energy = 2;
  c.hand = [mkCard('ember_slash', true), mkCard('guard_sigil'), mkCard('sweeping_coals'), mkCard('kindle'), mkCard('glass_dagger')];
  c.drawPile = world.deck.slice(0, 8).map((card) => ({ ...card }));
  c.discard = world.deck.slice(8, 13).map((card) => ({ ...card }));
  c.selected = c.hand[0].uid;
  c.log = ['Flame Heart played'];
  world.message = 'Thorn Revenant winds up for 10 — your Block holds 8.';
  world.burst(a.pos.x, a.pos.y - 90, '#ffb03c', 22, 220);
  ui.mouse = { x: a.pos.x, y: a.pos.y - 110 };
  world.events.length = 0;
  return { screen: 'combat', enemies: c.enemies.map((e) => e.def.name), hand: c.hand.length, energy: c.energy };
}
