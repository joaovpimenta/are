import { useFeedback } from '@are/engine/components/hardware/feedback';
import { useMachine } from '@xstate/react';
import { Keypad3D } from '@are/engine/components/keypad/Keypad3D';
import { createKeypadMachine } from '@are/engine/components/keypad/keypadMachine';
import { useEffect, useMemo } from 'react';
import { MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';

export function KeypadRoute({ entry, theme, reducedMotion, resetVersion, session }: LabRouteProps) {
  const machine = useMemo(() => createKeypadMachine('1984'), []);
  const [keypad, send] = useMachine(machine);
  const status = keypad.value as 'idle' | 'typing' | 'error' | 'solved';

  const sound = useFeedback();
  useEffect(() => {
    if (status === 'typing') sound('key');
    if (status === 'solved') sound('stamp', true);
    if (status === 'error') sound('reject');
  }, [keypad.context.value, sound, status]);
  useEffect(() => { send({ type: 'RESET' }); }, [resetVersion, send]);
  useEffect(() => {
    if (status === 'solved') session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'keypad' });
    else if (status === 'error') session.send({ type: 'MECHANISM_ERROR', mechanismId: 'keypad' });
    else if (status === 'typing') session.send({ type: 'MECHANISM_ACTIVE', mechanismId: 'keypad' });
  }, [session, status]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (status === 'solved' || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable]')) return;
      if (/^[0-9]$/.test(event.key)) send({ type: 'PRESS', digit: event.key });
      else if (event.key === 'Enter' && (target === document.body || (target instanceof Element && target.closest('[data-keypad], [data-key]') && keypad.context.value.length === 4))) {
        event.preventDefault();
        send({ type: 'SUBMIT' });
      }
      else if (event.key === 'Backspace' || event.key === 'Escape') { sound('paper'); send({ type: 'CLEAR' }); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [send, sound, status, keypad.context.value]);

  return (
    <MechanismPage
      entry={entry}
      status={status}
      visual={<Apparatus label="Painel de acesso 3D">{flat => <Keypad3D flat={flat} value={keypad.context.value} status={status} theme={theme} reducedMotion={reducedMotion} onDigit={(digit) => send({ type: 'PRESS', digit })} onClear={() => { sound('paper'); send({ type: 'CLEAR' }); }} onSubmit={() => send({ type: 'SUBMIT' })} />}</Apparatus>}
      telemetry={<span>entrada={keypad.context.value || '----'}</span>}
    />
  );
}
