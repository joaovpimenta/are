import * as stylex from '@stylexjs/stylex';
import { FeedbackPanel } from '@are/engine/components/feedback/FeedbackPanel';
import { MechanismPage } from '../harness/MechanismPage';
import { LAB_ENTRIES, LAB_REQUIRED_MECHANISMS, type LabRouteProps } from '../model';
import { labStyles } from '../styles';

export function FeedbackRoute({ entry, theme, snapshot, resetVersion }: LabRouteProps) {
  const results = snapshot.mechanismResults;
  const pending = LAB_REQUIRED_MECHANISMS.filter(id => results[id] !== 'solved');
  const errors = pending.filter(id => results[id] === 'error');
  const next = LAB_ENTRIES.find(e => e.id === (errors[0] ?? pending[0]));
  const status = snapshot.completed ? 'success' : errors.length ? 'error' : 'idle';
  const message = snapshot.completed ? 'Todos os mecanismos confirmaram a abertura do arquivo central.'
    : errors.length ? 'Há uma resposta incorreta na estação. Consulte o boletim para localizar a peça.'
    : 'O boletim registra o que já funciona e a próxima peça a examinar.';
  const receipt = <>
    <strong>{LAB_REQUIRED_MECHANISMS.length - pending.length} de {LAB_REQUIRED_MECHANISMS.length} testes concluídos</strong>
    {next && <div>{errors.length ? 'Confira de novo' : 'Examine a seguir'} · {next.artifact}</div>}
  </>;
  return (
    <MechanismPage
      entry={entry}
      status={snapshot.completed ? 'solved' : errors.length ? 'error' : 'pending'}
      visual={<div {...stylex.props(labStyles.domStage)}>
        <FeedbackPanel key={resetVersion} status={status} theme={theme} receipt={receipt} message={message}
          title={snapshot.completed ? 'Estação sincronizada' : errors.length ? 'Sinal rejeitado' : 'Arquivo em conferência'} />
      </div>}
      telemetry={<span>completed={String(snapshot.completed)} · errors={errors.length}</span>}
    />
  );
}
