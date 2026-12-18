# 🌿 THORNBOUND — Duel of the Four Wilds

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/maulanaf85-hub/thornbound-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/maulanaf85-hub/thornbound-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card game that plays offline in a desktop browser from
its own static files — no network, no build step, keyboard + mouse.

**48 unique cards · 4 counter suits · 6 keywords · 3 battle lanes · 5 rivals · draft rewards**

## The duel

Out-duel five rivals on a 3-lane table. Every suit beats another on the
**counter wheel** — 🔥 Ember burns 🌿 Thorn, 🌿 Thorn breaks 🌀 Gale,
🌀 Gale pushes 💧 Tide, 💧 Tide douses 🔥 Ember — and counter hits deal
**+2 damage**, so reading the rival's suit is the core decision. Chain a
second card of the same suit in one turn for **Resonance** (+1/+1, spells
hit harder). Sap grows 1→8, heroes start at 30 life (rivals 24–36), and
score climbs with every hit.

- **Keywords:** Swift (attacks at once) · Guard (must be attacked first) ·
  Thorns (reflect 1) · Bloom (heal 2) · Surge (+1 sap) · Pierce (overflow
  hits the hero). Suits differ by colour *and* shape (▲ ◆ ● ■).
- **Campaign:** Pip the Sproutkeeper → Captain Brinehook → Sister Cinder →
  The Gale Duchess → Morvain, the Thornbound. After each win, draft 1 of 3
  cards into your 30-card deck. Quick Duel jumps to a random rival.
- **Rival AI:** greedy value plays, counter-suit trades, Guard-aware
  targeting, lethal-first — played back step by step so every decision reads.
- **Feel:** summon pops, attack shakes, particle bursts, floating damage,
  resonance banners, leaf-rain victory, synthesized WebAudio sound (M mutes).
- **Controls:** click a card then a glowing lane/target; or 1–8 pick a card,
  ←/→ lane, Enter confirm, E end turn, Esc cancel, H help.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html`.

## Layout

| Path | Job |
| --- | --- |
| `game/index.html` | Table shell: HUD, side panels, lanes, hand |
| `game/js/cards-data.js` | 48-card pool, suits, counter wheel, keywords |
| `game/js/rivals-data.js` | 5 campaign rivals and their decks |
| `game/js/engine.js` | Rules: turns, sap, combat, spells, resonance, drafts |
| `game/js/ai.js` | Rival AI, one readable step at a time |
| `game/js/render.js` | Heroes, units, hand, wheel, log, all screens |
| `game/js/effects.js` | Particles, floaters, banners |
| `game/js/audio.js` | WebAudio synth sound effects |
| `game/js/input.js` | Mouse + keyboard |
| `game/js/main.js` | Boot, selection flow, campaign, screenshot staging |
| `main.ts` | Hand-in: copies `game/` + `screenshots/`, writes `dossier.json` |
| `vendor/makefun-game.ts` | Kit library, unchanged |

Screenshots are real renders of the game (`?shot=battle|title|victory|defeat`).

## License

MIT — see `LICENSE`.
