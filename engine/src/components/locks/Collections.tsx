import * as stylex from '@stylexjs/stylex';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  sash: { width: '16%', height: '17.6%', fontSize: '5cqw', fontVariantNumeric: 'lining-nums', color: '#fff2ce' },
  pane: { width: '62%', height: '70%', display: 'grid', placeItems: 'center', boxShadow: 'inset 0 0 0 1px #bb8958',
    backgroundImage: 'linear-gradient(145deg,#303536,#0e1113 80%)', position: 'relative' },
  lit: { backgroundImage: 'linear-gradient(90deg,#cb7526,#fff4ab 40%,#fbd27e 80%,#cc7d31)',
    color: 'var(--print-ink)', boxShadow: '0 0 4cqw #ffa733, inset 0 0 4px #b34b0b' },
  order: { position: 'absolute', right: '-35%', top: '-35%', borderRadius: '50%', width: '6cqw', height: '6cqw',
    fontSize: '4cqw', color: '#ffedc5', backgroundColor: 'var(--print-wine)', boxShadow: '0 0 0 1px #fee' },
  window: { position: 'absolute', inset: '7%', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gridTemplateRows: 'repeat(4,1fr)',
    boxShadow: '0 0 0 1cqw #3b1e0a, 0 0 0 1.6cqw #dbb36a, 0 0 0 2.4cqw #412811, 1px 4px 12px 3cqw #48190988' },
  glass: { position: 'relative', fontSize: '6cqw', color: '#ffe7ae', textShadow: '0 1px 3px #1b0b03', fontVariantNumeric: 'lining-nums',
    backgroundImage: 'linear-gradient(135deg,#b0dad665,#07363180 38%,#12131460),linear-gradient(30deg,#16352c,#286b68 44%,#461e14 46%,#95552b)',
    boxShadow: 'inset 0 0 0 2px #331c0f, inset 0 0 0 3px #b89055' },
  mosaic: { width: '67%', height: '67%', borderRadius: '50% 3% 50% 3%', transform: 'rotate(45deg)', boxShadow: 'inset 0 0 0 2px #47290b, inset 0 0 0 3px #dda96a',
    backgroundImage: 'linear-gradient(115deg,#ffefda70,#63200c39 36%,#17121599)' },
  sun: { transform: 'rotate(135deg)', filter: 'brightness(1.35)', backgroundImage: 'radial-gradient(circle,#fffbd2,#eba340 66%,#a54d15)' },
  number: { position: 'absolute' },
  black: { color: '#381905', textShadow: 'none' },
  sheet: { position: 'absolute', inset: '16% 4% 5% 20%', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gridTemplateRows: 'repeat(5,1fr)' },
  index: { color: 'var(--print-ink)', fontSize: '5.5cqw', fontVariantNumeric: 'lining-nums', boxShadow: 'inset 0 0 0 .5px #763f1a93', position: 'relative' },
  hole: { backgroundImage: 'radial-gradient(#1b0f08 40%, #5f381a 46%, #fff1c3 49%, transparent 52%)', color: '#f9dfa7' },
  heading: { fontSize: '5cqw', fontWeight: 800, whiteSpace: 'nowrap' },
  mixing: { width: '80%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2%', overflow: 'hidden', height: '27%' },
  case: { position: 'absolute', inset: '40% 5% 12%', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gridAutoRows: '1fr' },
  jar: { color: '#f8e8ba', fontSize: 'clamp(12px,3.9cqw,18px)', fontWeight: 600, alignContent: 'center', rowGap: 5 },
  color: (paint: string) => ({ backgroundColor: paint }),
  powder: { width: '13cqw', height: '13cqw', borderRadius: '50%', boxShadow: 'inset 1px 3px 5px #250e068c,0 0 0 1px #241609,0 0 0 3px #dfb363,0 1px 0 5px #47210b,0 6px 6px #000b',
    backgroundImage: 'radial-gradient(ellipse at 27% 28%, #fff9, transparent 21%, #0001 51%, #210e0370 90%)' },
  smear: { width: '16%', aspectRatio: '.9', transform: 'rotate(11deg)', borderRadius: '70% 50% 69% 25%', boxShadow: 'inset 2px 1px 4px #37180350' },
});
export function Windows({ flat, theme, definition, sequence, options, status, onChoose }: FaceProps) {
  const ordered = definition.kind === 'ordered-switches';
  const windows = options.map((item, i) => ({ x: 25.7 + i % 4 * 16.45, y: 24.5 + Math.floor(i / 4) * 17.9,
    shape: 'slot' as const, radius: 5, lit: sequence.includes(item) }));
  return <Surface name="house" theme={theme} flat={flat} parts={windows}>
    {windows.map(({ x,y,lit },i) => <button key={i} type="button" disabled={status === 'solved'} aria-label={options[i]} aria-pressed={lit}
      {...stylex.props(art.control, art.center, art.mark(x,y), s.sash)} onClick={() => onChoose(options[i])}>
      <span {...stylex.props(s.pane, art.fly, lit && s.lit)}>{options[i]}
        {lit && ordered && <span {...stylex.props(s.order)}>{sequence.indexOf(options[i]) + 1}</span>}
      </span>
    </button>)}
  </Surface>;
}

export function Register({ flat, theme, definition, sequence, options, status, onChoose }: FaceProps) {
  const glass = definition.kind === 'grid-4x4';
  return <Surface name={glass ? 'wheels' : 'journal'} flat={flat} theme={theme}>
    {!glass && <strong {...stylex.props(art.center, art.mark(58, 9.5), art.ink, s.heading)}>Cartão de ponto</strong>}
    <div {...stylex.props(glass ? s.window : s.sheet)}>
      {options.map(item => {
        const marked = sequence.includes(item);
        return <button {...stylex.props(art.control, glass ? s.glass : s.index, !glass && marked && s.hole)}
          type="button" key={item} disabled={status === 'solved'} aria-pressed={marked} onClick={() => onChoose(item)}>
          {glass && <span {...stylex.props(s.mosaic, art.fly, marked && s.sun)} />}
          <span {...stylex.props(s.number, glass && marked && s.black)}>{item}</span>
        </button>;
      })}
    </div>
  </Surface>;
}

const paints: Record<string,string> = { vermelho: '#d83525', azul: '#205eaf', verde: '#268351', amarelo: '#f4c334', roxo: '#843e99',
  laranja: '#ed7723', rosa: '#db6397', ciano: '#32bcca', branco: '#f9f4db', preto: '#211f20' };
export function Palette({ flat, theme, sequence, options, status, onChoose }: FaceProps) {
  const color = (name: string) => s.color(paints[name.toLocaleLowerCase('pt-BR')] ?? theme.metal);
  return <Surface name="tray" theme={theme} flat={flat} parts={options.map((name, i) => ({
    x: 14 + i % 5 * 18, y: 48.6 + Math.floor(i / 5) * 24, radius: 7.6, shape: 'key', lit: sequence.includes(name) }))}>
    <div {...stylex.props(art.center, art.mark(50, 21), art.ink, s.mixing)}>
      {!sequence.length && <span {...stylex.props(s.heading)}>Amostra de tintas</span>}
      {sequence.slice(-7).map((name, i) => <span key={i} aria-label={name} {...stylex.props(s.smear, color(name))} />)}
    </div>
    <div {...stylex.props(s.case)}>{options.map(name => <button key={name} type="button" disabled={status === 'solved'}
      {...stylex.props(art.control, s.jar)} onClick={() => onChoose(name)}>
      <span {...stylex.props(s.powder, color(name))} />{name}
    </button>)}</div>
  </Surface>;
}
