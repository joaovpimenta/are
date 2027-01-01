import { LeverConsole3D } from '@are/engine/components/levers/LeverConsole3D';
import { createSwitchValues, matchesSwitchSolution, toggleSwitch } from '@are/engine/mechanisms/switches';
import { useEffect, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';

const solution = [true, false, true, false] as const;
const labels = ['N', 'E', 'S', 'W'] as const;

export function LeversRoute({ entry, theme, reducedMotion, resetVersion, session }: LabRouteProps) {
  const [values, setValues] = useState<readonly boolean[]>(() => createSwitchValues(solution));
  const solved = matchesSwitchSolution(values, solution);
  useEffect(() => setValues(createSwitchValues(solution)), [resetVersion]);
  const toggle = (index: number) => {
    if (solved) return;
    const next = toggleSwitch(values, index);
    setValues(next);
    session.send({ type: matchesSwitchSolution(next, solution) ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE', mechanismId: 'levers' });
  };
  return (
    <MechanismPage entry={entry} status={solved ? 'solved' : 'active'}
      visual={<Apparatus label="Distribuidor de energia 3D">{flat => <LeverConsole3D flat={flat} values={values} labels={labels} solution={solution} theme={theme} reducedMotion={reducedMotion} disabled={solved} onToggle={toggle} />}</Apparatus>}
      telemetry={<span>energia={values.map(Number).join(',')} · target=1,0,1,0</span>} />
  );
}
