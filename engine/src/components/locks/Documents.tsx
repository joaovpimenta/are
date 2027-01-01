import * as stylex from '@stylexjs/stylex';
import { useRef, useState, type KeyboardEvent } from 'react';
import { art } from '../hardware/Art';
import { Surface } from '../hardware/Apparatus';
import type { FaceProps } from './LockObject3D';

const s = stylex.create({
  field: { width: '50%', height: '16%', fontSize: 'max(16px,6cqw)', fontWeight: 700, fontFamily: 'monospace',
    textAlign: 'center', backgroundColor: 'transparent', borderWidth: 0, borderBottomWidth: 1, borderBottomStyle: 'dashed',
    borderBottomColor: 'var(--print-rule)', pointerEvents: 'auto', padding: 0, color: 'var(--print-ink)',
    ':focus-visible': { outline: '2px solid var(--print-wine)' } },
  form: { width: '76%', height: '14%', textAlign: 'left' },
  caption: { fontSize: '4.8cqw', fontWeight: 800, letterSpacing: '.05em', width: '76%' },
  brass: { padding: '1% 4%', borderRadius: 6, fontSize: '5cqw' },
  return: { borderRadius: '50%', width: '16%', height: '16%', fontSize: '8cqw', ':active': { marginTop: '2%' } },
  loupe: { display: 'grid', placeItems: 'center', width: '16%', aspectRatio: '1', fontSize: '10cqw', textTransform: 'uppercase',
    zIndex: 1, borderRadius: '50%', pointerEvents: 'none' },
  key: { touchAction: 'none', width: '7%', height: '6.3%', minWidth: 0, minHeight: 0, borderRadius: '50%',
    ':active': { backgroundColor: '#65161377', boxShadow: '0 0 0 3px #ffe4a0' } },
  space: { width: '55%', height: '8%', minHeight: 0, borderRadius: 4, color: 'var(--print-paper)', fontSize: '4cqw',
    ':active': { boxShadow: 'inset 0 -3px 0 #d4984a' } },
  lock: { backgroundImage: 'linear-gradient(#326457,#102525)', color: '#fff4cd' },
  mark: { width: '8%', aspectRatio: '1', boxShadow: '0 0 0 2px #67201b, 0 0 0 4px #ffefc7aa',
    backgroundImage: 'radial-gradient(#7b1e16 20%,transparent 25%)', borderRadius: '50%' },
  set: { backgroundImage: 'radial-gradient(circle at 33% 22%,#fff9d1,#c43816 20%,#440905 69%)', boxShadow: '1px 5px 6px #150703a1' },
  plan: { width: '100%', height: '100%', cursor: 'crosshair', position: 'absolute', inset: 0 },
  reading: { backgroundColor: 'var(--print-light)', color: 'var(--print-ink)', textAlign: 'center', fontSize: '4.5cqw',
    minWidth: '72%', padding: '1.5%', borderRadius: 4, boxShadow: '0 1px 4px #24150680', fontVariantNumeric: 'lining-nums' },
  simulation: { paddingInline: '4%', fontSize: 'max(14px, 4.6cqw)', whiteSpace: 'nowrap', backgroundColor: 'var(--print-light)',
    color: 'var(--print-wine)', borderRadius: 3, boxShadow: '0 1px 5px #13090588' },
});

const rows = [
  { letters: '1234567890', x: 22.5, y: 56.7, step: 6.8 },
  { letters: 'abcdefghij', x: 20.3, y: 63.6, step: 7.2 },
  { letters: 'klmnopqrst', x: 22.9, y: 69.9, step: 7.1 },
  { letters: 'uvwxyz', x: 32.4, y: 76.2, step: 7.6 },
];
export function Correspondence({ definition, flat, theme, text, secondaryText, status, onTextChange, onSecondaryTextChange, onSubmit, onClear }: FaceProps) {
  const [type, setType] = useState<{ letter: string; x: number; y: number } | null>(null);
  const login = definition.kind === 'login';
  const disabled = status === 'solved';
  const second = useRef<HTMLInputElement>(null);
  const validate = (e: KeyboardEvent) => { if (e.key === 'Enter') onSubmit(); };
  const paper = <input {...stylex.props(art.center, s.field, login && s.form, art.mark(login ? 50 : 54, login ? 27 : 12))}
    aria-label={login ? 'Identificador' : 'Senha'} autoComplete="off" spellCheck={false} disabled={disabled}
    placeholder={login ? '' : 'Senha'} value={text} onChange={e => onTextChange(e.currentTarget.value)}
    onKeyDown={e => { if (login && e.key === 'Enter') second.current?.focus(); else validate(e); }} />;
  if (login) return <Surface name="telegram" theme={theme} flat={flat} parts={[{ x: 82, y: 73, radius: 4, shape: 'pin', lit: disabled }]}>
    <span {...stylex.props(art.ink, art.center, art.mark(50, 16), s.caption)}>De · Identificador</span>
    {paper}
    <span {...stylex.props(art.ink, art.center, art.mark(50, 42), s.caption)}>Código · Senha</span>
    <input ref={second} {...stylex.props(art.center, art.mark(50, 53), s.field, s.form)} type="password"
      aria-label="Senha" autoComplete="off" value={secondaryText} disabled={disabled} onChange={e => onSecondaryTextChange(e.currentTarget.value)} onKeyDown={validate} />
    <button type="button" aria-label="Limpar" disabled={disabled} {...stylex.props(art.control, art.raised, art.center, art.mark(18, 82), s.return)} onClick={onClear}>↶</button>
    <button type="button" aria-label="Validar" aria-description="Transmitir" disabled={disabled} onClick={onSubmit}
      {...stylex.props(art.control, art.raised, art.center, art.mark(74, 80), s.brass, disabled && s.lock)}>{disabled ? 'Enviado' : 'Transmitir'}</button>
  </Surface>;
  return <Surface name="writer" theme={theme} flat={flat} parts={[{ x: 4.5, y: 40, radius: 2.4, shape: 'pin', lit: disabled }]}>
    {paper}
    <button type="button" {...stylex.props(art.control, art.raised, art.center, art.mark(10, 34), s.return, disabled && s.lock)}
      aria-label="Validar" title="Confirmar a palavra" disabled={disabled} onClick={onSubmit}>{disabled ? '✓' : '↵'}</button>
    <button type="button" {...stylex.props(art.control, art.raised, art.center, art.mark(90, 34), s.return)}
      aria-label="Apagar letra" disabled={disabled} onClick={() => onTextChange(text.slice(0, -1))}>⌫</button>
    {type && <span aria-hidden="true" {...stylex.props(art.raised, art.center, art.mark(Math.min(91, type.x), type.y - 15), s.loupe)}>{type.letter}</span>}
    {rows.map(row => Array.from(row.letters, (letter, i) => <button type="button" key={letter}
      {...stylex.props(art.control, art.center, s.key, art.mark(row.x + i * row.step, row.y))}
      data-letter={letter} aria-label={'Tecla ' + letter} disabled={disabled}
      onPointerDown={event => {
        if (!event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setType({ letter, x: row.x + i * row.step, y: row.y });
      }}
      onPointerMove={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const over = document.elementFromPoint(event.clientX, event.clientY)?.getAttribute('data-letter');
        const target = over && rows.find(r => r.letters.includes(over));
        setType(target ? { letter: over, x: target.x + target.letters.indexOf(over) * target.step, y: target.y } : null);
      }}
      onPointerUp={event => {
        if (event.isPrimary && type) onTextChange(text + type.letter);
        setType(null);
      }}
      onLostPointerCapture={() => setType(null)} onPointerCancel={() => setType(null)}
      onClick={event => { if (event.detail === 0) onTextChange(text + letter); }} />))}
    <button type="button" aria-label="Espaço" disabled={disabled} onClick={() => onTextChange(text + ' ')}
      {...stylex.props(art.control, art.center, art.mark(52, 85), s.space)}>Espaço</button>
  </Surface>;
}

export function Survey({ definition, flat, theme, status, coordinates, onReadDeviceLocation, onSelectTestLocation, onVirtualPoint }: FaceProps) {
  const disabled = status === 'solved';
  const virtual = definition.kind === 'virtual-geolocation';
  const [lat, lon] = coordinates.split(',').map(Number);
  const x = coordinates && definition.location ? 50 + (lon - definition.location.longitude) * 2500 : 50;
  const y = coordinates && definition.location ? 50 - (lat - definition.location.latitude) * 2500 : 50;
  const arrows: Record<string, number[]> = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowDown: [0,1], ArrowUp: [0,-1] };
  const limit = (v: number) => Math.max(0, Math.min(1, v / 100));
  return <Surface name={virtual ? 'city' : 'sextant'} theme={theme} flat={flat} parts={virtual && coordinates ? [{ x, y, radius: 4.5, shape: 'pin' }] : []}>
    {virtual ? <button type="button" aria-label="Selecionar ponto no mapa virtual" disabled={disabled}
      {...stylex.props(art.control, s.plan)}
      onKeyDown={e => {
        if (!arrows[e.key]) return;
        e.preventDefault();
        const [dx,dy] = arrows[e.key];
        onVirtualPoint(limit(x + dx), limit(y + dy));
      }}
      onClick={e => {
        if (!e.detail) return onVirtualPoint(limit(x), limit(y));
        const box = e.currentTarget.getBoundingClientRect();
        onVirtualPoint((e.clientX - box.x) / box.width, (e.clientY - box.y) / box.height);
      }}>
      <span {...stylex.props(art.center, art.mark(x, y), s.mark, !!coordinates && s.set)} />
    </button> : <button type="button" disabled={disabled} aria-label="Usar localização do dispositivo" onClick={onReadDeviceLocation}
      {...stylex.props(art.control, art.center, art.raised, art.mark(50, 65), s.brass)}>Medir posição</button>}
    <span {...stylex.props(art.center, art.mark(50, 10), s.reading)}>
      {coordinates ? lat.toFixed(5) + ' · ' + lon.toFixed(5) : virtual ? 'Marque o destino' : 'Observação de campo'}
    </span>
    {!virtual && definition.allowLocationSimulation && <button type="button" disabled={disabled} onClick={onSelectTestLocation}
      {...stylex.props(art.control, art.center, art.mark(50, 88), s.simulation)}>Simular posição de teste</button>}
  </Surface>;
}
