import * as stylex from '@stylexjs/stylex';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import { cell, inn, paintAt, paints, register, room } from '../hardware/models/collections';
import { catches } from '../hardware/models/fittings';
import { Fasteners } from './Fasteners';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  item: { fontVariantNumeric: 'lining-nums', fontSize: '5.5cqw', fontWeight: 800, color: 'var(--print-light)',
    textShadow: '0 1px 1px #211409', width: '17%', height: '17%', minHeight: 0, minWidth: 0 },
  room: { paddingTop: '2.52%', fontSize: '5.31cqw' },
  ink: { color: 'var(--print-ink)', textShadow: 'none' },
  order: { position: 'absolute', top: '2%', right: '1%', display:'grid', placeItems:'center',
    width:'5.4cqw', height:'5.4cqw', borderRadius:'50%', color:'var(--print-light)', backgroundColor:'var(--print-wine)',
    boxShadow:'0 1px 2px #1c110680', fontSize:'4.1cqw', textShadow:'none' },
  punch: { width: '15.2%', height: '14%' },
  heading: { fontSize: '5.1cqw', fontWeight: 800, width: '65%', textAlign: 'center' },
  jar: { width: '17.42%', height: '22.43%', fontSize: '4.02cqw', lineHeight: 1, color: 'var(--print-light)',
    placeItems: 'end center', letterSpacing: '-.015em', textShadow: '0 1px 2px #241307' },
});

export function Windows(props: FaceProps) {
  const { flat, theme, definition, sequence, options, status, onChoose, reducedMotion } = props;
  const ordered = definition.kind === 'ordered-switches';
  const lit = options.map(item => sequence.includes(item));
  return <Surface flat={flat} theme={theme} reducedMotion={reducedMotion} pieces={[...inn(lit,ordered),...catches(status==='solved',true)]}>
    {options.map((item,i) => {
      const {x,y} = room(i);
      return <button key={i} type="button" disabled={status==='solved'} aria-label={item} aria-pressed={lit[i]}
        {...stylex.props(art.control, art.center, art.mark(x,y+.2), s.item,s.room,lit[i] && s.ink)} onClick={() => onChoose(item)}>
        {item}{lit[i] && ordered && <span {...stylex.props(s.order)}>{sequence.indexOf(item)+1}</span>}
      </button>;
    })}
    <Fasteners {...props} verb="Tocar o sino" withBell />
  </Surface>;
}

export function Register(props: FaceProps) {
  const { flat, theme, definition, sequence, options, status, onChoose, reducedMotion } = props;
  const glass = definition.kind === 'grid-4x4';
  const selected = options.map(item => sequence.includes(item));
  return <Surface flat={flat} theme={theme} reducedMotion={reducedMotion} pieces={[...register(glass,selected),...catches(status==='solved')]}>
    {!glass && <strong {...stylex.props(art.center, art.mark(50,6.76), art.ink, s.heading)}>Cartão de ponto</strong>}
    {options.map((item,i) => {
      const {x,y} = cell(glass,i);
      return <button key={item} type="button" disabled={status==='solved'} aria-pressed={selected[i]} onClick={() => onChoose(item)}
        {...stylex.props(art.control,art.center,art.mark(x,y),s.item,!glass && s.punch,glass === selected[i] && s.ink)}>
        {item}
      </button>;
    })}
    <Fasteners {...props} verb={glass ? 'Abrir a janela' : 'Carimbar'} />
  </Surface>;
}

export function Palette(props: FaceProps) {
  const { flat, theme, sequence, options, status, onChoose } = props;
  return <Surface flat={flat} theme={theme} pieces={[...paints(options,sequence),...catches(status==='solved')]}>
    {!sequence.length && <span {...stylex.props(art.center,art.mark(50,16),art.ink,s.heading)}>Amostra de tintas</span>}
    {options.map((name,i) => {
      const {x,y}=paintAt(i);
      return <button key={name} type="button" disabled={status==='solved'} onClick={() => onChoose(name)}
        {...stylex.props(art.control,art.center,art.mark(x,y+3.23),s.jar)}>{name}</button>;
    })}
    <Fasteners {...props} verb="Lacrar" />
  </Surface>;
}
