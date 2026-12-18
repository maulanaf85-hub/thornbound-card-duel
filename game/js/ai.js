// THORNBOUND rival AI: one readable step at a time so the UI can animate
// each decision. Greedy value plays, counter-suit trades, lethal first.
import { CARD_BY_ID, counterBonus } from './cards-data.js';
import { attack, canAfford, guardLanes, playCard, playableLanes } from './engine.js';

function creatureValue(card) {
  return card.atk * 2 + card.hp + card.kw.length * 2 + (card.rarity === 'legendary' ? 4 : 0);
}
function bestSpellTarget(game, card) {
  const player = game.player;
  if (card.effect === 'damage') {
    let bestLane = -1; let bestScore = card.amount >= player.hp ? 999 : 2;
    player.board.forEach((unit, lane) => {
      if (!unit) return;
      const kills = card.amount + counterBonus(card.suit, unit.suit) >= unit.hp;
      const score = kills ? unit.atk * 2 + unit.hp : 1;
      if (score > bestScore) { bestScore = score; bestLane = lane; }
    });
    return bestLane >= 0 ? { side: player, lane: bestLane } : { side: player, lane: -1 };
  }
  if (card.effect === 'buff' || card.effect === 'buffhp' || card.effect === 'haste') {
    let bestLane = -1; let bestAtk = -1;
    game.foe.board.forEach((unit, lane) => {
      if (unit && unit.atk > bestAtk) { bestAtk = unit.atk; bestLane = lane; }
    });
    return bestLane >= 0 ? { side: game.foe, lane: bestLane } : null;
  }
  return null;
}
// Performs exactly one rival action; returns its label, or null when done.
export function foeStep(game) {
  if (game.over) return null;
  const foe = game.foe;
  const options = foe.hand
    .map((id, index) => ({ card: CARD_BY_ID[id], index }))
    .filter(({ card }) => canAfford(foe, card))
    .filter(({ card }) => card.type !== 'creature' || playableLanes(game, foe).length)
    .filter(({ card }) => card.effect !== 'heal' || foe.hp < foe.maxHp - 3)
    .filter(({ card }) => !['buff', 'buffhp', 'haste'].includes(card.effect) || foe.board.some(Boolean))
    .sort((a, b) => creatureValue(b.card) - creatureValue(a.card));
  if (options.length) {
    const { card, index } = options[0];
    const lanes = playableLanes(game, foe);
    const lane = card.type === 'creature' ? lanes[Math.floor(game.rng() * lanes.length)] : -1;
    const target = card.type === 'spell' ? bestSpellTarget(game, card) : null;
    const result = playCard(game, foe, game.player, index, lane, target);
    if (result.ok) return `${foe.face} ${card.name}`;
  }
  for (let lane = 0; lane < 3; lane++) {
    const unit = foe.board[lane];
    if (!unit || !unit.ready) continue;
    const guards = guardLanes(game.player);
    let targetLane = -1;
    if (guards.length) {
      targetLane = guards.sort((a, b) => game.player.board[a].hp - game.player.board[b].hp)[0];
    } else if (unit.atk < game.player.hp) {
      let bestScore = 0;
      game.player.board.forEach((defender, dLane) => {
        if (!defender) return;
        const dealt = unit.atk + counterBonus(unit.suit, defender.suit);
        const kills = dealt >= defender.hp;
        const survives = unit.hp > defender.atk + counterBonus(defender.suit, unit.suit);
        const score = (kills ? defender.atk * 3 + defender.hp : 0) + (survives ? 2 : 0);
        if (kills && score > bestScore) { bestScore = score; targetLane = dLane; }
      });
    }
    const result = attack(game, foe, game.player, lane, targetLane);
    if (result.ok) return `${unit.art} ${unit.name} attacks`;
  }
  return null;
}
