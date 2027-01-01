import { Tuner3D } from '@are/engine/components/tuner/Tuner3D';
import { stepDialValue } from '@are/engine/mechanisms/dial';
import { useEffect, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';

export function TunerRoute({ entry, theme, reducedMotion, resetVersion, session }: LabRouteProps) {
  const [value, setValue] = useState(41);
  const solved = value === 73;
  useEffect(() => setValue(41), [resetVersion]);
  useEffect(() => { session.send({ type: solved ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE', mechanismId: 'tuner' }); }, [session, solved]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || solved || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
      if (event.key.startsWith('Arrow')) event.preventDefault();
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') setValue((current) => stepDialValue(current, 1, { min: 0, max: 99 }));
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') setValue((current) => stepDialValue(current, -1, { min: 0, max: 99 }));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solved]);
  return (
    <MechanismPage entry={entry} status={solved ? 'solved' : 'active'}
      visual={<Apparatus label="Rádio de ondas curtas 3D">{flat => <Tuner3D flat={flat} value={value} target={73} theme={theme} reducedMotion={reducedMotion} disabled={solved} onChange={setValue} />}</Apparatus>}
      telemetry={<span>signal={String(value).padStart(2, '0')} · target=73</span>} />
  );
}
