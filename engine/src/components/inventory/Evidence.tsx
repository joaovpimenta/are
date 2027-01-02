import { Study } from '../hardware/Exhibit';
import type { AreTheme } from '../../theme';
import { useFeedback } from '../hardware/feedback';
import * as stylex from '@stylexjs/stylex';
import { useId, useRef, useState } from 'react';
import { book, Icon } from '../folio/Book';
import type { InventoryItem } from './InventoryPanel';

const styles = stylex.create({
  sheet: { width: 'min(460px, calc(100% - 28px))', '::backdrop': { backgroundColor: '#130d09cf' } },
  body: { marginBlock: 12, fontSize: 19, overflowWrap: 'anywhere' },
  action: { justifySelf: 'start', paddingInline: 2, color: 'var(--print-wine)' },
});

export function Evidence({ item, theme }: { item: InventoryItem; theme: AreTheme }) {
  const sound = useFeedback();
  const ref = useRef<HTMLDialogElement>(null);
  const [open,setOpen] = useState(false);
  const title = useId();
  const description = useId();
  if (!item.illustration && !item.icon) return null;
  return <>
    <button {...stylex.props(book.bare, styles.action)} type="button" aria-haspopup="dialog" onClick={() => { sound('paper', false, 'lift'); setOpen(true); ref.current?.showModal(); }}>
      <Icon name="reveal" />Examinar de perto
    </button>
    <dialog ref={ref} onClose={()=>setOpen(false)} {...stylex.props(book.paper, styles.sheet)} aria-labelledby={title} aria-describedby={description}>
      <h3 {...stylex.props(book.title)} id={title}>{item.label}</h3>
      {open && (item.illustration ?? (item.icon && <Study name={item.icon} theme={theme} />))}
      <p {...stylex.props(styles.body)} id={description}>{item.description}</p>
      <form method="dialog"><button {...stylex.props(book.plate)} autoFocus><Icon name="close" size={17} />Voltar ao inventário</button></form>
    </dialog>
  </>;
}
