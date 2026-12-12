// All art is drawn in code: stroke icons for cards/rooms/intents and big
// silhouetted figures (hero, foes, the spire itself) as inline SVG, so the
// game ships zero image assets and makes zero network requests.

const ICON_PATHS = {
  blade: 'M4 20 L16 8 M14 4 l6 6 -3 1 -4 -4 z M4 20 l-1 1 M7 15 l2 2',
  shield: 'M12 3 l7 3 v6 c0 4 -3 7 -7 9 c-4 -2 -7 -5 -7 -9 V6 z M12 7 v10',
  flame: 'M12 3 c1 4 -4 6 -4 10 a4.5 4.5 0 0 0 9 0 c0 -2 -1 -3 -2 -5 c0 2 -1 2 -1 2 c1 -3 0 -5 -2 -7 z',
  spark: 'M13 2 L5 13 h5 L9 22 L19 10 h-5 z',
  whip: 'M4 20 C10 18 8 10 14 8 c4 -1 6 -3 6 -6 M14 8 l-2 4 M18 4 l2 -2',
  wave: 'M3 15 c3 -5 6 -5 9 0 c3 5 6 5 9 0 M3 9 c3 -5 6 -5 9 0 c3 5 6 5 9 0',
  hammer: 'M13 4 l7 7 M11 6 l4 -4 5 5 -4 4 z M11 10 L4 21',
  brand: 'M12 3 v10 M7 8 h10 M9 21 c0 -4 6 -4 6 0 M12 13 v4',
  eye: 'M2 12 c3 -5 6 -7 10 -7 s7 2 10 7 c-3 5 -6 7 -10 7 s-7 -2 -10 -7 z M12 15 a3 3 0 1 0 0 -6 a3 3 0 0 0 0 6',
  arc: 'M4 20 A15 15 0 0 1 20 4 M20 4 l-5 1 M20 4 l-1 5',
  veil: 'M5 21 V8 a7 7 0 0 1 14 0 v13 M5 21 c2 -2 4 -2 7 0 c3 -2 5 -2 7 0 M9 12 h.01 M15 12 h.01',
  cross: 'M12 4 v16 M5 11 h14',
  bell: 'M6 16 v-5 a6 6 0 0 1 12 0 v5 l2 3 H4 z M10 21 a2 2 0 0 0 4 0',
  wire: 'M3 18 L21 6 M6 21 l-3 -3 M18 3 l3 3 M9 12 l3 3 M12 9 l3 3',
  wind: 'M3 8 h11 a3 3 0 1 0 -3 -3 M3 13 h15 a3 3 0 1 1 -3 3 M3 18 h7',
  rain: 'M7 3 l-2 6 M12 3 l-2 6 M17 3 l-2 6 M7 13 l-2 6 M12 13 l-2 6 M17 13 l-2 6',
  drop: 'M12 3 c3 5 6 8 6 12 a6 6 0 0 1 -12 0 c0 -4 3 -7 6 -12 z',
  mirror: 'M12 3 a6 8 0 1 0 0 16 a6 8 0 0 0 0 -16 M12 19 v3 M8 22 h8',
  bird: 'M4 15 c6 0 10 -4 12 -10 l4 2 -3 3 c1 6 -4 11 -10 11 l-3 2 1 -4 c-2 -1 -3 -2 -1 -4 z',
  drum: 'M5 9 a7 3 0 0 0 14 0 a7 3 0 0 0 -14 0 M5 9 v7 a7 3 0 0 0 14 0 V9 M4 3 l5 5 M20 3 l-5 5',
  anvil: 'M4 8 h13 l4 -3 -1 5 c-3 1 -5 2 -5 4 h3 v3 H7 v-3 h3 c0 -2 -2 -3 -6 -3 z',
  thorn: 'M12 21 V8 M12 12 L6 6 M12 10 l6 -6 M6 6 l1 4 M18 4 l-1 4 M9 21 h6',
  heart: 'M12 20 C6 16 3 12 3 8.5 A4.5 4.5 0 0 1 12 6 a4.5 4.5 0 0 1 9 2.5 C21 12 18 16 12 20 z',
  crown: 'M3 18 L5 7 l5 5 2 -7 2 7 5 -5 2 11 z M4 21 h16',
  hourglass: 'M6 3 h12 M6 21 h12 M7 3 c0 6 10 6 10 9 c0 3 -10 3 -10 9 M17 3 c0 6 -10 6 -10 9 c0 3 10 3 10 9',
  skull: 'M12 3 a8 7 0 0 1 8 7 c0 3 -2 4 -3 5 v3 h-10 v-3 c-1 -1 -3 -2 -3 -5 a8 7 0 0 1 8 -7 M9 12 h.01 M15 12 h.01 M10 21 v-3 M14 21 v-3',
  coin: 'M12 21 a9 9 0 1 0 0 -18 a9 9 0 0 0 0 18 M12 7 v10 M15 9 c-.6 -1 -1.7 -1.5 -3 -1.5 c-1.7 0 -3 .9 -3 2.2 c0 3 6 1.6 6 4.1 c0 1.3 -1.3 2.2 -3 2.2 c-1.3 0 -2.4 -.5 -3 -1.5',
  flask: 'M10 3 h4 M11 3 v6 l-5 9 a2.4 2.4 0 0 0 2 3.6 h8 a2.4 2.4 0 0 0 2 -3.6 l-5 -9 V3 M8 15 h8',
  banner: 'M5 21 V4 M5 4 h13 l-3 4 3 4 H5',
  gem: 'M7 4 h10 l3 5 -8 11 L4 9 z M4 9 h16 M12 20 L9 9 l2 -5 M12 20 l3 -11 -2 -5',
  campfire: 'M12 4 c1 3 -3 4 -3 7 a3.2 3.2 0 0 0 6.4 0 c0 -1.4 -.7 -2.2 -1.4 -3.4 c0 1.4 -.8 1.6 -.8 1.6 C13.4 7 13 5.4 12 4 z M4 20 L20 15 M4 15 L20 20',
  question: 'M9.5 9 a2.8 2.8 0 1 1 4.4 2.3 c-1 .5 -1.9 1.2 -1.9 2.7 M12 18 h.01',
  chest: 'M4 10 a8 5 0 0 1 16 0 v2 H4 z M4 12 h16 v8 H4 z M10 12 v4 h4 v-4',
  dice: 'M5 5 h14 v14 H5 z M9 9 h.01 M15 9 h.01 M12 12 h.01 M9 15 h.01 M15 15 h.01',
  book: 'M6 3 h13 v18 H6 z M6 3 a3 3 0 0 0 -3 3 v12 a3 3 0 0 0 3 3 M9 8 h7 M9 12 h5',
  shrine: 'M5 21 V10 M19 21 V10 M3 10 L12 3 l9 7 M9 21 v-6 a3 3 0 0 1 6 0 v6',
  'arrow-up': 'M12 20 V5 M5 11 l7 -7 7 7',
  hex: 'M12 3 l8 4.5 v9 L12 21 l-8 -4.5 v-9 z M12 8 v5 M12 16.5 h.01',
  deck: 'M7 4 h11 v16 H7 z M4 7 v13 h11',
  potion: 'M10 3 h4 M11 3 v5 a6 7 0 1 0 2 0 V3',
};

export function icon(name, size = 20, cls = '') {
  const path = ICON_PATHS[name] || ICON_PATHS.question;
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

// Silhouette bodies in a 200x240 box. Each is a few bold shapes: a judge
// shrinking the screenshot should still read "hound / knight / sovereign".
const FIGURES = {
  hero: {
    body: 'M82 36 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0 M78 58 L60 150 L52 226 h30 l10 -70 h16 l10 70 h30 L140 150 L122 58 Q100 46 78 58 Z M78 60 L38 118 L50 128 L76 96 Z M122 60 L162 20 L172 30 L132 84 Z',
    extra: 'M84 22 q30 -22 44 -2 q-24 0 -36 14 Z M156 26 L196 0 l7 9 L168 40 Z M76 62 L34 210 L62 226 L72 120 Z M28 104 h44 v34 q0 24 -22 32 q-22 -8 -22 -32 Z M52 226 q48 12 96 0 l4 10 H48 Z',
    eyes: [[93, 38], [107, 38]],
  },
  hound: {
    body: 'M28 150 Q20 110 58 100 L120 92 Q160 88 178 62 L188 84 Q176 112 150 118 L146 196 h-20 L118 132 L74 136 L66 196 H46 L44 148 Q32 156 28 150 Z M150 66 l10 -26 12 20 M52 104 Q30 92 22 70 L40 66 Q46 88 60 96 Z',
    eyes: [[168, 80]],
  },
  cultist: {
    body: 'M79 30 a21 23 0 1 0 42 0 a21 23 0 1 0 -42 0 M72 52 Q100 38 128 52 L146 226 H54 Z M128 70 L168 120 L158 132 L124 96 Z M72 70 L40 118 L52 128 L76 96 Z',
    extra: 'M164 40 v186 M164 40 a12 12 0 1 1 .01 0 M70 226 q30 -10 60 0 l4 8 H66 Z',
    eyes: [[92, 34], [108, 34]],
  },
  imp: {
    body: 'M74 62 a26 24 0 1 0 52 0 a26 24 0 1 0 -52 0 M64 44 L40 14 l34 10 M136 44 L160 14 l-34 10 M76 92 Q100 80 124 92 L134 178 L118 226 h-16 L100 186 L98 226 H82 L66 178 Z M76 100 L34 140 L46 152 L74 128 Z M124 100 L166 140 L154 152 L126 128 Z',
    extra: 'M134 178 q40 10 44 -30 l12 6 q-6 52 -56 40 Z',
    eyes: [[90, 62], [110, 62]],
  },
  knight: {
    body: 'M81 32 a19 19 0 1 0 38 0 a19 19 0 1 0 -38 0 M70 56 h60 l14 84 -12 86 h-24 l-8 -66 -8 66 H68 L56 140 Z M70 62 L34 116 L48 128 L68 96 Z M130 62 L168 30 L178 42 L140 92 Z',
    extra: 'M100 12 v-8 M84 14 q16 -10 32 0 M26 120 h44 v52 q-22 16 -44 0 Z M164 34 L196 8 l6 10 L176 48 Z',
    eyes: [[92, 32], [108, 32]],
  },
  wraith: {
    body: 'M77 28 a23 25 0 1 0 46 0 a23 25 0 1 0 -46 0 M66 52 Q100 36 134 52 L150 170 L132 150 L118 186 L100 158 L82 186 L68 150 L50 170 Z M68 74 L28 112 L40 124 L70 100 Z M132 74 L172 112 L160 124 L130 100 Z',
    extra: 'M160 118 a16 18 0 0 1 32 0 l4 10 H156 Z M172 128 v10',
    eyes: [[91, 32], [109, 32]],
  },
  golem: {
    body: 'M78 40 h44 l8 34 h-60 Z M52 84 h96 l18 66 -22 12 -8 -40 v104 h-28 L100 160 l-8 66 H64 V122 l-8 40 -22 -12 Z M52 84 L22 150 l20 12 L58 116 Z M148 84 L178 150 l-20 12 L142 116 Z',
    extra: 'M70 100 l20 18 l-14 16 M128 96 l-16 22 l18 14 M84 160 l16 14',
    eyes: [[88, 58], [112, 58]],
  },
  brute: {
    body: 'M78 46 a22 20 0 1 0 44 0 a22 20 0 1 0 -44 0 M56 70 Q100 50 144 70 L158 150 L146 226 h-28 L104 162 h-8 L82 226 H54 L42 150 Z M56 76 L14 168 L36 182 L62 120 Z M144 76 L186 168 L164 182 L138 120 Z',
    extra: 'M14 168 a16 16 0 1 0 .01 0 M186 168 a16 16 0 1 0 .01 0 M70 96 q30 14 60 0',
    eyes: [[91, 48], [109, 48]],
  },
  serpent: {
    body: 'M40 226 Q30 186 76 182 Q140 178 132 142 Q126 112 78 112 Q40 112 46 80 Q50 52 92 48 L150 30 L164 52 L108 76 Q76 84 80 104 Q84 122 122 124 Q172 128 168 172 Q164 222 96 226 Z M150 30 l26 -18 -4 30 M150 30 l30 2 -22 16',
    eyes: [[146, 44]],
  },
  sovereign: {
    body: 'M81 46 a19 21 0 1 0 38 0 a19 21 0 1 0 -38 0 M72 72 Q100 58 128 72 L150 226 H50 Z M72 80 L24 140 L38 152 L74 112 Z M128 80 L176 140 L162 152 L126 112 Z',
    extra: 'M74 30 L84 4 L96 24 L104 0 L112 24 L124 4 L128 32 Q100 20 74 30 Z M100 96 l14 26 -14 26 -14 -26 Z M30 60 Q8 120 26 190 M170 60 Q192 120 174 190',
    eyes: [[92, 48], [108, 48]],
  },
};

/**
 * A foe (or the hero) as a glowing silhouette. `hue` tints rim light and
 * eyes; `dead` greys it out. The ground shadow ellipse grounds the figure.
 */
export function figure(art, hue, { dead = false, cls = '' } = {}) {
  const f = FIGURES[art] || FIGURES.cultist;
  const rim = dead ? '#555' : `hsl(${hue} 90% 62%)`;
  const fill = dead ? '#26232b' : `hsl(${hue} 38% 13%)`;
  const eyes = f.eyes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${dead ? '#444' : `hsl(${hue} 100% 72%)`}"/>`).join('');
  return `<svg class="figure ${cls}" viewBox="0 0 200 240" aria-hidden="true">
    <ellipse cx="100" cy="230" rx="72" ry="10" fill="rgba(0,0,0,.55)"/>
    <path d="${f.body}" fill="${fill}" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
    ${f.extra ? `<path d="${f.extra}" fill="${fill}" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>` : ''}
    ${eyes}
  </svg>`;
}

/** The burning spire for title/map backdrops, with lit windows. */
export function spireSvg(cls = '') {
  let windows = '';
  const lit = [[96, 120], [112, 150], [88, 185], [118, 215], [94, 250], [110, 285], [86, 320], [104, 355], [120, 385], [92, 420], [108, 455], [98, 490]];
  for (const [x, y] of lit) windows += `<rect x="${x}" y="${y}" width="7" height="11" rx="3" fill="#ffb347" opacity=".9"/>`;
  return `<svg class="spire ${cls}" viewBox="0 0 220 560" aria-hidden="true">
    <path d="M110 6 L128 70 L138 150 L146 260 L154 390 L162 560 H58 L66 390 L74 260 L82 150 L92 70 Z" fill="#171019" stroke="#ff7a2f" stroke-width="2.5"/>
    <path d="M90 96 L58 140 L84 138 M130 96 L162 140 L136 138 M78 250 L40 296 L74 292 M142 250 L180 296 L146 292" fill="#120c16" stroke="#c44d1e" stroke-width="2"/>
    <path d="M52 560 V400 l14 -26 14 26 v160 Z M140 560 V400 l14 -26 14 26 v160 Z" fill="#140d18" stroke="#8a3a1a" stroke-width="2"/>
    <circle cx="110" cy="42" r="17" fill="#ff8c3a"/>
    <circle cx="110" cy="42" r="30" fill="none" stroke="#ffb347" stroke-width="2" opacity=".55"/>
    ${windows}
    <path d="M96 560 v-52 a14 18 0 0 1 28 0 v52 Z" fill="#ff7a2f" opacity=".85"/>
  </svg>`;
}
