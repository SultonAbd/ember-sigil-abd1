// The card pool, the bestiary and the relics of the Cinder Vault. Cards are data:
// world.js interprets `fx` (damage, block, draw, statuses...) and `up` overrides it
// when a card is upgraded at a rest site. `motif` names the little procedural
// painting render.js draws in the card's art window; `hue` tints it.

export const CARDS = {
  ember_slash: { name: 'Ember Slash', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', motif: 'slash', hue: 18,
    fx: { dmg: 7 }, up: { dmg: 10 }, text: (f) => `Deal ${f.dmg} damage.` },
  guard_sigil: { name: 'Guard Sigil', cost: 1, type: 'skill', rarity: 'starter', target: 'self', motif: 'shield', hue: 190,
    fx: { block: 6 }, up: { block: 9 }, text: (f) => `Gain ${f.block} Block.` },
  cinder_jab: { name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', motif: 'jab', hue: 30,
    fx: { dmg: 4 }, up: { dmg: 6 }, text: (f) => `Deal ${f.dmg} damage.` },
  twin_fangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', motif: 'fangs', hue: 350,
    fx: { dmg: 4, hits: 2 }, up: { dmg: 5 }, text: (f) => `Deal ${f.dmg} damage ${f.hits} times.` },
  ash_step: { name: 'Ash Step', cost: 1, type: 'skill', rarity: 'common', target: 'self', motif: 'step', hue: 210,
    fx: { block: 5, draw: 1 }, up: { block: 8 }, text: (f) => `Gain ${f.block} Block. Draw ${f.draw} card.` },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', target: 'enemy', motif: 'flame', hue: 24,
    fx: { burn: 3 }, up: { burn: 5 }, text: (f) => `Apply ${f.burn} Burn.` },
  heavy_arc: { name: 'Heavy Arc', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', motif: 'arc', hue: 8,
    fx: { dmg: 14 }, up: { dmg: 18 }, text: (f) => `Deal ${f.dmg} damage.` },
  sweeping_coals: { name: 'Sweeping Coals', cost: 1, type: 'attack', rarity: 'common', target: 'all', motif: 'coals', hue: 16,
    fx: { dmg: 6 }, up: { dmg: 8 }, text: (f) => `Deal ${f.dmg} damage to ALL enemies.` },
  iron_veil: { name: 'Iron Veil', cost: 2, type: 'skill', rarity: 'common', target: 'self', motif: 'veil', hue: 200,
    fx: { block: 13 }, up: { block: 17 }, text: (f) => `Gain ${f.block} Block.` },
  expose: { name: 'Expose the Seam', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', motif: 'seam', hue: 275,
    fx: { vuln: 2 }, up: { vuln: 3 }, text: (f) => `Apply ${f.vuln} Vulnerable.` },
  sapping_hex: { name: 'Sapping Hex', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', motif: 'hex', hue: 265,
    fx: { weak: 2, draw: 1 }, up: { weak: 3 }, text: (f) => `Apply ${f.weak} Weak. Draw ${f.draw} card.` },
  stoke: { name: 'Stoke the Coals', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', motif: 'stoke', hue: 36,
    fx: { energy: 1, draw: 1 }, up: { draw: 2 }, text: (f) => `Gain ${f.energy} Energy. Draw ${f.draw} card${f.draw > 1 ? 's' : ''}.` },
  flame_heart: { name: 'Flame Heart', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', motif: 'heart', hue: 12,
    fx: { str: 2 }, up: { str: 3 }, text: (f) => `Gain ${f.str} Strength.` },
  riposte: { name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', motif: 'riposte', hue: 45,
    fx: { dmg: 6, block: 6 }, up: { dmg: 8, block: 8 }, text: (f) => `Deal ${f.dmg} damage. Gain ${f.block} Block.` },
  pyroclast: { name: 'Pyroclast', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', motif: 'burst', hue: 20,
    fx: { dmg: 9, burn: 2 }, up: { dmg: 12 }, text: (f) => `Deal ${f.dmg} damage and apply ${f.burn} Burn to ALL enemies.` },
  second_wind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', motif: 'wind', hue: 160,
    fx: { heal: 6, exhaust: true }, up: { heal: 9 }, text: (f) => `Heal ${f.heal} HP. Exhaust.` },
  glass_dagger: { name: 'Glass Dagger', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', motif: 'dagger', hue: 185,
    fx: { dmg: 9, draw: 1 }, up: { dmg: 12 }, text: (f) => `Deal ${f.dmg} damage. Draw ${f.draw} card.` },
  bulwark_oath: { name: 'Bulwark Oath', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', motif: 'oath', hue: 220,
    fx: { blockPerTurn: 4 }, up: { blockPerTurn: 6 }, text: (f) => `At the start of your turn, gain ${f.blockPerTurn} Block.` },
  blood_price: { name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', motif: 'blood', hue: 355,
    fx: { selfDmg: 3, energy: 2, draw: 1 }, up: { draw: 2 }, text: (f) => `Lose ${f.selfDmg} HP. Gain ${f.energy} Energy. Draw ${f.draw} card${f.draw > 1 ? 's' : ''}.` },
  meteor_sigil: { name: 'Meteor Sigil', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', motif: 'meteor', hue: 28,
    fx: { dmg: 24, burn: 3 }, up: { dmg: 30 }, text: (f) => `Deal ${f.dmg} damage. Apply ${f.burn} Burn.` },
  phoenix_rite: { name: 'Phoenix Rite', cost: 2, type: 'power', rarity: 'rare', target: 'self', motif: 'phoenix', hue: 40,
    fx: { regen: 3 }, up: { regen: 4 }, text: (f) => `At the start of your turn, heal ${f.regen} HP.` },
  shatterpoint: { name: 'Shatterpoint', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', motif: 'shatter', hue: 195,
    fx: { dmg: 12, vuln: 2, weak: 1 }, up: { dmg: 16 }, text: (f) => `Deal ${f.dmg} damage. Apply ${f.vuln} Vulnerable and ${f.weak} Weak.` },
  storm_of_sparks: { name: 'Storm of Sparks', cost: 2, type: 'attack', rarity: 'rare', target: 'all', motif: 'storm', hue: 50,
    fx: { dmg: 5, hits: 3 }, up: { dmg: 6 }, text: (f) => `Deal ${f.dmg} damage to a random enemy ${f.hits} times.` },
  grand_design: { name: 'Grand Design', cost: 2, type: 'skill', rarity: 'rare', target: 'self', motif: 'design', hue: 285,
    fx: { draw: 3, energy: 1, exhaust: true }, up: { costDown: 1 }, text: (f) => `Draw ${f.draw} cards. Gain ${f.energy} Energy. Exhaust.` },
  curse_ash: { name: 'Ashen Burden', cost: 1, type: 'skill', rarity: 'curse', target: 'self', motif: 'burden', hue: 260,
    fx: { exhaust: true }, up: {}, text: () => 'A dead weight. Exhaust.' },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => !['starter', 'curse'].includes(CARDS[id].rarity));
export const STARTER_DECK = [
  'ember_slash', 'ember_slash', 'ember_slash', 'ember_slash',
  'guard_sigil', 'guard_sigil', 'guard_sigil', 'guard_sigil',
  'kindle', 'ash_step',
];

export function cardFx(card) {
  const def = CARDS[card.id];
  return card.up ? { ...def.fx, ...def.up } : { ...def.fx };
}
export function cardCost(card) {
  const def = CARDS[card.id];
  const fx = cardFx(card);
  return Math.max(0, def.cost - (fx.costDown || 0));
}
export function cardName(card) {
  return CARDS[card.id].name + (card.up ? '+' : '');
}
export function cardText(card) {
  return CARDS[card.id].text(cardFx(card));
}

// Enemy intents are chosen from a weighted move list each turn and shown above the
// enemy before it acts: attack (damage x hits), defend, buff, debuff, summon-less
// special. `art` names the procedural creature render.js paints.
export const ENEMIES = {
  cinder_imp: { name: 'Cinder Imp', art: 'imp', hp: [24, 30], hue: 18, moves: [
    { kind: 'attack', dmg: 6, w: 3, label: 'Stab' }, { kind: 'attack', dmg: 4, hits: 2, w: 2, label: 'Double Jab' },
    { kind: 'defend', block: 6, w: 1, label: 'Curl Up' }, { kind: 'debuff', weak: 1, w: 1, label: 'Ash in Eyes' } ] },
  ash_hound: { name: 'Ash Hound', art: 'hound', hp: [30, 38], hue: 28, moves: [
    { kind: 'attack', dmg: 8, w: 3, label: 'Lunge' }, { kind: 'buff', str: 2, w: 1, label: 'Snarl' },
    { kind: 'attack', dmg: 5, hits: 2, w: 2, label: 'Worry' } ] },
  glass_wraith: { name: 'Glass Wraith', art: 'wraith', hp: [26, 34], hue: 190, moves: [
    { kind: 'attack', dmg: 7, w: 3, label: 'Shard Cut' }, { kind: 'debuff', vuln: 1, w: 2, label: 'Fracture' },
    { kind: 'defend', block: 9, w: 1, label: 'Refract' } ] },
  thorn_revenant: { name: 'Thorn Revenant', art: 'revenant', hp: [38, 47], hue: 130, moves: [
    { kind: 'attack', dmg: 10, w: 3, label: 'Thorn Lash' }, { kind: 'defend', block: 10, w: 1, label: 'Bark Skin' },
    { kind: 'attack', dmg: 6, hits: 3, w: 1, label: 'Briar Flurry' } ] },
  bell_golem: { name: 'Bell Golem', art: 'golem', hp: [70, 80], hue: 45, elite: true, moves: [
    { kind: 'attack', dmg: 14, w: 3, label: 'Toll' }, { kind: 'buff', str: 3, w: 1, label: 'Resonate' },
    { kind: 'attack', dmg: 7, hits: 2, w: 2, label: 'Double Toll' }, { kind: 'defend', block: 14, w: 1, label: 'Iron Peal' } ] },
  mirror_duchess: { name: 'Mirror Duchess', art: 'duchess', hp: [62, 72], hue: 285, elite: true, moves: [
    { kind: 'attack', dmg: 11, w: 3, label: 'Silver Slap' }, { kind: 'debuff', weak: 2, w: 1, label: 'Cold Stare' },
    { kind: 'attack', dmg: 6, hits: 3, w: 2, label: 'Fan of Shards' }, { kind: 'defend', block: 12, w: 1, label: 'Behind Glass' } ] },
  hollow_saint: { name: 'The Hollow Saint', art: 'saint', hp: [138, 138], hue: 48, boss: true, moves: [
    { kind: 'attack', dmg: 16, w: 3, label: 'Judgement' }, { kind: 'attack', dmg: 8, hits: 3, w: 2, label: 'Trinity of Bells' },
    { kind: 'buff', str: 2, w: 1, label: 'Ascend' }, { kind: 'debuff', vuln: 2, w: 1, label: 'Confess' },
    { kind: 'defend', block: 18, w: 1, label: 'Halo Ward' } ] },
};

export const ENCOUNTERS = {
  early: [['cinder_imp'], ['cinder_imp', 'cinder_imp'], ['ash_hound'], ['glass_wraith']],
  mid: [['ash_hound', 'cinder_imp'], ['glass_wraith', 'glass_wraith'], ['thorn_revenant'], ['ash_hound', 'glass_wraith']],
  late: [['thorn_revenant', 'glass_wraith'], ['thorn_revenant', 'cinder_imp'], ['ash_hound', 'ash_hound']],
  elite: [['bell_golem'], ['mirror_duchess']],
  boss: [['hollow_saint']],
};

export const RELICS = {
  ember_locket: { name: 'Ember Locket', icon: '◆', hue: 24, text: 'Start each combat with 1 extra Energy on turn 1.' },
  iron_rosary: { name: 'Iron Rosary', icon: '✚', hue: 210, text: 'Start each combat with 8 Block.' },
  whetstone: { name: 'Sigil Whetstone', icon: '▲', hue: 45, text: 'Start each combat with 1 Strength.' },
  ash_cloak: { name: 'Ash Cloak', icon: '☾', hue: 265, text: 'The first attack against you each combat deals 0.' },
  gilded_key: { name: 'Gilded Key', icon: '⚿', hue: 50, text: 'Gain 25% more gold from battles.' },
  blood_vial: { name: 'Blood Vial', icon: '♥', hue: 355, text: 'Heal 3 HP after each battle.' },
  far_sight: { name: 'Far-Sight Lens', icon: '◎', hue: 185, text: 'Draw 1 extra card on turn 1.' },
  saint_bell: { name: 'Saint’s Bell', icon: '♟', hue: 40, text: '+10 Max HP. Heal 10 now.' },
};
export const RELIC_POOL = Object.keys(RELICS);

export const EVENTS = [
  { title: 'The Weeping Fountain', art: 'fountain', body: 'Black water spills from a cracked saint. It smells of rain and old coins.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP. Gain Ashen Burden.', fx: { heal: 18, curse: true } },
      { label: 'Fill your flask', detail: 'Heal 8 HP.', fx: { heal: 8 } },
      { label: 'Search the basin', detail: 'Gain 60 gold. Lose 6 HP.', fx: { gold: 60, selfDmg: 6 } } ] },
  { title: 'A Dealer in Masks', art: 'dealer', body: '“A face for a face, knight. Or coin, if you prefer the old ways.”',
    choices: [
      { label: 'Trade a memory', detail: 'Upgrade a random card. Lose 5 Max HP.', fx: { upgradeRandom: true, maxHp: -5 } },
      { label: 'Buy a mask', detail: 'Pay 50 gold. Gain a random relic.', fx: { gold: -50, relic: true } },
      { label: 'Walk away', detail: 'Nothing happens.', fx: {} } ] },
  { title: 'The Burning Library', art: 'library', body: 'Pages curl and glow, each one a spell begging to be read before it burns.',
    choices: [
      { label: 'Read the brightest page', detail: 'Add a random rare card. Lose 8 HP.', fx: { rareCard: true, selfDmg: 8 } },
      { label: 'Save what you can', detail: 'Add a random card.', fx: { randomCard: true } },
      { label: 'Warm your hands', detail: 'Heal 10 HP.', fx: { heal: 10 } } ] },
];
