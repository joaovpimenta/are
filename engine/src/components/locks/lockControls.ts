import type { ThreeEvent } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import {
  beginGesture,
  isTapGesture,
  moveGesture,
  moveGestureRespectingPageScroll,
  shouldCaptureAfterMove,
  type GestureState,
  type PointerSample,
} from '../../input/gesture';
import { capturePointer, releasePointer } from '../../input/pointerCapture';

type LockPointer = ThreeEvent<PointerEvent>;
type Gesture = RefObject<GestureState | null>;

function sample({ pointerId, nativeEvent }: LockPointer): PointerSample {
  const { pointerType, clientX, clientY } = nativeEvent;
  return { pointerId, pointerType, clientX, clientY };
}

function currentPointer(gesture: Gesture, event: LockPointer) {
  const current = gesture.current;
  return current?.pointerId === event.pointerId ? current : null;
}

// Switches use the same tap rules as buttons without managing a pressed style.
export function useLockPress(disabled: boolean, trigger: () => void, setPressed?: (down: boolean) => void) {
  const gesture = useRef<GestureState | null>(null);

  function reset() {
    gesture.current = null;
    setPressed?.(false);
  }

  return {
    onPointerDown(event: LockPointer) {
      event.stopPropagation();
      if (disabled) return;
      gesture.current = beginGesture('press', sample(event));
      setPressed?.(true);
    },
    onPointerMove(event: LockPointer) {
      const current = currentPointer(gesture, event);
      if (!current) return;
      const next = moveGesture(current, sample(event));
      gesture.current = next;
      if (next.phase === 'cancelled') setPressed?.(false);
    },
    onPointerUp(event: LockPointer) {
      const current = currentPointer(gesture, event);
      if (!current) return;
      event.stopPropagation();
      reset();
      if (!disabled && isTapGesture(current)) trigger();
    },
    onPointerCancel: reset,
  };
}

function movePattern(gesture: Gesture, event: LockPointer, entering: boolean) {
  const current = currentPointer(gesture, event);
  if (!current) return false;
  const next = moveGestureRespectingPageScroll(current, sample(event));
  gesture.current = next;
  if (entering || next.phase === 'active') event.stopPropagation();
  if (!entering && shouldCaptureAfterMove(current, next)) {
    capturePointer(event.nativeEvent.target, event.pointerId);
  }
  return next.phase === 'active';
}

export function usePatternTrace(solved: boolean, sequence: readonly string[], choose: (value: string) => void) {
  const gesture = useRef<GestureState | null>(null);

  useEffect(() => {
    const stop = () => { gesture.current = null; };
    window.addEventListener('pointerup', stop);
    return () => window.removeEventListener('pointerup', stop);
  }, []);

  function release(event: LockPointer) {
    releasePointer(event.nativeEvent.target, event.pointerId);
    gesture.current = null;
  }

  return (value: string) => {
    const select = () => { if (!sequence.includes(value)) choose(value); };
    function move(event: LockPointer, entering: boolean) {
      if (!solved && movePattern(gesture, event, entering)) select();
    }
    return {
      onPointerDown(event: LockPointer) {
        if (solved) return;
        event.stopPropagation();
        gesture.current = beginGesture('drag', sample(event));
      },
      onPointerEnter: (event: LockPointer) => move(event, true),
      onPointerMove: (event: LockPointer) => move(event, false),
      onPointerUp(event: LockPointer) {
        const current = currentPointer(gesture, event);
        if (!current) return;
        event.stopPropagation();
        if (current.phase === 'active' || isTapGesture(current)) select();
        release(event);
      },
      onPointerCancel: release,
    };
  };
}
