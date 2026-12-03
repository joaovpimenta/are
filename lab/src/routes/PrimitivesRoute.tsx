import * as stylex from '@stylexjs/stylex';
import { DialoguePanel } from '@are/engine/components/dialogue/DialoguePanel';
import { FeedbackPanel } from '@are/engine/components/feedback/FeedbackPanel';
import { InventoryPanel } from '@are/engine/components/inventory/InventoryPanel';
import { RevealClue } from '@are/engine/components/reveal/RevealClue';
import { useEffect, useMemo, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { labStyles } from '../styles';

const artifacts = [
  { id: 'brass-key', label: 'Chave de latão', description: 'Pequena, pesada e marcada com E-7.', symbol: '⌁' },
  { id: 'film-reel', label: 'Rolo de filme', description: 'A etiqueta registra a banda 73.', symbol: '◉' },
  { id: 'blueprint', label: 'Planta dobrada', description: 'Mostra quatro símbolos e dois eixos.', symbol: '▧' },
] as const;

const dialogueLines = [
  { id: 'line-1', speaker: 'Operadora', text: 'A estação responde apenas a quem observa antes de tocar.' },
  { id: 'line-2', speaker: 'Operadora', text: 'Colete os registros e revele o arquivo magnético antes de prosseguir.' },
] as const;

const styles = stylex.create({
  stack: {
    display: 'grid',
    gap: 16,
    width: 'min(760px, calc(100% - 24px))',
    margin: 'auto',
    paddingBlock: 22,
  },
});

export function PrimitivesRoute({
  entry,
  theme,
  resetVersion,
  session,
  snapshot,
  onReset,
}: LabRouteProps) {
  const isInitiallySolved = snapshot.mechanismResults.primitives === 'solved';
  const [dialogueDone, setDialogueDone] = useState(isInitiallySolved);
  const [clueRevealed, setClueRevealed] = useState(isInitiallySolved);

  useEffect(() => {
    const solved = snapshot.mechanismResults.primitives === 'solved';
    setDialogueDone(solved);
    setClueRevealed(solved);
  }, [resetVersion, snapshot.mechanismResults.primitives]);

  const items = useMemo(
    () => artifacts.map((artifact) => ({
      ...artifact,
      collected: snapshot.inventory.includes(artifact.id),
    })),
    [snapshot.inventory],
  );

  const inventoryReady = snapshot.inventory.length >= artifacts.length;

  useEffect(() => {
    if (inventoryReady && dialogueDone && clueRevealed) {
      if (snapshot.mechanismResults.primitives !== 'solved') {
        session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'primitives' });
      }
    } else if (snapshot.inventory.length > 0 || dialogueDone || clueRevealed) {
      if (
        snapshot.mechanismResults.primitives !== 'solved'
        && snapshot.mechanismResults.primitives !== 'active'
      ) {
        session.send({ type: 'MECHANISM_ACTIVE', mechanismId: 'primitives' });
      }
    }
  }, [
    clueRevealed,
    dialogueDone,
    inventoryReady,
    session,
    snapshot.inventory.length,
    snapshot.mechanismResults.primitives,
  ]);

  const errors = Object.values(snapshot.mechanismResults).filter((value) => value === 'error').length;
  const feedbackStatus = snapshot.completed ? 'success' : errors > 0 ? 'error' : 'idle';
  const status = snapshot.mechanismResults.primitives ?? 'pending';

  return (
    <MechanismPage
      entry={entry}
      status={status}
      visual={
        <div {...stylex.props(labStyles.domStage, styles.stack)}>
          <InventoryPanel
            items={items}
            selectedId={snapshot.selectedArtifactId}
            theme={theme}
            onSelect={(item) => {
              session.send({ type: 'ARTIFACT_COLLECTED', artifactId: item.id });
              session.send({ type: 'ARTIFACT_SELECTED', artifactId: item.id });
            }}
          />
          <DialoguePanel
            key={resetVersion}
            lines={dialogueLines}
            theme={theme}
            onComplete={() => setDialogueDone(true)}
          />
          <RevealClue
            resetKey={resetVersion}
            title="Arquivo ECHO 07"
            teaser="A telemetria está coberta por uma camada de ruído magnético."
            content="FREQUÊNCIA 73 · ROTORES 731 · ENERGIA N/S"
            theme={theme}
            onReveal={() => setClueRevealed(true)}
          />
          <FeedbackPanel
            status={feedbackStatus}
            theme={theme}
            title={snapshot.completed ? 'Sessão completa' : undefined}
            message={snapshot.completed ? 'Todas as famílias e primitivas do Lab foram confirmadas.' : undefined}
            onReset={onReset ?? (() => session.reset())}
          />
        </div>
      }
      telemetry={(
        <span>
          inventário={snapshot.inventory.length}/{artifacts.length} · diálogo={String(dialogueDone)} · pista={String(clueRevealed)}
        </span>
      )}
    />
  );
}
