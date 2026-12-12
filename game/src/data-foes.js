// Foes of the Ninth Spire: 14 enemy kinds across three floor bands, three of them
// elites, plus the Pyre Sovereign who waits at the top and changes phase at half HP.
// A move is {kind, ...}: attack (dmg x hits), defend (block), buff (str),
// debuff (weak/vuln on Wren), burn (Burn on Wren). `w` is the intent weight;
// `after` optionally forbids repeating a move twice in a row.

export const ENEMIES = [
  // ---- Floors 1-5: the Ashen Stair ----
  { id: 'ash-hound', name: 'Ash Hound', band: 0, hp: [24, 30], art: 'hound', hue: 18,
    moves: [{ kind: 'attack', dmg: 6, w: 3 }, { kind: 'attack', dmg: 4, hits: 2, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },
  { id: 'cinder-cultist', name: 'Cinder Cultist', band: 0, hp: [26, 32], art: 'cultist', hue: 265,
    moves: [{ kind: 'buff', str: 2, w: 2 }, { kind: 'attack', dmg: 7, w: 3 }, { kind: 'burn', burn: 2, w: 1 }] },
  { id: 'soot-imp', name: 'Soot Imp', band: 0, hp: [18, 24], art: 'imp', hue: 340,
    moves: [{ kind: 'attack', dmg: 5, w: 3 }, { kind: 'debuff', weak: 1, w: 2 }, { kind: 'defend', block: 6, w: 1 }] },
  { id: 'rust-knight', name: 'Rust Knight', band: 0, hp: [38, 46], art: 'knight', hue: 30,
    moves: [{ kind: 'attack', dmg: 9, w: 3 }, { kind: 'defend', block: 10, w: 2 }, { kind: 'attack', dmg: 6, hits: 2, w: 1 }] },
  { id: 'bell-wraith', name: 'Bell Wraith', band: 0, hp: [30, 36], art: 'wraith', hue: 190, elite: true,
    moves: [{ kind: 'attack', dmg: 10, w: 3 }, { kind: 'debuff', vuln: 2, w: 2 }, { kind: 'attack', dmg: 5, hits: 3, w: 2 }] },

  // ---- Floors 6-10: the Ember Galleries ----
  { id: 'glass-golem', name: 'Glass Golem', band: 1, hp: [46, 56], art: 'golem', hue: 175,
    moves: [{ kind: 'attack', dmg: 12, w: 3 }, { kind: 'defend', block: 14, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },
  { id: 'pyre-acolyte', name: 'Pyre Acolyte', band: 1, hp: [40, 48], art: 'cultist', hue: 12,
    moves: [{ kind: 'burn', burn: 3, w: 2 }, { kind: 'attack', dmg: 9, w: 3 }, { kind: 'defend', block: 9, w: 1 }] },
  { id: 'chain-revenant', name: 'Chain Revenant', band: 1, hp: [46, 54], art: 'wraith', hue: 220,
    moves: [{ kind: 'attack', dmg: 7, hits: 2, w: 3 }, { kind: 'debuff', weak: 2, w: 1 }, { kind: 'attack', dmg: 13, w: 2 }] },
  { id: 'magma-brute', name: 'Magma Brute', band: 1, hp: [56, 68], art: 'brute', hue: 8,
    moves: [{ kind: 'attack', dmg: 13, w: 3 }, { kind: 'buff', str: 3, w: 1 }, { kind: 'attack', dmg: 8, hits: 2, w: 2 }] },
  { id: 'the-ashen-duelist', name: 'The Ashen Duelist', band: 1, hp: [64, 74], art: 'knight', hue: 45, elite: true,
    moves: [{ kind: 'attack', dmg: 8, hits: 2, w: 3 }, { kind: 'defend', block: 12, w: 2 }, { kind: 'buff', str: 2, w: 1 }, { kind: 'attack', dmg: 17, w: 2 }] },

  // ---- Floors 11-14: the Crown of Smoke ----
  { id: 'smoke-serpent', name: 'Smoke Serpent', band: 2, hp: [50, 60], art: 'serpent', hue: 150,
    moves: [{ kind: 'attack', dmg: 9, hits: 2, w: 3 }, { kind: 'burn', burn: 4, w: 2 }, { kind: 'debuff', vuln: 2, w: 1 }] },
  { id: 'obsidian-warden', name: 'Obsidian Warden', band: 2, hp: [74, 86], art: 'golem', hue: 255,
    moves: [{ kind: 'attack', dmg: 14, w: 3 }, { kind: 'defend', block: 18, w: 2 }, { kind: 'attack', dmg: 10, hits: 2, w: 2 }] },
  { id: 'choir-of-embers', name: 'Choir of Embers', band: 2, hp: [58, 68], art: 'cultist', hue: 285,
    moves: [{ kind: 'buff', str: 3, w: 2 }, { kind: 'attack', dmg: 12, w: 3 }, { kind: 'burn', burn: 3, w: 2 }] },
  { id: 'mother-of-ash', name: 'Mother of Ash', band: 2, hp: [92, 104], art: 'brute', hue: 320, elite: true,
    moves: [{ kind: 'attack', dmg: 11, hits: 2, w: 3 }, { kind: 'debuff', weak: 2, vuln: 1, w: 2 }, { kind: 'attack', dmg: 18, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },

  // ---- Floor 15: the top of the spire ----
  { id: 'pyre-sovereign', name: 'The Pyre Sovereign', band: 3, hp: [165, 165], art: 'sovereign', hue: 22, boss: true,
    moves: [
      { kind: 'attack', dmg: 12, hits: 2, w: 3 },
      { kind: 'burn', burn: 4, w: 2 },
      { kind: 'defend', block: 20, w: 2 },
      { kind: 'attack', dmg: 20, w: 2 },
    ],
    phase2Moves: [
      { kind: 'attack', dmg: 11, hits: 3, w: 3 },
      { kind: 'buff', str: 3, w: 2 },
      { kind: 'attack', dmg: 25, w: 2 },
      { kind: 'debuff', weak: 2, vuln: 2, w: 1 },
    ] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

/** Encounter table: which foes share a room, by band and room kind. */
export function encounterFor(rng, band, kind) {
  const pool = ENEMIES.filter((e) => e.band === band && !e.boss && (kind === 'elite' ? e.elite : !e.elite));
  if (kind === 'elite') return [rng.pick(pool).id];
  if (kind === 'boss') return ['pyre-sovereign'];
  const roll = rng.next();
  if (roll < 0.45) return [rng.pick(pool).id];
  if (roll < 0.85) return [rng.pick(pool).id, rng.pick(pool).id];
  return [rng.pick(pool).id, rng.pick(pool).id, rng.pick(pool).id];
}
