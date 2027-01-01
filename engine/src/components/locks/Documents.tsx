import * as stylex from '@stylexjs/stylex';
import { useRef, type KeyboardEvent } from 'react';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import { useStroke } from '../hardware/useStroke';
import { carriageOffset, eraseAt, pitch, rows, telegraph, typewriter } from '../hardware/models/typewriter';
import { survey } from '../hardware/models/navigation';
import { capturePointer } from '../../input/pointerCapture';
import { catches } from '../hardware/models/fittings';
import { Fasteners } from './Fasteners';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  field: { width: '50%', height: '14%', fontSize: 'max(16px,6cqw)', fontWeight: 700, fontFamily: 'Alegreya, Georgia, serif',
    textAlign: 'center', backgroundColor: 'transparent', borderWidth: 0, borderBottomWidth: 1, borderBottomStyle: 'dashed',
    borderBottomColor: 'var(--print-rule)', pointerEvents: 'auto', padding: 0, color: 'var(--print-ink)',
    ':focus-visible': { outline: '2px solid var(--print-wine)' } },
  form: { width: '76%', height: '12%', textAlign: 'left' },
  caption: { fontSize: '4.8cqw', fontWeight: 800, letterSpacing: '.05em', width: '76%' },
  hammer: { width: '35%', height: '21%', fontSize: '4.4cqw', color: 'var(--object-text)', paddingLeft: '10%' },
  erase: { borderRadius: '50%', width: '17%', height: '17%', fontSize: '8cqw', color: 'var(--print-ink)' },
  preview: { fontSize: '7cqw', textTransform: 'uppercase', color: 'var(--print-wine)', fontWeight: 800 },
  key: { touchAction: 'none', width: '8.87%', height: '9.32%', minWidth: 0, minHeight: 0, borderRadius: '50%',
    color: 'var(--print-ink)', textTransform: 'uppercase', fontSize: '4.84cqw', fontWeight: 800, fontVariantNumeric: 'lining-nums',
    ':focus-visible': { outlineColor: 'var(--print-wine)', outlineOffset: -1 } },
  return: { width: '15.6%', height: '15%' },
  light: { color: 'var(--object-text)' },
  space: { width: '54%', height: '8%', minHeight: 0, color: 'var(--print-paper)', fontSize: '3.86cqw', letterSpacing: '.15em' },
  plan: { width: '88%', height: '65%', cursor: 'crosshair', position: 'absolute', left: '6%', top: '15%' },
  reading: { color: 'var(--print-ink)', textAlign: 'center', fontSize: '4.8cqw', width: '76%', fontWeight: 800, fontVariantNumeric: 'lining-nums' },
  action: { fontSize: '4.7cqw', color: 'var(--print-ink)', width: '42%' },
  simulation: { fontSize: '4.46cqw', whiteSpace: 'nowrap', color: 'var(--print-wine)', width: '62%', minHeight: 0, height: '11%' },
});

export function Correspondence({ definition, flat, theme, text, secondaryText, status, onTextChange, onSecondaryTextChange, onSubmit, onClear }: FaceProps) {
  const stroke = useStroke<string>();
  const held = useRef<string | null>(null);
  const login = definition.kind === 'login';
  const disabled = status === 'solved';
  const second = useRef<HTMLInputElement>(null);
  const validate = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.repeat || e.nativeEvent.isComposing) return;
    if (login && e.currentTarget !== second.current) second.current?.focus();
    else onSubmit();
  };
  const shift = carriageOffset(text.length,disabled || stroke.down==='return');
  const paper = <input {...stylex.props(art.center, s.field, login && s.form, art.mark(login ? 50 : 49.5+shift, login ? 28 : 14))}
    aria-label={login ? 'Identificador' : 'Senha'} autoComplete="off" spellCheck={false} disabled={disabled}
    placeholder={login ? '' : 'Senha'} value={text} onChange={e => onTextChange(e.currentTarget.value)}
    onKeyDown={validate} />;
  if (login) return <Surface pieces={telegraph(disabled || stroke.down === 'send')} theme={theme} flat={flat}>
    <span {...stylex.props(art.ink, art.center, art.mark(50,16.2), s.caption)}>De · Identificador</span>
    {paper}
    <span {...stylex.props(art.ink, art.center, art.mark(50,42), s.caption)}>Código · Senha</span>
    <input ref={second} {...stylex.props(art.center, art.mark(50,52), s.field, s.form)} type="password"
      aria-label="Senha" autoComplete="off" value={secondaryText} disabled={disabled} onChange={e => onSecondaryTextChange(e.currentTarget.value)} onKeyDown={validate} />
    <button type="button" aria-label="Limpar" disabled={disabled} {...stylex.props(art.control,art.center,art.mark(22,78),s.erase)} onClick={onClear}>↶</button>
    <button type="button" aria-label="Validar" aria-description="Transmitir" disabled={disabled} onClick={onSubmit} {...stroke.bind('send')}
      {...stylex.props(art.control, art.center, art.mark(73.6,79), s.hammer)}>{disabled ? '✓' : 'SOS'}</button>
  </Surface>;
  return <Surface pieces={typewriter(text.length,stroke.down,disabled)} theme={theme} flat={flat}>
    {paper}
    <button type="button" {...stylex.props(art.control, art.center, art.mark(9+carriageOffset(text.length,false),15), s.return)}
      aria-label="Validar" title="Retornar o carro e conferir" disabled={disabled} {...stroke.bind('return')} onClick={onSubmit} />
    <button type="button" {...stylex.props(art.control,art.center,art.mark(eraseAt.x-.3,eraseAt.y+.46),s.key,s.light)}
      aria-label="Apagar letra" disabled={disabled} {...stroke.bind('erase')} onClick={() => onTextChange(text.slice(0,-1))}>⌫</button>
    {stroke.down?.length === 1 && <span aria-hidden="true" {...stylex.props(art.center, art.mark(86,14),s.preview)}>{stroke.down}</span>}
    {rows.map(row => Array.from(row.letters,(letter,i) => <button type="button" key={letter}
      {...stylex.props(art.control, art.center, s.key, art.mark(row.x+i*pitch,row.y))}
      data-letter={letter} aria-label={'Tecla ' + letter} disabled={disabled}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        capturePointer(event.currentTarget,event.pointerId);
        held.current = letter;
        stroke.press(letter);
      }}
      onPointerMove={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const over = document.elementFromPoint(event.clientX,event.clientY)?.getAttribute('data-letter') ?? null;
        if (held.current === over) return;
        held.current = over;
        if (over) stroke.press(over); else stroke.release();
      }}
      onPointerUp={event => {
        if (event.isPrimary && held.current) onTextChange(text+held.current);
        held.current = null;
        stroke.release();
      }}
      onLostPointerCapture={stroke.release}
      onPointerCancel={() => { held.current = null; stroke.release(); }}
      onClick={event => { if (!event.detail) { stroke.press(letter); stroke.release(); onTextChange(text+letter); } }}>{letter}</button>))}
    <button type="button" aria-label="Espaço" disabled={disabled} onClick={() => onTextChange(text+' ')} {...stroke.bind(' ')}
      {...stylex.props(art.control, art.center, art.mark(50,86), s.space)}>Espaço</button>
  </Surface>;
}

export function Survey(props: FaceProps) {
  const { definition, flat, theme, status, coordinates, onReadDeviceLocation, onSelectTestLocation, onVirtualPoint } = props;
  const disabled = status === 'solved';
  const virtual = definition.kind === 'virtual-geolocation';
  const [lat, lon] = coordinates.split(',').map(Number);
  const x = coordinates && definition.location ? 50 + (lon - definition.location.longitude) * 2500 : 50;
  const y = coordinates && definition.location ? 50 - (lat - definition.location.latitude) * 2500 : 50;
  const arrows: Record<string, number[]> = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowDown: [0,1], ArrowUp: [0,-1] };
  const limit = (v: number) => Math.max(0, Math.min(1, v / 100));
  return <Surface pieces={[...survey(virtual,!!coordinates,6+.88*x,15+.65*y),...catches(disabled)]} theme={theme} flat={flat}>
    {virtual ? <button type="button" aria-label="Selecionar ponto no mapa virtual" disabled={disabled}
      {...stylex.props(art.control, s.plan)}
      onKeyDown={e => {
        if (!arrows[e.key]) return;
        e.preventDefault();
        const [dx,dy] = arrows[e.key];
        onVirtualPoint(limit(x+dx),limit(y+dy));
      }}
      onClick={e => {
        if (!e.detail) return onVirtualPoint(limit(x),limit(y));
        const box = e.currentTarget.getBoundingClientRect();
        onVirtualPoint((e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height);
      }} /> : <button type="button" disabled={disabled} aria-label="Usar localização do dispositivo" onClick={onReadDeviceLocation}
      {...stylex.props(art.control, art.center, art.mark(50,47), s.action)}>Medir posição</button>}
    <span {...stylex.props(art.center, art.mark(50,virtual ? 10.7 : 68.65), s.reading)}>
      {coordinates ? lat.toFixed(5) + ' · ' + lon.toFixed(5) : virtual ? 'Marque o destino' : 'Observação de campo'}
    </span>
    {!virtual && definition.allowLocationSimulation && <button type="button" disabled={disabled} onClick={onSelectTestLocation}
      {...stylex.props(art.control, art.center, art.mark(50,76.1), s.simulation)}>Simular posição de teste</button>}
    <Fasteners {...props} verb="Fixar posição" />
  </Surface>;
}
