# ARE Roadmap

## Phase 0 & 1 — Clean Reset & Headless Puzzle Core (complete)

- Archived pre-reset repository state (legacy 3D, `runtime/`, and Echo Station) in branch and tag `archive/pre-reset`.
- Consolidated puzzle mechanics into 5 pure headless engines (`CodeLock`, `SequenceLock`, `ToggleLock`, `DialLock`, `TargetLock`) and 19 typed presets (`15 active`, `4 standby`).
- Fixed unordered set validation for toggles/matrices and linear clamping (`wrap: false`) for tuners.
- Covered all 5 puzzle engines, presets, geolocation/Haversine math, compass helpers, and audio adapter with deterministic Vitest suites.

## Phase 2 — Functional DOM Lab & Sensor Adapters (complete)

- Built 5 accessible, mobile-first StyleX DOM puzzle views (`engine/src/components/puzzles/`).
- Reorganized `lab/` into 5 puzzle-family routes (`/lab/code/`, `/lab/sequence/`, `/lab/toggle/`, `/lab/dial/`, `/lab/target/`) plus `/lab/primitives/` for `AdventureSession`, `Inventory`, `Dialogue`, `RevealClue`, and `Feedback`.
- Separated active game-ready presets from standby presets (`code-numeric`, `toggle-levers`, `sequence-compass`, `target-real-gps`) with explicit utility rationale.

## Phase 3 — Visual Polish, Micro-Interactions & Optional 3D Adapter (next)

1. Design diegetic visual skins (DOM/SVG/Canvas/Three.js) as optional adapters consuming the unchanged `PuzzleMachine` contract.
2. Enforce strict FPS, frame-demand invalidation, and lazy chunk bundle budgets before shipping any 3D scene.

## Phase 4 — Adventure Engine & Playable Scenarios (after Phase 3)

1. Compose declarative Scene progression around `AdventureSession` and the 5 validated puzzle engines.
2. Rebuild/evolve playable Adventures (such as Echo Station) as validated `adventure.json` packages.

ADRs in `docs/adr/` record load-bearing architectural decisions.
