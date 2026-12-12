// Rendering: every screen is an HTML string built from run state; main.js
// owns input via event delegation on data-action attributes. Keeping render
// pure means the screenshot scenes are just staged run states.

import { icon, figure, spireSvg } from './art.js';
import { cardText, resolveCard, RARITY_LABEL } from './data-cards.js';
import { RELIC_BY_ID, POTION_BY_ID } from './data-relics.js';
import { intentView, livingEnemies } from './combat.js';
import { BAND_NAMES, ROOM, bandOfFloor, reachableRooms } from './state.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function cardHTML(entry, { big = false, key = null, playable = false, selected = false, dim = false, action = null, index = null, affordable = true } = {}) {
  const card = resolveCard(entry);
  const classes = ['card', `rarity-${card.rarity}`, `type-${card.type}`];
  if (big) classes.push('big');
  if (playable) classes.push('playable');
  if (selected) classes.push('selected');
  if (dim) classes.push('dim');
  const attrs = action ? ` data-action="${action}" data-index="${index}" role="button" tabindex="0"` : '';
  return `<div class="${classes.join(' ')}"${attrs} aria-label="${esc(card.name)}: ${esc(cardText(card))}">
    <div class="cost${affordable ? '' : ' unaffordable'}">${card.type === 'curse' ? '✕' : card.cost}</div>
    <div class="art-band">${icon(card.art, big ? 74 : 54)}</div>
    <div class="name">${esc(card.name)}</div>
    <div class="type-line">${RARITY_LABEL[card.rarity]} ${card.type}</div>
    <div class="text">${esc(cardText(card))}</div>
    ${key !== null ? `<div class="key">${key}</div>` : ''}
  </div>`;
}

export function hudHTML(run) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<span class="relic" data-tip="${esc(relic.name)} — ${esc(relic.text)}">${icon(relic.icon, 21)}</span>`;
  }).join('');
  return `<header class="hud">
    <span class="who">${icon('flame', 22)} WREN</span>
    <span class="stat">${icon('heart', 19)} <span class="hpbar"><i style="width:${hpPct}%"></i></span> <b>${run.hp}/${run.maxHp}</b></span>
    <span class="stat">${icon('coin', 19)} <b>${run.gold}</b> gold</span>
    <span class="stat">${icon('crown', 19)} Floor <b>${Math.max(1, run.floor)}/15</b></span>
    <span class="relic-row" aria-label="Relics">${relics}</span>
    <span class="spacer"></span>
    <button data-action="deck">${icon('deck', 18)} Deck (${run.deck.length})</button>
    <button data-action="help">${icon('question', 18)} Help</button>
  </header>`;
}

export function titleHTML(run) {
  return `<section class="title-screen">
    <div class="title-copy">
      <h1>EMBER<span class="fall">FALL</span></h1>
      <h2>Ashes of the Ninth Spire</h2>
      <p>You are <b>Wren, last ember-knight</b>, climbing a burning spire floor by floor.
      Draft a deck from the ashes, read your enemies' intents, spend every spark of
      energy wisely — and face <b>The Pyre Sovereign</b> at the top.</p>
      <div class="counts">
        <div class="count"><b>46</b><span>Cards</span></div>
        <div class="count"><b>15</b><span>Foe kinds</span></div>
        <div class="count"><b>16</b><span>Relics</span></div>
        <div class="count"><b>8</b><span>Events</span></div>
        <div class="count"><b>15</b><span>Floors</span></div>
      </div>
      <div class="title-actions">
        <button class="btn big" data-action="begin">Begin the Climb</button>
        <button class="btn" data-action="help">How to Play</button>
      </div>
      <p class="seed-note" style="margin-top:14px">Seed <b>${esc(run.seed)}</b> — add <b>?seed=anything</b> to the address for a different spire. Keyboard + mouse.</p>
    </div>
    ${figure('hero', 28, { cls: 'hero-figure' })}
    ${spireSvg()}
  </section>`;
}

function statusChips(fighter) {
  const chips = [];
  if (fighter.str) chips.push(`<span class="chip str">${icon('arrow-up', 13)} STR ${fighter.str}</span>`);
  if (fighter.vuln) chips.push(`<span class="chip vuln">Vulnerable ${fighter.vuln}</span>`);
  if (fighter.weak) chips.push(`<span class="chip weak">Weak ${fighter.weak}</span>`);
  if (fighter.burn) chips.push(`<span class="chip burn">${icon('flame', 13)} Burn ${fighter.burn}</span>`);
  return chips.join('');
}

export function combatHTML(run, ui) {
  const combat = run.combat;
  const room = combat.room;
  const selected = ui.selectedCard !== null ? resolveCard(combat.hand[ui.selectedCard]) : null;
  const targeting = selected && selected.target === 'enemy';

  const potions = run.potions.map((id, slot) => id
    ? `<button class="potion filled" data-action="potion" data-index="${slot}" data-tip="${esc(POTION_BY_ID[id].name)} — ${esc(POTION_BY_ID[id].text)}">${icon(POTION_BY_ID[id].icon, 24)}</button>`
    : `<span class="potion empty">${icon('flask', 24)}</span>`).join('');

  const hero = `<div class="fighter hero-side" data-fighter="player">
      ${figure('hero', 28)}
      <div class="nameplate">
        <div class="fname">Wren, Ember-Knight</div>
        <div class="fhp"><span class="hpbar"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i></span><b>${run.hp}/${run.maxHp}</b>
        ${combat.player.block > 0 ? `<span class="block-chip">${icon('shield', 16)} ${combat.player.block}</span>` : ''}</div>
        <div class="status-row">${statusChips(combat.player)}</div>
        <div class="potions">${potions}</div>
      </div>
    </div>`;

  const enemies = combat.enemies.map((enemy) => {
    const view = intentView(combat, enemy);
    const intentClass = view.icon === 'blade' ? '' : view.icon === 'arrow-up' ? 'buff' : 'calm';
    const dead = enemy.hp <= 0;
    return `<div class="fighter ${dead ? 'dead' : ''} ${targeting && !dead ? 'targetable' : ''}" data-fighter="${enemy.uid}" ${targeting && !dead ? `data-action="enemy" data-index="${enemy.uid}" role="button"` : ''}>
      ${dead ? '' : `<div class="intent ${intentClass}" title="${esc(view.title)}">${icon(view.icon, 21)} ${esc(view.label)}</div>`}
      ${figure(enemy.art, enemy.hue, { dead })}
      <div class="nameplate">
        <div class="fname">${esc(enemy.name)}${enemy.elite ? ' ★' : ''}</div>
        <div class="fhp"><span class="hpbar"><i style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></i></span><b>${enemy.hp}/${enemy.maxHp}</b>
        ${enemy.block > 0 ? `<span class="block-chip">${icon('shield', 16)} ${enemy.block}</span>` : ''}</div>
        <div class="status-row">${statusChips(enemy)}</div>
      </div>
    </div>`;
  }).join('');

  const hand = combat.hand.map((entry, i) => {
    const card = resolveCard(entry);
    const affordable = card.cost <= combat.energy && card.type !== 'curse';
    const fan = (i - (combat.hand.length - 1) / 2) * 2.3;
    return `<div style="transform: rotate(${fan}deg) translateY(${Math.abs(fan) * 0.9}px)">${cardHTML(entry, {
      key: i + 1, playable: affordable, selected: ui.selectedCard === i,
      dim: !affordable, action: 'card', index: i, affordable,
    })}</div>`;
  }).join('');

  const banner = combat.over
    ? (combat.won ? 'Victory!' : 'The flame goes out…')
    : targeting ? `Choose a target for ${esc(selected.name)}`
    : `Floor ${room.floor} · ${BAND_NAMES[bandOfFloor(room.floor)]} · Turn ${combat.turn}`;

  return `${hudHTML(run)}
  <section class="combat">
    <div class="turn-banner">${banner}</div>
    <div class="battlefield">
      ${spireSvg('spire-bg')}
      ${hero}
      <div class="enemy-row">${enemies}</div>
    </div>
    <div class="hand-bar">
      <div class="energy-orb" aria-label="Energy ${combat.energy} of ${combat.maxEnergy}"><b>${combat.energy}/${combat.maxEnergy}</b><span>Energy</span></div>
      <div class="pile">${icon('deck', 30)}<b>${combat.drawPile.length}</b><span>Draw pile</span></div>
      <div class="hand">${hand || '<p style="align-self:center;color:var(--muted);font-size:19px">No cards in hand.</p>'}</div>
      <div class="pile discard">${icon('deck', 30)}<b>${combat.discardPile.length}</b><span>Discard</span></div>
      <div class="end-turn">
        <button class="btn big" data-action="end-turn" ${combat.over ? 'disabled' : ''}>End Turn</button>
        <span style="text-align:center;color:var(--muted);font-size:14px">Keys 1–9 play · E ends turn</span>
      </div>
    </div>
    <div class="fx-layer"></div>
  </section>`;
}

export function mapHTML(run) {
  const reachable = new Set(reachableRooms(run).map((r) => r.id));
  const band = bandOfFloor(Math.min(15, run.floor + 1));
  // Node positions: floor 15 at top, floor 1 at bottom; each row's rooms
  // are centred as a group so paths stay short and the spire reads vertical.
  const pos = (room) => {
    const count = run.map[room.floor - 1].length;
    return {
      x: 50 + (room.col - (count - 1) / 2) * 16.5,
      y: 94 - (room.floor - 1) * (88 / 14),
    };
  };
  let paths = '';
  for (const row of run.map) for (const room of row) {
    const a = pos(room);
    for (const nextId of room.next) {
      const next = run.map.flat().find((r) => r.id === nextId);
      const b = pos(next);
      const vi = run.visited.indexOf(room.id);
      const taken = vi !== -1 && run.visited[vi + 1] === nextId;
      const open = run.at === room.id || (!run.at && room.floor === 1);
      paths += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${taken ? '#ffb347' : open ? 'rgba(255,179,71,.75)' : 'rgba(201,178,153,.32)'}" stroke-width="${taken || open ? 3.4 : 2.2}" stroke-dasharray="${taken ? '0' : '7 6'}"/>`;
    }
  }
  const nodes = run.map.flat().map((room) => {
    const p = pos(room);
    const classes = ['node', `kind-${room.kind}`];
    if (run.visited.includes(room.id) && run.at !== room.id) classes.push('visited');
    if (run.at === room.id) classes.push('here');
    if (reachable.has(room.id)) classes.push('reachable');
    const tag = room.kind === 'boss' ? 'Floor 15 · The Pyre Sovereign'
      : room.col === 0 ? `Floor ${room.floor}` : '';
    const attrs = reachable.has(room.id) ? ` data-action="node" data-index="${room.id}" role="button" tabindex="0"` : '';
    return `<div class="${classes.join(' ')}" style="left:${p.x}%;top:${p.y}%" title="Floor ${room.floor}: ${ROOM[room.kind].label}"${attrs}>${icon(ROOM[room.kind].icon, room.kind === 'boss' ? 40 : 24)}${tag ? `<span class="floor-tag${room.kind === 'boss' ? '' : ' left'}">${tag}</span>` : ''}</div>`;
  }).join('');
  const legend = Object.entries(ROOM).map(([, r]) =>
    `<div><span class="node" style="position:static;transform:none">${icon(r.icon, 19)}</span> ${r.label}</div>`).join('');
  return `${hudHTML(run)}
  <section class="map-screen">
    <aside class="map-side">
      <h2>The Ninth Spire</h2>
      <div class="band">${BAND_NAMES[band]}</div>
      <p>${run.at
        ? 'Choose your next room. Every path climbs; not every path is kind. Elites guard relics, rest sites mend and sharpen, and the Sovereign waits on floor 15.'
        : 'Fifteen floors of ash and ember. Pick a door on floor 1 and begin the climb — death ends the run.'}</p>
      <div class="legend">${legend}</div>
    </aside>
    <div class="map-wrap">
      ${spireSvg('spire-bg')}
      <svg class="map-svg" aria-hidden="true">${paths}</svg>
      ${nodes}
    </div>
  </section>`;
}

export function rewardHTML(run) {
  const reward = run.reward;
  const cards = reward.cards.map((id, i) =>
    cardHTML({ id, up: false }, { big: true, action: 'reward-card', index: i, playable: true })).join('');
  const loot = [
    reward.gold ? `<span class="loot">${icon('coin', 22)} +${reward.gold} gold</span>` : '',
    reward.relic ? `<span class="loot">${icon(RELIC_BY_ID[reward.relic].icon, 22)} ${esc(RELIC_BY_ID[reward.relic].name)} — ${esc(RELIC_BY_ID[reward.relic].text)}</span>` : '',
    reward.potion ? `<span class="loot">${icon(POTION_BY_ID[reward.potion].icon, 22)} ${esc(POTION_BY_ID[reward.potion].name)}</span>` : '',
  ].join('');
  return `${hudHTML(run)}
  <section class="panel-screen">
    ${spireSvg('spire-bg')}
    <h2>${reward.title || 'Victory!'}</h2>
    <p class="sub">The ash settles. <b>Choose one card</b> to add to your deck — or take none and keep it lean.</p>
    <div class="loot-row">${loot}</div>
    <div class="reward-row">${cards}</div>
    <button class="btn" data-action="skip-reward">Skip — take no card</button>
  </section>`;
}

export function shopHTML(run) {
  const shop = run.shop;
  const priceTag = (item) => item.sold
    ? '<span class="price">Sold</span>'
    : `<span class="price${run.gold < item.price ? ' cant' : ''}">${icon('coin', 18)} ${item.price}</span>`;
  const cards = shop.cards.map((item, i) => `<div class="shop-item">
      ${cardHTML({ id: item.id, up: false }, { action: item.sold ? null : 'shop-card', index: i, playable: !item.sold && run.gold >= item.price, dim: item.sold })}
      ${priceTag(item)}</div>`).join('');
  const relic = shop.relic ? `<div class="shop-item">
      <div class="card rarity-rare ${shop.relic.sold ? 'sold' : ''}" ${shop.relic.sold ? '' : 'data-action="shop-relic" role="button"'}>
        <div class="art-band">${icon(RELIC_BY_ID[shop.relic.id].icon, 54)}</div>
        <div class="name">${esc(RELIC_BY_ID[shop.relic.id].name)}</div>
        <div class="type-line">Relic</div>
        <div class="text">${esc(RELIC_BY_ID[shop.relic.id].text)}</div>
      </div>${priceTag(shop.relic)}</div>` : '';
  const potions = shop.potions.map((item, i) => `<div class="shop-item">
      <button class="potion ${item.sold ? 'empty' : 'filled'}" style="width:64px;height:64px" ${item.sold ? 'disabled' : `data-action="shop-potion" data-index="${i}"`}
        data-tip="${esc(POTION_BY_ID[item.id].name)} — ${esc(POTION_BY_ID[item.id].text)}">${icon(POTION_BY_ID[item.id].icon, 34)}</button>
      <span style="font-size:15px">${esc(POTION_BY_ID[item.id].name)}</span>${priceTag(item)}</div>`).join('');
  return `${hudHTML(run)}
  <section class="panel-screen" style="justify-content:flex-start;padding-top:16px">
    <h2>${icon('coin', 40)} The Ember Merchant</h2>
    <p class="sub">"Cards, relics, potions — everything burns, everything sells." You have <b>${run.gold} gold</b>.</p>
    <div class="shop-grid">${cards}${relic}</div>
    <div class="loot-row">${potions}
      <button class="btn" data-action="shop-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
        ${icon('flame', 18)} Burn a card from your deck — ${shop.removePrice} gold</button>
      <button class="btn big" data-action="leave-room">Leave the Shop</button>
    </div>
  </section>`;
}

export function restHTML(run) {
  const healAmount = Math.floor(run.maxHp * 0.3);
  return `${hudHTML(run)}
  <section class="panel-screen">
    ${spireSvg('spire-bg')}
    <div class="event-art">${icon('campfire', 92)}</div>
    <h2>Rest Site</h2>
    <p class="sub">A pocket of calm in the burning dark. The coals are warm, the ash is soft, and for once nothing is trying to kill you.</p>
    <div class="choice-list">
      <button class="choice" data-action="rest-heal">${icon('heart', 22)} Rest — heal ${healAmount} HP<small>30% of your max HP. You are at ${run.hp}/${run.maxHp}.</small></button>
      <button class="choice" data-action="rest-upgrade">${icon('hammer', 22)} Sharpen — upgrade a card<small>Choose a card to improve permanently (+).</small></button>
    </div>
  </section>`;
}

export function eventHTML(run) {
  const ev = run.event;
  if (ev.outcome !== null) {
    return `${hudHTML(run)}
    <section class="panel-screen">
      ${spireSvg('spire-bg')}
      <div class="event-art">${icon(ev.def.art, 92)}</div>
      <h2>${esc(ev.def.title)}</h2>
      <p class="sub">${esc(ev.outcome)}</p>
      <button class="btn big" data-action="leave-room">Climb On</button>
    </section>`;
  }
  const choices = ev.def.choices.map((choice, i) => {
    const cant = choice.need && run.gold < choice.need.gold;
    return `<button class="choice" data-action="event-choice" data-index="${i}" ${cant ? 'disabled' : ''}>
      ${esc(choice.label)}${cant ? `<small>You need ${choice.need.gold} gold; you have ${run.gold}.</small>` : ''}</button>`;
  }).join('');
  return `${hudHTML(run)}
  <section class="panel-screen">
    ${spireSvg('spire-bg')}
    <div class="event-art">${icon(ev.def.art, 92)}</div>
    <h2>${esc(ev.def.title)}</h2>
    <p class="sub">${esc(ev.def.body)}</p>
    <div class="choice-list">${choices}</div>
  </section>`;
}

export function endHTML(run, won) {
  const mins = Math.max(1, Math.round((Date.now() - run.stats.startedAt) / 60000));
  return `<section class="panel-screen">
    ${spireSvg('spire-bg')}
    <div class="event-art">${icon(won ? 'crown' : 'skull', 96)}</div>
    <h2>${won ? 'THE SPIRE GOES DARK' : 'THE FLAME GOES OUT'}</h2>
    <p class="sub">${won
      ? 'The Pyre Sovereign crumbles to warm ash, and for the first time in a century the Ninth Spire is only a tower. Wren sheathes her ember-blade and watches the dawn.'
      : `Wren falls on floor ${Math.max(1, run.floor)}, and the spire keeps its fire. The ash remembers her name — climb again, knight.`}</p>
    <div class="stats-grid">
      <div class="count"><b>${Math.max(1, run.floor)}/15</b><span>Floors climbed</span></div>
      <div class="count"><b>${run.stats.kills}</b><span>Foes slain</span></div>
      <div class="count"><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div class="count"><b>${run.relics.length}</b><span>Relics held</span></div>
      <div class="count"><b>${run.stats.cardsPlayed}</b><span>Cards played</span></div>
      <div class="count"><b>${mins} min</b><span>Time in the spire</span></div>
    </div>
    <button class="btn big" data-action="again">Climb Again</button>
    <p class="seed-note">Seed ${esc(run.seed)} · ${run.stats.elites} elites felled · ${run.stats.damageDealt} damage dealt</p>
  </section>`;
}

export function overlayHTML(run, ui) {
  if (!ui.overlay) return '';
  if (ui.overlay === 'help') {
    return `<div class="overlay" role="dialog" aria-label="How to play">
      <h2>How to Play</h2>
      <div class="help-box">
        <p>Climb <b>15 floors</b> of the Ninth Spire and kill <b>The Pyre Sovereign</b>. Death ends the run; your deck is your life.</p>
        <ul>
          <li><b>Map:</b> click a glowing room to enter it — battles, elites (relics!), rest sites, shops, mysteries, treasure.</li>
          <li><b>Combat:</b> you have <b>3 Energy</b> and draw <b>5 cards</b> each turn. Click a card (or press <b>1–9</b>); targeted cards then ask for an enemy. <b>E</b> or <b>Space</b> ends the turn.</li>
          <li><b>Intents:</b> the badge above each enemy is exactly what it will do next — attack for that much, block, buff, or hex you. Plan around it.</li>
          <li><b>Block</b> absorbs damage and fades at the start of your turn. <b>Vulnerable</b> = +50% damage taken. <b>Weak</b> = -25% damage dealt. <b>Burn</b> ticks down each turn. <b>Strength</b> adds to every hit.</li>
          <li><b>After battles</b> draft 1 of 3 cards (or skip). Spend gold in shops, upgrade at rest sites, hoard relics and potions.</li>
          <li><b>Keys:</b> 1–9 cards · E/Space end turn · D deck · Esc close / deselect.</li>
        </ul>
      </div>
      <button class="btn big" data-action="close-overlay" style="margin-top:20px">Back to the Climb</button>
    </div>`;
  }
  const picking = ui.overlay === 'upgrade' || ui.overlay === 'remove';
  const title = ui.overlay === 'upgrade' ? 'Choose a card to upgrade'
    : ui.overlay === 'remove' ? 'Choose a card to burn away' : `Your Deck (${run.deck.length})`;
  const cards = run.deck.map((entry, i) => {
    const canPick = picking && (ui.overlay === 'remove' || (!entry.up && !entry.id.startsWith('curse')));
    return cardHTML(entry, { action: canPick ? 'deck-pick' : null, index: i, dim: picking && !canPick });
  }).join('');
  return `<div class="overlay" role="dialog" aria-label="${esc(title)}">
    <h2>${esc(title)}</h2>
    <p class="sub">${picking ? 'Click a card to choose it. This cannot be undone.' : 'Every card you have drafted, bought or been cursed with.'}</p>
    <div class="deck-grid">${cards}</div>
    <button class="btn big" data-action="close-overlay" style="margin-top:22px">${picking ? 'Cancel' : 'Close'}</button>
  </div>`;
}

export function screenHTML(run, ui) {
  let body;
  if (run.screen === 'title') body = titleHTML(run);
  else if (run.screen === 'map') body = mapHTML(run);
  else if (run.screen === 'combat') body = combatHTML(run, ui);
  else if (run.screen === 'reward') body = rewardHTML(run);
  else if (run.screen === 'shop') body = shopHTML(run);
  else if (run.screen === 'rest') body = restHTML(run);
  else if (run.screen === 'event') body = eventHTML(run);
  else if (run.screen === 'victory') body = endHTML(run, true);
  else body = endHTML(run, false);
  return body + overlayHTML(run, ui) + (ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : '');
}
