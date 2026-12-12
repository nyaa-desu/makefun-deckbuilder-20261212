// The card pool: 46 distinct cards for Wren, the ember-knight.
// A card is pure data; combat.js interprets the effect fields:
//   dmg/hits   attack damage per hit (Strength adds, Weak/Vulnerable scale)
//   block      Block gained            draw    cards drawn
//   energy     energy gained           heal    HP restored
//   vuln/weak  stacks applied to target(s)     burn  damage-over-time stacks
//   str        Strength gained (permanent this combat)
//   exhaust    removed for the rest of the combat after playing
//   special    a named one-off rule combat.js knows how to resolve
// `up` overrides fields for the upgraded (+) version of the card.
// target: 'enemy' (pick one), 'all' (every enemy), 'self' (no pick).

export const CARDS = [
  // ---- Starter deck ----
  { id: 'strike', name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', dmg: 6, art: 'blade', up: { dmg: 9 } },
  { id: 'guard', name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', block: 5, art: 'shield', up: { block: 8 } },
  { id: 'kindle', name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', target: 'self', draw: 1, energy: 1, exhaust: true, art: 'spark', up: { draw: 2 } },

  // ---- Common attacks ----
  { id: 'cinder-jab', name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, art: 'blade', up: { dmg: 6 } },
  { id: 'flame-lash', name: 'Flame Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 8, art: 'whip', up: { dmg: 11 } },
  { id: 'twin-sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, hits: 2, art: 'spark', up: { dmg: 5 } },
  { id: 'soot-sweep', name: 'Soot Sweep', cost: 1, type: 'attack', rarity: 'common', target: 'all', dmg: 5, art: 'wave', up: { dmg: 7 } },
  { id: 'rust-breaker', name: 'Rust Breaker', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', dmg: 14, art: 'hammer', up: { dmg: 18 } },
  { id: 'searing-brand', name: 'Searing Brand', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 5, burn: 3, art: 'brand', up: { dmg: 7, burn: 4 } },
  { id: 'low-blow', name: 'Ashen Low Blow', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 6, weak: 1, art: 'blade', up: { dmg: 8, weak: 2 } },
  { id: 'expose', name: 'Expose the Seam', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, vuln: 2, art: 'eye', up: { dmg: 6, vuln: 3 } },
  { id: 'reckless-arc', name: 'Reckless Arc', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 11, special: 'selfWeak', art: 'arc', up: { dmg: 14 } },
  { id: 'guarded-thrust', name: 'Guarded Thrust', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 6, block: 4, art: 'blade', up: { dmg: 8, block: 6 } },

  // ---- Common skills ----
  { id: 'brace', name: 'Brace for Ash', cost: 1, type: 'skill', rarity: 'common', target: 'self', block: 8, art: 'shield', up: { block: 11 } },
  { id: 'smoke-veil', name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self', block: 5, draw: 1, art: 'veil', up: { block: 7, draw: 2 } },
  { id: 'stoke', name: 'Stoke the Coals', cost: 0, type: 'skill', rarity: 'common', target: 'self', energy: 1, art: 'spark', up: { energy: 1, draw: 1 } },
  { id: 'field-dressing', name: 'Field Dressing', cost: 1, type: 'skill', rarity: 'common', target: 'self', heal: 6, exhaust: true, art: 'cross', up: { heal: 10 } },
  { id: 'taunt', name: 'Bellows Taunt', cost: 0, type: 'skill', rarity: 'common', target: 'all', weak: 1, art: 'bell', up: { weak: 2 } },
  { id: 'tripwire', name: 'Cinder Tripwire', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', vuln: 2, draw: 1, art: 'wire', up: { vuln: 3 } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'self', draw: 2, art: 'wind', up: { draw: 3 } },
  { id: 'iron-stance', name: 'Iron Stance', cost: 2, type: 'skill', rarity: 'common', target: 'self', block: 14, art: 'shield', up: { block: 18 } },
];

// ---- Uncommon ----
CARDS.push(
  { id: 'pyre-dance', name: 'Pyre Dance', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', dmg: 7, burn: 2, art: 'wave', up: { dmg: 9, burn: 3 } },
  { id: 'heartseeker', name: 'Heartseeker', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 10, special: 'bonusVsVuln', art: 'blade', up: { dmg: 13 } },
  { id: 'ember-rain', name: 'Ember Rain', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', dmg: 3, hits: 3, art: 'rain', up: { dmg: 4 } },
  { id: 'anvil-drop', name: 'Anvil Drop', cost: 3, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 22, art: 'hammer', up: { dmg: 28 } },
  { id: 'blood-price', name: 'Blood Price', cost: 0, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 12, special: 'loseHp3', art: 'drop', up: { dmg: 16 } },
  { id: 'mirror-guard', name: 'Mirror Guard', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', special: 'blockEquals', art: 'mirror', up: { special: 'blockEqualsPlus' } },
  { id: 'ash-phoenix', name: 'Ash Phoenix', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', heal: 8, draw: 2, exhaust: true, art: 'bird', up: { heal: 12 } },
  { id: 'war-drum', name: 'War Drum of Coals', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', str: 1, exhaust: true, art: 'drum', up: { str: 2 } },
  { id: 'cleave-the-dark', name: 'Cleave the Dark', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', dmg: 9, art: 'arc', up: { dmg: 12 } },
  { id: 'smolder', name: 'Smolder', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', burn: 6, art: 'brand', up: { burn: 9 } },
  { id: 'riposte', name: 'Ember Riposte', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', special: 'blockDamage', art: 'blade', up: { special: 'blockDamagePlus' } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', draw: 1, block: 3, art: 'wind', up: { draw: 2, block: 4 } },
  { id: 'forge-blessing', name: 'Forge Blessing', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', special: 'powerForge', art: 'anvil', up: { cost: 0 } },
  { id: 'thornmail', name: 'Thornmail Mantle', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', special: 'powerThorns', art: 'thorn', up: { cost: 0 } },
  { id: 'ember-heart', name: 'Ember Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', special: 'powerRegen', art: 'heart', up: { cost: 1 } },
);

// ---- Rare ----
CARDS.push(
  { id: 'ninth-flame', name: 'The Ninth Flame', cost: 3, type: 'attack', rarity: 'rare', target: 'all', dmg: 16, burn: 4, art: 'flame', up: { dmg: 20, burn: 6 } },
  { id: 'executioner', name: "Executioner's Toll", cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', dmg: 8, special: 'execute', art: 'bell', up: { dmg: 12 } },
  { id: 'starfall', name: 'Starfall Barrage', cost: 3, type: 'attack', rarity: 'rare', target: 'all', dmg: 6, hits: 2, art: 'rain', up: { dmg: 8 } },
  { id: 'unbreakable', name: 'Unbreakable Vow', cost: 2, type: 'skill', rarity: 'rare', target: 'self', block: 20, draw: 1, art: 'shield', up: { block: 26, draw: 2 } },
  { id: 'phoenix-rebirth', name: 'Phoenix Rebirth', cost: 3, type: 'skill', rarity: 'rare', target: 'self', heal: 18, exhaust: true, art: 'bird', up: { heal: 26 } },
  { id: 'crown-of-embers', name: 'Crown of Embers', cost: 2, type: 'power', rarity: 'rare', target: 'self', special: 'powerCrown', art: 'crown', up: { cost: 1 } },
  { id: 'time-ash', name: 'Ashes of Time', cost: 1, type: 'skill', rarity: 'rare', target: 'self', energy: 2, draw: 2, exhaust: true, art: 'hourglass', up: { draw: 3 } },
  { id: 'giants-bane', name: "Giant's Bane", cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', dmg: 9, hits: 3, art: 'blade', up: { dmg: 11 } },
  { id: 'soul-forge', name: 'Soul Forge', cost: 1, type: 'power', rarity: 'rare', target: 'self', special: 'powerSoulForge', art: 'anvil', up: { cost: 0 } },
  { id: 'final-ember', name: 'Final Ember', cost: 0, type: 'attack', rarity: 'rare', target: 'enemy', dmg: 20, exhaust: true, special: 'loseHp5', art: 'flame', up: { dmg: 26 } },
);

// ---- Curses (added by events; unplayable, clog the hand) ----
CARDS.push(
  { id: 'curse-ash', name: 'Curse: Choking Ash', cost: 99, type: 'curse', rarity: 'curse', target: 'self', art: 'skull', up: {} },
  { id: 'curse-doubt', name: 'Curse: Doubt', cost: 99, type: 'curse', rarity: 'curse', target: 'self', art: 'eye', up: {} },
);

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** A deck entry: {id, up} resolved to its effective card definition. */
export function resolveCard(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return base;
  return { ...base, ...base.up, name: `${base.name}+`, upgraded: true };
}

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'kindle',
].map((id) => ({ id, up: false }));

/** Human-readable rules text generated from the effect fields. */
export function cardText(card) {
  const parts = [];
  if (card.type === 'curse') return 'Unplayable. It only weighs you down.';
  if (card.dmg) parts.push(`Deal ${card.dmg} damage${card.hits > 1 ? ` ${card.hits} times` : ''}${card.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (card.block) parts.push(`Gain ${card.block} Block.`);
  if (card.burn) parts.push(`Apply ${card.burn} Burn${card.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (card.vuln) parts.push(`Apply ${card.vuln} Vulnerable${card.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (card.weak) parts.push(`Apply ${card.weak} Weak${card.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (card.str) parts.push(`Gain ${card.str} Strength.`);
  if (card.draw) parts.push(`Draw ${card.draw} card${card.draw > 1 ? 's' : ''}.`);
  if (card.energy) parts.push(`Gain ${card.energy} Energy.`);
  if (card.heal) parts.push(`Heal ${card.heal} HP.`);
  const specialText = {
    selfWeak: 'Gain 1 Weak.',
    bonusVsVuln: 'Deals double damage to Vulnerable enemies.',
    loseHp3: 'Lose 3 HP.',
    loseHp5: 'Lose 5 HP.',
    blockEquals: 'Double your Block.',
    blockEqualsPlus: 'Double your Block, then gain 4 Block.',
    blockDamage: 'Deal damage equal to your Block.',
    blockDamagePlus: 'Deal damage equal to your Block + 6.',
    execute: 'If the enemy is below half HP, deal triple damage.',
    powerForge: 'At the start of your turn, gain 3 Block.',
    powerThorns: 'Whenever you are attacked, deal 3 damage back.',
    powerRegen: 'At the end of your turn, heal 3 HP.',
    powerCrown: 'Gain 1 Strength at the start of each turn.',
    powerSoulForge: 'Whenever you play an Attack, gain 2 Block.',
  };
  if (card.special && specialText[card.special]) parts.push(specialText[card.special]);
  if (card.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const RARITY_LABEL = { starter: 'Starter', common: 'Common', uncommon: 'Uncommon', rare: 'Rare', curse: 'Curse' };
