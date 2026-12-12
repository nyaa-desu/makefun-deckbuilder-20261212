// EMBERFALL entry point: owns the run, screen flow and all input.
// Combat rules live in combat.js, map/rewards in state.js, drawing in
// render.js — this file only wires them together.

import { endTurn, playCard, startCombat, usePotion } from './combat.js';
import { resolveCard } from './data-cards.js';
import { EVENTS, POTIONS } from './data-relics.js';
import { screenHTML } from './render.js';
import { stageShot } from './shots.js';
import {
  applyEventEffect, gainPotion, gainRelic, heal, newRun, randomRelic,
  rollCardReward, rollGold, rollShop, roomById,
} from './state.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'emberfall';
const shot = params.get('shot');
if (shot) document.body.classList.add('shot');

let run = newRun(seed);
const ui = { selectedCard: null, overlay: null, toast: null };
const app = document.getElementById('app');
const status = document.getElementById('status');
let toastTimer = null;
let resolvingCombat = false;

function render() {
  app.innerHTML = screenHTML(run, ui);
  status.textContent = `${run.screen}, floor ${Math.max(1, run.floor)}, HP ${run.hp} of ${run.maxHp}`;
}

function toast(text) {
  ui.toast = text;
  render();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast = null; render(); }, 2600);
}

// Tiny WebAudio bleeps, created on first interaction; silent if unavailable.
let audio = null;
function bleep(freq, dur = 0.09, type = 'triangle', gain = 0.05) {
  if (shot) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}

/** Drain combat.fx into floating numbers over the right portraits. */
function showFx() {
  if (!run.combat || shot) { if (run.combat) run.combat.fx = []; return; }
  const layer = app.querySelector('.fx-layer');
  const events = run.combat.fx.splice(0);
  if (!layer) return;
  events.slice(-14).forEach((event, i) => {
    const host = app.querySelector(`[data-fighter="${event.target}"]`);
    if (!host) return;
    const layerRect = layer.getBoundingClientRect();
    const rect = host.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `fx-float ${event.kind === 'hurt' ? 'hurt' : event.kind === 'status' ? 'status' : event.kind === 'phase' ? 'phase' : ''}`;
    el.textContent = event.text;
    el.style.left = `${rect.left - layerRect.left + rect.width / 2 + (i % 3 - 1) * 26}px`;
    el.style.top = `${rect.top - layerRect.top + 46 + (i % 2) * 30}px`;
    layer.appendChild(el);
    if (event.kind === 'hit' || event.kind === 'hurt') {
      host.classList.remove('shake');
      void host.offsetWidth;
      host.classList.add('shake');
    }
    setTimeout(() => el.remove(), 1250);
  });
}

function afterCombatAction() {
  ui.selectedCard = null;
  render();
  showFx();
  if (run.combat && run.combat.over && !resolvingCombat) {
    resolvingCombat = true;
    const won = run.combat.won;
    const room = run.combat.room;
    bleep(won ? 660 : 140, 0.35, 'sawtooth', 0.04);
    setTimeout(() => {
      resolvingCombat = false;
      if (!won) { run.screen = 'gameover'; render(); return; }
      if (room.kind === 'boss') { run.screen = 'victory'; render(); return; }
      const relic = room.kind === 'elite' ? randomRelic(run) : null;
      if (relic) gainRelic(run, relic);
      const potion = run.rng.chance(0.35) ? run.rng.pick(POTIONS).id : null;
      if (potion) gainPotion(run, potion);
      run.reward = {
        title: room.kind === 'elite' ? 'Elite Felled!' : 'Victory!',
        cards: rollCardReward(run, room.kind),
        gold: rollGold(run, room.kind),
        relic, potion,
      };
      run.gold += run.reward.gold;
      run.screen = 'reward';
      render();
    }, shot ? 0 : 1100);
  }
}

function enterRoom(room) {
  run.at = room.id;
  run.floor = room.floor;
  if (!run.visited.includes(room.id)) run.visited.push(room.id);
  ui.selectedCard = null;
  if (room.kind === 'battle' || room.kind === 'elite' || room.kind === 'boss') {
    startCombat(run, room);
    run.screen = 'combat';
    bleep(220, 0.16, 'sawtooth', 0.035);
  } else if (room.kind === 'rest') {
    run.screen = 'rest';
  } else if (room.kind === 'shop') {
    run.shop = rollShop(run);
    run.screen = 'shop';
  } else if (room.kind === 'treasure') {
    const relic = randomRelic(run);
    if (relic) gainRelic(run, relic);
    const gold = run.rng.int(40, 80);
    run.gold += gold;
    run.reward = { title: 'Treasure!', cards: rollCardReward(run, 'elite'), gold, relic, potion: null };
    run.screen = 'reward';
  } else {
    run.event = { def: run.rng.pick(EVENTS), outcome: null };
    run.screen = 'event';
  }
  render();
}

function toMap() {
  run.screen = 'map';
  ui.overlay = null;
  ui.selectedCard = null;
  render();
}

function tryPlayCard(index) {
  const combat = run.combat;
  if (!combat || combat.over || resolvingCombat) return;
  const entry = combat.hand[index];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.type === 'curse') { toast('A curse cannot be played. It only weighs you down.'); return; }
  if (card.cost > combat.energy) { toast(`Not enough energy — ${card.name} costs ${card.cost}.`); return; }
  if (card.target === 'enemy') {
    ui.selectedCard = ui.selectedCard === index ? null : index;
    bleep(520, 0.06);
    render();
    return;
  }
  if (playCard(run, index)) { bleep(440, 0.08); afterCombatAction(); }
}

const actions = {
  begin() { toMap(); bleep(392, 0.14); },
  again() {
    const fresh = newRun(`${seed}-${Math.floor(Math.random() * 1e9)}`);
    run = fresh;
    ui.overlay = null;
    toMap();
  },
  help() { ui.overlay = 'help'; render(); },
  deck() { ui.overlay = 'deck'; render(); },
  'close-overlay'() { ui.overlay = null; render(); },
  node(el) {
    const room = roomById(run, el.dataset.index);
    if (room) enterRoom(room);
  },
  card(el) { tryPlayCard(Number(el.dataset.index)); },
  enemy(el) {
    if (ui.selectedCard === null) return;
    if (playCard(run, ui.selectedCard, Number(el.dataset.index))) {
      bleep(300, 0.1, 'sawtooth', 0.04);
      afterCombatAction();
    }
  },
  'end-turn'() {
    if (!run.combat || run.combat.over || resolvingCombat) return;
    endTurn(run);
    bleep(196, 0.14);
    afterCombatAction();
  },
  potion(el) {
    if (usePotion(run, Number(el.dataset.index))) { bleep(740, 0.1); afterCombatAction(); }
  },
  'reward-card'(el) {
    const id = run.reward.cards[Number(el.dataset.index)];
    run.deck.push({ id, up: false });
    run.reward = null;
    toMap();
    toast('Card added to your deck.');
  },
  'skip-reward'() { run.reward = null; toMap(); },
  'leave-room'() { toMap(); },
  'rest-heal'() {
    heal(run, Math.floor(run.maxHp * 0.3));
    toMap();
    toast('You rest among the warm coals.');
  },
  'rest-upgrade'() { ui.overlay = 'upgrade'; render(); },
  'deck-pick'(el) {
    const index = Number(el.dataset.index);
    if (ui.overlay === 'upgrade') {
      run.deck[index].up = true;
      ui.overlay = null;
      toMap();
      toast('Card upgraded.');
    } else if (ui.overlay === 'remove') {
      run.deck.splice(index, 1);
      run.shop.removed = true;
      ui.overlay = null;
      run.screen = 'shop';
      render();
      toast('The card burns away to nothing.');
    }
  },
  'shop-card'(el) {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) { toast('Not enough gold.'); return; }
    run.gold -= item.price;
    item.sold = true;
    run.deck.push({ id: item.id, up: false });
    bleep(880, 0.09);
    render();
  },
  'shop-relic'() {
    const item = run.shop.relic;
    if (!item || item.sold || run.gold < item.price) { toast('Not enough gold.'); return; }
    run.gold -= item.price;
    item.sold = true;
    gainRelic(run, item.id);
    bleep(880, 0.12);
    render();
  },
  'shop-potion'(el) {
    const item = run.shop.potions[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) { toast('Not enough gold.'); return; }
    if (!gainPotion(run, item.id)) { toast('Your potion belt is full.'); return; }
    run.gold -= item.price;
    item.sold = true;
    render();
  },
  'shop-remove'() {
    if (run.shop.removed || run.gold < run.shop.removePrice) return;
    run.gold -= run.shop.removePrice;
    ui.overlay = 'remove';
    render();
  },
  'event-choice'(el) {
    const choice = run.event.def.choices[Number(el.dataset.index)];
    run.event.outcome = applyEventEffect(run, choice.effect);
    bleep(494, 0.12);
    render();
  },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (ui.overlay) { ui.overlay = null; render(); }
    else if (ui.selectedCard !== null) { ui.selectedCard = null; render(); }
    return;
  }
  if (ui.overlay) return;
  if (run.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { actions.begin(); return; }
  if (run.screen !== 'combat') {
    if (event.key.toLowerCase() === 'd') actions.deck();
    return;
  }
  if (/^[1-9]$/.test(event.key)) tryPlayCard(Number(event.key) - 1);
  else if (event.key.toLowerCase() === 'e' || event.key === ' ') { event.preventDefault(); actions['end-turn'](); }
  else if (event.key.toLowerCase() === 'd') actions.deck();
});

// Drifting ember particles over every screen (frozen for screenshots).
function startEmbers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  let motes = [];
  const resize = () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    motes = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 2.2,
      vy: -(0.25 + Math.random() * 0.8),
      vx: (Math.random() - 0.5) * 0.35,
      hue: 18 + Math.random() * 26,
      a: 0.25 + Math.random() * 0.6,
    }));
  };
  resize();
  addEventListener('resize', resize);
  const frame = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const m of motes) {
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${m.hue} 100% 64% / ${m.a})`;
      ctx.fill();
      if (!shot) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(m.y / 60) * 0.2;
        if (m.y < -6) { m.y = canvas.height + 6; m.x = Math.random() * canvas.width; }
      }
    }
    if (!shot) requestAnimationFrame(frame);
  };
  frame();
}

if (shot) stageShot(run, shot);
render();
startEmbers();

// Debug/test hooks: the headless play-through drives the real game here.
window.__game = {
  get run() { return run; },
  ui, enterRoom, toMap, tryPlayCard,
  endTurn: () => actions['end-turn'](),
  version: 'emberfall-1.0',
};
