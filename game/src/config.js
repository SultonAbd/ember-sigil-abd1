// Ember Sigil — every tuning number and colour in one place. The playfield is a fixed
// 1280x800 logical stage; the renderer scales it to the window, so no rule depends on
// the screen size. A run climbs twelve floors of the Cinder Vault: branching rooms,
// card combat against enemies who telegraph their intents, and the Hollow Saint at
// the top. Original names, art and sounds throughout.

export const FIELD = { width: 1280, height: 800 };

export const HERO = {
  name: 'Wren, Sigil-Knight',
  maxHp: 76,
  energy: 3,
  draw: 5,
  startGold: 99,
};

export const RUN = {
  floors: 12,          // rows of rooms; the last row is the boss alone
  columns: 4,          // room slots per floor before pruning
  eliteFrom: 4,        // elites only appear from this floor up
  restBeforeBoss: true,
};

export const COMBAT = {
  vulnerableMult: 1.5, // damage taken while Vulnerable
  weakMult: 0.75,      // damage dealt while Weak
  goldBattle: [12, 22],
  goldElite: [28, 42],
  healAfterElite: 0,
};

export const SHOP = { cardPrice: [45, 85], relicPrice: 150, healPrice: 40, healAmount: 22, removePrice: 75 };
export const REST = { healFraction: 0.3 };

export const PALETTE = {
  ink: '#0d0a14',
  deep: '#171126',
  panel: '#241a3d',
  panelHi: '#322452',
  parchment: '#f3e5c3',
  parchmentDim: '#cbb98f',
  gold: '#e8b84b',
  goldHi: '#ffd97a',
  ember: '#ff7a3c',
  emberHi: '#ffb03c',
  blood: '#e5484d',
  teal: '#3fd0c9',
  violet: '#9b7bff',
  green: '#7ee08a',
  muted: '#a79bc4',
  cardAttack: '#8e2f35',
  cardSkill: '#2c5f6e',
  cardPower: '#5b3a8e',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const BEST_KEY = 'ember-sigil.best';
