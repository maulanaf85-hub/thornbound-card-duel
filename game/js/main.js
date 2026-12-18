// THORNBOUND boot + duel orchestration: screens, selection, rival playback,
// campaign progression, draft rewards and screenshot staging (?shot=...).
import { CARD_BY_ID, SUITS, starterDeckIds } from './cards-data.js';
import {
  attack, checkGameOver, draftChoices, endPlayerTurn, finishFoeTurn, guardLanes,
  newDuel, playCard, playableLanes, pushLog, startTurn,
} from './engine.js';
import { foeStep } from './ai.js';
import { endScreenHtml, helpScreenHtml, renderGame, renderWheel, titleScreenHtml } from './render.js';
import { burst, centerOf, floatText, initEffects, leafRain, shake, showBanner } from './effects.js';
import { sfx, toggleMute } from './audio.js';
import { bindInput } from './input.js';

const ui = {
  screen: 'title', helpReturn: 'title', selectedHand: -1, selectedLane: -1,
  openLanes: [], targetLanes: [], heroTargetable: false, friendlyTarget: false,
  cursorLane: 1, hint: '', justSummoned: -1, draftIds: [],
};
let game = newDuel({ rivalIndex: 0, seed: 11 });
let playerDeck = starterDeckIds();
let campaignDeck = starterDeckIds();
let foeTimer = 0;

function clearSelection() {
  ui.selectedHand = -1; ui.selectedLane = -1; ui.openLanes = [];
  ui.targetLanes = []; ui.heroTargetable = false; ui.friendlyTarget = false;
}
function defaultHint() {
  if (game.over) return '';
  if (game.phase !== 'player') return `${game.foe.face} ${game.foe.name} is thinking… watch the log.`;
  const ready = game.player.board.filter((u) => u && u.ready).length;
  return `Your move: play cards for 💎 ${game.player.sap} sap${ready ? `, attack with ${ready} ready creature${ready > 1 ? 's' : ''}` : ''}, then End Turn (E).`;
}
function refresh() {
  if (!ui.hint) ui.hint = defaultHint();
  renderGame(game, ui);
  const screen = document.getElementById('screen');
  if (!ui.screen) { screen.className = 'hidden'; screen.innerHTML = ''; return; }
  screen.className = '';
  if (ui.screen === 'title') screen.innerHTML = titleScreenHtml();
  else if (ui.screen === 'help') screen.innerHTML = helpScreenHtml();
  else if (ui.screen === 'end') {
    screen.innerHTML = endScreenHtml(game, ui.draftIds, game.over === 'win' && game.rivalIndex >= 4);
  }
}
function drainEvents() {
  for (const event of game.events.splice(0)) {
    const selector = event.kind === 'hero-hit'
      ? `[data-hero="${event.side}"]` : `[data-side="${event.side}"][data-lane="${event.lane}"]`;
    const el = document.querySelector(selector);
    if (!el) continue;
    const pos = centerOf(el);
    floatText(pos.x, pos.y - 18, `-${event.amount}`, event.side === 'foe' ? 'dmg' : 'dmg');
    burst(pos.x, pos.y, event.side === 'foe' ? '#ffd94d' : '#ff7a6b', 18, 4);
    shake(el);
  }
}
function afterAction(sound) {
  drainEvents();
  checkGameOver(game);
  if (sound) sfx(sound);
  ui.hint = '';
  refresh();
  if (game.over) setTimeout(showEnd, 900);
}
function showEnd() {
  if (!game.over) return;
  ui.screen = 'end';
  ui.draftIds = game.over === 'win' && game.rivalIndex < 4 ? draftChoices(game) : [];
  if (game.over === 'win') { sfx('win'); leafRain(110); showBanner('🏆 VICTORY!', `${game.foe.name} yields the table`); }
  else { sfx('loss'); showBanner('💀 DEFEAT', 'The thorns close over the path'); }
  refresh();
}
function startDuel(rivalIndex, deck, seed) {
  clearTimeout(foeTimer);
  game = newDuel({ rivalIndex, playerDeck: deck, seed: seed || (Date.now() % 100000) });
  playerDeck = deck.slice();
  clearSelection();
  ui.screen = null; ui.hint = '';
  showBanner(`${game.foe.face} ${game.foe.name}`, `“${game.foe && game.rival.taunt}”`);
  sfx('turn');
  refresh();
}
function selectedCard() {
  return ui.selectedHand >= 0 ? CARD_BY_ID[game.player.hand[ui.selectedHand]] : null;
}
function castSelected(target) {
  const card = selectedCard();
  const result = playCard(game, game.player, game.foe, ui.selectedHand, -1, target);
  clearSelection();
  if (result.resonance) showBanner('✦ RESONANCE!', `${SUITS[card.suit].name} chained — empowered play`);
  afterAction('spell');
}
const handlers = {
  onHand(index) {
    if (ui.screen || game.phase !== 'player' || game.over) return;
    const cardId = game.player.hand[index];
    if (!cardId) return;
    const card = CARD_BY_ID[cardId];
    if (ui.selectedHand === index && card.type === 'spell' &&
        ['aoe', 'heal', 'draw'].includes(card.effect)) { castSelected(null); return; }
    clearSelection();
    ui.selectedHand = index;
    sfx('select');
    if (card.cost > game.player.sap) {
      ui.hint = `💎 ${card.name} costs ${card.cost} — you have ${game.player.sap} sap.`;
    } else if (card.type === 'creature') {
      ui.openLanes = playableLanes(game, game.player);
      ui.hint = ui.openLanes.length
        ? `${card.art} ${card.name} (${card.atk}/${card.hp}) — click a glowing lane to summon.`
        : 'All 3 lanes are full — attack or end turn.';
    } else if (card.effect === 'damage') {
      ui.targetLanes = game.foe.board.map((u, lane) => (u ? lane : -1)).filter((l) => l >= 0);
      ui.heroTargetable = true;
      ui.hint = `${card.art} ${card.name}: click an enemy creature or the rival hero.`;
    } else if (['buff', 'buffhp', 'haste'].includes(card.effect)) {
      ui.friendlyTarget = true;
      ui.hint = `${card.art} ${card.name}: click one of your creatures.`;
    } else {
      ui.hint = `${card.art} ${card.name}: click it again (or Enter) to cast.`;
    }
    refresh();
  },
  onLane(side, lane) {
    if (ui.screen || game.phase !== 'player' || game.over) return;
    ui.cursorLane = lane;
    const card = selectedCard();
    if (card && card.type === 'creature' && side === 'player') {
      if (game.player.board[lane]) { ui.hint = 'That lane is occupied — pick a glowing lane.'; refresh(); return; }
      const result = playCard(game, game.player, game.foe, ui.selectedHand, lane);
      if (!result.ok) { ui.hint = 'Not enough sap for that card.'; refresh(); return; }
      ui.justSummoned = result.unit.uid;
      clearSelection();
      if (result.resonance) showBanner('✦ RESONANCE!', `${result.unit.name} enters +1/+1`);
      afterAction('play');
      const el = document.querySelector(`[data-side="player"][data-lane="${lane}"]`);
      if (el) { const pos = centerOf(el); burst(pos.x, pos.y, SUITS[card.suit].color, 30, 5); }
      return;
    }
    if (card && card.type === 'spell' && side === 'foe' && game.foe.board[lane]) {
      castSelected({ side: game.foe, lane }); return;
    }
    if (card && card.type === 'spell' && side === 'player' && game.player.board[lane]) {
      castSelected({ side: game.player, lane }); return;
    }
    if (side === 'player' && game.player.board[lane]) {
      const unit = game.player.board[lane];
      clearSelection();
      if (!unit.ready) { ui.hint = `${unit.art} ${unit.name} is spent — it readies next turn.`; refresh(); return; }
      ui.selectedLane = lane;
      const guards = guardLanes(game.foe);
      ui.targetLanes = guards.length ? guards
        : game.foe.board.map((u, l) => (u ? l : -1)).filter((l) => l >= 0);
      ui.heroTargetable = !guards.length;
      ui.hint = guards.length
        ? `⚔ ${unit.name} must attack a Guard first (red ring).`
        : `⚔ ${unit.name} (${unit.atk} atk) — click an enemy creature or the rival hero. Counter suit = +2!`;
      sfx('select'); refresh(); return;
    }
    if (side === 'foe' && ui.selectedLane >= 0 && game.foe.board[lane]) {
      const result = attack(game, game.player, game.foe, ui.selectedLane, lane);
      if (!result.ok) { ui.hint = result.why === 'guard blocks' ? '🛡 A Guard blocks that attack!' : 'That creature cannot attack.'; refresh(); return; }
      clearSelection();
      if (result.counter) showBanner('🔥 COUNTER +2!', 'Suit advantage strikes true');
      afterAction('attack');
    }
  },
  onHero(side) {
    if (ui.screen || game.phase !== 'player' || game.over || side !== 'foe') return;
    const card = selectedCard();
    if (card && card.type === 'spell' && card.effect === 'damage') { castSelected({ side: game.foe, lane: -1 }); return; }
    if (ui.selectedLane >= 0) {
      const result = attack(game, game.player, game.foe, ui.selectedLane, -1);
      if (!result.ok) { ui.hint = '🛡 A Guard protects the rival hero!'; refresh(); return; }
      clearSelection();
      afterAction('attack');
    }
  },
  onCursor(delta) {
    ui.cursorLane = Math.max(0, Math.min(2, ui.cursorLane + delta));
    refresh();
  },
  onConfirm() {
    if (ui.screen) return;
    const card = selectedCard();
    if (card && card.type === 'creature') {
      const lane = ui.openLanes.includes(ui.cursorLane) ? ui.cursorLane : ui.openLanes[0];
      if (lane !== undefined) handlers.onLane('player', lane);
    } else if (card && ['aoe', 'heal', 'draw'].includes(card.effect)) castSelected(null);
    else if (ui.selectedLane >= 0) {
      if (game.foe.board[ui.cursorLane]) handlers.onLane('foe', ui.cursorLane);
      else handlers.onHero('foe');
    }
  },
  onCancel() { clearSelection(); ui.hint = ''; refresh(); },
  onEndTurn() {
    if (ui.screen || game.phase !== 'player' || game.over) return;
    clearSelection();
    endPlayerTurn(game);
    startTurn(game, game.foe);
    ui.hint = '';
    refresh();
    const step = () => {
      const label = foeStep(game);
      drainEvents();
      if (label) sfx('attack');
      ui.hint = label ? `${label}…` : '';
      refresh();
      if (game.over) { setTimeout(showEnd, 800); return; }
      if (label) { foeTimer = setTimeout(step, 720); return; }
      finishFoeTurn(game);
      showBanner(`⚔ TURN ${game.turn}`, `Your move — ${game.player.sap} sap`);
      sfx('turn');
      ui.hint = '';
      refresh();
    };
    foeTimer = setTimeout(step, 620);
  },
  onDraft(cardId) {
    campaignDeck = playerDeck.concat(cardId);
    pushLog(game, `🎴 Drafted ${CARD_BY_ID[cardId].name} into your deck (${campaignDeck.length} cards).`);
    startDuel(game.rivalIndex + 1, campaignDeck);
  },
  onAction(action) {
    if (action === 'campaign') { campaignDeck = starterDeckIds(); startDuel(0, campaignDeck); }
    else if (action === 'quick') {
      campaignDeck = starterDeckIds();
      startDuel(Math.floor(Math.random() * 5), campaignDeck);
    } else if (action === 'help') {
      ui.helpReturn = ui.screen || null; ui.screen = 'help'; refresh();
    } else if (action === 'close-help') { ui.screen = ui.helpReturn; refresh(); }
    else if (action === 'mute') {
      document.getElementById('btn-mute').textContent = toggleMute() ? '🔇' : '🔊';
    } else if (action === 'restart') startDuel(game.rivalIndex, playerDeck);
    else if (action === 'retry') startDuel(game.rivalIndex, playerDeck);
    else if (action === 'title') { ui.screen = 'title'; refresh(); }
    else if (action === 'skip-draft') startDuel(game.rivalIndex + 1, playerDeck);
  },
};

// ---- Screenshot staging: real game states, built through the engine ----
function stageShot(kind) {
  if (kind === 'title') {
    game = newDuel({ rivalIndex: 0, seed: 11 });
    ui.screen = 'title'; refresh(); return;
  }
  if (kind === 'battle') {
    game = newDuel({ rivalIndex: 2, seed: 42 });
    game.turn = 6; game.resonance = 3; game.player.score = 840;
    game.player.hp = 22; game.foe.hp = 17;
    game.player.maxSap = 7; game.player.sap = 6;
    game.foe.maxSap = 6; game.foe.sap = 1;
    const summon = (side, foeSide, cardId, lane) => {
      side.hand = [cardId]; side.sap = 10;
      playCard(game, side, foeSide, 0, lane);
    };
    summon(game.foe, game.player, 'ember-golem', 0);
    summon(game.foe, game.player, 'ember-phoenix', 1);
    summon(game.foe, game.player, 'ember-boar', 2);
    summon(game.player, game.foe, 'tide-turtle', 0);
    summon(game.player, game.foe, 'thorn-bear', 2);
    game.player.board[0].hp = 5; game.foe.board[1].hp = 3;
    game.player.board.forEach((u) => { if (u) u.ready = true; });
    game.foe.board.forEach((u) => { if (u) u.ready = false; });
    game.resonance = 3; game.player.score = 840; game.turn = 6;
    game.player.hand = ['tide-shark', 'gale-knight', 'ember-bolt', 'thorn-queen', 'gale-gust', 'tide-lance'];
    game.foe.hand = ['ember-fox', 'ember-bolt', 'ember-knight', 'ember-rain'];
    game.player.sap = 6; game.foe.sap = 1;
    game.log = [
      '⚔️ Elder Snapper strikes Pyre Phoenix for 6 (counter +2!).',
      '🔥 Sister Cinder plays 🌋 Furnace Golem (6/7) · Guard.',
      '✦ RESONANCE! Bramble Bear enters +1/+1.',
      '💥 Kindle Bolt hits Sister Cinder for 3 (❤️ 17).',
      '🌿 Thorn breaks 🌀 Gale · 💧 Tide douses 🔥 Ember.',
    ];
    ui.screen = null;
    ui.selectedHand = 0;
    ui.openLanes = [1];
    ui.cursorLane = 1;
    ui.hint = '🦈 Riptide Shark selected — click the glowing lane. 💧 counters 🔥 for +2!';
    refresh();
    setTimeout(() => {
      const hero = document.querySelector('[data-hero="foe"]');
      if (hero) { const p = centerOf(hero); floatText(p.x + 90, p.y + 26, '-6 COUNTER!', 'info'); burst(p.x + 90, p.y + 10, '#43b6ff', 34, 6); }
    }, 520);
    return;
  }
  if (kind === 'victory' || kind === 'defeat') {
    const win = kind === 'victory';
    game = newDuel({ rivalIndex: win ? 2 : 4, seed: 99 });
    game.turn = win ? 9 : 11; game.resonance = win ? 4 : 2;
    game.player.score = win ? 1240 : 680;
    game.player.hp = win ? 14 : 0; game.foe.hp = win ? 0 : 9;
    game.over = win ? 'win' : 'loss';
    ui.draftIds = ['ember-dragon', 'thorn-queen', 'gale-serpent'];
    ui.screen = 'end'; ui.hint = '';
    refresh();
    if (win) setTimeout(() => leafRain(70), 80);
  }
}

initEffects(document.getElementById('fx'));
renderWheel();
bindInput(handlers);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else refresh();
setTimeout(() => { window.__shotReady = true; }, 450);
