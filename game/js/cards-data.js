// THORNBOUND card pool: 48 unique cards, 12 per suit, 6 keywords.
// Suits form a counter wheel: Ember burns Thorn, Thorn breaks Gale,
// Gale pushes Tide, Tide douses Ember. Counter hits deal +2 damage.
export const SUITS = {
  ember: { name: 'EMBER', glyph: '▲', icon: '🔥', beats: 'thorn', color: '#ff8a3d', deep: '#8a2c07', soft: '#ffd9b8' },
  thorn: { name: 'THORN', glyph: '◆', icon: '🌿', beats: 'gale', color: '#63d653', deep: '#1d5c1a', soft: '#d4f5c8' },
  gale: { name: 'GALE', glyph: '●', icon: '🌀', beats: 'tide', color: '#c39bff', deep: '#4a2480', soft: '#ecddff' },
  tide: { name: 'TIDE', glyph: '■', icon: '💧', beats: 'ember', color: '#43b6ff', deep: '#0d4d80', soft: '#cdeaff' },
};
export const SUIT_ORDER = ['ember', 'thorn', 'gale', 'tide'];
export const KEYWORDS = {
  swift: 'Swift — attacks the turn it is played',
  guard: 'Guard — enemies must attack it first',
  thorns: 'Thorns — reflects 1 damage to attackers',
  bloom: 'Bloom — heals your hero 2 when played',
  surge: 'Surge — gain 1 sap when played',
  pierce: 'Pierce — excess damage hits the enemy hero',
};
const creature = (id, name, suit, cost, atk, hp, art, rarity, kw, text) =>
  ({ id, name, suit, cost, type: 'creature', atk, hp, art, rarity, kw, text });
const spell = (id, name, suit, cost, art, rarity, effect, amount, text) =>
  ({ id, name, suit, cost, type: 'spell', atk: 0, hp: 0, art, rarity, kw: [], effect, amount, text });

export const CARD_POOL = [
  // ---- EMBER: fast, aggressive, burn ----
  creature('ember-fox', 'Cinder Fox', 'ember', 1, 2, 1, '🦊', 'common', ['swift'], 'Swift. Darts in before the smoke clears.'),
  creature('ember-imp', 'Coal Imp', 'ember', 2, 3, 2, '👺', 'common', [], 'It grins where the coals glow hottest.'),
  creature('ember-hound', 'Ash Hound', 'ember', 3, 4, 3, '🐺', 'common', ['pierce'], 'Pierce. Its bite goes straight through.'),
  creature('ember-boar', 'Magma Boar', 'ember', 4, 5, 4, '🐗', 'rare', ['thorns'], 'Thorns. Touch it and burn.'),
  creature('ember-phoenix', 'Pyre Phoenix', 'ember', 5, 5, 5, '🦅', 'rare', ['swift'], 'Swift. Born again in every blaze.'),
  creature('ember-golem', 'Furnace Golem', 'ember', 6, 6, 7, '🌋', 'epic', ['guard'], 'Guard. A walking kiln wall.'),
  creature('ember-dragon', 'Vulkara, Embermaw', 'ember', 7, 8, 8, '🐉', 'legendary', ['pierce', 'swift'], 'Swift, Pierce. The mountain opens its mouth.'),
  creature('ember-sprite', 'Spark Sprite', 'ember', 1, 1, 2, '✨', 'common', ['surge'], 'Surge. A living ember, eager to help.'),
  creature('ember-knight', 'Brand Knight', 'ember', 4, 4, 5, '♞', 'rare', ['guard'], 'Guard. Her shield still smoulders.'),
  spell('ember-bolt', 'Kindle Bolt', 'ember', 2, '⚡', 'common', 'damage', 3, 'Deal 3 damage to any creature or hero.'),
  spell('ember-rain', 'Cinder Rain', 'ember', 4, '☄️', 'epic', 'aoe', 2, 'Deal 2 damage to every enemy creature.'),
  spell('ember-rage', 'Furnace Rage', 'ember', 2, '💢', 'rare', 'buff', 3, 'Give a friendly creature +3 attack.'),
  // ---- THORN: sturdy, healing, reflect ----
  creature('thorn-sprout', 'Briar Sprout', 'thorn', 1, 1, 3, '🌱', 'common', ['thorns'], 'Thorns. Small, sharp, patient.'),
  creature('thorn-deer', 'Moss Stag', 'thorn', 3, 3, 5, '🦌', 'common', ['bloom'], 'Bloom. Where it steps, flowers follow.'),
  creature('thorn-bear', 'Bramble Bear', 'thorn', 4, 4, 6, '🐻', 'rare', ['guard'], 'Guard. The thicket learned to walk.'),
  creature('thorn-owl', 'Canopy Owl', 'thorn', 2, 2, 3, '🦉', 'common', ['swift'], 'Swift. Silent wings, sudden talons.'),
  creature('thorn-treant', 'Old Rootfather', 'thorn', 6, 5, 9, '🌳', 'epic', ['guard', 'bloom'], 'Guard, Bloom. Older than the duel itself.'),
  creature('thorn-wolf', 'Fern Wolf', 'thorn', 3, 4, 3, '🐺', 'common', ['pierce'], 'Pierce. Hunts through the underbrush.'),
  creature('thorn-queen', 'Sylvaris, Thorn Queen', 'thorn', 7, 7, 9, '👑', 'legendary', ['thorns', 'bloom'], 'Thorns, Bloom. Every rose answers to her.'),
  creature('thorn-frog', 'Pond Frog', 'thorn', 1, 2, 2, '🐸', 'common', ['surge'], 'Surge. Croaks up fresh sap.'),
  creature('thorn-boar', 'Tusked Gardener', 'thorn', 5, 6, 6, '🦔', 'rare', ['thorns'], 'Thorns. Prunes rivals, not hedges.'),
  spell('thorn-regrow', 'Regrowth', 'thorn', 2, '🍃', 'common', 'heal', 6, 'Heal your hero for 6.'),
  spell('thorn-vines', 'Stranglevines', 'thorn', 3, '🪢', 'rare', 'damage', 4, 'Deal 4 damage to a creature.'),
  spell('thorn-bloom', 'Wildbloom', 'thorn', 3, '🌸', 'epic', 'buffhp', 3, 'Give a friendly creature +2/+3.'),
  // ---- GALE: evasive, card draw, tempo ----
  creature('gale-kite', 'Zephyr Kite', 'gale', 1, 2, 1, '🪁', 'common', ['swift'], 'Swift. Rides the first gust.'),
  creature('gale-lynx', 'Storm Lynx', 'gale', 3, 4, 3, '🐆', 'common', ['swift'], 'Swift. Thunder with whiskers.'),
  creature('gale-roc', 'Cloud Roc', 'gale', 5, 6, 5, '🦢', 'rare', ['pierce'], 'Pierce. Its shadow is a warning.'),
  creature('gale-djinn', 'Cyclone Djinn', 'gale', 6, 6, 6, '🧞', 'epic', ['surge'], 'Surge. Bargains in whirlwinds.'),
  creature('gale-moth', 'Dusk Moth', 'gale', 2, 2, 2, '🦋', 'common', ['surge'], 'Surge. Powdered wings, quick sap.'),
  creature('gale-knight', 'Sky Lancer', 'gale', 4, 5, 4, '🕊️', 'rare', ['swift', 'pierce'], 'Swift, Pierce. Falls like a spear.'),
  creature('gale-serpent', 'Aeralis, Wind Serpent', 'gale', 7, 8, 7, '🐍', 'legendary', ['swift'], 'Swift. The sky coils before it strikes.'),
  creature('gale-bat', 'Gale Bat', 'gale', 2, 3, 2, '🦇', 'common', [], 'It hears tomorrow arriving.'),
  creature('gale-guard', 'Tempest Warden', 'gale', 4, 3, 7, '🌪️', 'rare', ['guard'], 'Guard. A wall made of weather.'),
  spell('gale-gust', 'Second Wind', 'gale', 2, '💨', 'common', 'draw', 2, 'Draw 2 cards.'),
  spell('gale-bolt', 'Skyfall Bolt', 'gale', 3, '🌩️', 'rare', 'damage', 4, 'Deal 4 damage to any creature or hero.'),
  spell('gale-haste', 'Tailwind', 'gale', 1, '🍃', 'epic', 'haste', 2, 'Ready a creature; it gains +2 attack.'),
  // ---- TIDE: control, big bodies, freeze-flavoured damage ----
  creature('tide-crab', 'Reef Crab', 'tide', 1, 1, 4, '🦀', 'common', ['guard'], 'Guard. Small shell, big opinion.'),
  creature('tide-serpent', 'Brine Serpent', 'tide', 4, 5, 5, '🦑', 'rare', ['pierce'], 'Pierce. It surfaces only to strike.'),
  creature('tide-turtle', 'Elder Snapper', 'tide', 5, 4, 8, '🐢', 'rare', ['guard', 'thorns'], 'Guard, Thorns. A reef that bites back.'),
  creature('tide-fox', 'Mist Fox', 'tide', 2, 3, 2, '🦊', 'common', ['swift'], 'Swift. Gone before the ripples settle.'),
  creature('tide-whale', 'Deep Leviathan', 'tide', 7, 7, 10, '🐋', 'legendary', ['guard'], 'Guard. The tide itself, given teeth.'),
  creature('tide-jelly', 'Glow Jelly', 'tide', 2, 2, 3, '🪼', 'common', ['bloom'], 'Bloom. Its light soothes wounds.'),
  creature('tide-shark', 'Riptide Shark', 'tide', 5, 7, 4, '🦈', 'epic', ['swift'], 'Swift. The current has a fin.'),
  creature('tide-frog', 'Tidepool Sprite', 'tide', 1, 1, 2, '🐚', 'common', ['surge'], 'Surge. Collects sap in a shell.'),
  creature('tide-knight', 'Pearl Knight', 'tide', 4, 4, 6, '🔱', 'rare', ['guard'], 'Guard. Sworn to the drowned gate.'),
  spell('tide-wave', 'Crashing Wave', 'tide', 4, '🌊', 'epic', 'aoe', 3, 'Deal 3 damage to every enemy creature.'),
  spell('tide-lance', 'Ice Lance', 'tide', 2, '🧊', 'common', 'damage', 3, 'Deal 3 damage to any creature or hero.'),
  spell('tide-spring', 'Healing Spring', 'tide', 3, '⛲', 'rare', 'heal', 8, 'Heal your hero for 8.'),
];
export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((card) => [card.id, card]));
export function counterBonus(attackerSuit, defenderSuit) {
  return SUITS[attackerSuit] && SUITS[attackerSuit].beats === defenderSuit ? 2 : 0;
}
export function starterDeckIds() {
  return [
    'ember-fox', 'ember-fox', 'ember-imp', 'ember-hound', 'ember-sprite', 'ember-bolt',
    'thorn-sprout', 'thorn-deer', 'thorn-owl', 'thorn-frog', 'thorn-regrow',
    'gale-kite', 'gale-lynx', 'gale-moth', 'gale-bat', 'gale-gust',
    'tide-crab', 'tide-fox', 'tide-jelly', 'tide-frog', 'tide-lance',
    'ember-knight', 'thorn-bear', 'gale-knight', 'tide-knight',
    'ember-phoenix', 'thorn-wolf', 'gale-guard', 'tide-serpent', 'thorn-vines',
  ];
}
