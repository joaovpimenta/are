import { book } from '@are/engine/components/folio/Book';
import * as stylex from '@stylexjs/stylex';

const styles = stylex.create({
  archive: { width: 'min(100%, 650px)', margin: '8px auto 18px', justifyItems: 'center', gap: 22 },
  message: { maxWidth: '42ch', margin: 0, fontSize: 20, lineHeight: 1.45 },
  signature: { fontSize: 15, letterSpacing: 1.5 },
});

export function SignalArchive() {
  return (
    <article {...stylex.props(book.paper, book.note, styles.archive)} aria-live="polite">
      <span {...stylex.props(book.stamp, book.success)}>Arquivo restaurado</span>
      <h2 {...stylex.props(book.title)}>Você não chegou tarde.</h2>
      <p {...stylex.props(styles.message)}>
        A transmissão não era um pedido de resgate. Era um aviso mantido em repetição por vinte e sete anos.
        O corredor permanece escuro — mas agora a estação sabe que alguém escutou.
      </p>
      <span {...stylex.props(book.rubric, styles.signature)}>VALE / RELAY 04 / CARRIER CLOSED</span>
    </article>
  );
}
