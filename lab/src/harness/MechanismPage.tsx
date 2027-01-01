import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { book, Icon } from '@are/engine/components/folio/Book';
import { Instrument } from '@are/engine/components/hardware/Instrument';
import { HintLadder } from '@are/engine/components/reveal/HintLadder';
import type { LabEntry } from '../model';
import { labStyles } from '../styles';

type MechanismPageProps = {
  entry: LabEntry;
  status: string;
  visual: ReactNode;
  controls?: ReactNode;
  telemetry?: ReactNode;
};

const labels: Record<string, string> = {
  solved: 'Resolvido', error: 'Resposta incorreta. Tente de novo.', active: 'Em andamento',
  pending: 'Aguardando', idle: 'Aguardando', typing: 'Digitando',
};

export function MechanismPage({ entry, status, visual, controls, telemetry }: MechanismPageProps) {
  const stage = <div {...stylex.props(labStyles.stage, Boolean(controls) && labStyles.spatial, entry.id === 'keypad' && labStyles.portrait)}>{visual}</div>;
  return <article {...stylex.props(labStyles.bench)} aria-labelledby={'title-' + entry.id}>
    <header {...stylex.props(labStyles.heading)}>
      <h1 id={'title-' + entry.id} {...stylex.props(book.title)}>{entry.title}</h1>
      <div {...stylex.props(labStyles.caption)}><Icon name={entry.id} />{entry.artifact}</div>
      <span {...stylex.props(labStyles.status, status === 'solved' && labStyles.success, status === 'error' && labStyles.error)}
        data-status={status} aria-live="polite">{labels[status] ?? status}</span>
      <p {...stylex.props(labStyles.instruction)}>{entry.instruction}</p>
    </header>
    {controls ? <Instrument alternative={<div {...stylex.props(labStyles.controls)}>{controls}</div>}>
      {stage}
    </Instrument> : stage}
    <div {...stylex.props(labStyles.detailPanel)}>
      <HintLadder hints={entry.hints} solution={entry.solution} resetKey={entry.id} />
      <details {...stylex.props(labStyles.telemetry)}>
        <summary {...stylex.props(book.bare)}>Ficha do mecanismo</summary>
        <p {...stylex.props(labStyles.accessibility)}><strong>Acessibilidade:</strong> {entry.accessibility}</p>
        <p>{entry.family} · {entry.description}</p>{telemetry}
      </details>
    </div>
  </article>;
}
