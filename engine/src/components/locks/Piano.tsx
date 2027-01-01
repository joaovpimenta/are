import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { octave, pianoSound } from './pianoSound';
import type { LockVisualStatus } from './LockObject3D';

const cabinet = new URL('./piano.webp', import.meta.url).href;

const styles = stylex.create({
  cabinet: {
    position: 'relative', width: '100%', aspectRatio: '3 / 2', isolation: 'isolate', containerType: 'inline-size',
    userSelect: 'none', borderRadius: 6, overflow: 'hidden',
  },
  wood: { position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' },
  manuscript: {
    position: 'absolute', insetInlineStart: '30.4%', top: '14.8%', width: '39.2%', height: '26%',
    borderWidth: 0, padding: 0, backgroundColor: 'transparent', cursor: 'pointer', display: 'grid',
    alignContent: 'center', justifyItems: 'center', color: 'var(--print-ink)', fontFamily: 'Alegreya, Georgia, serif',
    ':disabled': { cursor: 'default' },
    ':focus-visible': { outline: '3px solid var(--print-wine)', outlineOffset: -3 },
  },
  inscription: { fontFamily: 'Alex Brush, cursive', fontSize: '6.2cqw', lineHeight: 1.1, fontWeight: 400 },
  staves: { display: 'block', width: '89%', height: 'auto' },
  transcription: {
    fontSize: 'clamp(12px, 3.95cqw, 24px)', lineHeight: 1.16, fontWeight: 750, whiteSpace: 'nowrap',
    wordSpacing: '0.2em', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  error: { color: 'var(--print-wine)' },
  solved: { color: 'var(--print-success)' },
  bed: { position: 'absolute', insetInline: '4.3%', top: '53.25%', bottom: '5.9%', isolation: 'isolate' },
  key: {
    position: 'absolute', top: 0, height: '100%', padding: 0, margin: 0, borderWidth: 0, backgroundColor: 'transparent',
    display: 'grid', justifyItems: 'center', alignItems: 'end', color: 'var(--print-ink)', cursor: 'pointer',
    touchAction: 'none', fontFamily: 'Alegreya, Georgia, serif', fontSize: 'clamp(13px, 4.35cqw, 24px)', fontWeight: 700,
    WebkitTapHighlightColor: 'transparent', ':disabled': { cursor: 'default' },
    ':focus-visible': { outline: '3px solid var(--print-wine)', outlineOffset: -4 },
  },
  place: (left: number, width: number) => ({ insetInlineStart: left + '%', width: width + '%' }),
  accidental: {
    zIndex: 2, height: '61%', minWidth: 24, transform: 'translateX(-50%)',
    ':focus-visible': { outlineColor: 'var(--object-accent)' },
  },
  ivory: {
    position: 'absolute', inset: '0 1% 1.3%', borderRadius: '0 0 6% 6% / 0 0 3% 3%',
    backgroundImage: 'linear-gradient(to bottom, #998264, #ebddc2 8%, #fff9e9 64%, #fff2d5 94%, #c2a57c 96%, #856c4c)',
    boxShadow: 'inset 1px 0 2px #fff8, inset -1px -1px 2px #38180777', pointerEvents: 'none',
  },
  ebony: {
    inset: '0 5% 0', borderRadius: '0 0 9% 9%',
    backgroundImage: 'linear-gradient(to bottom, #191513 0%, #382f27 7%, #16130f 80%, #55483c 85%, #100e0c 88%, #090807)',
    boxShadow: 'inset 2px 0 2px #fff3, inset -2px -1px 2px #000a, 1px 3px 4px #26130180',
  },
  glaze: {
    backgroundImage: 'linear-gradient(to bottom, #4b220b88, #603e1512 15%, #fff7de80 62%, #fff8dc59 91%, #ffeabc99 94%, #8f693e66 96%, #41200899)',
  },
  // Keep the ivory highlights and key seams below the raised black keys.
  notches: (left: number, right: number) => ({
    clipPath: `polygon(${left}% 0, ${right}% 0, ${right}% 60%, 100% 60%, 100% 100%, 0 100%, 0 60%, ${left}% 60%)`,
  }),
  polish: {
    backgroundImage: 'linear-gradient(to bottom, #0d0906, #45362a78 11%, #100b07aa 75%, #715e4790 83%, #0a0704cc 89%)',
  },
  moving: {
    transformOrigin: '50% 0',
    transition: { default: 'transform 85ms ease-out', '@media (prefers-reduced-motion: reduce)': 'none' },
  },
  sunk: { transform: { default: 'scaleY(0.949)', '@media (prefers-reduced-motion: reduce)': 'none' } },
  pressed: { filter: 'brightness(.78) sepia(.22)' },
  pressedBlack: { filter: 'brightness(1.85)' },
  name: { position: 'relative', marginBottom: '31%', lineHeight: 1, pointerEvents: 'none' },
  hammer: { color: 'var(--print-wine)', fontWeight: 900 },
});

export type PianoKey = { note: string; x: number; black: boolean };
export type Keybed = { keys: PianoKey[]; down: ReadonlySet<string> };

export function pianoKeys(options: readonly string[]): PianoKey[] {
  const naturals = octave.filter(note => !note.includes('♯'));
  const notes = naturals.every((note, i) => options[i] === note) && options.length === naturals.length ? octave : options;
  const whites = notes.filter(note => !note.includes('♯')).length;
  let column = 0;
  return notes.map(note => {
    const black = whites > 0 && note.includes('♯');
    const x = (black ? column : column++ + 0.5) / (whites || notes.length);
    return { note, x, black };
  });
}

function Score({ sequence }: { sequence: readonly string[] }) {
  const notes = sequence.slice(-4);
  return <svg {...stylex.props(styles.staves)} viewBox="0 0 200 51" aria-hidden="true">
    {[6, 14, 22, 30, 38].map(y => <path key={y} d={`M2 ${y}h196`} stroke="currentColor" strokeWidth="1.5" />)}
    {notes.map((note, i) => {
      const pitch = octave.filter(n => !n.includes('♯')).indexOf(note.replace('♯', ''));
      return <g key={i} transform={`translate(${29 + i * 48} ${46 - Math.max(pitch, 0) * 4})`} fill="currentColor">
        {pitch === 0 && <path d="M-11 0h22" stroke="currentColor" strokeWidth="1.5" />}
        <ellipse rx="6" ry="4" transform="rotate(-22)" />
        <path d="M5 -1v-20" stroke="currentColor" strokeWidth="2" />
        {note.includes('♯') && <path d="M-17 -8l-1 16m6-17 -1 16m-8 -9 12 -3m-12 9 12 -3" stroke="currentColor" strokeWidth="1.8" />}
      </g>;
    })}
  </svg>;
}

type PianoProps = {
  sequence: readonly string[];
  status: LockVisualStatus;
  options: readonly string[];
  onChoose: (note: string) => void;
  onClear: () => void;
  reducedMotion?: boolean;
  renderDepth?: (keys: Keybed) => ReactNode;
};

export function Piano({ sequence, status, options, onChoose, onClear, reducedMotion, renderDepth }: PianoProps) {
  const [sound] = useState(pianoSound);
  const [down, setDown] = useState(() => new Set<string>());
  const held = useRef(new Set<string>());
  const timers = useRef(new Map<string, number>());
  const pointers = useRef(new Map<number, string>());
  const keys = pianoKeys(options);
  const unit = 100 / keys.filter(key => !key.black).length;
  const solved = status === 'solved';
  useEffect(() => {
    if (solved) {
      pointers.current.clear();
      held.current.clear();
      setDown(new Set());
    }
  }, [solved]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(timer => clearTimeout(timer));
      sound.close();
    };
  }, [sound]);

  function release(note: string) {
    if (timers.current.has(note) || held.current.has(note) || [...pointers.current.values()].includes(note)) return;
    setDown(previous => {
      const next = new Set(previous);
      next.delete(note);
      return next;
    });
  }

  function lift(id: number) {
    const note = pointers.current.get(id);
    pointers.current.delete(id);
    if (note) release(note);
  }

  function play(note: string) {
    if (solved) return;
    sound.strike(note);
    try { navigator.vibrate?.(15); } catch { /* The host may deny haptics. */ }
    setDown(previous => new Set(previous).add(note));
    clearTimeout(timers.current.get(note));
    // A quick tap needs a visible attack. A held key stays down until release.
    timers.current.set(note, window.setTimeout(() => {
      timers.current.delete(note);
      release(note);
    }, 140));
    onChoose(note);
  }

  return <div {...stylex.props(styles.cabinet)}>
    <img {...stylex.props(styles.wood)} src={cabinet} alt="" draggable={false} />
    <button type="button" aria-label="Apagar a partitura" disabled={solved || sequence.length === 0} onClick={onClear}
      {...stylex.props(styles.manuscript, status === 'error' && styles.error, solved && styles.solved)}>
      {sequence.length === 0 && <span {...stylex.props(styles.inscription)}>Noturno</span>}
      <Score sequence={sequence} />
      {sequence.length > 0 && <span {...stylex.props(styles.transcription)}>{sequence.slice(-4).map(note => note.replace('4', '')).join(' ')}</span>}
    </button>
    <div {...stylex.props(styles.bed)} role="group" aria-label="Teclas do piano"
      onPointerMove={event => {
        const previous = pointers.current.get(event.pointerId);
        if (!previous || solved) return;
        const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('button');
        const note = target?.dataset.note;
        if (note && note !== previous && event.currentTarget.contains(target)) {
          pointers.current.set(event.pointerId, note);
          release(previous);
          play(note);
        }
      }}
      onPointerUp={event => { lift(event.pointerId); sound.resume(); }}
      onLostPointerCapture={event => lift(event.pointerId)}
      onPointerCancel={event => lift(event.pointerId)}>
      {renderDepth?.({ keys, down })}
      {keys.map(({ note, x, black }, index) => {
        const active = down.has(note);
        return <button type="button" key={note} data-note={note} aria-label={`Tocar ${note}`} disabled={solved}
          {...stylex.props(styles.key, black && styles.accidental, styles.place(x * 100 - (black ? 0 : unit / 2), unit * (black ? 0.73 : 1)))}
          onPointerDown={event => {
            if (event.button !== 0) return;
            capturePointer(event.currentTarget, event.pointerId);
            pointers.current.set(event.pointerId, note);
            play(note);
          }}
          onKeyDown={event => {
            if (event.key !== ' ' && event.key !== 'Enter') return;
            event.preventDefault();
            if (!event.repeat) { held.current.add(note); play(note); }
          }}
          onKeyUp={() => { held.current.delete(note); release(note); }}
          onBlur={() => {
            if (held.current.delete(note)) release(note);
          }}
          onClick={event => { if (event.detail === 0) play(note); }}>
          <span {...stylex.props(styles.ivory, black && styles.ebony, Boolean(renderDepth) && (black ? styles.polish : styles.glaze),
            !black && styles.notches(keys[index - 1]?.black ? 32 : 0, keys[index + 1]?.black ? 68 : 100),
            !reducedMotion && styles.moving,
            active && !reducedMotion && styles.sunk, active && (black ? styles.pressedBlack : styles.pressed))} />
          {!black && <span {...stylex.props(styles.name, active && styles.hammer)}>{note.replace('4', '')}</span>}
        </button>;
      })}
    </div>
  </div>;
}
