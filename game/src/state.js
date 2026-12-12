// Run state and the spire map: everything about one climb that is not combat.
// A run is plain data so the headless test can play a whole climb without a DOM.

import { Rng } from './rng.js';
import { CARDS, STARTER_DECK } from './data-cards.js';
import { RELICS, POTIONS } from './data-relics.js';

export const FLOORS = 15; // fourteen floors of rooms, then the Sovereign

export const ROOM = {
  battle: { label: 'Battle', icon: 'blade' },
  elite: { label: 'Elite', icon: 'skull' },
  rest: { label: 'Rest Site', icon: 'campfire' },
  shop: { label: 'Merchant', icon: 'coin' },
  event: { label: 'Mystery', icon: 'question' },
  treasure: { label: 'Treasure', icon: 'chest' },
  boss: { label: 'The Pyre Sovereign', icon: 'crown' },
};

export const BAND_NAMES = ['The Ashen Stair', 'The Ember Galleries', 'The Crown of Smoke', 'The Ninth Flame'];

export function bandOfFloor(floor) { // floor is 1-based
  if (floor >= 15) return 3;
  if (floor >= 11) return 2;
  if (floor >= 6) return 1;
  return 0;
}

/**
 * Generate the branching map: rows of rooms (floor 1 at the bottom) wired to
 * the row above. Room kinds follow a rhythm — early battles, elites and shops
 * in the middle bands, a rest site on floor 14, the boss alone on floor 15.
 */
export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= FLOORS; floor += 1) {
    if (floor === FLOORS) {
      rows.push([{ id: 'f15-0', floor, col: 0, kind: 'boss', next: [], x: 0.5 }]);
      continue;
    }
    const count = floor === 1 ? 3 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < count; col += 1) {
      row.push({ id: `f${floor}-${col}`, floor, col, kind: roomKind(rng, floor, col), next: [], x: count === 1 ? 0.5 : col / (count - 1) });
    }
    rows.push(row);
  }
  // Wire each room to 1-2 rooms above it, nearest columns first, and make
  // sure every room above is reachable from somewhere below.
  for (let f = 0; f < FLOORS - 1; f += 1) {
    const below = rows[f];
    const above = rows[f + 1];
    for (const room of below) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - room.x) - Math.abs(b.x - room.x));
      room.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.45)) room.next.push(sorted[1].id);
    }
    for (const room of above) {
      if (!below.some((b) => b.next.includes(room.id))) {
        const nearest = [...below].sort((a, b) => Math.abs(a.x - room.x) - Math.abs(b.x - room.x))[0];
        nearest.next.push(room.id);
      }
    }
  }
  return rows;
}

function roomKind(rng, floor, col) {
  if (floor === 1) return 'battle';
  if (floor === 14) return col === 0 ? 'rest' : rng.pick(['rest', 'shop', 'event']);
  if (floor === 8 && col === 0) return 'treasure';
  return rng.weighted([
    ['battle', 46],
    ['event', 16],
    ['elite', floor >= 4 ? 13 : 0],
    ['rest', floor >= 3 ? 11 : 0],
    ['shop', floor >= 2 ? 8 : 0],
    ['treasure', 4],
  ]);
}

export function newRun(seed) {
  const rng = new Rng(seed);
  return {
    seed: String(seed),
    rng,
    screen: 'title',
    floor: 0, // rooms cleared; current room's floor once entered
    map: generateMap(rng),
    at: null, // current room id
    visited: [],
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: STARTER_DECK.map((c) => ({ ...c })),
    relics: ['ember-sigil'],
    potions: [null, null, null],
    combat: null,
    reward: null,
    shop: null,
    event: null,
    stats: { kills: 0, battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, startedAt: Date.now() },
    phoenixUsed: false,
    message: '',
  };
}

export function roomById(run, id) {
  for (const row of run.map) for (const room of row) if (room.id === id) return room;
  return null;
}

/** Rooms the player may move to next (floor 1 row before the climb starts). */
export function reachableRooms(run) {
  if (!run.at) return run.map[0];
  const here = roomById(run, run.at);
  return here.next.map((id) => roomById(run, id)).filter(Boolean);
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainRelic(run, id) {
  if (!run.relics.includes(id)) run.relics.push(id);
  if (id === 'giants-belt') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  if (id === 'iron-flask') {
    run.potions.push(null);
    gainPotion(run, run.rng.pick(POTIONS).id);
  }
}

export function randomRelic(run) {
  const pool = RELICS.filter((r) => r.rarity !== 'starter' && !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

export function gainPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = id;
  return true;
}

/** Three card choices after a battle, rarity-weighted by room kind. */
export function rollCardReward(run, kind) {
  const weights = kind === 'elite' || kind === 'boss'
    ? [['common', 40], ['uncommon', 42], ['rare', 18]]
    : [['common', 55], ['uncommon', 35], ['rare', 10]];
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard < 60) {
    guard += 1;
    const rarity = run.rng.weighted(weights);
    const pool = CARDS.filter((c) => c.rarity === rarity);
    const card = run.rng.pick(pool);
    if (!picks.includes(card.id)) picks.push(card.id);
  }
  return picks;
}

export function rollGold(run, kind) {
  const base = kind === 'elite' ? run.rng.int(60, 85) : kind === 'boss' ? 0 : run.rng.int(18, 38);
  return hasRelic(run, 'gilded-ledger') ? Math.round(base * 1.3) : base;
}

/** The merchant's stock: five cards, a relic, two potions, card removal. */
export function rollShop(run) {
  const discount = hasRelic(run, 'merchants-seal') ? 0.75 : 1;
  const price = (n) => Math.round(n * discount);
  const cards = rollCardReward(run, 'elite').concat(rollCardReward(run, 'battle')).slice(0, 5)
    .map((id) => {
      const rarity = CARDS.find((c) => c.id === id).rarity;
      return { id, sold: false, price: price(rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55) + run.rng.int(-6, 10) };
    });
  const relicId = randomRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, sold: false, price: price(160) } : null,
    potions: [0, 1].map(() => ({ id: run.rng.pick(POTIONS).id, sold: false, price: price(48) })),
    removePrice: price(75),
    removed: false,
  };
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

/** Apply an event choice's effect; returns the outcome text. */
export function applyEventEffect(run, effect) {
  const rng = run.rng;
  if (effect.gold) run.gold = Math.max(0, run.gold + effect.gold);
  if (effect.gamble) {
    if (rng.chance(0.5)) { run.gold += effect.gamble; return `The smoldering cards favor you: +${effect.gamble} gold.`; }
    run.gold = Math.max(0, run.gold - effect.gamble);
    return `The coat laughs like dry leaves: -${effect.gamble} gold.`;
  }
  if (effect.hurt) run.hp = Math.max(1, run.hp - effect.hurt);
  if (effect.maxHp) run.maxHp += effect.maxHp;
  if (effect.heal) heal(run, effect.heal);
  if (effect.card) {
    const pool = CARDS.filter((c) => (effect.card === 'rare' ? c.rarity === 'rare' : c.rarity === 'uncommon' || c.rarity === 'common'));
    run.deck.push({ id: rng.pick(pool).id, up: false });
  }
  if (effect.relic) { const id = randomRelic(run); if (id) gainRelic(run, id); }
  if (effect.curse) run.deck.push({ id: rng.pick(['curse-ash', 'curse-doubt']), up: false });
  const upgradeOne = () => {
    const options = run.deck.filter((c) => !c.up && !c.id.startsWith('curse'));
    if (options.length) rng.pick(options).up = true;
  };
  if (effect.upgrade) upgradeOne();
  if (effect.upgrade2) upgradeOne();
  if (effect.remove && run.deck.length > 5) {
    const i = rng.int(0, run.deck.length - 1);
    run.deck.splice(i, 1);
  }
  if (effect.potion) gainPotion(run, rng.pick(POTIONS).id);
  if (effect.potion2) gainPotion(run, rng.pick(POTIONS).id);
  return effect.text || '';
}
