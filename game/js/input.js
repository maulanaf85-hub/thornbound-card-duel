// THORNBOUND input: mouse clicks on cards/lanes/heroes + full keyboard play.
export function bindInput(handlers) {
  document.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (actionEl) { handlers.onAction(actionEl.dataset.action); return; }
    const draftEl = event.target.closest('[data-draft]');
    if (draftEl) { handlers.onDraft(draftEl.dataset.draft); return; }
    const handEl = event.target.closest('[data-hand]');
    if (handEl) { handlers.onHand(Number(handEl.dataset.hand)); return; }
    const heroEl = event.target.closest('[data-hero]');
    if (heroEl) { handlers.onHero(heroEl.dataset.hero); return; }
    const laneEl = event.target.closest('[data-lane]');
    if (laneEl) handlers.onLane(laneEl.dataset.side, Number(laneEl.dataset.lane));
  });
  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '8') handlers.onHand(Number(key) - 1);
    else if (key === 'arrowleft') handlers.onCursor(-1);
    else if (key === 'arrowright') handlers.onCursor(1);
    else if (key === 'enter') handlers.onConfirm();
    else if (key === 'e') handlers.onEndTurn();
    else if (key === 'escape') handlers.onCancel();
    else if (key === 'h') handlers.onAction('help');
    else if (key === 'm') handlers.onAction('mute');
  });
  document.getElementById('btn-end').addEventListener('click', () => handlers.onEndTurn());
  document.getElementById('btn-help').addEventListener('click', () => handlers.onAction('help'));
  document.getElementById('btn-mute').addEventListener('click', () => handlers.onAction('mute'));
  document.getElementById('btn-restart').addEventListener('click', () => handlers.onAction('restart'));
}
