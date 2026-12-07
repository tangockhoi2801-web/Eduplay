# Eduplay · Learning RPG

Eduplay is a responsive learning-RPG frontend prototype. The website UI is rendered with HTML, CSS and JavaScript; the game-economy and progression rules are implemented in **C++** and compiled to **WebAssembly** for browser execution.

## Included

- Main lobby with player level, EXP, currencies, streak, quests and a learning suggestion.
- RPG-style subject map for Mathematics, Physics and Chemistry, including completed, available and locked levels.
- Game-preparation placeholder. No question bank, question content or answer grading is included.
- Multiplayer room creation, demo room joining, quick match and waiting-room states using local mock players only.
- Item shop with rarity, categories, coin/diamond prices, purchase validation and inventory updates.
- Character preview, inventory and equip/unequip interactions.
- Daily, weekly, achievement and learning quests with simulated rewards.
- Learning dashboard, profile, achievements and settings.
- Shared local state persisted with `localStorage` and a reset-demo-data action.
- C++ rules compiled to `assets/game_core.wasm.b64` (the compiled WASM binary encoded for source-file transport) and called through the browser's WebAssembly API.

## Run locally

Serve the project root over HTTP. For example:

```bash
python -m http.server 4173
```

Open <http://localhost:4173>.

## Rebuild the C++ WebAssembly module

Requires Clang with the `wasm32` target and `wasm-ld`:

```bash
clang++ --target=wasm32 -O2 -nostdlib -fno-exceptions -fno-rtti \
  -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all \
  -Wl,--export=eduplay_spend -Wl,--export=eduplay_reward \
  -Wl,--export=eduplay_player_level -Wl,--export=eduplay_exp_progress \
  -Wl,--export=eduplay_can_enter_level -Wl,--export=eduplay_streak_bonus \
  core/game_core.cpp -o assets/game_core.wasm
```

## Demo boundaries

- Account, currency, inventory, quest and learning information are mock data saved locally in this browser.
- Multiplayer is a frontend simulation; there is no real-time server, WebSocket or shared room state.
- Learning suggestions are static mock recommendations, not an AI model.
- No authentication, backend database, payment, actual learning content, questions or grading are implemented.
- C++ WebAssembly executes deterministic economy/progression rules; it does not provide the web UI.

## Deploy

A GitHub Actions workflow in `.github/workflows/deploy.yml` publishes this static project to GitHub Pages when commits are pushed to `main`. GitHub Pages must be enabled with **Build and deployment → Source: GitHub Actions** in repository settings if the repository has not enabled Pages before.