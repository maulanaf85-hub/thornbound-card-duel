// THORNBOUND rendering: heroes, lanes, units, hand, wheel, log and screens.
// Pure DOM built from game state; input.js wires the clicks.
import { CARD_BY_ID, SUITS, SUIT_ORDER } from './cards-data.js';
import { RIVALS } from './rivals-data.js';

const $ = (id) => document.getElementById(id);
function suitStyle(suit) {
  const s = SUITS[suit];
  return `--suit:${s.color};--deep:${s.deep};--soft:${s.soft}`;
}
export function cardHtml(card, extraClass = '', keyHint = '') {
  const suit = SUITS[card.suit];
  const foot = card.type === 'creature'
    ? `<span class="pip-stat atk">⚔ ${card.atk}</span><span class="rarity">${card.rarity}</span><span class="pip-stat hp">❤ ${card.hp}</span>`
    : `<span class="pip-stat spell">✦ SPELL</span><span class="rarity">${card.rarity}</span>`;
  return `<div class="card rarity-${card.rarity} ${extraClass}" style="${suitStyle(card.suit)}">
    <div class="cost">${card.cost}</div>
    <div class="suit-tag">${suit.glyph} ${suit.name}</div>
    <div class="card-name">${card.name}</div>
    <div class="art">${card.art}</div>
    <div class="card-text">${card.text}</div>
    <div class="card-foot">${foot}</div>
    ${keyHint ? `<div class="hand-key">${keyHint}</div>` : ''}
  </div>`;
}
function unitHtml(unit, ui, sideName, lane) {
  const suit = SUITS[unit.suit];
  const selected = ui.selectedLane === lane && sideName === 'player';
  const targetable = ui.targetLanes && ui.targetLanes.includes(lane) && sideName === 'foe';
  const friendlyTarget = ui.friendlyTarget && sideName === 'player';
  const classes = ['unit', unit.ready && sideName === 'player' ? 'ready' : '',
    selected ? 'selected' : '', targetable || friendlyTarget ? 'targetable' : '',
    unit.hp < unit.maxHp ? 'hurt' : '', ui.justSummoned === unit.uid ? 'summoned' : ''].join(' ');
  const kw = unit.kw.map((k) => `<span class="kw-chip">${k.toUpperCase()}</span>`).join('');
  const status = sideName === 'player'
    ? (unit.ready ? '<span class="ready-tag">⚔ READY</span>' : '<span class="tired-tag">💤 spent</span>')
    : (unit.ready ? '<span class="tired-tag">⚔ ready</span>' : '<span class="tired-tag">💤 spent</span>');
  return `<div class="${classes}" data-side="${sideName}" data-lane="${lane}" style="${suitStyle(unit.suit)}">
    <div class="unit-top"><div class="unit-art">${unit.art}</div>
      <div><div class="unit-name">${unit.name}</div>
      <div class="unit-suit" style="color:${suit.deep}">${suit.glyph} ${suit.name} ${suit.icon} beats ${SUITS[suit.beats].name}</div></div>
    </div>
    <div class="kw-row">${kw}${status}</div>
    <div class="unit-foot"><span class="pip-stat atk">⚔ ${unit.atk}</span><span class="rarity">${SUITS[unit.suit].name}</span><span class="pip-stat hp">❤ ${unit.hp}</span></div>
  </div>`;
}
function heroHtml(game, side, sideName, ui) {
  const isFoe = sideName === 'foe';
  const hpPct = Math.max(0, Math.round((side.hp / side.maxHp) * 100));
  const gems = '💎'.repeat(side.sap) + '·'.repeat(Math.max(0, side.maxSap - side.sap));
  const title = isFoe ? game.rival.title : 'Warden of the Four Wilds';
  const handBacks = isFoe
    ? `<div class="foe-hand">${side.hand.map(() => '<div class="back">🌿</div>').join('')}</div>` : '';
  const targetable = ui.heroTargetable && isFoe ? 'targetable' : '';
  return `<div class="hero-card ${isFoe ? 'foe' : ''} ${targetable}" data-hero="${sideName}">
      <div class="hero-face">${side.face}</div>
      <div><div class="hero-name">${side.name}</div><div class="hero-title">${title}</div></div>
      <div class="hp-wrap"><div class="hp-label">❤️ ${Math.max(0, side.hp)} / ${side.maxHp} LIFE</div>
        <div class="hp-bar"><div class="hp-fill ${isFoe ? '' : 'player'}" style="width:${hpPct}%"></div></div></div>
      <div><div class="sap-label">SAP ${side.sap}/${side.maxSap}</div><div class="sap-gems">${gems || '—'}</div></div>
    </div>${handBacks}
    <div class="piles">
      <div class="pile"><div class="pile-card">${side.deck.length}</div>DECK</div>
      <div class="pile"><div class="pile-card">${side.discard.length}</div>DISCARD</div>
    </div>`;
}
function boardHtml(game, side, sideName, ui) {
  return side.board.map((unit, lane) => {
    if (unit) return unitHtml(unit, ui, sideName, lane);
    const open = ui.openLanes && ui.openLanes.includes(lane) && sideName === 'player';
    const cursor = ui.cursorLane === lane && sideName === 'player';
    return `<div class="lane ${open ? 'open-target' : ''} ${cursor ? 'cursor' : ''}"
      data-side="${sideName}" data-lane="${lane}">${open ? '▼ PLAY HERE ▼' : `LANE ${lane + 1}`}</div>`;
  }).join('');
}
export function renderWheel() {
  const cell = (suit) => {
    const s = SUITS[suit];
    return `<div class="wheel-suit" style="background:${s.color}">${s.icon} ${s.name}</div>`;
  };
  $('suit-wheel').innerHTML =
    `${cell('ember')}<div class="wheel-arrow">▶ burns ▶</div>${cell('thorn')}
     <div class="wheel-arrow">▲ douses</div><div></div><div class="wheel-arrow">breaks ▼</div>
     ${cell('tide')}<div class="wheel-arrow">◀ pushes ◀</div>${cell('gale')}`;
}
export function renderGame(game, ui) {
  $('stat-turn').textContent = `Turn ${game.turn} · Rival ${game.rivalIndex + 1}/5`;
  $('stat-score').textContent = `★ Score ${game.player.score}`;
  $('stat-resonance').textContent = `✦ Resonance ${game.resonance}`;
  $('campaign-pips').innerHTML = RIVALS.map((rival, i) =>
    `<div class="pip ${i < game.rivalIndex || (game.over === 'win' && i === game.rivalIndex) ? 'done' : ''} ${i === game.rivalIndex ? 'current' : ''}" title="${rival.name}">${rival.face}</div>`).join('');
  $('foe-hero').innerHTML = heroHtml(game, game.foe, 'foe', ui);
  $('player-hero').innerHTML = heroHtml(game, game.player, 'player', ui);
  $('foe-board').innerHTML = boardHtml(game, game.foe, 'foe', ui);
  $('player-board').innerHTML = boardHtml(game, game.player, 'player', ui);
  const hand = game.player.hand;
  $('hand').innerHTML = hand.map((cardId, i) => {
    const card = CARD_BY_ID[cardId];
    const angle = (i - (hand.length - 1) / 2) * 3.2;
    const lift = Math.abs(i - (hand.length - 1) / 2) * 5;
    const classes = [ui.selectedHand === i ? 'selected' : '',
      card.cost > game.player.sap ? 'unaffordable' : 'playable'].join(' ');
    return `<div class="hand-slot" data-hand="${i}" style="transform:rotate(${angle}deg) translateY(${lift}px)">${
      cardHtml(card, classes, String(i + 1))}</div>`;
  }).join('') || '<div class="lane" style="width:220px;height:120px">HAND EMPTY — END TURN</div>';
  $('log').innerHTML = game.log.map((line) => `<div>${line}</div>`).join('');
  $('phase-label').textContent = game.over ? (game.over === 'win' ? '🏆 Victory' : '💀 Defeat')
    : game.phase === 'player' ? '⚔ Your turn' : `${game.foe.face} Rival turn`;
  $('btn-end').disabled = game.phase !== 'player' || Boolean(game.over) || Boolean(ui.screen);
  $('hint').textContent = ui.hint || '';
}
export function featureRow() {
  return `<div class="feature-row">
    <span class="feature"><b>48</b> unique cards</span>
    <span class="feature"><b>4</b> counter suits</span>
    <span class="feature"><b>6</b> keywords</span>
    <span class="feature"><b>3</b> battle lanes</span>
    <span class="feature"><b>5</b> rivals</span>
    <span class="feature"><b>30</b>-card deck + drafts</span>
  </div>`;
}
export function titleScreenHtml() {
  const rivals = RIVALS.map((rival, i) => `<div class="rival-chip">
      <div class="face">${rival.face}</div><div class="rname">${rival.name}</div>
      <div class="rtitle">${rival.title} · ❤️ ${rival.hp}</div></div>`).join('');
  return `<div class="screen-card">
    <div class="game-title">THORNBOUND</div>
    <div class="game-subtitle">⚔ DUEL OF THE FOUR WILDS ⚔</div>
    <p class="screen-blurb">Out-duel five rivals on a 3-lane table. Every suit beats another —
      <b>🔥 Ember burns 🌿 Thorn, 🌿 breaks 🌀 Gale, 🌀 pushes 💧 Tide, 💧 douses 🔥</b> —
      for +2 damage. Chain a suit twice for <b>Resonance</b>, draft a new card after every win,
      and bring the Thornbound himself to his knees.</p>
    ${featureRow()}
    <div class="rival-row">${rivals}</div>
    <button class="big-btn" data-action="campaign">▶ Start Campaign — Rival 1</button>
    <button class="big-btn alt" data-action="quick">🎲 Quick Duel</button>
    <button class="big-btn alt" data-action="help">? How to Play</button>
    <p class="screen-blurb" style="font-size:13.5px;opacity:.85">Mouse + keyboard · 1–8 pick a card · E ends turn · fully offline</p>
  </div>`;
}
export function helpScreenHtml() {
  return `<div class="screen-card">
    <div class="end-title" style="font-size:52px">HOW TO PLAY</div>
    <div class="help-grid">
      <p>🎯 <b>Goal:</b> reduce the rival hero to 0 life before yours falls. Score grows with every hit.</p>
      <p>💎 <b>Sap:</b> you gain +1 max sap each turn (up to 8) and refill. Card cost is the blue gem.</p>
      <p>🃏 <b>Play:</b> click a hand card, then a glowing lane. Creatures wait a turn unless <b>Swift</b>.</p>
      <p>⚔️ <b>Attack:</b> click a ready (green-ringed) creature, then an enemy creature or the rival hero.
        <b>Guard</b> creatures must be attacked first. Defenders strike back!</p>
      <p>🔥🌿🌀💧 <b>Counter wheel:</b> Ember▶Thorn▶Gale▶Tide▶Ember deals <b>+2 damage</b> — suit is colour <i>and</i> shape.</p>
      <p>✦ <b>Resonance:</b> your 2nd card of the same suit in one turn enters +1/+1 (spells hit +1 harder).</p>
      <p>🔑 <b>Keywords:</b> Swift · Guard · Thorns (reflect 1) · Bloom (heal 2) · Surge (+1 sap) · Pierce (overflow hits hero).</p>
      <p>🏆 <b>Campaign:</b> beat all 5 rivals; after each win draft 1 of 3 cards into your 30-card deck.</p>
      <p>⌨️ <b>Keys:</b> 1–8 card · ←/→ lane · Enter confirm · E end turn · Esc cancel · H help · M mute.</p>
    </div>
    <button class="big-btn" data-action="close-help">✔ Back to the Duel</button>
  </div>`;
}
export function endScreenHtml(game, draftIds, campaignDone) {
  const win = game.over === 'win';
  const stats = `<div class="end-stats">
      <span class="feature">★ Score <b>${game.player.score}</b></span>
      <span class="feature">Turns <b>${game.turn}</b></span>
      <span class="feature">❤️ Life left <b>${Math.max(0, game.player.hp)}</b></span>
      <span class="feature">✦ Resonance <b>${game.resonance}</b></span>
      <span class="feature">Rival <b>${game.rivalIndex + 1}/5</b></span>
    </div>`;
  if (!win) {
    return `<div class="screen-card">
      <div class="end-title loss">💀 DEFEAT</div>
      <p class="screen-blurb">${game.foe.face} <b>${game.foe.name}</b> stands over the table.
        “${game.rival.taunt}” The wilds remember every duelist who returns.</p>
      ${stats}
      <button class="big-btn" data-action="retry">↻ Rematch ${game.foe.name}</button>
      <button class="big-btn alt" data-action="title">⌂ Title Screen</button>
    </div>`;
  }
  if (campaignDone) {
    return `<div class="screen-card">
      <div class="end-title">👑 CHAMPION OF THE WILDS</div>
      <p class="screen-blurb">All five rivals bow — Pip, Brinehook, Cinder, the Duchess and Morvain
        the Thornbound himself. The four wilds answer to one warden now: you.</p>
      ${stats}
      <button class="big-btn" data-action="campaign">↻ New Campaign</button>
      <button class="big-btn alt" data-action="quick">🎲 Quick Duel</button>
    </div>`;
  }
  const draft = draftIds.map((id) =>
    `<div data-draft="${id}">${cardHtml(CARD_BY_ID[id])}</div>`).join('');
  return `<div class="screen-card">
    <div class="end-title">🏆 VICTORY!</div>
    <p class="screen-blurb">${game.foe.face} <b>${game.foe.name}</b> yields the table.
      Draft <b>1 of 3</b> cards into your deck, then face Rival ${game.rivalIndex + 2} of 5.</p>
    ${stats}
    <div class="draft-row">${draft}</div>
    <button class="big-btn alt" data-action="skip-draft">Skip draft → Next Rival</button>
  </div>`;
}
export { SUIT_ORDER };
