import { Tuner3D } from '@are/engine/components/tuner/Tuner3D';
import { useEffect, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';

export function TunerRoute({ entry, theme, reducedMotion, session }: LabRouteProps) {
  const [value, setValue] = useState(41);
  const [solved, setSolved] = useState(false);
  useEffect(() => { session.send({ type: solved ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE', mechanismId: 'tuner' }); }, [session, solved]);
  return (
    <MechanismPage entry={entry} status={solved ? 'solved' : 'active'}
      visual={<Apparatus label="Rádio de ondas curtas 3D">{flat => <Tuner3D flat={flat} value={value} target={73} theme={theme} reducedMotion={reducedMotion} disabled={solved} onChange={setValue} onTuned={() => setSolved(true)} />}</Apparatus>}
      telemetry={<span>signal={String(value).padStart(2, '0')} · target=73</span>} />
  );
}
