import { CipherRotor3D } from '@are/engine/components/cipher/CipherRotor3D';
import { createCipherState, stepCipherRotor } from '@are/engine/mechanisms/cipher';
import { useState } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';

const solution = [7, 3, 1] as const;

export function CipherRoute({ entry, theme, session, snapshot }: LabRouteProps) {
  const [cipher, setCipher] = useState(() => createCipherState(3));
  const step = (index: number, direction: number) => {
    if (cipher.solved) return;
    const next = stepCipherRotor(cipher, index, direction, solution);
    setCipher(next);
    session.send({ type: next.solved ? 'MECHANISM_SOLVED' : 'MECHANISM_ACTIVE', mechanismId: 'cipher' });
  };
  return (
    <MechanismPage entry={snapshot.mechanismResults.switches === 'solved'
        ? { ...entry, instruction: 'A fita da central diz 7 · 3 · 1. Gire os cilindros até os números se alinharem entre as duas setas.' }
        : entry} status={cipher.solved ? 'solved' : 'active'}
      visual={<Apparatus label="Decodificador de cilindros 3D">{flat => <CipherRotor3D flat={flat} values={cipher.values} solution={solution} theme={theme} disabled={cipher.solved} onStep={step} />}</Apparatus>}
      telemetry={<span>rotors={cipher.values.join('')} · target=731</span>} />
  );
}
