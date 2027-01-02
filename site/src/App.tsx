import * as stylex from '@stylexjs/stylex';
import { book, Icon } from '../../engine/src/components/folio/Book';
import { HapticNotice } from '../../engine/src/components/folio/HapticSetting';
import { StationSeal } from '../../engine/src/components/folio/StationSeal';
import { defaultTheme, toObjectThemeStyle } from '../../engine/src/theme';

const styles = stylex.create({
  page: { display: 'grid', placeItems: 'center', alignContent: 'center', paddingBlock: 'clamp(22px, 6vh, 70px)' },
  volume: {
    width: 'min(940px, 100%)', display: 'grid',
    gridTemplateColumns: { default: 'repeat(2, minmax(0, 1fr))', '@media (max-width: 699px)': 'minmax(0, 1fr)' },
    boxShadow: '0 4px 0 var(--print-rule), 0 7px 0 var(--print-paper), 0 12px 0 var(--object-surface), 0 22px 34px #040901a3',
    textAlign: 'center', borderRadius: 5, borderWidth: 5, borderStyle: 'solid', borderColor: 'var(--object-surface)',
  },
  cover: {
    display: 'grid', placeItems: 'center', alignContent: 'center', gap: 12,
    padding: 'clamp(22px, 5vw, 52px)', minHeight: { default: 560, '@media (max-width: 699px)': 0 },
    borderWidth: 4, borderStyle: 'double', borderColor: 'var(--object-metal)', color: 'var(--object-accent)',
    backgroundColor: 'var(--object-surface)', backgroundImage: 'var(--paper-grain), linear-gradient(120deg, #ecffc112, transparent 65%, #0004)',
    backgroundBlendMode: 'soft-light, normal', boxShadow: 'inset 9px 0 13px #0005, inset -9px 0 16px #0005',
  },
  seal: { width: { default: '100%', '@media (max-width: 699px)': 'min(224px, 75%)' } },
  title: { margin: 0, fontSize: 'clamp(56px, 10vw, 96px)', lineHeight: .95, textShadow: '0 2px 0 #522e14, 0 4px 6px #0009' },
  name: { margin: 0, fontSize: 'clamp(14px, 2.8vw, 18px)', letterSpacing: '.12em', textTransform: 'uppercase' },
  directory: { display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 18, padding: 'clamp(20px, 4vw, 46px)' },
  adventure: { display: 'grid', gap: 16, justifyItems: 'center', textDecoration: 'none', color: 'inherit',
    ':hover': { color: 'var(--print-wine)' }, ':focus-visible': { outline: '3px solid var(--print-wine)', outlineOffset: 4 } },
  heading: { fontSize: 'clamp(44px, 7vw, 68px)', color: 'var(--print-wine)' },
  copy: { fontSize: 19, lineHeight: 1.36, maxWidth: '28ch' },
  play: { width: '100%', fontSize: 19, minHeight: 52 },
  lab: { borderTopWidth: 3, borderTopStyle: 'double', borderTopColor: 'var(--print-rule)', marginTop: 6, paddingTop: 16, color: 'var(--print-wine)' },
});

export function App() {
  return <main {...stylex.props(book.desk, styles.page)} style={toObjectThemeStyle(defaultTheme)}>
    <HapticNotice />
    <div {...stylex.props(styles.volume)}>
      <header {...stylex.props(styles.cover)}>
        <h1 {...stylex.props(styles.title)}>ARE</h1>
        <p {...stylex.props(styles.name)}>Adventure Rooms Engine</p>
        <div {...stylex.props(styles.seal)}><StationSeal /></div>
      </header>
      <section {...stylex.props(book.paper, styles.directory)} aria-label="Adventures">
        {__ARE_ADVENTURES__.length === 0 && <p>Nenhuma aventura disponível.</p>}
        {__ARE_ADVENTURES__.map((adventure) => (
          <a {...stylex.props(styles.adventure)} key={adventure.id} href={`./${adventure.id}/`}>
            <strong {...stylex.props(book.script, styles.heading)}>{adventure.title}</strong>
            <span {...stylex.props(styles.copy)}>{adventure.description}</span>
            <span {...stylex.props(book.plate, styles.play)}>Abrir aventura <Icon name="next" /></span>
          </a>
        ))}
        <a {...stylex.props(book.plate, styles.play)} href="./lab/sala/"><Icon name="inventory" />Entrar na sala 3D</a>
        <a {...stylex.props(book.bare, styles.lab)} href="./lab/"><Icon name="book" />Abrir Lab de mecanismos</a>
      </section>
    </div>
  </main>;
}
