import { SafeDial } from '@are/engine/components/dial/SafeDial';
import { useFeedback } from '@are/engine/components/hardware/feedback';
import { pulse } from '@are/engine/components/hardware/haptics';
import { useEffect, useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';

const combination = [7, 3, 1];
export function DialRoute({ entry, theme, reducedMotion, session }: LabRouteProps) {
  const [value, setValue] = useState(2);
  const [digits, setDigits] = useState<number[]>([]);
  const full = digits.length === combination.length;
  const solved = full && combination.every((n,i) => digits[i] === n);
  const sound = useFeedback();

  useEffect(() => {
    session.send({ type: solved ? 'MECHANISM_SOLVED' : full ? 'MECHANISM_ERROR' : 'MECHANISM_ACTIVE', mechanismId: 'dial' });
  }, [session, solved, full]);
  const register = (n: number) => {
    const next = full ? [n] : [...digits,n];
    setDigits(next);
    if (next.length === combination.length) {
      if (combination.every((digit,i) => digit === next[i])) sound('lever', true);
      else sound('reject');
    } else pulse('seat');
  };
  const instruction = solved ? 'O ferrolho cedeu. Há uma chave sobre a carta lacrada.'
    : full ? 'O cofre continua fechado. Gire para começar outra combinação.' : entry.instruction;
  return <MechanismPage entry={{ ...entry, instruction }} status={solved ? 'solved' : full ? 'error' : 'active'}
    visual={<SafeDial value={value} digits={digits} theme={theme} reducedMotion={reducedMotion} disabled={solved}
      open={solved} onChange={setValue} onCommit={register} />}
    telemetry={<span>Posição {value} · {digits.length} de {combination.length} encaixes</span>} />;
}
