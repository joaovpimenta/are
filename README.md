# ARE — Adventure Rooms Engine

ARE is a TypeScript monorepo for deterministic puzzle mechanics and interactive Adventures on the web. Following a puzzle-first reset (preserved in `archive/pre-reset`), the repository prioritizes verified headless puzzle engines and an accessible, mobile-first DOM Lab before adding 3D rendering or assembling the Adventure runtime around them.

## What is implemented

- **5 pure headless puzzle engines** (`engine/src/puzzles/`): `CodeLock`, `SequenceLock`, `ToggleLock`, `DialLock`, and `TargetLock`, consolidating **19 deduplicated presets** (**15 active** + **4 in standby** for hardware/redundancy evaluation);
- **4 input/media adapters** (`engine/src/input/`): pattern tracing with pointer capture, optional Web Audio notes, magnetic compass (`deviceorientation`), and virtual-map / GPS geolocation (`TargetLock`);
- **5 StyleX DOM views** (`engine/src/components/puzzles/`): accessible, mobile-first (`>= 44 px` hit targets, keyboard + touch, `prefers-reduced-motion`) backed by semantic `--object-*` theme adapters;
- **`AdventureSession` & Adventure primitives**: single-owner progress/inventory/scene state (`engine/src/session/`) paired with `InventoryPanel`, `DialoguePanel`, `RevealClue`, and `FeedbackPanel`;
- **6-route DOM Lab (`lab/`)**: `/lab/code/`, `/lab/sequence/`, `/lab/toggle/`, `/lab/dial/`, `/lab/target/`, and `/lab/primitives/` with live preset switching, hints, standby rationale banners, and session telemetry;
- **Manifest-driven assembly**: `pnpm build` creates a static `dist/` with the catalog and direct Lab routes.

## Workspace

```text
engine/src/puzzles/      pure deterministic puzzle state machines & 19 presets
engine/src/input/        pointer capture, compass heading, note audio, hit targets
engine/src/session/      AdventureSession single source of truth
engine/src/primitives/   dialogue and narrative helpers
engine/src/components/   StyleX DOM views for puzzles and adventure primitives
lab/                     6-route interactive puzzle & primitive harness
site/                    static catalog entry point
scripts/                 deterministic build assembly & bundle budget checks
docs/adr/                accepted architecture decisions
```

Read [CONTEXT.md](CONTEXT.md) for domain language and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the module, interface, seam, adapter, and verification model.

## Commands

```bash
corepack pnpm install
corepack pnpm dev
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm bundle:check
corepack pnpm test:smoke
corepack pnpm test:interaction
corepack pnpm quality
```
