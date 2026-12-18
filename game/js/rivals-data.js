// THORNBOUND campaign: 5 rivals, each leaning on one suit so the counter
// wheel matters more every round. Decks are card ids from cards-data.js.
export const RIVALS = [
  {
    name: 'Pip the Sproutkeeper', title: 'Rival 1 · Thorn apprentice', face: '🧑‍🌾', suit: 'thorn', hp: 24,
    taunt: 'My sprouts have never lost a duel. Well, hardly ever.',
    deck: ['thorn-sprout', 'thorn-sprout', 'thorn-frog', 'thorn-owl', 'thorn-deer', 'thorn-wolf',
      'gale-kite', 'gale-moth', 'tide-frog', 'thorn-regrow', 'thorn-bear', 'gale-bat',
      'ember-sprite', 'thorn-sprout', 'gale-lynx', 'thorn-vines', 'tide-jelly', 'ember-fox',
      'thorn-deer', 'gale-gust', 'thorn-boar', 'tide-crab', 'ember-imp', 'thorn-owl'],
  },
  {
    name: 'Captain Brinehook', title: 'Rival 2 · Tide corsair', face: '🏴‍☠️', suit: 'tide', hp: 28,
    taunt: 'The tide takes what it wants, landlubber.',
    deck: ['tide-crab', 'tide-crab', 'tide-fox', 'tide-jelly', 'tide-frog', 'tide-lance',
      'tide-knight', 'tide-serpent', 'tide-turtle', 'gale-bat', 'gale-lynx', 'tide-lance',
      'tide-fox', 'tide-jelly', 'tide-spring', 'gale-guard', 'tide-serpent', 'tide-shark',
      'gale-gust', 'tide-knight', 'ember-hound', 'tide-crab', 'tide-wave', 'gale-roc'],
  },
  {
    name: 'Sister Cinder', title: 'Rival 3 · Ember zealot', face: '🔥', suit: 'ember', hp: 30,
    taunt: 'Everything burns, darling. You first.',
    deck: ['ember-fox', 'ember-fox', 'ember-sprite', 'ember-imp', 'ember-imp', 'ember-hound',
      'ember-bolt', 'ember-knight', 'ember-boar', 'ember-phoenix', 'ember-rage', 'ember-bolt',
      'gale-kite', 'ember-hound', 'ember-knight', 'ember-rain', 'thorn-wolf', 'ember-phoenix',
      'ember-golem', 'gale-lynx', 'ember-boar', 'ember-fox', 'ember-bolt', 'ember-dragon'],
  },
  {
    name: 'The Gale Duchess', title: 'Rival 4 · Storm aristocrat', face: '👸', suit: 'gale', hp: 32,
    taunt: 'Bow, or be blown away. Either amuses me.',
    deck: ['gale-kite', 'gale-kite', 'gale-moth', 'gale-bat', 'gale-lynx', 'gale-lynx',
      'gale-gust', 'gale-bolt', 'gale-knight', 'gale-guard', 'gale-roc', 'gale-haste',
      'gale-djinn', 'tide-fox', 'gale-bolt', 'gale-knight', 'gale-serpent', 'gale-gust',
      'gale-roc', 'gale-guard', 'tide-shark', 'gale-moth', 'gale-bat', 'gale-djinn'],
  },
  {
    name: 'Morvain, the Thornbound', title: 'Final rival · Master of 4 suits', face: '🧙', suit: 'thorn', hp: 36,
    taunt: 'Four wilds. One master. Kneel to the wheel.',
    deck: ['ember-dragon', 'thorn-queen', 'gale-serpent', 'tide-whale', 'ember-golem',
      'thorn-treant', 'gale-djinn', 'tide-turtle', 'ember-phoenix', 'thorn-boar',
      'gale-roc', 'tide-shark', 'ember-bolt', 'thorn-vines', 'gale-bolt', 'tide-lance',
      'ember-knight', 'thorn-bear', 'gale-knight', 'tide-knight', 'ember-rain',
      'tide-wave', 'thorn-bloom', 'gale-haste'],
  },
];
export function rivalAt(index) {
  return RIVALS[Math.min(index, RIVALS.length - 1)];
}
