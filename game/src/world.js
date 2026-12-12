// The run itself: map generation, card combat, rewards, shops, rests and events.
// Pure state + rules — render.js only paints what is here, main.js only feeds it
// clicks and keys. Every action pushes sound names into `events` for main to play
// and floating combat text into `floaters` for render to draw.

import { COMBAT, HERO, REST, RUN, SHOP } from './config.js';
import { CARDS, ENCOUNTERS, ENEMIES, EVENTS, REWARD_POOL, RELIC_POOL, STARTER_DECK, cardCost, cardFx } from './cards.js';
import { makeRng } from './random.js';

let uidSeq = 1;
const mkCard = (id, up = false) => ({ id, up, uid: uidSeq++ });

export const HERO_POS = { x: 292, y: 486 };
export function enemyPos(count, i, boss = false) {
  if (boss) return { x: 920, y: 462 };
  const xs = count === 1 ? [905] : count === 2 ? [790, 1035] : [720, 905, 1090];
  return { x: xs[i] ?? 905, y: 486 };
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.screen = 'title';
    this.events = [];
    this.floaters = [];
    this.particles = [];
    this.shake = 0;
    this.time = 0;
    this.best = null;
    this.resetRun();
  }

  resetRun() {
    this.hp = HERO.maxHp;
    this.maxHp = HERO.maxHp;
    this.gold = HERO.startGold;
    this.deck = STARTER_DECK.map((id) => mkCard(id));
    this.relics = [];
    this.map = this.genMap();
    this.nodeId = null;
    this.floor = 0;
    this.combat = null;
    this.reward = null;
    this.shop = null;
    this.event = null;
    this.restMode = null;
    this.showDeck = false;
    this.message = '';
    this.stats = { kills: 0, cardsPlayed: 0, damageDealt: 0, turns: 0, goldEarned: 0, elites: 0 };
    this.elapsed = 0;
  }

  startRun() {
    this.rng = makeRng(this.seed);
    this.resetRun();
    this.screen = 'map';
    this.message = 'Choose your first room, Wren.';
    this.events.push('mapStep');
  }

  // ---- map -------------------------------------------------------------
  genMap() {
    const rng = this.rng;
    const rows = [];
    for (let row = 0; row < RUN.floors; row++) {
      let cols;
      if (row === RUN.floors - 1) cols = [1.5];
      else if (row === 0) cols = [0, 1, 2, 3].filter(() => rng.chance(0.82));
      else cols = rng.shuffle([0, 1, 2, 3]).slice(0, rng.int(3, 4)).sort((a, b) => a - b);
      if (cols.length < 2 && row < RUN.floors - 1) cols = [0, 2];
      rows.push(cols.map((col) => ({
        id: `r${row}c${col}`, row, col, type: 'battle', next: [], visited: false,
        jitterX: rng.range(-16, 16), jitterY: rng.range(-8, 8),
      })));
    }
    for (let row = 0; row < RUN.floors - 1; row++) {
      for (const node of rows[row]) {
        const sorted = rows[row + 1].slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
        node.next.push(sorted[0].id);
        if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
      }
      for (const target of rows[row + 1]) {
        if (!rows[row].some((n) => n.next.includes(target.id))) {
          const nearest = rows[row].slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
          nearest.next.push(target.id);
        }
      }
    }
    for (const rowNodes of rows) {
      for (const node of rowNodes) node.type = this.roomType(node.row);
    }
    return rows.flat();
  }

  roomType(row) {
    const rng = this.rng;
    if (row === RUN.floors - 1) return 'boss';
    if (row === 0) return 'battle';
    if (row === RUN.floors - 2) return 'rest';
    if (row === 5) return rng.chance(0.6) ? 'treasure' : 'event';
    const roll = rng.next();
    if (row >= RUN.eliteFrom && roll < 0.16) return 'elite';
    if (roll < 0.30) return 'event';
    if (roll < 0.42) return 'rest';
    if (roll < 0.53) return 'shop';
    if (roll < 0.58) return 'treasure';
    return 'battle';
  }

  nodeById(id) { return this.map.find((n) => n.id === id); }
  availableNodes() {
    if (this.nodeId === null) return this.map.filter((n) => n.row === 0);
    return this.nodeById(this.nodeId).next.map((id) => this.nodeById(id));
  }
  hasRelic(id) { return this.relics.includes(id); }

  enterNode(id) {
    const node = this.nodeById(id);
    if (!node || !this.availableNodes().includes(node)) return false;
    node.visited = true;
    this.nodeId = id;
    this.floor = node.row + 1;
    this.events.push('mapStep');
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') this.startCombat(node.type);
    else if (node.type === 'shop') { this.genShop(); this.screen = 'shop'; }
    else if (node.type === 'rest') { this.restMode = null; this.screen = 'rest'; }
    else if (node.type === 'event') { this.event = { ...this.rng.pick(EVENTS), done: null }; this.screen = 'event'; }
    else if (node.type === 'treasure') { this.genTreasure(); this.screen = 'treasure'; }
    return true;
  }

  backToMap() {
    this.combat = null; this.reward = null; this.shop = null; this.event = null;
    this.screen = 'map';
    this.message = this.floor >= RUN.floors - 1 ? 'The Saint waits above.' : 'The vault branches. Choose.';
  }

  // ---- combat ----------------------------------------------------------
  startCombat(kind) {
    const tier = kind === 'boss' ? 'boss' : kind === 'elite' ? 'elite'
      : this.floor <= 3 ? 'early' : this.floor <= 7 ? 'mid' : 'late';
    const group = this.rng.pick(ENCOUNTERS[tier]);
    const scale = 1 + Math.max(0, this.floor - 4) * 0.045;
    const enemies = group.map((id, i) => {
      const def = ENEMIES[id];
      const hp = Math.round(this.rng.int(def.hp[0], def.hp[1]) * (def.boss || def.elite ? 1 : scale));
      return {
        id, def, hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, burn: 0,
        intent: null, flash: 0, lunge: 0, dead: false, seed: this.rng.int(1, 99999),
        pos: enemyPos(group.length, i, !!def.boss),
      };
    });
    this.combat = {
      kind, enemies,
      drawPile: this.rng.shuffle(this.deck.map((c) => ({ ...c }))),
      hand: [], discard: [], exhaust: [],
      energy: HERO.energy, maxEnergy: HERO.energy, turn: 0,
      heroBlock: this.hasRelic('iron_rosary') ? 8 : 0,
      heroStr: this.hasRelic('whetstone') ? 1 : 0,
      heroVuln: 0, heroWeak: 0,
      powers: { blockPerTurn: 0, regen: 0 },
      cloakReady: this.hasRelic('ash_cloak'),
      selected: null, over: false, log: [],
    };
    for (const e of enemies) e.intent = this.chooseIntent(e);
    this.screen = 'combat';
    this.message = kind === 'boss' ? 'The Hollow Saint tolls once. Answer.' : kind === 'elite' ? 'An elite bars the way!' : 'Steel out, Wren.';
    if (kind === 'boss' || kind === 'elite') this.events.push('bell');
    this.beginTurn(true);
  }

  chooseIntent(enemy) {
    const moves = enemy.def.moves;
    const total = moves.reduce((s, m) => s + m.w, 0);
    let roll = this.rng.next() * total;
    for (const m of moves) { roll -= m.w; if (roll <= 0) return { ...m }; }
    return { ...moves[0] };
  }

  intentText(enemy) {
    const m = enemy.intent;
    if (!m) return '';
    if (m.kind === 'attack') {
      const dmg = this.attackDamage(m.dmg + enemy.str, enemy.weak > 0, this.combat?.heroVuln > 0);
      return m.hits > 1 ? `${dmg}×${m.hits}` : `${dmg}`;
    }
    if (m.kind === 'defend') return `${m.block}`;
    if (m.kind === 'buff') return `+${m.str} STR`;
    if (m.kind === 'debuff') return m.weak ? `${m.weak} Weak` : `${m.vuln} Vuln`;
    return '';
  }

  attackDamage(base, attackerWeak, defenderVuln) {
    let dmg = base;
    if (attackerWeak) dmg = Math.floor(dmg * COMBAT.weakMult);
    if (defenderVuln) dmg = Math.floor(dmg * COMBAT.vulnerableMult);
    return Math.max(0, dmg);
  }

  beginTurn(first = false) {
    const c = this.combat;
    c.turn += 1;
    this.stats.turns += 1;
    if (!first) c.heroBlock = 0;
    if (c.powers.blockPerTurn) c.heroBlock += c.powers.blockPerTurn;
    if (c.powers.regen) this.heal(c.powers.regen, true);
    c.energy = c.maxEnergy + (first && this.hasRelic('ember_locket') ? 1 : 0);
    this.drawCards(HERO.draw + (first && this.hasRelic('far_sight') ? 1 : 0));
    this.events.push('turn');
  }

  drawCards(n) {
    const c = this.combat;
    for (let i = 0; i < n; i++) {
      if (c.hand.length >= 10) return;
      if (c.drawPile.length === 0) {
        if (c.discard.length === 0) return;
        c.drawPile = this.rng.shuffle(c.discard);
        c.discard = [];
      }
      c.hand.push(c.drawPile.pop());
    }
  }

  floater(x, y, text, color = '#ffd97a', big = false) {
    this.floaters.push({ x, y, text, color, big, t: 0, life: big ? 1.6 : 1.15 });
  }
  burst(x, y, color, n = 16, speed = 190) {
    for (let i = 0; i < n; i++) {
      const a = this.rng.next() * Math.PI * 2;
      const v = this.rng.range(speed * 0.3, speed);
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: this.rng.range(0.35, 0.8), color, size: this.rng.range(2, 5) });
    }
  }

  heal(amount, quiet = false) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    if (this.hp > before && !quiet) { this.floater(HERO_POS.x, HERO_POS.y - 150, `+${this.hp - before}`, '#7ee08a'); this.events.push('heal'); }
    return this.hp - before;
  }

  damageEnemy(enemy, raw, opts = {}) {
    if (enemy.dead) return 0;
    let dmg = this.attackDamage(raw + (opts.fromCard ? this.combat.heroStr : 0),
      opts.fromCard && this.combat.heroWeak > 0, enemy.vuln > 0);
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
    enemy.hp -= dmg;
    enemy.flash = 0.28;
    this.stats.damageDealt += dmg;
    this.floater(enemy.pos.x + this.rng.range(-24, 24), enemy.pos.y - (enemy.def.boss ? 210 : 150),
      blocked && !dmg ? `Blocked ${blocked}` : `${dmg}`, dmg >= 18 ? '#ffb03c' : '#ffffff', dmg >= 18);
    this.burst(enemy.pos.x, enemy.pos.y - 70, '#ffb03c', dmg >= 18 ? 30 : 15);
    if (enemy.hp <= 0) {
      enemy.hp = 0; enemy.dead = true;
      this.stats.kills += 1;
      this.floater(enemy.pos.x, enemy.pos.y - 190, 'SLAIN', '#ffd97a', true);
      this.burst(enemy.pos.x, enemy.pos.y - 80, '#e8b84b', 42, 260);
      this.events.push('death');
    } else this.events.push(dmg >= 18 ? 'bigHit' : 'hit');
    if (dmg >= 14) this.shake = Math.max(this.shake, 7);
    return dmg;
  }

  damageHero(raw, attacker = null) {
    const c = this.combat;
    if (c && c.cloakReady && raw > 0) {
      c.cloakReady = false;
      this.floater(HERO_POS.x, HERO_POS.y - 170, 'Ash Cloak!', '#9b7bff', true);
      return 0;
    }
    let dmg = raw;
    if (c) {
      const blocked = Math.min(c.heroBlock, dmg);
      c.heroBlock -= blocked;
      dmg -= blocked;
      if (blocked) this.events.push('block');
    }
    if (dmg > 0) {
      this.hp -= dmg;
      this.floater(HERO_POS.x + this.rng.range(-20, 20), HERO_POS.y - 165, `-${dmg}`, '#ff8a8e', dmg >= 14);
      this.burst(HERO_POS.x, HERO_POS.y - 80, '#e5484d', 18);
      this.shake = Math.max(this.shake, dmg >= 14 ? 9 : 5);
      this.events.push('hurt');
    } else if (raw > 0) {
      this.floater(HERO_POS.x, HERO_POS.y - 165, 'Blocked', '#3fd0c9');
    }
    if (this.hp <= 0) { this.hp = 0; this.loseRun(); }
    return dmg;
  }

  playCard(uid, targetIdx = null) {
    const c = this.combat;
    if (!c || c.over) return false;
    const idx = c.hand.findIndex((card) => card.uid === uid);
    if (idx < 0) return false;
    const card = c.hand[idx];
    const def = CARDS[card.id];
    const fx = cardFx(card);
    const cost = cardCost(card);
    if (cost > c.energy) { this.message = 'Not enough Energy.'; this.events.push('error'); return false; }
    const living = c.enemies.filter((e) => !e.dead);
    let target = targetIdx !== null ? c.enemies[targetIdx] : living[0];
    if (def.target === 'enemy' && (!target || target.dead)) return false;
    c.energy -= cost;
    c.hand.splice(idx, 1);
    c.selected = null;
    this.stats.cardsPlayed += 1;
    this.events.push('playCard');
    this.burst(HERO_POS.x + 60, HERO_POS.y - 90, '#ffb03c', 10, 130);

    if (fx.selfDmg) this.damageHero(fx.selfDmg);
    if (fx.block) { c.heroBlock += fx.block; this.floater(HERO_POS.x, HERO_POS.y - 150, `+${fx.block} Block`, '#3fd0c9'); this.events.push('block'); }
    if (fx.str) { c.heroStr += fx.str; this.floater(HERO_POS.x, HERO_POS.y - 180, `+${fx.str} Strength`, '#ffd97a', true); }
    if (fx.blockPerTurn) c.powers.blockPerTurn += fx.blockPerTurn;
    if (fx.regen) c.powers.regen += fx.regen;
    if (fx.heal) this.heal(fx.heal);
    if (fx.energy) c.energy += fx.energy;

    const hits = fx.hits || 1;
    if (fx.dmg) {
      if (card.id === 'storm_of_sparks') {
        for (let h = 0; h < hits; h++) {
          const alive = c.enemies.filter((e) => !e.dead);
          if (!alive.length) break;
          this.damageEnemy(this.rng.pick(alive), fx.dmg, { fromCard: true });
        }
      } else if (def.target === 'all') {
        for (let h = 0; h < hits; h++) for (const e of living) this.damageEnemy(e, fx.dmg, { fromCard: true });
      } else {
        for (let h = 0; h < hits; h++) this.damageEnemy(target, fx.dmg, { fromCard: true });
      }
    }
    const statusTargets = def.target === 'all' ? living : def.target === 'enemy' ? [target] : [];
    for (const e of statusTargets) {
      if (e.dead) continue;
      if (fx.burn) { e.burn += fx.burn; this.floater(e.pos.x, e.pos.y - 185, `Burn ${e.burn}`, '#ff7a3c'); this.events.push('burn'); }
      if (fx.vuln) { e.vuln += fx.vuln; this.floater(e.pos.x, e.pos.y - 185, `Vulnerable ${e.vuln}`, '#9b7bff'); }
      if (fx.weak) { e.weak += fx.weak; this.floater(e.pos.x, e.pos.y - 185, `Weak ${e.weak}`, '#a79bc4'); }
    }
    if (fx.draw) this.drawCards(fx.draw);
    if (def.type === 'power' || fx.exhaust) c.exhaust.push(card);
    else c.discard.push(card);
    c.log.unshift(`${def.name}${card.up ? '+' : ''} played`);
    c.log = c.log.slice(0, 4);
    this.checkCombatEnd();
    return true;
  }

  endTurn() {
    const c = this.combat;
    if (!c || c.over) return;
    c.discard.push(...c.hand);
    c.hand = [];
    c.selected = null;
    // Burn ticks, then each living enemy performs its telegraphed intent.
    for (const e of c.enemies) {
      if (!e.dead && e.burn > 0) {
        this.floater(e.pos.x, e.pos.y - 200, `Burn ${e.burn}`, '#ff7a3c', true);
        e.hp -= e.burn;
        e.flash = 0.3;
        this.burst(e.pos.x, e.pos.y - 80, '#ff7a3c', 20);
        e.burn = Math.max(0, e.burn - 1);
        if (e.hp <= 0) { e.hp = 0; e.dead = true; this.stats.kills += 1; this.events.push('death'); }
      }
    }
    if (this.checkCombatEnd()) return;
    for (const e of c.enemies) {
      if (e.dead || this.hp <= 0) continue;
      e.block = 0;
      e.lunge = 0.45;
      const m = e.intent;
      if (m.kind === 'attack') {
        const per = this.attackDamage(m.dmg + e.str, e.weak > 0, c.heroVuln > 0);
        for (let h = 0; h < (m.hits || 1); h++) this.damageHero(per, e);
      } else if (m.kind === 'defend') {
        e.block += m.block;
        this.floater(e.pos.x, e.pos.y - 175, `+${m.block} Block`, '#3fd0c9');
        this.events.push('block');
      } else if (m.kind === 'buff') {
        e.str += m.str;
        this.floater(e.pos.x, e.pos.y - 175, `+${m.str} Strength`, '#ffd97a', true);
        this.events.push('bell');
      } else if (m.kind === 'debuff') {
        if (m.weak) c.heroWeak += m.weak;
        if (m.vuln) c.heroVuln += m.vuln;
        this.floater(HERO_POS.x, HERO_POS.y - 185, m.weak ? `Weak ${c.heroWeak}` : `Vulnerable ${c.heroVuln}`, '#9b7bff', true);
        this.events.push('burn');
      }
      if (e.vuln > 0) e.vuln -= 1;
      if (e.weak > 0) e.weak -= 1;
      e.intent = this.chooseIntent(e);
    }
    if (this.hp <= 0) return;
    if (c.heroVuln > 0) c.heroVuln -= 1;
    if (c.heroWeak > 0) c.heroWeak -= 1;
    this.beginTurn();
  }

  checkCombatEnd() {
    const c = this.combat;
    if (!c || c.over) return false;
    if (!c.enemies.every((e) => e.dead)) return false;
    c.over = true;
    if (c.kind === 'boss') { this.winRun(); return true; }
    if (c.kind === 'elite') this.stats.elites += 1;
    let gold = this.rng.int(...(c.kind === 'elite' ? COMBAT.goldElite : COMBAT.goldBattle));
    if (this.hasRelic('gilded_key')) gold = Math.round(gold * 1.25);
    this.gold += gold;
    this.stats.goldEarned += gold;
    this.heal(3 + (this.hasRelic('blood_vial') ? 3 : 0), true); // the sigil mends a little after every fight
    this.reward = {
      gold,
      cards: this.rollCardChoices(3, c.kind === 'elite'),
      relic: c.kind === 'elite' ? this.rollRelic() : null,
      picked: false,
    };
    this.screen = 'reward';
    this.events.push('reward', 'coin');
    return true;
  }

  rollCardChoices(n, elite = false) {
    const weights = { common: elite ? 45 : 62, uncommon: elite ? 38 : 30, rare: elite ? 17 : 8 };
    const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 80) {
      let roll = this.rng.next() * 100;
      let rarity = 'common';
      for (const [r, w] of Object.entries(weights)) { roll -= w; if (roll <= 0) { rarity = r; break; } }
      const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
      if (pool.length) out.push(this.rng.pick(pool));
    }
    return out.map((id) => mkCard(id));
  }

  rollRelic() {
    const pool = RELIC_POOL.filter((id) => !this.relics.includes(id));
    return pool.length ? this.rng.pick(pool) : null;
  }
  gainRelic(id) {
    if (!id || this.relics.includes(id)) return;
    this.relics.push(id);
    if (id === 'saint_bell') { this.maxHp += 10; this.hp += 10; }
    this.events.push('reward');
  }

  pickReward(index) {
    if (!this.reward || this.reward.picked) return;
    if (index !== null && this.reward.cards[index]) this.deck.push(this.reward.cards[index]);
    if (this.reward.relic) this.gainRelic(this.reward.relic);
    this.reward.picked = true;
    this.backToMap();
  }

  // ---- rooms -----------------------------------------------------------
  genShop() {
    this.shop = {
      cards: this.rollCardChoices(3).map((card) => ({ card, price: this.rng.int(...SHOP.cardPrice), sold: false })),
      relic: this.rollRelic(), relicPrice: SHOP.relicPrice, relicSold: false,
      healPrice: SHOP.healPrice, removePrice: SHOP.removePrice, removing: false,
    };
  }
  buyCard(i) {
    const item = this.shop?.cards[i];
    if (!item || item.sold || this.gold < item.price) { this.events.push('error'); return; }
    this.gold -= item.price; item.sold = true;
    this.deck.push(item.card);
    this.events.push('coin');
  }
  buyRelic() {
    if (!this.shop?.relic || this.shop.relicSold || this.gold < this.shop.relicPrice) { this.events.push('error'); return; }
    this.gold -= this.shop.relicPrice; this.shop.relicSold = true;
    this.gainRelic(this.shop.relic);
    this.events.push('coin');
  }
  buyHeal() {
    if (this.gold < SHOP.healPrice || this.hp >= this.maxHp) { this.events.push('error'); return; }
    this.gold -= SHOP.healPrice;
    this.heal(SHOP.healAmount);
    this.events.push('coin');
  }
  removeCard(uid) {
    if (this.gold < SHOP.removePrice || this.deck.length <= 5) { this.events.push('error'); return false; }
    const i = this.deck.findIndex((c) => c.uid === uid);
    if (i < 0) return false;
    this.gold -= SHOP.removePrice;
    this.deck.splice(i, 1);
    this.shop.removing = false;
    this.events.push('coin');
    return true;
  }

  restHeal() {
    this.heal(Math.round(this.maxHp * REST.healFraction));
    this.backToMap();
  }
  restUpgrade(uid) {
    const card = this.deck.find((c) => c.uid === uid && !c.up);
    if (!card) return false;
    card.up = true;
    this.events.push('reward');
    this.backToMap();
    return true;
  }

  genTreasure() {
    this.reward = { gold: this.rng.int(30, 55), cards: [], relic: this.rollRelic(), picked: false, treasure: true };
    this.gold += this.reward.gold;
    this.stats.goldEarned += this.reward.gold;
  }
  claimTreasure() {
    if (this.reward?.relic) this.gainRelic(this.reward.relic);
    this.backToMap();
  }

  chooseEvent(i) {
    if (!this.event || this.event.done) return;
    const choice = this.event.choices[i];
    if (!choice) return;
    const fx = choice.fx;
    if (fx.gold && fx.gold < 0 && this.gold < -fx.gold) { this.message = 'Not enough gold.'; this.events.push('error'); return; }
    const notes = [];
    if (fx.gold) { this.gold += fx.gold; notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
    if (fx.heal) notes.push(`Healed ${this.heal(fx.heal, true)} HP`);
    if (fx.selfDmg) { this.hp -= fx.selfDmg; notes.push(`Lost ${fx.selfDmg} HP`); }
    if (fx.maxHp) { this.maxHp += fx.maxHp; this.hp = Math.min(this.hp, this.maxHp); notes.push(`${fx.maxHp} Max HP`); }
    if (fx.curse) { this.deck.push(mkCard('curse_ash')); notes.push('Ashen Burden added to your deck'); }
    if (fx.upgradeRandom) {
      const pool = this.deck.filter((c) => !c.up);
      if (pool.length) { const c = this.rng.pick(pool); c.up = true; notes.push(`${CARDS[c.id].name} upgraded`); }
    }
    if (fx.relic) { const r = this.rollRelic(); if (r) { this.gainRelic(r); notes.push('A relic gained'); } }
    if (fx.rareCard || fx.randomCard) {
      const pool = REWARD_POOL.filter((id) => !fx.rareCard || CARDS[id].rarity === 'rare');
      const id = this.rng.pick(pool);
      this.deck.push(mkCard(id));
      notes.push(`${CARDS[id].name} added to your deck`);
    }
    this.event.done = notes.length ? notes.join(' · ') : 'You walk on, unchanged.';
    this.events.push('reward');
    if (this.hp <= 0) { this.hp = 0; this.loseRun(); }
  }

  winRun() {
    this.screen = 'win';
    this.events.push('win', 'bell');
    this.saveBest(true);
  }
  loseRun() {
    if (this.screen === 'lose') return;
    this.screen = 'lose';
    this.events.push('lose');
    this.saveBest(false);
  }
  saveBest(won) {
    try {
      const prev = JSON.parse(localStorage.getItem('ember-sigil.best') || 'null');
      const score = this.floor * 100 + this.stats.kills * 25 + (won ? 1000 : 0);
      if (!prev || score > prev.score) {
        localStorage.setItem('ember-sigil.best', JSON.stringify({ score, floor: this.floor, won }));
      }
      this.best = JSON.parse(localStorage.getItem('ember-sigil.best') || 'null');
    } catch { /* storage unavailable: the run still counts */ }
  }

  // Greedy pilot used by the screenshot scenes and the headless play-test: it plays
  // real cards by real rules, so a staged frame is a frame the game can reach.
  autopilotTurn() {
    const c = this.combat;
    if (!c || c.over) return;
    let guard = 0;
    while (guard++ < 20) {
      const playable = c.hand.filter((card) => cardCost(card) <= c.energy && card.id !== 'curse_ash');
      if (!playable.length) break;
      const incoming = c.enemies.filter((e) => !e.dead && e.intent?.kind === 'attack')
        .reduce((sum, e) => sum + (e.intent.dmg + e.str) * (e.intent.hits || 1), 0);
      const score = (card) => {
        const fx = cardFx(card);
        const blockValue = incoming > c.heroBlock + 4 ? 1.7 : 0.7;
        return (fx.dmg || 0) * (fx.hits || 1) + (fx.block || 0) * blockValue + (fx.str || 0) * 6
          + (fx.burn || 0) * 2 + (fx.draw || 0) * 3 + (fx.energy || 0) * 4 + (fx.heal || 0);
      };
      playable.sort((a, b) => score(b) - score(a));
      const card = playable[0];
      if (score(card) <= 0) break;
      const living = c.enemies.map((e, i) => [e, i]).filter(([e]) => !e.dead);
      living.sort((a, b) => a[0].hp - b[0].hp);
      if (!this.playCard(card.uid, living[0]?.[1] ?? null)) break;
      if (!this.combat || this.combat.over) return;
    }
    if (this.combat && !this.combat.over) this.endTurn();
  }

  update(dt) {
    this.time += dt;
    if (this.screen !== 'title') this.elapsed += dt;
    for (const f of this.floaters) { f.t += dt; f.y -= dt * 46; }
    this.floaters = this.floaters.filter((f) => f.t < f.life);
    for (const p of this.particles) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.vx *= 0.98;
    }
    this.particles = this.particles.filter((p) => p.t < p.life);
    this.shake = Math.max(0, this.shake - dt * 26);
    if (this.combat) for (const e of this.combat.enemies) {
      e.flash = Math.max(0, e.flash - dt);
      e.lunge = Math.max(0, e.lunge - dt);
    }
  }
}

export { mkCard };
