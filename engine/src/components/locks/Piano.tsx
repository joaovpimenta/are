import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import { capturePointer } from '../../input/pointerCapture';
import { octave, pianoKeys } from '../../mechanisms/piano';
import { pianoSound } from './pianoSound';
import type { LockVisualStatus } from './LockObject3D';

import { Surface } from '../hardware/Apparatus';
import { piano } from '../hardware/models/piano';
import type { AreTheme } from '../../theme';

const styles = stylex.create({
  manuscript: {
    position: 'absolute', insetInlineStart: '28%', top: '10%', width: '44%', height: '29%', pointerEvents: 'auto',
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
  bed: { position: 'absolute', insetInline: '8%', top: '49.4%', bottom: '9.8%', pointerEvents: 'auto', isolation: 'isolate' },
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
  name: { position: 'relative', marginBottom: '31%', lineHeight: 1, pointerEvents: 'none' },
  hammer: { color: 'var(--print-wine)', fontWeight: 900 },
});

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
  theme: AreTheme;
  flat: boolean;
};

export function Piano({ sequence, status, options, onChoose, onClear, reducedMotion, flat, theme }: PianoProps) {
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

  return <Surface theme={theme} flat={flat} pieces={piano(keys,down)} reducedMotion={reducedMotion}>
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
      {keys.map(({ note, x, black }) => {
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
          {!black && <span {...stylex.props(styles.name, active && styles.hammer)}>{note.replace('4', '')}</span>}
        </button>;
      })}
    </div>
  </Surface>;
}
