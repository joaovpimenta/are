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
  title: { margin: 0, color: 'var(--print-wine)', fontSize: 23, display: 'flex', gap: 10, alignItems: 'center' },
  teaser: { margin: 0, lineHeight: 1.35 },
  content: { paddingBlock: 12, borderBlockWidth: 3, borderBlockStyle: 'double', borderBlockColor: 'var(--print-rule)', color: 'var(--print-wine)', fontWeight: 750, fontSize: 18, margin: 0 },
});

export function RevealClue({ title, teaser, content, theme, resetKey = 0, onReveal }: RevealClueProps) {
  const [revealed, setRevealed] = useState(false);
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const variables = toObjectThemeStyle(theme);

  useEffect(() => {
    setRevealed(false);
    setOpen(false);
  }, [resetKey]);

  const reveal = () => {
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
      <button {...stylex.props(book.plate)} type="button" onClick={reveal} aria-expanded={open} aria-controls={contentId}>
        {open ? 'Ocultar pista' : revealed ? 'Mostrar pista' : 'Revelar pista'}
      </button>
      <div id={contentId} aria-live="polite">{open && <p {...stylex.props(clueStyles.content)}>{content}</p>}</div>
    </section>
  );
}
