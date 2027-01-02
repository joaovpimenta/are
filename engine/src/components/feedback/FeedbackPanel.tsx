import { Miniature } from '../hardware/Exhibit';
import { evidence } from '../hardware/models/evidence';
import { useFeedback } from '../hardware/feedback';
import { useStroke } from '../hardware/useStroke';
import { book, Icon } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import { useState, type ReactNode } from 'react';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

export type FeedbackStatus = 'idle' | 'success' | 'error';

type FeedbackPanelProps = {
  status: FeedbackStatus;
  title?: string;
  message?: string;
  theme: AreTheme;
  receipt?: ReactNode;
  onReset?: () => void;
};

const styles = stylex.create({
  panel: { justifyItems: 'center', textAlign: 'center' },
  message: { maxWidth: '36ch', margin: 0 },
  seal: { width: '100%', display:'grid', justifyItems:'center', padding:0, gap:2,
    color:'var(--print-wine)', ':active': { backgroundColor:'transparent' } },
  receipt: { borderBlockWidth:3, borderBlockStyle:'double', borderBlockColor:'var(--print-rule)',
    paddingBlock:10, maxWidth:'36ch', width:'100%', textWrap:'pretty' },
});

export function FeedbackPanel({ status, title, message, theme, receipt, onReset }: FeedbackPanelProps) {
  const sound = useFeedback();
  const [issued,setIssued] = useState(false);
  const imprint = status === 'success' ? 'success' : status === 'error' ? 'reject' : 'stamp';
  const stroke = useStroke<boolean>();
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
      {receipt ? <button type="button" {...stylex.props(book.bare, styles.seal)} {...stroke.bind(true)}
        aria-expanded={issued} onClick={() => { sound(issued ? 'paper' : 'stamp', false, issued ? 'paper' : imprint); setIssued(!issued); }}>
        <Miniature theme={theme} size="stamp" pieces={evidence('stamp').map(piece=>({...piece, y:stroke.down ? 11 : 0}))}/>
        {issued ? 'Recolher boletim' : 'Carimbar boletim'}
      </button> : <Miniature theme={theme} pieces={evidence(status === 'success' ? 'seal' : status === 'error' ? 'lens' : 'stamp')} size="stamp" />}
      <p {...stylex.props(book.stamp, status === 'success' && book.success)}><Icon name={status === 'success' ? 'feedback' : status === 'error' ? 'reset' : 'motion'} size={18} /> {label}</p>
      <h3 {...stylex.props(book.title, status === 'success' ? book.success : status === 'error' ? book.error : undefined)}>
        {title ?? fallbackTitle}
      </h3>
      <p {...stylex.props(styles.message)}>{message ?? fallbackMessage}</p>
      {issued && receipt && <div {...stylex.props(styles.receipt)}>{receipt}</div>}
      {onReset ? (
        <button {...stylex.props(book.plate)} type="button" onClick={() => { sound('stamp'); onReset(); }}>
          Resetar objeto
        </button>
      ) : null}
    </section>
  );
}
