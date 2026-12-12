// Screenshot scenes (?shot=cover|combat|map|reward): each stages a real,
// deterministic mid-run state through the game's own functions, so every
// frame is something a player could actually reach with this seed.

import { startCombat, rollIntent } from './combat.js';
import { ENEMY_BY_ID } from './data-foes.js';
import { gainRelic, reachableRooms, roomById } from './state.js';

function midRunDeck(run) {
  run.deck = [
    'strike', 'strike', 'guard', 'guard', 'kindle',
    'flame-lash', 'twin-sparks', 'searing-brand', 'expose',
    'brace', 'smoke-veil', 'stoke', 'second-wind',
    'pyre-dance', 'heartseeker', 'war-drum', 'ember-rain',
    'ninth-flame',
  ].map((id, i) => ({ id, up: i === 5 || i === 10 }));
  run.gold = 214;
  run.maxHp = 87;
  run.hp = 58;
  for (const id of ['ashen-aegis', 'coal-heart', 'war-banner', 'thorn-circlet']) gainRelic(run, id);
  run.potions = ['potion-fire', 'potion-heal', null];
}

/** Walk a plausible path up the map so visited/reachable read correctly. */
function climbTo(run, targetFloor) {
  let guard = 0;
  while (run.floor < targetFloor && guard < 40) {
    guard += 1;
    const options = reachableRooms(run);
    const next = options[Math.floor(options.length / 2)];
    run.at = next.id;
    run.floor = next.floor;
    if (!run.visited.includes(next.id)) run.visited.push(next.id);
  }
}

function stageCombat(run) {
  midRunDeck(run);
  climbTo(run, 7);
  const room = roomById(run, run.at);
  room.kind = 'battle';
  const combat = startCombat(run, room);
  // A dense, readable fight: three named foes mid-combat, statuses up,
  // intents telegraphed, a strong hand fanned below.
  const foes = [
    { id: 'magma-brute', hp: 41, maxHp: 70, block: 0, str: 2, vuln: 2, weak: 0, burn: 3 },
    { id: 'pyre-acolyte', hp: 27, maxHp: 44, block: 9, str: 0, vuln: 0, weak: 1, burn: 0 },
    { id: 'chain-revenant', hp: 38, maxHp: 50, block: 0, str: 0, vuln: 0, weak: 0, burn: 2 },
  ];
  combat.enemies = foes.map((f, i) => {
    const def = ENEMY_BY_ID[f.id];
    const enemy = {
      uid: 900 + i, defId: f.id, name: def.name, art: def.art, hue: def.hue,
      hp: f.hp, maxHp: f.maxHp, block: f.block, str: f.str, vuln: f.vuln,
      weak: f.weak, burn: f.burn, intent: null, lastMove: -1, boss: false, elite: false, phase2: false,
    };
    rollIntent(run, enemy);
    return enemy;
  });
  // Pin the intents to the clearest telegraphs: big attack, burn, double hit.
  combat.enemies[0].intent = { kind: 'attack', dmg: 15, w: 1 };
  combat.enemies[1].intent = { kind: 'burn', burn: 3, w: 1 };
  combat.enemies[2].intent = { kind: 'attack', dmg: 7, hits: 2, w: 1 };
  combat.turn = 4;
  combat.energy = 3;
  combat.player.block = 9;
  combat.player.str = 2;
  combat.hand = ['ninth-flame', 'heartseeker', 'pyre-dance', 'brace', 'kindle', 'searing-brand']
    .map((id, i) => ({ id, up: i === 3 }));
  combat.drawPile = run.deck.slice(0, 9).map((c) => ({ ...c }));
  combat.discardPile = run.deck.slice(9, 14).map((c) => ({ ...c }));
  combat.fx = [];
  run.screen = 'combat';
}

export function stageShot(run, name) {
  if (name === 'combat') { stageCombat(run); return; }
  if (name === 'map') {
    midRunDeck(run);
    climbTo(run, 8);
    run.screen = 'map';
    return;
  }
  if (name === 'reward') {
    midRunDeck(run);
    climbTo(run, 9);
    run.reward = {
      title: 'Elite Felled!',
      cards: ['crown-of-embers', 'starfall', 'unbreakable'],
      gold: 74,
      relic: 'hourglass',
      potion: null,
    };
    run.screen = 'reward';
    return;
  }
  run.screen = 'title'; // cover
}
