// Oasis Angler — content tables: species, spots, times, weather, gear, quests, badges.
// Pure data, no DOM. Species carry their own palette/pattern so fish.js can draw
// sixteen visibly different fish from one parametric body plan.

export const RARITY = [
  { name: 'Common', stars: 1, color: '#b8c9c2' },
  { name: 'Uncommon', stars: 2, color: '#7fe0a8' },
  { name: 'Rare', stars: 3, color: '#57c8ff' },
  { name: 'Epic', stars: 4, color: '#c792ff' },
  { name: 'Legend', stars: 5, color: '#ffd34d' },
];

// shape: 'deep' | 'slim' | 'long' | 'round' | 'cat' (whiskers) | 'eel'
// pattern: 'plain' | 'bands' | 'spots' | 'stripe' | 'scales' | 'saddle'
export const SPECIES = [
  { id: 'sandperch', name: 'Sandperch', rarity: 0, shape: 'deep', pattern: 'bands',
    body: '#e8b04b', belly: '#f7e3ae', fin: '#c97e2c', mark: '#8a5a1d', kg: [0.3, 1.6], base: 9 },
  { id: 'turqdace', name: 'Turquoise Dace', rarity: 0, shape: 'slim', pattern: 'stripe',
    body: '#2fbfae', belly: '#c9f2e4', fin: '#1c8a7d', mark: '#eafff8', kg: [0.2, 1.1], base: 11 },
  { id: 'datecarp', name: 'Date Carp', rarity: 0, shape: 'deep', pattern: 'scales',
    body: '#b06a35', belly: '#e9c493', fin: '#7e451f', mark: '#5f3013', kg: [0.8, 3.4], base: 13 },
  { id: 'saffronbarb', name: 'Saffron Barb', rarity: 1, shape: 'slim', pattern: 'bands',
    body: '#ffb52e', belly: '#fff0c4', fin: '#e4572e', mark: '#7a2d12', kg: [0.4, 2.0], base: 24 },
  { id: 'palmcat', name: 'Palm Catfish', rarity: 1, shape: 'cat', pattern: 'spots',
    body: '#5b7a5e', belly: '#cfd8b8', fin: '#3c5440', mark: '#2c3d2f', kg: [1.2, 5.5], base: 30 },
  { id: 'claytilapia', name: 'Clay Tilapia', rarity: 1, shape: 'round', pattern: 'bands',
    body: '#d97757', belly: '#f6d7b8', fin: '#a34a2e', mark: '#6e2f1a', kg: [0.6, 2.8], base: 27 },
  { id: 'miragekoi', name: 'Mirage Koi', rarity: 2, shape: 'deep', pattern: 'saddle',
    body: '#fff3e0', belly: '#ffffff', fin: '#ff8a5c', mark: '#e4572e', kg: [1.0, 4.6], base: 68 },
  { id: 'coraloscar', name: 'Coral Oscar', rarity: 2, shape: 'round', pattern: 'spots',
    body: '#ff6b4a', belly: '#ffd9a8', fin: '#c23b22', mark: '#7e1f10', kg: [0.7, 3.2], base: 74 },
  { id: 'dunepike', name: 'Dune Pike', rarity: 2, shape: 'long', pattern: 'spots',
    body: '#c9a227', belly: '#f2e2a4', fin: '#8a6d14', mark: '#5c4708', kg: [1.4, 6.8], base: 82 },
  { id: 'bazaarbarbel', name: 'Bazaar Barbel', rarity: 2, shape: 'cat', pattern: 'stripe',
    body: '#8e6cc8', belly: '#e3d4ff', fin: '#5f3f96', mark: '#ffd34d', kg: [1.6, 7.4], base: 90 },
  { id: 'oasisarowana', name: 'Oasis Arowana', rarity: 3, shape: 'long', pattern: 'scales',
    body: '#1fa8a0', belly: '#b8f0e2', fin: '#e4572e', mark: '#0b5f59', kg: [2.2, 9.5], base: 190 },
  { id: 'siroccoeel', name: 'Sirocco Eel', rarity: 3, shape: 'eel', pattern: 'bands',
    body: '#e8d44d', belly: '#faf0b0', fin: '#b39a1e', mark: '#6e5c0a', kg: [1.8, 8.2], base: 210 },
  { id: 'moonwellray', name: 'Moonwell Ray', rarity: 3, shape: 'round', pattern: 'spots',
    body: '#3d5a99', belly: '#c4d6f5', fin: '#24365e', mark: '#eaf2ff', kg: [2.6, 11.0], base: 240 },
  { id: 'sunscale', name: 'Sunscale Carp', rarity: 4, shape: 'deep', pattern: 'scales',
    body: '#ffb52e', belly: '#fff3c4', fin: '#e4572e', mark: '#a34a00', kg: [5.0, 16.0], base: 620 },
  { id: 'miragequeen', name: 'Mirage Queen', rarity: 4, shape: 'long', pattern: 'saddle',
    body: '#ff5c8a', belly: '#ffe0ec', fin: '#ffd34d', mark: '#ffffff', kg: [4.4, 14.5], base: 700 },
  { id: 'oldwell', name: 'Old Well Leviathan', rarity: 4, shape: 'cat', pattern: 'spots',
    body: '#14532d', belly: '#b7d9a8', fin: '#0b3520', mark: '#ffd34d', kg: [7.0, 22.0], base: 880 },
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);

// Each spot weights species ids; unlisted species can still wander in at weight 1.
export const SPOTS = [
  { id: 'lagoon', name: 'Palm Lagoon', tag: 'shaded, gentle', depth: '2 m',
    weights: { sandperch: 9, turqdace: 8, datecarp: 7, saffronbarb: 6, claytilapia: 6, miragekoi: 4, oasisarowana: 2, sunscale: 1 },
    sky: ['#7fe3ff', '#c9f6e8'], water: ['#12b5a5', '#077a78'], dune: '#f2c14e' },
  { id: 'bazaar', name: 'Bazaar Pool', tag: 'busy, well-fed', depth: '3 m',
    weights: { datecarp: 9, claytilapia: 8, bazaarbarbel: 6, coraloscar: 6, saffronbarb: 5, miragekoi: 4, miragequeen: 1 },
    sky: ['#8fe8ff', '#ffe9b8'], water: ['#14b8c4', '#0a7d94'], dune: '#f0b84a' },
  { id: 'spring', name: 'Dune Spring', tag: 'deep, wild', depth: '6 m',
    weights: { dunepike: 8, palmcat: 7, sandperch: 5, siroccoeel: 4, oasisarowana: 3, sunscale: 2, oldwell: 1 },
    sky: ['#6fd8ff', '#fff3c4'], water: ['#0ea5b7', '#065f73'], dune: '#f6c453' },
  { id: 'well', name: 'Moon Well', tag: 'still, ancient', depth: '9 m',
    weights: { moonwellray: 7, palmcat: 6, turqdace: 5, siroccoeel: 4, miragequeen: 3, oldwell: 2, miragekoi: 3 },
    sky: ['#5cc8f2', '#d8f4ff'], water: ['#0b8fa8', '#044e63'], dune: '#eab54e' },
];

export const TIMES = [
  { id: 'dawn', name: 'Dawn', bite: 1.15, rare: 1.1, tint: 'rgba(255,150,90,0.16)', sunY: 300, sun: '#ff9a5c' },
  { id: 'noon', name: 'Noon', bite: 0.95, rare: 0.95, tint: 'rgba(255,240,180,0.05)', sunY: 128, sun: '#fff3b0' },
  { id: 'dusk', name: 'Dusk', bite: 1.2, rare: 1.2, tint: 'rgba(255,110,70,0.20)', sunY: 315, sun: '#ff7a45' },
  { id: 'night', name: 'Night', bite: 0.85, rare: 1.45, tint: 'rgba(16,24,80,0.42)', sunY: 130, sun: '#f4f0d8' },
];

export const WEATHER = [
  { id: 'calm', name: 'Calm mirror', bite: 1.0, rare: 1.0, wind: 0.15 },
  { id: 'breeze', name: 'Sirocco breeze', bite: 1.2, rare: 1.05, wind: 0.8 },
  { id: 'golden', name: 'Golden hour glow', bite: 1.1, rare: 1.3, wind: 0.3 },
  { id: 'haze', name: 'Heat haze', bite: 0.85, rare: 1.2, wind: 0.45 },
];

export const RODS = [
  { id: 'reed', name: 'Reed Rod', price: 0, reel: 1.0, forgive: 1.0, desc: 'A bent reed and hope.' },
  { id: 'palmwood', name: 'Palmwood Rod', price: 120, reel: 1.18, forgive: 1.25, desc: '+18% reel, softer tension.' },
  { id: 'brass', name: 'Brass Bazaar Rod', price: 340, reel: 1.38, forgive: 1.5, desc: '+38% reel, forgiving drag.' },
  { id: 'sunforge', name: 'Sunforge Rod', price: 850, reel: 1.65, forgive: 1.9, desc: 'Forged at noon. Legends fear it.' },
];
export const LURES = [
  { id: 'cork', name: 'Cork Bobber', price: 0, window: 1.0, rare: 1.0, desc: 'Honest cork, honest fish.' },
  { id: 'beetle', name: 'Scarab Lure', price: 90, window: 1.25, rare: 1.15, desc: 'Wider strike window.' },
  { id: 'glass', name: 'Mirage Glass Lure', price: 280, window: 1.45, rare: 1.35, desc: 'Shimmers like water on sand.' },
  { id: 'suncoin', name: 'Sun-Coin Spinner', price: 700, window: 1.7, rare: 1.6, desc: 'Spins gold. Rare fish answer.' },
];
export const BAITS = [
  { id: 'crumb', name: 'Flatbread Crumb', price: 15, rare: 1.0, desc: 'Pack of 10. Staple of the pool.' },
  { id: 'date', name: 'Date Paste', price: 40, rare: 1.25, desc: 'Pack of 10. Sweet, sticky, loved.' },
  { id: 'saffron', name: 'Saffron Dough', price: 110, rare: 1.55, desc: 'Pack of 10. Smells like money.' },
  { id: 'royal', name: 'Royal Fig & Honey', price: 260, rare: 2.0, desc: 'Pack of 10. Fit for a queen fish.' },
];

export const QUESTS = [
  { id: 'q-catch', name: 'Fill the creel', goal: 8, reward: 80, metric: 'caught', unit: 'fish' },
  { id: 'q-rare', name: 'Rare company', goal: 3, reward: 150, metric: 'rarePlus', unit: 'rare+' },
  { id: 'q-weight', name: 'Heavy day', goal: 25, reward: 180, metric: 'kg', unit: 'kg' },
  { id: 'q-value', name: 'Bazaar fortune', goal: 900, reward: 300, metric: 'value', unit: 'coins' },
  { id: 'q-legend', name: 'Land a legend', goal: 1, reward: 500, metric: 'legend', unit: 'legend' },
];

export const BADGES = [
  { id: 'b-first', name: 'First Cast', icon: '◉', test: (s) => s.stats.caught >= 1 },
  { id: 'b-ten', name: 'Creel of Ten', icon: '▦', test: (s) => s.stats.caught >= 10 },
  { id: 'b-rare', name: 'Rare Hand', icon: '◆', test: (s) => s.stats.rarePlus >= 1 },
  { id: 'b-epic', name: 'Epic Grip', icon: '✦', test: (s) => s.stats.epicPlus >= 1 },
  { id: 'b-legend', name: 'Legend Tamer', icon: '♛', test: (s) => s.stats.legend >= 1 },
  { id: 'b-heavy', name: '50 kg Haul', icon: '⚖', test: (s) => s.stats.kg >= 50 },
];
