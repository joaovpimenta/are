import { Picture, type Plate } from '@are/engine/components/hardware/Art';
import * as stylex from '@stylexjs/stylex';
import { book, Icon } from '@are/engine/components/folio/Book';
import type { AdventureSessionSnapshot } from '@are/engine/session/adventureSession';
import { LAB_ENTRIES, type LabRouteId, type LabMechanismId, labRouteHref } from '../model';
import { labStyles } from '../styles';

const samples: Record<LabMechanismId, Plate> = {
  keypad: 'keypad-sample', dial: 'dial-sample', inventory: 'key', dialogue: 'ticker', switches: 'switches-sample', sequence: 'sequence-sample',
  reveal: 'seal', feedback: 'stamp', tuner: 'tuner-sample', levers: 'levers-sample', cipher: 'cipher-sample', locks: 'direction-sample',
};

type IndexProps = {
  snapshot: AdventureSessionSnapshot;
  onNavigate: (route: LabRouteId, href: string) => void;
  currentRoute?: LabRouteId;
};

export function MechanismIndex({ snapshot, onNavigate, currentRoute }: IndexProps) {
  return <nav aria-label="Mecanismos do Lab" {...stylex.props(currentRoute ? book.paper : undefined, currentRoute ? labStyles.navigation : labStyles.catalog)}>
    {LAB_ENTRIES.map(entry => {
      const status = entry.id === 'feedback' ? snapshot.completed ? 'solved' : 'pending' : snapshot.mechanismResults[entry.id] ?? 'pending';
      const current = entry.id === currentRoute;
      return <a key={entry.id} href={labRouteHref(entry.id, window.location.pathname)}
        {...stylex.props(book.bare, currentRoute ? labStyles.navLink : labStyles.entry, current && labStyles.navCurrent)}
        aria-current={current ? 'page' : undefined} data-status={status}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onNavigate(entry.id, event.currentTarget.href);
        }}>
        {!currentRoute && <Picture name={samples[entry.id]} size="sample" />}
        <span>{currentRoute ? entry.title : <><strong {...stylex.props(labStyles.itemTitle)}>{entry.title}</strong><span {...stylex.props(labStyles.subtitle)}>{entry.artifact}</span></>}</span>
        {status === 'solved' ? <span aria-label="Resolvido" role="img"><Icon name="feedback" /></span>
          : status === 'error' ? <span aria-label="Erro" role="img"><Icon name="reset" /></span>
          : <Icon name={status === 'active' ? 'motion' : 'next'} size={18} />}
      </a>;
    })}
  </nav>;
}

export function Overview(props: IndexProps) {
  return <section {...stylex.props(book.paper)} aria-labelledby="lab-overview-title">
    <header {...stylex.props(labStyles.overview)}>
      <h1 id="lab-overview-title" {...stylex.props(book.title, book.script, labStyles.overviewTitle)}>Escolha um mecanismo</h1>
      <span>Examine o objeto, teste os controles e consulte as pistas se precisar.</span>
    </header>
    <MechanismIndex {...props} />
  </section>;
}
