export * from './puzzles';
export { advanceDialogue, createDialogueState } from './primitives/dialogue';
export type { DialogueState } from './primitives/dialogue';

export * from './components/puzzles';
export { InventoryPanel } from './components/inventory/InventoryPanel';
export type { InventoryItem } from './components/inventory/InventoryPanel';
export { DialoguePanel } from './components/dialogue/DialoguePanel';
export type { DialogueChoice, DialogueLine } from './components/dialogue/DialoguePanel';
export { RevealClue } from './components/reveal/RevealClue';
export { FeedbackPanel } from './components/feedback/FeedbackPanel';
export type { FeedbackStatus } from './components/feedback/FeedbackPanel';

export { TypedEventEmitter } from './core/events';
export type { EventListener, EventMap, EventSubscription } from './core/events';
export type { ModuleListener, ReadableModule, StatefulModule } from './core/module';
export { prefersReducedMotion } from './core/reducedMotion';
export type { MatchMedia } from './core/reducedMotion';

export {
  COMPASS_DIRECTION_HEADINGS,
  COMPASS_DIRECTIONS,
  compassDirectionForHeading,
  compassHeadingDistance,
  headingFromOrientation,
  isCompassDirection,
  isHeadingAligned,
  normalizeCompassHeading,
} from './input/deviceCompass';
export type { CompassDirection, CompassOrientationSample } from './input/deviceCompass';
export { getNoteFrequency, playNote } from './input/noteAudio';
export { capturePointer, releasePointer } from './input/pointerCapture';

export { createAdventureSession, AdventureSession } from './session/adventureSession';
export type {
  AdventureSessionDefinition,
  AdventureSessionEvent,
  AdventureSessionEvents,
  AdventureSessionSnapshot,
  MechanismResult,
} from './session/adventureSession';
export { useModuleSnapshot } from './session/react';

export {
  amberTheme,
  defaultTheme,
  toLabThemeStyle,
  toObjectThemeStyle,
  toThreeTheme,
} from './theme';
export type { AreTheme, ThreeTheme } from './theme';
