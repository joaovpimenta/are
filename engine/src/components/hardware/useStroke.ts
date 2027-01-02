import { useEffect, useRef, useState } from 'react';

// Leave enough travel for a short tap to register on a slow display. Physical
// and keyboard presses share this stroke, without delaying the input itself.
export function useStroke<T>() {
  const [down, setDown] = useState<T | null>(null);
  const timeout = useRef<number | undefined>(undefined);
  const since = useRef(0);
  useEffect(() => () => window.clearTimeout(timeout.current), []);
  const release = () => {
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setDown(null), Math.max(0,90-(performance.now()-since.current)));
  };
  const press = (value: T) => {
    window.clearTimeout(timeout.current);
    since.current = performance.now();
    setDown(value);
  };
  return { down, press, release, bind: (value: T) => ({
    onPointerDown: () => press(value), onPointerUp: release, onPointerLeave: release, onPointerCancel: release,
    onKeyDown: (e: { key: string }) => { if (e.key === 'Enter' || e.key === ' ') press(value); },
    onKeyUp: release, onBlur: release,
  }) };
}
