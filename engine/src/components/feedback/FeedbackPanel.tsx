import { Picture } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import { book, Icon } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

export type FeedbackStatus = 'idle' | 'success' | 'error';

type FeedbackPanelProps = {
  status: FeedbackStatus;
  title?: string;
  message?: string;
  theme: AreTheme;
  onReset?: () => void;
};

const styles = stylex.create({
  panel: { justifyItems: 'center', textAlign: 'center' },
  message: { maxWidth: '36ch', margin: 0 },
});

export function FeedbackPanel({ status, title, message, theme, onReset }: FeedbackPanelProps) {
  const sound = useFeedback();
  const variables = toObjectThemeStyle(theme);
  const label = status === 'success' ? 'sucesso' : status === 'error' ? 'erro' : 'aguardando';
  const fallbackTitle = status === 'success' ? 'Mecanismo desbloqueado' : status === 'error' ? 'Sinal rejeitado' : 'Aguardando ação';
  const fallbackMessage = status === 'success' ? 'A resposta foi confirmada pelo sistema.' : status === 'error' ? 'A configuração ainda não corresponde ao padrão.' : 'Interaja com um objeto para receber feedback.';

  return (
    <section
      {...stylex.props(book.paper, book.note, styles.panel)}
      style={variables}
      aria-live="polite"
      aria-atomic="true"
    >
      <Picture name={status === 'success' ? 'seal' : status === 'error' ? 'lens' : 'stamp'} size="stamp" />
      <p {...stylex.props(book.stamp, status === 'success' && book.success)}><Icon name={status === 'success' ? 'feedback' : status === 'error' ? 'reset' : 'motion'} size={18} /> {label}</p>
      <h3 {...stylex.props(book.title, status === 'success' ? book.success : status === 'error' ? book.error : undefined)}>
        {title ?? fallbackTitle}
      </h3>
      <p {...stylex.props(styles.message)}>{message ?? fallbackMessage}</p>
      {onReset ? (
        <button {...stylex.props(book.plate)} type="button" onClick={() => { sound('stamp'); onReset(); }}>
          Resetar objeto
        </button>
      ) : null}
    </section>
  );
}
