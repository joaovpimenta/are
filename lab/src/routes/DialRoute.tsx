import { SafeDial } from '@are/engine/components/dial/SafeDial';
import { useEffect, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';

export function DialRoute({ entry, theme, reducedMotion, resetVersion, session }: LabRouteProps) {
  const [value, setValue] = useState(2);
  const solved = value === 7;

  useEffect(() => setValue(2), [resetVersion]);
  useEffect(() => { session.send({ type: solved ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE', mechanismId: 'dial' }); }, [session, solved]);

  return (
    <MechanismPage entry={solved ? { ...entry, instruction: 'O ferrolho cedeu. Há uma chave sobre a carta lacrada.' } : entry} status={solved ? 'solved' : 'active'}
      visual={<SafeDial value={value} target={7} theme={theme} reducedMotion={reducedMotion} disabled={solved} onChange={setValue} />}
      telemetry={<span>ângulo={Math.round(value * 36)}° · target=07</span>} />
  );
}
