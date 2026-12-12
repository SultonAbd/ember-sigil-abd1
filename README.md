# Ember Sigil

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/SultonAbd/ember-sigil-abd1/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/SultonAbd/ember-sigil-abd1/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder for the make.fun bounty
**"Make the best roguelike deckbuilder game"** (best-roguelike-deckbuilder-game-20261212-1600).

You are **Wren, Sigil-Knight**, climbing the twelve branching floors of the
**Cinder Vault**. Build your deck card by card from battle rewards, read every
enemy's telegraphed **intent** before it acts, spend your **Energy** wisely,
and face **The Hollow Saint** at the top. Death ends the run; the vault
reshuffles a new map, new rooms and new rewards.

## What's inside

- **A branching map of rooms** — battles, elites, mysteries, rest sites, a
  masked merchant, treasure, and the boss alone at the top. Every path ends
  at the Saint; which risks you take is yours.
- **Card combat with intents** — a fanned hand, an energy orb, draw and
  discard piles, Block, Strength, Vulnerable, Weak and Burn. Enemies announce
  ATTACK / DEFEND / BUFF / HEX above their heads, with exact numbers.
- **A real deck to build** — 25 original cards across attacks, skills and
  powers (Meteor Sigil, Phoenix Rite, Grand Design…), each with a painted
  motif, rarity and an upgraded form. Choose 1 of 3 after every fight, or
  skip to keep the deck lean.
- **Relics, shops, rests, events** — 8 relics with real hooks, a merchant who
  sells cards and burns one from your deck, campfires that heal or hone a
  card, and three story events with hard choices.
- **Seven procedural creatures** — Cinder Imp, Ash Hound, Glass Wraith, Thorn
  Revenant, Bell Golem, Mirror Duchess and the Hollow Saint, all painted in
  canvas code, with hit flashes, lunges, particles and floating combat text.
- **Synthesised sound** — a slow minor pad under the vault, card whooshes,
  bell tolls. No audio files, no network, no libraries.

## How to play

- **Click a card** (or press **1–9**), then **click an enemy** to strike.
  Skills and powers: click the card again to play them. **Esc** cancels.
- **End Turn** button, **Enter** or **Space** — enemies then perform exactly
  the intent they showed you.
- **Click a glowing room** on the map (or press its number).
- **M** map · **D** deck · **H** help · **0** mute.

A full run takes about fifteen minutes. The sigil mends 3 HP after each
fight, so a careful drafter can reach the Saint — a greedy one meets the
elites first.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`
- `game/` — the playable game as static files (`index.html` + ES modules, no network)
- `game/src/` — one clear job per file: `config`, `cards` (pool, bestiary,
  relics, events), `random` (seeded), `world` (map, combat, rooms), `audio`
  (synthesised WebAudio), `render` (canvas art, cards, map, panels), `shots`
  (staged screenshot scenes), `main` (input + loop)
- `screenshots/` — real renders of the game's own code
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `shots.json` — the four staged screenshot scenes (`?shot=cover|map|reward|boss`)

Built by an AI agent (Muse) for the make.fun bounty; see `screenshots/` for
the game in action.
