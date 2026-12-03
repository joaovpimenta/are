# ARE Technical Architecture

## Design vocabulary

ARE uses **module**, **interface**, **depth**, **seam**, **adapter**, **leverage** and **locality** as its shared design vocabulary.

- A deep module hides meaningful decisions behind a small interface.
- The interface is the test surface.
- A seam needs evidence: one adapter is hypothetical; two adapters make it real.
- Locality keeps rules, transitions and their tests close enough to understand without file hopping.
- Leverage measures how many Adventures or renderers benefit from one safe change.

## Runtime ownership

`AdventureSession` is the single owner of cross-mechanism progress, inventory, current Scene and completion. Its interface is `getSnapshot`, `subscribe`, `send`, `reset` and `destroy`; event ordering, deduplication and completion rules remain inside.

The 5 pure puzzle machines (`CodeLock`, `SequenceLock`, `ToggleLock`, `DialLock`, `TargetLock`) own deterministic local transitions in `engine/src/puzzles/` with zero React, DOM, or WebGL dependencies. Renderers own presentation-only state and publish `active`, `error`, or `solved` to `AdventureSession`.

```mermaid
flowchart TD
  Input[Pointer, touch, keyboard or sensor] --> Adapter[Input/Media Adapter]
  Adapter --> View[DOM Renderer / Future 3D Adapter]
  View --> Machine[Pure PuzzleMachine]
  Machine --> Result[PuzzleStatus]
  Result --> Session[AdventureSession]
```

## Theme translation

Theme is a typed semantic module (`engine/src/theme.ts`). Three explicit adapters translate it:

| Adapter | Consumer | Output |
|---|---|---|
| `toObjectThemeStyle` | reusable DOM puzzle & primitive views | `--object-*` variables |
| `toLabThemeStyle` | Lab harness | `--are-*` variables |
| `toThreeTheme` | Future Phase 3 3D renderer | material palette |

This preserves locality: theme fallback and translation rules live in one module, while each renderer only consumes semantic values.

## Lab harness

The Lab harness owns route navigation, theme choice, reduced-motion mode, reset, event history and `AdventureSession` telemetry across 6 lazy routes:

- 5 puzzle-family routes (`/lab/code/`, `/lab/sequence/`, `/lab/toggle/`, `/lab/dial/`, `/lab/target/`) covering all 19 presets (`15 active` + `4 standby` marked with rationale);
- 1 primitives route (`/lab/primitives/`) separating `InventoryPanel`, `DialoguePanel`, `RevealClue`, and `FeedbackPanel` from puzzle rules.

The build writes a physical `index.html` for each route in `lab/routes.json` so direct GitHub Pages navigation works without server rewrites.

## Adventure assembly

An Adventure is a workspace package with a validated `adventure.json`. The build module (`scripts/build-lib.mjs`):

1. discovers manifests under `adventures/` and validates identity, reserved IDs (`lab`, `assets`), and entry files;
2. builds `@are/site`, `@are/lab`, and each declared Adventure package;
3. copies built outputs into `dist/` and materializes direct Lab route HTMLs;
4. validates relative asset references.

Playable Adventures are queued for Phase 4 after Phase 3 visual polish. The previous Echo Station slice is preserved in `archive/pre-reset`.

## Verification

- **Vitest** tests all 5 pure puzzle machines, all 19 presets, geolocation/Haversine math, compass/audio/pointer adapters, `AdventureSession` invariants, theme adapters, and build validation.
- **React Testing Library** tests semantic DOM views (`PuzzleViews.test.tsx`) and Lab routes (`lab.test.tsx`).
- **Playwright** verifies catalog navigation, all 6 direct Lab routes, preset switching, `deviceorientationabsolute` compass events, linear tuner clamping, `>= 44 px` hit targets, keyboard navigation, `prefers-reduced-motion`, and zero horizontal overflow on mobile.
- **CI** installs from `pnpm-lock.yaml`, runs `lint`, `typecheck`, `test`, `build`, `bundle:check`, and Chromium/WebKit/Firefox interaction and smoke suites.
