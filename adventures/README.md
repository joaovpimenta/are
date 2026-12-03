# Adventures

Each direct child directory must be an Adventure module with a validated `adventure.json` manifest. Directories without `adventure.json` fail the build instead of becoming placeholder routes.

During Phase 0–2 (puzzle-first reset), active Adventures are paused while the 5 puzzle engines and DOM Lab are verified. The earlier Echo Station prototype is preserved in git branch/tag `archive/pre-reset` and will be rebuilt cleanly around the consolidated engine in Phase 4.

Expected shape for an Adventure package:

```text
adventures/<slug>/
├─ package.json
├─ index.html
├─ vite.config.ts
├─ adventure.json
└─ src/
   ├─ main.tsx
   ├─ scenario.ts
   └─ App.tsx
```

Adventure responsibilities:

- compose `@are/engine` puzzle machines, views, and `AdventureSession` through their focused exports;
- define Scene progression and narrative content;
- select a semantic `AreTheme` and Scenario;
- provide Adventure-specific assets and local renderers only when justified.
