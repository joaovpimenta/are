import { CordBoard } from '@are/engine/components/switches/CordBoard';
import { crossings, initialCords } from '@are/engine/mechanisms/cords';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';

export function SwitchRoute({ entry, theme, session, snapshot, onExamine }: LabRouteProps) {
  const status = snapshot.mechanismResults.switches ?? 'pending';
  const previous = snapshot.mechanismInputs.switches;
  const ends = Array.isArray(previous) ? previous as readonly number[] : initialCords;
  const move = (next: readonly number[]) => {
    session.send({ type: 'MECHANISM_INPUT_CHANGED', mechanismId: 'switches', value: next });
    session.send({ type: crossings(next) ? 'MECHANISM_ACTIVE' : 'MECHANISM_SOLVED', mechanismId: 'switches' });
  };
  const solved = { ...entry, instruction: 'O carretel soltou a fita. Leve a combinação ao decodificador.' };
  return (
    <MechanismPage
      entry={status === 'solved' ? solved : entry}
      status={status}
      visual={<CordBoard ends={ends} theme={theme} ticket="Rotores · 7 3 1" onChange={move}
        onRead={onExamine ? () => onExamine('cipher') : undefined} />}
      telemetry={<span>{crossings(ends)} cruzamentos entre cinco cabos</span>}
    />
  );
}
