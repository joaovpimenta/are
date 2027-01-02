import type { DialogueLine } from '@are/engine/components/dialogue/DialoguePanel';
import { defaultTheme, type AreTheme } from '@are/engine/theme';

export const echoTheme: AreTheme = {
  ...defaultTheme,
  background: '#081d23', surface: '#113d40', surfaceRaised: '#2c5960',
  accent: '#ffd080', metal: '#d49956', metalDark: '#6c3b26', ink: '#101d25',
};

export const echoScenario = {
  id: 'last-broadcast',
  title: 'Echo Station',
  location: 'Relay 04 · North Atlantic',
  targetBand: 73,
  cipher: [7, 3, 1] as const,
  dialogue: [
    {
      id: 'carrier',
      speaker: 'Operadora Vale',
      text: 'Se alguém ainda escuta: o relé está preso numa portadora fantasma. Traga a banda até setenta e três.',
    },
    {
      id: 'archive',
      speaker: 'Operadora Vale',
      text: 'Quando o ruído cessar, use os três ecos do relatório. Sete. Três. Um. Não confie na luz do corredor.',
    },
  ] satisfies readonly DialogueLine[],
} as const;

export type EchoScene = 'transmission' | 'tuner' | 'cipher' | 'archive';
