import { Miniature } from '../hardware/Exhibit';
import { evidence } from '../hardware/models/evidence';
import { useFeedback } from '../hardware/feedback';
import { book, Icon } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useState } from 'react';
import { advanceDialogue, createDialogueState } from '../../mechanisms/dialogue';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

export type DialogueLine = {
  id: string;
  speaker: string;
  text: string;
};

export type DialogueChoice = {
  id: string;
  label: string;
};

type DialoguePanelProps = {
  lines: readonly DialogueLine[];
  choices?: readonly DialogueChoice[];
  theme: AreTheme;
  resetKey?: number;
  onChoose?: (choice: DialogueChoice) => void;
  onComplete?: () => void;
};

const feed = stylex.keyframes({ from: { transform: 'translateY(-7px)' }, to: { transform: 'translateY(0)' } });
const styles = stylex.create({
  meta: { display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', gap: 12 },
  speaker: { color: 'var(--print-wine)', fontWeight: 800, lineHeight: 1.15, fontSize: 19 },
  tape: { display: 'block', animationName: feed, animationDuration: { default: 'var(--print-speed, 240ms)', '@media (prefers-reduced-motion: reduce)': '0s' } },
  text: { padding: '10px 14px', borderBlockWidth: 1, borderBlockStyle: 'dashed', borderBlockColor: 'var(--print-rule)', backgroundColor: 'var(--print-light)', margin: '4px 0 10px', fontSize: 'clamp(19px, 3vw, 23px)', lineHeight: 1.35, textWrap: 'pretty' },
  controls: { display: 'flex', flexWrap: 'wrap-reverse', gap: 10, justifyContent: 'flex-end' },
  choice: { flexGrow: 1 },
  previous: { marginRight: 'auto' },
});

export function DialoguePanel({ lines, choices = [], theme, resetKey = 0, onChoose, onComplete }: DialoguePanelProps) {
  const sound = useFeedback();
  const [state, setState] = useState(createDialogueState);
  const variables = toObjectThemeStyle(theme);

  useEffect(() => {
    setState(createDialogueState());
  }, [resetKey, lines]);

  if (lines.length === 0) {
    return null;
  }

  const current = lines[Math.min(state.lineIndex, lines.length - 1)];
  const atEnd = state.lineIndex >= lines.length - 1;

  const advance = () => {
    sound(atEnd ? 'stamp' : 'paper', atEnd);
    const next = advanceDialogue(state, lines.length);
    setState(next);
    if (!state.completed && next.completed) onComplete?.();
  };

  return (
    <section {...stylex.props(book.paper, book.note)} style={variables} aria-label="Diálogo">
      <div {...stylex.props(styles.meta)}>
        <Miniature theme={theme} pieces={evidence('operator')} size="portrait" />
        <span {...stylex.props(styles.speaker)}>{current.speaker}</span>
        <span {...stylex.props(book.rubric)}>{state.lineIndex + 1}/{lines.length}</span>
      </div>
      <p {...stylex.props(styles.text)} aria-live="polite" aria-atomic="true"><span key={current.id} {...stylex.props(styles.tape)}>{current.text}</span></p>
      {state.completed ? (
        <strong {...stylex.props(book.stamp, book.success)}>Conversa concluída.</strong>
      ) : (
        <div {...stylex.props(styles.controls)}>
          {state.lineIndex > 0 && <button {...stylex.props(book.bare, styles.previous)} type="button" disabled={state.lineIndex === 0} onClick={() => { sound('paper'); setState((previous) => ({ ...previous, lineIndex: Math.max(0, previous.lineIndex - 1) })); }}>Mensagem anterior</button>}
          {choices.map((choice) => (
            <button
              {...stylex.props(book.plate, styles.choice)}
              key={choice.id}
              type="button"
              onClick={() => { sound('key'); onChoose?.(choice); }}
            >
              {choice.label}
            </button>
          ))}
          <button {...stylex.props(book.plate)} type="button" onClick={advance}>
            {atEnd ? 'Concluir' : 'Continuar'} <Icon name={atEnd ? 'feedback' : 'next'} size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
