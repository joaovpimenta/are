import { Miniature } from '../hardware/Exhibit';
import { evidence } from '../hardware/models/evidence';
import { useFeedback } from '../hardware/feedback';
import { book, Icon } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useId, useState } from 'react';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

type RevealClueProps = {
  title: string;
  teaser: string;
  content: string;
  theme: AreTheme;
  resetKey?: number;
  onReveal?: () => void;
};

export const clueStyles = stylex.create({
  seal: { display: 'grid', justifySelf: 'center', width: 'min(100%, 288px)', gridTemplateColumns: 'minmax(0,1fr)', padding: 0,
    borderWidth: 0, backgroundColor: 'transparent', position: 'relative', cursor: 'pointer', ':focus-visible': { outline: '3px solid var(--print-wine)', outlineOffset: 3 } },
  ribbon: { position: 'absolute', bottom: '5%', justifySelf: 'center' },
  title: { margin: 0, color: 'var(--print-wine)', fontSize: 23, display: 'flex', gap: 10, alignItems: 'center' },
  teaser: { margin: 0, lineHeight: 1.35 },
  content: { paddingBlock: 12, borderBlockWidth: 3, borderBlockStyle: 'double', borderBlockColor: 'var(--print-rule)', color: 'var(--print-wine)', fontWeight: 750, fontSize: 18, margin: 0 },
});

export function RevealClue({ title, teaser, content, theme, resetKey = 0, onReveal }: RevealClueProps) {
  const sound = useFeedback();
  const [revealed, setRevealed] = useState(false);
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const variables = toObjectThemeStyle(theme);

  useEffect(() => {
    setRevealed(false);
    setOpen(false);
  }, [resetKey]);

  const reveal = () => {
    sound(open ? 'paper' : 'stamp', false, revealed ? 'paper' : 'success');
    setOpen(!open);
    if (!revealed) {
      setRevealed(true);
      onReveal?.();
    }
  };

  return (
    <section {...stylex.props(book.paper, book.note)} style={variables} aria-label={title}>
      <h3 {...stylex.props(clueStyles.title)}><Icon name="reveal" />{title}</h3>
      <p {...stylex.props(clueStyles.teaser)}>{teaser}</p>
      <button {...stylex.props(clueStyles.seal)} type="button" onClick={reveal} aria-expanded={open} aria-controls={contentId}>
        <Miniature theme={theme} pieces={evidence(open ? 'lens' : 'seal')} size="full" />
        <span {...stylex.props(book.plate, clueStyles.ribbon)}>{open ? 'Ocultar pista' : revealed ? 'Mostrar pista' : 'Revelar pista'}</span>
      </button>
      <div id={contentId} aria-live="polite">{open && <p {...stylex.props(clueStyles.content)}>{content}</p>}</div>
    </section>
  );
}
