// Turn-based card combat: energy, a hand drawn from the deck, enemies who
// telegraph their intent, status effects (Vulnerable, Weak, Burn, Strength),
// relics and potions. Pure logic — render.js draws it, the test plays it.
// Every visible happening is pushed to combat.fx as {kind, text, target}
// so the UI can float numbers and shake the right portrait.

import { resolveCard } from './data-cards.js';
import { ENEMY_BY_ID, encounterFor } from './data-foes.js';
import { POTION_BY_ID } from './data-relics.js';
import { bandOfFloor, gainPotion, hasRelic, heal } from './state.js';

let uid = 1;

export function startCombat(run, room) {
  const band = bandOfFloor(room.floor);
  const foeIds = encounterFor(run.rng, band, room.kind);
  const enemies = foeIds.map((id) => {
    const def = ENEMY_BY_ID[id];
    const hp = run.rng.int(def.hp[0], def.hp[1]);
    return {
      uid: uid++, defId: id, name: def.name, art: def.art, hue: def.hue,
      hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, burn: 0,
      intent: null, lastMove: -1, boss: !!def.boss, elite: !!def.elite, phase2: false,
    };
  });
  const combat = {
    room, enemies, turn: 0, over: false, won: false,
    energy: 0, maxEnergy: 3 + (hasRelic(run, 'kings-ember') ? 1 : 0),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    player: { block: 0, str: 0, vuln: 0, weak: 0, burn: 0 },
    powers: { forge: 0, thorns: 0, regen: 0, crown: 0, soulForge: 0 },
    firstAttackDone: false, fx: [], log: [],
  };
  run.combat = combat;
  run.stats.battles += 1;
  if (room.kind === 'elite') run.stats.elites += 1;
  if (hasRelic(run, 'ember-sigil')) combat.player.str += 1;
  if (hasRelic(run, 'ashen-aegis')) combat.player.block += 8;
  if (hasRelic(run, 'mirror-shard') && run.deck.length) {
    combat.hand.push({ ...run.rng.pick(run.deck) });
  }
  for (const enemy of enemies) rollIntent(run, enemy);
  beginPlayerTurn(run, true);
  return combat;
}

function movePool(enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  return enemy.phase2 && def.phase2Moves ? def.phase2Moves : def.moves;
}

export function rollIntent(run, enemy) {
  const moves = movePool(enemy);
  let index = run.rng.weighted(moves.map((m, i) => [i, m.w]));
  if (index === enemy.lastMove && moves.length > 1 && run.rng.chance(0.7)) {
    index = (index + 1) % moves.length;
  }
  enemy.lastMove = index;
  enemy.intent = moves[index];
}

/** What an intent will do, with Strength/Weak already folded in. */
export function intentView(combat, enemy) {
  const move = enemy.intent;
  if (!move) return { icon: 'question', label: '?' };
  if (move.kind === 'attack') {
    let dmg = move.dmg + enemy.str;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    return { icon: 'blade', label: move.hits > 1 ? `${dmg}×${move.hits}` : `${dmg}`, title: `Attacks for ${dmg}${move.hits > 1 ? `, ${move.hits} times` : ''}` };
  }
  if (move.kind === 'defend') return { icon: 'shield', label: `${move.block}`, title: `Gains ${move.block} Block` };
  if (move.kind === 'buff') return { icon: 'arrow-up', label: `+${move.str} STR`, title: `Gains ${move.str} Strength` };
  if (move.kind === 'burn') return { icon: 'flame', label: `${move.burn} Burn`, title: `Applies ${move.burn} Burn to you` };
  const bits = [];
  if (move.weak) bits.push(`${move.weak} Weak`);
  if (move.vuln) bits.push(`${move.vuln} Vuln`);
  return { icon: 'hex', label: bits.join(' '), title: `Applies ${bits.join(' and ')} to you` };
}

function fx(combat, kind, text, target) {
  combat.fx.push({ kind, text, target });
}

export function drawCards(run, n) {
  const combat = run.combat;
  for (let i = 0; i < n; i += 1) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const combat = run.combat;
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  if (!first) combat.player.block = 0;
  if (hasRelic(run, 'stone-skin')) combat.player.block += 6;
  if (combat.powers.forge) combat.player.block += 3 * combat.powers.forge;
  if (combat.powers.crown) combat.player.str += combat.powers.crown;
  let draw = 5 + (hasRelic(run, 'hourglass') ? 1 : 0);
  if (first && hasRelic(run, 'swift-boots')) draw += 2;
  drawCards(run, draw);
}

/** Damage to an enemy, through Vulnerable and Block. Returns HP lost. */
export function damageEnemy(run, enemy, amount, source = 'card') {
  const combat = run.combat;
  if (enemy.hp <= 0) return 0;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const lost = dmg - blocked;
  enemy.hp -= lost;
  run.stats.damageDealt += lost;
  fx(combat, lost > 0 ? 'hit' : 'blocked', lost > 0 ? `-${lost}` : 'Blocked', enemy.uid);
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.kills += 1;
    fx(combat, 'death', 'Slain!', enemy.uid);
    if (hasRelic(run, 'blood-ruby')) heal(run, 3);
    if (run.rng.chance(0.22)) gainPotion(run, run.rng.pick(['potion-heal', 'potion-fire', 'potion-block', 'potion-energy', 'potion-str']));
  } else if (enemy.boss && !enemy.phase2 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.str += 2;
    fx(combat, 'phase', 'THE SOVEREIGN IGNITES!', enemy.uid);
    rollIntent(run, enemy);
  }
  return lost;
}

/** Damage to Wren, through Vulnerable and Block; Phoenix Feather may save her. */
export function damagePlayer(run, amount, attacker = null) {
  const combat = run.combat;
  let dmg = amount;
  if (combat.player.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.player.block, dmg);
  combat.player.block -= blocked;
  const lost = dmg - blocked;
  run.hp -= lost;
  fx(combat, lost > 0 ? 'hurt' : 'blocked', lost > 0 ? `-${lost}` : 'Blocked', 'player');
  const thorns = combat.powers.thorns * 3 + (hasRelic(run, 'thorn-circlet') ? 2 : 0);
  if (attacker && thorns > 0 && attacker.hp > 0) damageEnemy(run, attacker, thorns, 'thorns');
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix-feather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.ceil(run.maxHp * 0.4);
      fx(combat, 'phase', 'The Phoenix Feather burns!', 'player');
    } else {
      run.hp = 0;
      combat.over = true;
      combat.won = false;
    }
  }
  return lost;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

function checkWin(run) {
  const combat = run.combat;
  if (!combat.over && livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    if (hasRelic(run, 'coal-heart')) heal(run, 4);
  }
}

/**
 * Play hand[handIndex] at targetUid (required for target:'enemy' cards).
 * Returns true if the card was played.
 */
export function playCard(run, handIndex, targetUid = null) {
  const combat = run.combat;
  if (combat.over) return false;
  const entry = combat.hand[handIndex];
  if (!entry) return false;
  const card = resolveCard(entry);
  if (card.type === 'curse' || card.cost > combat.energy) return false;
  const target = card.target === 'enemy'
    ? combat.enemies.find((e) => e.uid === targetUid && e.hp > 0)
    : null;
  if (card.target === 'enemy' && !target) return false;

  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  fx(combat, 'play', card.name, target ? target.uid : 'player');

  const targets = card.target === 'all' ? livingEnemies(combat) : target ? [target] : [];
  if (card.dmg || card.special === 'blockDamage' || card.special === 'blockDamagePlus') {
    let per = card.dmg || 0;
    if (card.special === 'blockDamage') per = combat.player.block;
    if (card.special === 'blockDamagePlus') per = combat.player.block + 6;
    per += combat.player.str;
    if (combat.player.weak > 0) per = Math.floor(per * 0.75);
    if (hasRelic(run, 'war-banner') && !combat.firstAttackDone && card.type === 'attack') per += 8;
    for (const enemy of targets) {
      let amount = per;
      if (card.special === 'bonusVsVuln' && enemy.vuln > 0) amount *= 2;
      if (card.special === 'execute' && enemy.hp < enemy.maxHp / 2) amount *= 3;
      for (let hit = 0; hit < (card.hits || 1); hit += 1) {
        if (enemy.hp > 0) damageEnemy(run, enemy, amount);
      }
    }
    if (card.type === 'attack') {
      combat.firstAttackDone = true;
      if (combat.powers.soulForge) combat.player.block += 2 * combat.powers.soulForge;
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (card.burn) { enemy.burn += card.burn; fx(combat, 'status', `Burn ${enemy.burn}`, enemy.uid); }
    if (card.vuln) { enemy.vuln += card.vuln; fx(combat, 'status', `Vulnerable ${enemy.vuln}`, enemy.uid); }
    if (card.weak) { enemy.weak += card.weak; fx(combat, 'status', `Weak ${enemy.weak}`, enemy.uid); }
  }
  if (card.block) combat.player.block += card.block;
  if (card.special === 'blockEquals') combat.player.block *= 2;
  if (card.special === 'blockEqualsPlus') combat.player.block = combat.player.block * 2 + 4;
  if (card.str) combat.player.str += card.str;
  if (card.heal) heal(run, card.heal);
  if (card.energy) combat.energy += card.energy;
  if (card.special === 'selfWeak') combat.player.weak += 1;
  if (card.special === 'loseHp3') { run.hp = Math.max(1, run.hp - 3); fx(combat, 'hurt', '-3', 'player'); }
  if (card.special === 'loseHp5') { run.hp = Math.max(1, run.hp - 5); fx(combat, 'hurt', '-5', 'player'); }
  if (card.special === 'powerForge') combat.powers.forge += 1;
  if (card.special === 'powerThorns') combat.powers.thorns += 1;
  if (card.special === 'powerRegen') combat.powers.regen += 1;
  if (card.special === 'powerCrown') combat.powers.crown += 1;
  if (card.special === 'powerSoulForge') combat.powers.soulForge += 1;
  if (card.draw) drawCards(run, card.draw);

  if (card.type === 'power' || card.exhaust) combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);
  checkWin(run);
  return true;
}

export function usePotion(run, slot) {
  const combat = run.combat;
  const id = run.potions[slot];
  if (!id || combat.over) return false;
  run.potions[slot] = null;
  fx(combat, 'play', POTION_BY_ID[id].name, 'player');
  if (id === 'potion-heal') heal(run, 20);
  if (id === 'potion-fire') for (const e of livingEnemies(combat)) damageEnemy(run, e, 20, 'potion');
  if (id === 'potion-block') combat.player.block += 15;
  if (id === 'potion-energy') { combat.energy += 2; drawCards(run, 2); }
  if (id === 'potion-str') combat.player.str += 2;
  checkWin(run);
  return true;
}

/** End the player's turn: Burn ticks, enemies act on their intents, statuses decay. */
export function endTurn(run) {
  const combat = run.combat;
  if (combat.over) return;
  if (combat.powers.regen) heal(run, 3 * combat.powers.regen);
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of livingEnemies(combat)) {
    if (enemy.burn > 0) {
      fx(combat, 'burn', `Burn -${enemy.burn}`, enemy.uid);
      enemy.hp -= enemy.burn;
      if (enemy.hp <= 0) { enemy.hp = 0; run.stats.kills += 1; fx(combat, 'death', 'Burned away!', enemy.uid); }
      enemy.burn = Math.max(0, enemy.burn - 1);
    }
  }
  checkWin(run);
  if (combat.over) return;

  for (const enemy of livingEnemies(combat)) {
    enemy.block = 0;
    const move = enemy.intent;
    if (move.kind === 'attack') {
      let dmg = move.dmg + enemy.str;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let hit = 0; hit < (move.hits || 1); hit += 1) {
        if (run.hp > 0) damagePlayer(run, dmg, enemy);
      }
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      fx(combat, 'status', `Block ${enemy.block}`, enemy.uid);
    } else if (move.kind === 'buff') {
      enemy.str += move.str;
      fx(combat, 'status', `Strength ${enemy.str}`, enemy.uid);
    } else if (move.kind === 'burn') {
      combat.player.burn += move.burn;
      fx(combat, 'status', `Burn ${combat.player.burn}`, 'player');
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.player.weak += move.weak;
      if (move.vuln) combat.player.vuln += move.vuln;
      fx(combat, 'status', 'Hexed!', 'player');
    }
    if (combat.over) return;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    rollIntent(run, enemy);
  }
  checkWin(run);
  if (combat.over) return;

  if (combat.player.burn > 0) {
    fx(combat, 'burn', `Burn -${combat.player.burn}`, 'player');
    run.hp -= combat.player.burn;
    combat.player.burn = Math.max(0, combat.player.burn - 1);
    if (run.hp <= 0) { damagePlayer(run, 0); if (combat.over) return; }
  }
  if (combat.player.vuln > 0) combat.player.vuln -= 1;
  if (combat.player.weak > 0) combat.player.weak -= 1;
  beginPlayerTurn(run);
}
