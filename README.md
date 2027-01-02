# ARE — Adventure Rooms Engine

ARE is a TypeScript monorepo for diegetic puzzle Adventures on the web. It now includes a reusable engine, an interactive Lab and the playable **Echo Station** Adventure.

Echo Station keeps the current scene, solved mechanisms, collected evidence and partial radio/rotor inputs in this browser. Players can revisit unlocked scenes, consult the recorded transmission, request progressive hints and return to the Adventure gallery. Restarting asks for confirmation before clearing progress. Without WebGL, a software projection draws the same models and preserves the touch and keyboard targets.

Session persistence is opt-in through `createAdventureSession({ ..., persistence: { storage: window.localStorage } })`. `MECHANISM_INPUT_CHANGED` stores a mechanism's scalar or flat-array input alongside session progress. Checkpoints are versioned and scoped to the Adventure and its required mechanisms; invalid or unavailable storage falls back to an in-memory session.

## Try the instruments

Open `/lab/sala/` in a production build. Drag the book or use the arrow keys to turn between the four workbenches. Use the eye to look down at the models. Inspect any of the 24 objects, then use Escape or the return arrow to put it back. The index also offers direct access, theme selection, reduced motion and a fresh session.

In the electrical workshop, untangle the telephone cords one end at a time. Start with the top cord. A crossing pins the lower cord, and no move can create a new crossing. Drag a plug to a reachable socket or select the two sockets in turn. Once the last crossing is gone, the operator's ticket opens the decoder with the combination in view. This Lab session is separate from the saved Adventure. See the [route inventory and visual review](docs/REVISAO-VISUAL.md) for the complete walkthrough in Portuguese.

## What is implemented

- `AdventureSession` as the single owner of progress, inventory, Scene and completion;
- deterministic Dial, Sequence, Switch, Cipher and Dialogue mechanisms with tests;
- DOM and Three.js renderer seams backed by semantic Theme adapters;
- refined Keypad and Dial artifacts plus new Signal Tuner, Lever Console and Cipher Rotor artifacts;
- touch, pointer, keyboard and reduced-motion paths for mobile and desktop;
- direct links for all Lab routes on GitHub Pages, lazy loading of inspections and session telemetry,
- manifest-driven Adventure discovery and real output assembly;
- pinned pnpm toolchain, lockfile, lint, typecheck, Vitest, React Testing Library and Playwright regression.

## Workspace

```text
engine/                  deep reusable modules and renderers
lab/                     interactive test harness
adventures/echo-station/ first playable Adventure
scripts/                 deterministic build assembly
docs/adr/                accepted architecture decisions
```

Read [CONTEXT.md](CONTEXT.md) for domain language and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the module, interface, depth, seam, adapter, leverage and locality model.

## Commands

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
pnpm quality
```

After building, `pnpm serve:dist` serves the review locally. Set `ARE_ROOM_PREVIEW=1` to open the room from the root and hide source maps. The default entry is the catalog.

`pnpm build` creates a GitHub Pages-ready `dist/` with the catalog, direct Lab routes and every validated Adventure manifest. Pull requests run validation and Chromium regression. The `main` branch additionally deploys the assembled artifact.
