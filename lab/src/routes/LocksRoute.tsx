import { book, Icon } from '@are/engine/components/folio/Book';
import * as stylex from '@stylexjs/stylex';
import { LockPanel } from '@are/engine/components/locks/LockPanel';
import { useEffect, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { labStyles } from '../styles';
import { LOCK_PRESETS } from './lockPresets';

// Old bookmarks use the same rose and the same completion slot as the compass.
const arrowRose = {
  definition: { id: 'direction', kind: 'direction', solution: ['↑', '→', '↓', '←'] },
  instruction: 'Toque nas setas da rosa dos ventos na ordem da pista e confirme.',
  solutionLabel: '↑ · → · ↓ · ←',
  description: 'Comece no norte e avance em sentido horário pelos quatro pontos cardeais.',
} as const;

const usesArrows = () => window.location.hash === '#lock-direction';

const styles = stylex.create({
  stage: { width: '100%', gap: 26 },
  index: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 142px), 1fr))', gap: 4, padding: 10 },
  link: { justifyContent: 'flex-start', textAlign: 'left', lineHeight: 1.14, fontSize: 16, paddingInline: 4, borderBottomWidth: 1, borderBottomStyle: 'solid', borderBottomColor: 'var(--print-edge)' },
  section: { minWidth: 0, scrollMarginTop: 12, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10, borderTopWidth: 3, borderTopStyle: 'double', borderTopColor: 'var(--object-metal)', paddingTop: 20, marginBottom: 28 },
  title: { fontSize: 28 },
  description: { margin: 0, maxWidth: '60ch', color: 'var(--object-muted)' },
  solution: { color: 'var(--object-accent)', fontSize: 16, overflowWrap: 'anywhere' },
  detail: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  indexNumber: { minWidth: 24, color: 'var(--print-wine)', fontWeight: 800 },
});

export function LocksRoute({ entry, theme, reducedMotion, resetVersion, session, snapshot }: LabRouteProps) {
  const [solved, setSolved] = useState(() => new Set<string>());
  const [arrows, setArrows] = useState(usesArrows);
  const status = snapshot.mechanismResults.locks ?? 'pending';
  const complete = solved.size === LOCK_PRESETS.length;

  useEffect(() => setSolved(new Set()), [resetVersion]);
  useEffect(() => {
    const followBookmark = () => setArrows(usesArrows());
    window.addEventListener('hashchange', followBookmark);
    return () => window.removeEventListener('hashchange', followBookmark);
  }, []);
  useEffect(() => {
    // The lazy route may have mounted after the browser tried to find the anchor.
    const id = arrows ? 'lock-direction' : 'lock-compass';
    if (window.location.hash === '#' + id) document.getElementById(id)?.scrollIntoView?.();
  }, [arrows]);

  const solve = (id: string) => {
    if (solved.has(id)) return;
    const next = new Set(solved);
    next.add(id);
    setSolved(next);
    session.send({
        type: next.size === LOCK_PRESETS.length ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE',
        mechanismId: 'locks',
    });
  };

  return (
    <MechanismPage
      entry={entry}
      status={complete ? 'solved' : status}
      visual={
        <div {...stylex.props(labStyles.domStage, styles.stage)}>
          <nav {...stylex.props(book.paper, styles.index)} id="cadeados" aria-label={`Índice dos ${LOCK_PRESETS.length} cadeados`}>
            {LOCK_PRESETS.map(({ definition, label }, index) => (
              <a {...stylex.props(book.bare, styles.link)} key={definition.id} href={`#lock-${definition.id}`}>
                <span {...stylex.props(styles.indexNumber)}>{solved.has(definition.id)
                  ? <span role="img" aria-label="Resolvido"><Icon name="feedback" /></span>
                  : String(index + 1).padStart(2, '0')}</span>
                {label}
              </a>
            ))}
          </nav>
          <div>
            {LOCK_PRESETS.map((preset, index) => {
              const puzzle = arrows && preset.definition.kind === 'compass' ? arrowRose : preset;
              return <section {...stylex.props(styles.section)} id={`lock-${puzzle.definition.id}`} key={preset.definition.id}
                data-puzzle-block="true" data-status={solved.has(preset.definition.id) ? 'solved' : 'pending'}
                aria-labelledby={`lock-title-${preset.definition.id}`}>
                <header {...stylex.props(book.line)}>
                  <h2 {...stylex.props(book.title, styles.title)} id={`lock-title-${preset.definition.id}`}>{preset.label}</h2>
                  <span {...stylex.props(labStyles.sectionLabel)}>{String(index + 1).padStart(2, '0')} · {preset.artifact}</span>
                </header>
                <p {...stylex.props(styles.description)}>{puzzle.instruction}</p>
                <LockPanel
                  key={puzzle.definition.id}
                  definition={puzzle.definition}
                  theme={theme}
                  title={`${preset.label} · console operacional`}
                  resetKey={resetVersion}
                  reducedMotion={reducedMotion}
                  onActive={() => session.send({ type: 'MECHANISM_ACTIVE', mechanismId: 'locks' })}
                  onSolved={() => solve(preset.definition.id)}
                  onError={() => session.send({ type: 'MECHANISM_ERROR', mechanismId: 'locks' })}
                />
                <div {...stylex.props(styles.detail)}>
                  <details {...stylex.props(styles.solution)}>
                    <summary {...stylex.props(book.bare)}>Solução de teste</summary>
                    <strong>{puzzle.solutionLabel}</strong>
                    <p {...stylex.props(styles.description)}>{puzzle.description}</p>
                  </details>
                  <a {...stylex.props(book.bare)} href="#cadeados"><Icon name="book" size={18} />Índice dos cadeados</a>
                </div>
              </section>;
            })}
          </div>
        </div>
      }
      telemetry={<span>seções resolvidas={solved.size}/{LOCK_PRESETS.length}</span>}
    />
  );
}
