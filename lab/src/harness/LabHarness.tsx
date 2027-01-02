import * as stylex from '@stylexjs/stylex';
import { book, Icon } from '@are/engine/components/folio/Book';
import { HapticNotice, HapticSetting } from '@are/engine/components/folio/HapticSetting';
import { MechanismIndex } from './Overview';
import type { ReactNode } from 'react';
import type { AdventureSessionSnapshot } from '@are/engine/session/adventureSession';
import { LAB_ENTRIES, type LabRouteId, labRouteHref } from '../model';
import { labStyles } from '../styles';

type LabHarnessProps = {
  currentRoute: LabRouteId;
  snapshot: AdventureSessionSnapshot;
  eventLog: readonly string[];
  themeName: 'cyan' | 'amber';
  reducedMotion: boolean;
  children: ReactNode;
  onNavigate: (route: LabRouteId, href: string) => void;
  onToggleTheme: () => void;
  onToggleReducedMotion: () => void;
  onReset: () => void;
};

export function LabHarness({
  currentRoute,
  snapshot,
  eventLog,
  themeName,
  reducedMotion,
  children,
  onNavigate,
  onToggleTheme,
  onToggleReducedMotion,
  onReset,
}: LabHarnessProps) {
  const solvedCount = LAB_ENTRIES.filter((entry) => entry.id === 'feedback'
    ? snapshot.completed
    : snapshot.mechanismResults[entry.id] === 'solved').length;
  const totalCount = LAB_ENTRIES.length;

  const overview = currentRoute === 'overview';
  // The local review host opens the room at /. The catalogue lives at index.html on both hosts.
  const gallery = overview ? '../index.html' : '../../index.html';
  const theme = themeName === 'cyan' ? 'Verde' : 'Âmbar';
  const motion = reducedMotion ? 'reduzido' : 'normal';

  if (currentRoute === 'sala') return <main {...stylex.props(book.desk, reducedMotion && book.still, labStyles.immersive)}>
    {children}
  </main>;
  return <main {...stylex.props(book.desk, reducedMotion && book.still)}>
    <div {...stylex.props(labStyles.shell, overview && labStyles.index)}>
      <header {...stylex.props(labStyles.topbar)}>
        <a {...stylex.props(book.bare, labStyles.brand)} aria-label={overview ? 'Galeria de aventuras' : 'Visão geral'}
          href={overview ? gallery : labRouteHref('overview', window.location.pathname)}
          onClick={event => {
            if (overview || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onNavigate('overview', event.currentTarget.href);
          }}>
          <Icon name="book" size={26} />{overview ? 'ARE Lab' : 'Índice'}
        </a>
        <div {...stylex.props(labStyles.toolbar)}>
          <button {...stylex.props(book.bare, labStyles.tool)} type="button" title={'Tema ' + theme} aria-label={'Tema ' + theme} onClick={onToggleTheme}>
            <Icon name="palette" /><span {...stylex.props(labStyles.toolText)}>Tema {theme}</span>
          </button>
          <button {...stylex.props(book.bare, labStyles.tool, reducedMotion && book.lit)} type="button" title={'Movimento ' + motion} aria-label={'Movimento ' + motion} aria-pressed={reducedMotion} onClick={onToggleReducedMotion}>
            <Icon name="motion" /><span {...stylex.props(labStyles.toolText)}>Movimento {motion}</span>
          </button>
          <HapticSetting compact />
          <button {...stylex.props(book.bare, labStyles.tool)} type="button" title="Resetar sessão" aria-label="Resetar sessão" onClick={onReset}>
            <Icon name="reset" /><span {...stylex.props(labStyles.toolText)}>Resetar sessão</span>
          </button>
        </div>
      </header>
      <HapticNotice key={currentRoute} />
      <div {...stylex.props(!overview && labStyles.layout)}>
        <div {...stylex.props(labStyles.content)}>{children}</div>
        {!overview && <MechanismIndex currentRoute={currentRoute} snapshot={snapshot} onNavigate={onNavigate} />}
      </div>
      <aside {...stylex.props(labStyles.monitor)} aria-label="Telemetria da sessão">
        <div {...stylex.props(book.line)}>
          <div {...stylex.props(labStyles.monitorStats)}>
            <strong>{solvedCount}/{totalCount} resolvidos</strong>
            <progress {...stylex.props(labStyles.progress)} value={solvedCount} max={totalCount} aria-label="Progresso da sessão" />
            <span>{snapshot.inventory.length} evidências</span>
          </div>
          <a {...stylex.props(book.bare)} href={gallery}>Galeria de aventuras</a>
        </div>
        <details>
          <summary {...stylex.props(book.bare)}>Histórico da sessão ({snapshot.revision})</summary>
          <div {...stylex.props(labStyles.log)}>{eventLog.length === 0 ? 'Aguardando entrada.' : eventLog.map(event => <span key={event}>{event}</span>)}</div>
        </details>
      </aside>
    </div>
  </main>;
}
