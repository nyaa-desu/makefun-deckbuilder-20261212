// Relics (16 passive treasures), potions (one-use flasks) and the eight
// story events scattered through the spire. Relic hooks are flags combat.js
// and state.js check at the named moment.

export const RELICS = [
  { id: 'ember-sigil', name: 'Ember Sigil', icon: 'flame', rarity: 'starter', text: 'At the start of each combat, gain 1 Strength.' },
  { id: 'ashen-aegis', name: 'Ashen Aegis', icon: 'shield', rarity: 'common', text: 'At the start of each combat, gain 8 Block.' },
  { id: 'coal-heart', name: 'Coal Heart', icon: 'heart', rarity: 'common', text: 'Heal 4 HP after each combat.' },
  { id: 'gilded-ledger', name: 'Gilded Ledger', icon: 'coin', rarity: 'common', text: 'Gain 30% more gold from battles.' },
  { id: 'swift-boots', name: 'Swiftwind Boots', icon: 'wind', rarity: 'common', text: 'Draw 2 extra cards on the first turn of each combat.' },
  { id: 'iron-flask', name: 'Iron Flask', icon: 'flask', rarity: 'common', text: 'Gain a potion slot and a random potion.' },
  { id: 'thorn-circlet', name: 'Thorn Circlet', icon: 'thorn', rarity: 'uncommon', text: 'Whenever you are attacked, deal 2 damage back.' },
  { id: 'war-banner', name: 'War Banner', icon: 'banner', rarity: 'uncommon', text: 'Your first Attack each combat deals 8 extra damage.' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: 'bird', rarity: 'rare', text: 'The first time you would die, revive at 40% HP instead.' },
  { id: 'kings-ember', name: "King's Ember", icon: 'crown', rarity: 'rare', text: 'Gain 1 extra Energy each turn.' },
  { id: 'merchants-seal', name: "Merchant's Seal", icon: 'coin', rarity: 'uncommon', text: 'Shop prices are 25% lower.' },
  { id: 'stone-skin', name: 'Stone Skin Charm', icon: 'gem', rarity: 'uncommon', text: 'Gain 6 Block at the start of your turn.' },
  { id: 'blood-ruby', name: 'Blood Ruby', icon: 'drop', rarity: 'uncommon', text: 'Whenever an enemy dies, heal 3 HP.' },
  { id: 'hourglass', name: 'Ashen Hourglass', icon: 'hourglass', rarity: 'rare', text: 'Draw 1 extra card each turn.' },
  { id: 'giants-belt', name: "Giant's Belt", icon: 'hammer', rarity: 'uncommon', text: 'Raise max HP by 12 and heal 12.' },
  { id: 'mirror-shard', name: 'Mirror Shard', icon: 'mirror', rarity: 'rare', text: 'Start each combat with a copy of a random card from your deck in hand.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'potion-heal', name: 'Ember Draught', icon: 'flask', text: 'Heal 20 HP.' },
  { id: 'potion-fire', name: 'Liquid Fire', icon: 'flame', text: 'Deal 20 damage to ALL enemies.' },
  { id: 'potion-block', name: 'Stonebrew', icon: 'shield', text: 'Gain 15 Block.' },
  { id: 'potion-energy', name: 'Spark Tonic', icon: 'spark', text: 'Gain 2 Energy and draw 2 cards.' },
  { id: 'potion-str', name: 'Ogre Mead', icon: 'hammer', text: 'Gain 2 Strength.' },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// Each event: a scene, then choices. An effect is applied by state.js:
// {gold, heal, hurt, maxHp, card:'random'|'rare', relic:true, curse:true,
//  upgrade:true, remove:true, potion:true, text} — text is the outcome line.
export const EVENTS = [
  { id: 'shrine', title: 'The Weeping Shrine', art: 'shrine',
    body: 'A shrine of black glass weeps warm ash. An offering bowl waits, and something in the smoke is listening.',
    choices: [
      { label: 'Offer 40 gold', need: { gold: 40 }, effect: { gold: -40, heal: 999, text: 'The ash turns to gold light. You are made whole.' } },
      { label: 'Drink from the bowl', effect: { hurt: 8, relic: true, text: 'It burns like a swallowed coal — and leaves something precious behind.' } },
      { label: 'Walk away', effect: { text: 'The weeping fades behind you.' } },
    ] },
  { id: 'smith', title: 'The Ghost Smith', art: 'anvil',
    body: 'A smith of pale fire hammers a blade that is not there. "One edge," she says. "Choose."',
    choices: [
      { label: 'Sharpen a card (upgrade)', effect: { upgrade: true, text: 'The hammer falls once. The edge sings.' } },
      { label: 'Pay 60 gold for her masterwork', need: { gold: 60 }, effect: { gold: -60, card: 'rare', text: 'She draws a burning card from the quench trough.' } },
      { label: 'Leave her to her work', effect: { text: 'The hammering resumes, patient as rain.' } },
    ] },
  { id: 'gambler', title: 'The Ash Gambler', art: 'dice',
    body: 'A figure in a moth-eaten coat shuffles cards that smolder at the edges. "Double or nothing, knight."',
    choices: [
      { label: 'Bet 50 gold', need: { gold: 50 }, effect: { gamble: 50, text: 'The cards fall…' } },
      { label: 'Ask about the spire', effect: { gold: 30, text: '"The Sovereign fears a full hand," he whispers, and slips you 30 gold for the company.' } },
      { label: 'Decline', effect: { text: 'He shrugs and deals to the empty air.' } },
    ] },
  { id: 'library', title: 'The Burned Library', art: 'book',
    body: 'Shelves of cindered books. One volume still glows with legible fire.',
    choices: [
      { label: 'Read the burning book', effect: { card: 'random', text: 'The words brand themselves into your memory.' } },
      { label: 'Search the ashes', effect: { gold: 70, hurt: 4, text: 'Coin, fused and warm. The ash bites your hands.' } },
      { label: 'Close the door gently', effect: { heal: 8, text: 'You rest a moment among the quiet shelves.' } },
    ] },
  { id: 'mirror', title: 'The Mirror of First Fire', art: 'mirror',
    body: 'Your reflection wears a crown of embers and smiles a half-second too late.',
    choices: [
      { label: 'Touch the glass', effect: { curse: true, relic: true, text: 'Your reflection steps back, carrying something of yours. It leaves a gift.' } },
      { label: 'Shatter it', effect: { hurt: 6, maxHp: 6, text: 'Shards of first fire settle into your skin. You feel larger.' } },
      { label: 'Bow and leave', effect: { text: 'It bows back, exactly on time.' } },
    ] },
  { id: 'beggar', title: 'The Ember Beggar', art: 'bell',
    body: 'An old woman cups a single living ember. "Feed it, knight, and it will remember you."',
    choices: [
      { label: 'Give 30 gold', need: { gold: 30 }, effect: { gold: -30, maxHp: 8, heal: 8, text: 'The ember flares, and your own fire steadies.' } },
      { label: 'Give a card to burn', effect: { remove: true, heal: 12, text: 'She burns the memory clean out of you. It feels like rest.' } },
      { label: 'Hurry past', effect: { text: 'Her ember watches you go.' } },
    ] },
  { id: 'forge', title: 'The Drowned Forge', art: 'anvil',
    body: 'A forge flooded with black water that reflects a different sky. Tools float, perfectly arranged.',
    choices: [
      { label: 'Reforge your body', effect: { hurt: 10, card: 'rare', text: 'Pain, then a new and terrible sharpness.' } },
      { label: 'Take the floating tools', effect: { relic: true, text: 'They are lighter than they should be.' } },
      { label: 'Drink the black water', effect: { potion: true, potion2: true, text: 'It tastes of thunderstorms. You bottle the rest.' } },
    ] },
  { id: 'choir', title: 'The Silent Choir', art: 'cultist',
    body: 'Robed figures sing without sound. Their song pulls at the cards in your pack.',
    choices: [
      { label: 'Sing along', effect: { upgrade: true, upgrade2: true, text: 'Two of your techniques resolve into perfect form.' } },
      { label: 'Cover your ears and run', effect: { hurt: 5, gold: 50, text: 'You snatch their offering bowl on the way out.' } },
      { label: 'Listen, only listen', effect: { heal: 14, text: 'The silence knits something torn in you.' } },
    ] },
];
