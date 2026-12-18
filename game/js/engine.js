// THORNBOUND rules engine: turns, sap, lanes, combat, spells, resonance.
// The UI and the AI both drive a duel through these functions only.
import { CARD_BY_ID, counterBonus, starterDeckIds } from './cards-data.js';
import { rivalAt } from './rivals-data.js';

let uidCounter = 1;
export function makeRng(seed) {
  let state = (seed >>> 0) || 123456789;
  return function nextRandom() {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return ((state >>> 0) % 100000) / 100000;
  };
}
export function shuffled(ids, rng) {
  const deck = ids.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
function makeSide(name, face, hp, deckIds) {
  return {
    name, face, hp, maxHp: hp, sap: 0, maxSap: 0, hand: [], deck: deckIds.slice(),
    discard: [], board: [null, null, null], score: 0, suitsPlayed: [],
  };
}
export function newDuel({ rivalIndex = 0, playerDeck = null, seed = 7, quick = false } = {}) {
  const rival = rivalAt(rivalIndex);
  const rng = makeRng(seed * 7919 + rivalIndex * 104729 + 13);
  const game = {
    rivalIndex, quick, rng, turn: 1, phase: 'player', over: null,
    player: makeSide('You · Warden of the Wilds', '🧝', 30, shuffled(playerDeck || starterDeckIds(), rng)),
    foe: makeSide(rival.name, rival.face, rival.hp, shuffled(rival.deck, rng)),
    rival, log: [], events: [], resonance: 0,
  };
  drawCards(game, game.player, 5);
  drawCards(game, game.foe, 5);
  startTurn(game, game.player, true);
  pushLog(game, `⚔️ Duel vs ${rival.name} — ${rival.title}. Counter wheel: 🔥▶🌿▶🌀▶💧▶🔥 (+2).`);
  return game;
}
export function pushLog(game, text) {
  game.log.unshift(text);
  if (game.log.length > 40) game.log.length = 40;
}
export function drawCards(game, side, count) {
  for (let i = 0; i < count; i++) {
    if (!side.deck.length) { hurtHero(game, side, 1, 'fatigue'); continue; }
    if (side.hand.length >= 8) { side.discard.push(side.deck.pop()); continue; }
    side.hand.push(side.deck.pop());
  }
}
export function startTurn(game, side, first = false) {
  side.maxSap = Math.min(8, side.maxSap + 1);
  side.sap = side.maxSap;
  side.suitsPlayed = [];
  for (const unit of side.board) if (unit) unit.ready = true;
  if (!first) drawCards(game, side, 1);
}
export function endPlayerTurn(game) {
  if (game.over || game.phase !== 'player') return;
  game.phase = 'foe';
  pushLog(game, `— ${game.foe.name} takes turn ${game.turn} —`);
}
export function finishFoeTurn(game) {
  if (game.over) return;
  game.turn += 1;
  game.phase = 'player';
  startTurn(game, game.player);
  pushLog(game, `— Your turn ${game.turn}: ${game.player.sap} sap —`);
}
function spawnUnit(card, owner) {
  return {
    uid: uidCounter++, cardId: card.id, name: card.name, suit: card.suit, art: card.art,
    atk: card.atk, hp: card.hp, maxHp: card.hp, kw: card.kw.slice(), owner,
    ready: card.kw.includes('swift'), justPlayed: true,
  };
}
export function playableLanes(game, side) {
  return side.board.map((unit, lane) => (unit ? -1 : lane)).filter((lane) => lane >= 0);
}
export function canAfford(side, card) { return side.sap >= card.cost; }

// Play a hand card. Creatures need a free lane; spells resolve immediately
// (target = {side, lane} for damage/buff, or null for hero/area spells).
export function playCard(game, side, foeSide, handIndex, lane = -1, target = null) {
  const cardId = side.hand[handIndex];
  const card = CARD_BY_ID[cardId];
  if (!card || !canAfford(side, card) || game.over) return { ok: false, why: 'cannot play' };
  if (card.type === 'creature' && (lane < 0 || side.board[lane])) return { ok: false, why: 'lane busy' };
  side.hand.splice(handIndex, 1);
  side.sap -= card.cost;
  // Resonance: second card of the same suit in one turn empowers the play.
  const resonance = side.suitsPlayed.includes(card.suit);
  side.suitsPlayed.push(card.suit);
  if (resonance) game.resonance += 1;
  const result = { ok: true, card, resonance, events: [] };
  if (card.type === 'creature') {
    const unit = spawnUnit(card, side === game.player ? 'player' : 'foe');
    if (resonance) { unit.atk += 1; unit.hp += 1; unit.maxHp += 1; }
    side.board[lane] = unit;
    result.unit = unit; result.lane = lane;
    pushLog(game, `${side.face} plays ${card.art} ${card.name} (${card.atk}/${card.hp})${resonance ? ' · RESONANCE +1/+1!' : ''}`);
    if (card.kw.includes('bloom')) healHero(game, side, 2);
    if (card.kw.includes('surge')) side.sap = Math.min(10, side.sap + 1);
  } else {
    side.discard.push(cardId);
    pushLog(game, `${side.face} casts ${card.art} ${card.name}${resonance ? ' · RESONANCE!' : ''}`);
    resolveSpell(game, side, foeSide, card, target, resonance ? 1 : 0);
  }
  checkGameOver(game);
  return result;
}
function resolveSpell(game, side, foeSide, card, target, bonus) {
  const amount = card.amount + bonus;
  if (card.effect === 'damage') {
    if (target && target.lane >= 0 && target.side.board[target.lane]) {
      damageUnit(game, target.side, target.lane, amount + counterBonus(card.suit, target.side.board[target.lane].suit), card.name);
    } else {
      hurtHero(game, foeSide, amount, card.name);
      side.score += amount * 10;
    }
  } else if (card.effect === 'aoe') {
    foeSide.board.forEach((unit, lane) => {
      if (unit) damageUnit(game, foeSide, lane, amount + counterBonus(card.suit, unit.suit), card.name);
    });
  } else if (card.effect === 'heal') healHero(game, side, amount);
  else if (card.effect === 'draw') drawCards(game, side, card.amount);
  else if (card.effect === 'buff' || card.effect === 'buffhp' || card.effect === 'haste') {
    const unit = target && target.side.board[target.lane];
    if (unit) {
      unit.atk += card.effect === 'buffhp' ? 2 : amount;
      if (card.effect === 'buffhp') { unit.hp += 3; unit.maxHp += 3; }
      if (card.effect === 'haste') unit.ready = true;
      pushLog(game, `✨ ${unit.name} surges to ${unit.atk}/${unit.hp}.`);
    }
  }
}
export function healHero(game, side, amount) {
  const healed = Math.min(amount, side.maxHp - side.hp);
  side.hp += healed;
  if (healed > 0) pushLog(game, `💚 ${side.name} heals ${healed} (❤️ ${side.hp}).`);
  return healed;
}
export function hurtHero(game, side, amount, source) {
  side.hp -= amount;
  game.events.push({ kind: 'hero-hit', side: side === game.player ? 'player' : 'foe', amount });
  pushLog(game, `💥 ${source} hits ${side.name} for ${amount} (❤️ ${Math.max(0, side.hp)}).`);
}
export function damageUnit(game, side, lane, amount, source) {
  const unit = side.board[lane];
  if (!unit) return 0;
  unit.hp -= amount;
  game.events.push({ kind: 'unit-hit', side: side === game.player ? 'player' : 'foe', lane, amount });
  if (unit.hp <= 0) {
    side.board[lane] = null;
    side.discard.push(unit.cardId);
    pushLog(game, `☠️ ${unit.art} ${unit.name} falls to ${source}.`);
  }
  return amount;
}
export function guardLanes(side) {
  return side.board.map((u, lane) => (u && u.kw.includes('guard') ? lane : -1)).filter((l) => l >= 0);
}
// Attack with a ready creature. targetLane -1 = enemy hero (blocked by Guard).
export function attack(game, side, foeSide, lane, targetLane) {
  const unit = side.board[lane];
  if (!unit || !unit.ready || game.over) return { ok: false, why: 'not ready' };
  const guards = guardLanes(foeSide);
  if (guards.length && !guards.includes(targetLane)) return { ok: false, why: 'guard blocks' };
  unit.ready = false;
  if (targetLane < 0) {
    hurtHero(game, foeSide, unit.atk, `${unit.art} ${unit.name}`);
    side.score += unit.atk * 10;
    checkGameOver(game);
    return { ok: true, hero: true, damage: unit.atk };
  }
  const defender = foeSide.board[targetLane];
  if (!defender) return { ok: false, why: 'no target' };
  const bonus = counterBonus(unit.suit, defender.suit);
  const dealt = unit.atk + bonus;
  const defenderHpBefore = defender.hp;
  pushLog(game, `⚔️ ${unit.art} ${unit.name} strikes ${defender.art} ${defender.name} for ${dealt}${bonus ? ' (counter +2!)' : ''}.`);
  damageUnit(game, foeSide, targetLane, dealt, unit.name);
  side.score += dealt * 5;
  if (unit.kw.includes('pierce') && dealt > defenderHpBefore) {
    hurtHero(game, foeSide, dealt - defenderHpBefore, `${unit.name} pierce`);
    side.score += (dealt - defenderHpBefore) * 10;
  }
  // Defender strikes back; Thorns add a sting on top.
  const back = defender.atk + counterBonus(defender.suit, unit.suit) + (defender.kw.includes('thorns') ? 1 : 0);
  if (side.board[lane] === unit) damageUnit(game, side, lane, back, defender.name);
  checkGameOver(game);
  return { ok: true, damage: dealt, counter: bonus > 0 };
}
export function checkGameOver(game) {
  if (game.over) return game.over;
  if (game.foe.hp <= 0) game.over = 'win';
  else if (game.player.hp <= 0) game.over = 'loss';
  if (game.over === 'win') {
    game.player.score += 300 + game.player.hp * 10;
    pushLog(game, '🏆 VICTORY! The wilds bow to you.');
  }
  if (game.over === 'loss') pushLog(game, '💀 DEFEAT. The thorns close over the path.');
  return game.over;
}
export function draftChoices(game, count = 3) {
  const pool = Object.keys(CARD_BY_ID).filter((id) => CARD_BY_ID[id].rarity !== 'common' || game.rng() > 0.4);
  const picks = [];
  while (picks.length < count && pool.length) {
    picks.push(pool.splice(Math.floor(game.rng() * pool.length), 1)[0]);
  }
  return picks;
}
