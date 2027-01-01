import { useFeedback } from '@are/engine/components/hardware/feedback';
import { useMachine } from '@xstate/react';
import { Keypad3D, type KeypadHandle } from '@are/engine/components/keypad/Keypad3D';
import { createKeypadMachine, type KeypadEvent } from '@are/engine/components/keypad/keypadMachine';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { InRoom, MechanismPage } from '../harness/MechanismPage';
import type { LabRouteProps } from '../model';
import { ActiveInstrument, Apparatus } from '@are/engine/components/hardware/Apparatus';

export function KeypadRoute({ entry, theme, reducedMotion, session }: LabRouteProps) {
  const visible = useContext(ActiveInstrument);
  const inRoom = useContext(InRoom);
  const machine = useMemo(() => createKeypadMachine('1984'), []);
  const [keypad, send, actor] = useMachine(machine);
  const instrument = useRef<KeypadHandle>(null);
  const status = keypad.value as 'idle' | 'typing' | 'error' | 'solved';
  const complete = keypad.context.value.length === keypad.context.solution.length;

  const sound = useFeedback();
  // Respond within the input gesture, only when the machine accepted it.
  // The timed reset after an error and restored inspections stay silent.
  function operate(event: KeypadEvent) {
    const before = actor.getSnapshot();
    send(event);
    const after = actor.getSnapshot();
    if (before.value !== after.value && after.matches('solved')) sound('stamp', true);
    else if (before.value !== after.value && after.matches('error')) sound('reject');
    else if (before.context.value !== after.context.value) {
      if (event.type === 'CLEAR') sound('paper', false, 'clear');
      else sound('key');
    }
  }
  useEffect(() => {
    if (status === 'solved') session.send({ type: 'MECHANISM_SOLVED', mechanismId: 'keypad' });
    else if (status === 'error') session.send({ type: 'MECHANISM_ERROR', mechanismId: 'keypad' });
    else if (status === 'typing') session.send({ type: 'MECHANISM_ACTIVE', mechanismId: 'keypad' });
  }, [session, status]);

  // An inspection dialog receives keyboard events as soon as showModal runs.
  // Register before the first paint, and disconnect hidden instruments just as early.
  useLayoutEffect(() => {
    if (!visible || status === 'solved') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable]')) return;
      if (/^[0-9]$/.test(event.key)) instrument.current?.press(event.key);
      else if (event.key === 'Enter' && (target === document.body || target instanceof HTMLDialogElement ||
        (complete && target instanceof Element && target.closest('[data-keypad] [data-digit]')))) {
        event.preventDefault();
        if (!event.repeat) instrument.current?.press('OK');
      } else if (event.key === 'Backspace' || (!inRoom && event.key === 'Escape')) {
        event.preventDefault();
        instrument.current?.press('C');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, inRoom, status, complete]);

  return (
    <MechanismPage
      entry={entry}
      status={status}
      visual={<Apparatus label="Painel de acesso 3D">{flat => <Keypad3D ref={instrument} flat={flat}
        value={keypad.context.value} status={status} theme={theme} reducedMotion={reducedMotion}
        onDigit={digit => operate({ type: 'PRESS', digit })}
        onClear={() => operate({ type: 'CLEAR' })}
        onSubmit={() => operate({ type: 'SUBMIT' })} />}</Apparatus>}
      telemetry={<span>entrada={keypad.context.value || '----'}</span>}
    />
  );
}
