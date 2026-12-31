// @vitest-environment jsdom
import type { ThreeEvent } from '@react-three/fiber';
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLockPress, usePatternTrace } from './lockControls';

afterEach(cleanup);

function pointer(x = 0, y = 0, id = 1) {
  const target = { setPointerCapture: vi.fn(), releasePointerCapture: vi.fn() };
  const event = {
    pointerId: id,
    nativeEvent: { pointerType: 'touch', clientX: x, clientY: y, target },
    stopPropagation: vi.fn(),
  } as unknown as ThreeEvent<PointerEvent>;
  return { event, target };
}

describe('shared button and switch input', () => {
  it('accepts one tap from the original pointer and releases the pressed style', () => {
    const choose = vi.fn();
    const feedback = vi.fn();
    const { result } = renderHook(() => useLockPress(false, choose, feedback));
    const button = result.current;
    button.onPointerDown(pointer().event);
    expect(feedback).toHaveBeenLastCalledWith(true);
    button.onPointerMove(pointer(20, 0, 2).event);
    button.onPointerUp(pointer(0, 0, 2).event);
    expect(choose).not.toHaveBeenCalled();
    button.onPointerUp(pointer().event);
    button.onPointerUp(pointer().event);
    expect(choose).toHaveBeenCalledTimes(1);
    expect(feedback).toHaveBeenLastCalledWith(false);
  });

  it('does not turn a drag back to the origin or a cancelled press into a tap', () => {
    const choose = vi.fn();
    const { result } = renderHook(() => useLockPress(false, choose));
    const toggle = result.current;
    toggle.onPointerDown(pointer().event);
    toggle.onPointerMove(pointer(12).event);
    toggle.onPointerMove(pointer().event);
    toggle.onPointerUp(pointer().event);
    toggle.onPointerDown(pointer().event);
    toggle.onPointerCancel();
    toggle.onPointerUp(pointer().event);
    expect(choose).not.toHaveBeenCalled();
    toggle.onPointerDown(pointer().event);
    toggle.onPointerUp(pointer().event);
    expect(choose).toHaveBeenCalledTimes(1);
  });

  it('checks disabled both when starting and when releasing', () => {
    const choose = vi.fn();
    const { result, rerender } = renderHook((locked) => useLockPress(locked, choose), { initialProps: true });
    result.current.onPointerDown(pointer().event);
    rerender(false);
    result.current.onPointerUp(pointer().event);
    result.current.onPointerDown(pointer().event);
    rerender(true);
    result.current.onPointerUp(pointer().event);
    expect(choose).not.toHaveBeenCalled();
  });
});

describe('pattern trace', () => {
  it('captures the first horizontal drag only, selects new nodes and releases on up', () => {
    const choose = vi.fn();
    const { result } = renderHook(() => usePatternTrace(false, ['1'], choose));
    const first = result.current('1');
    first.onPointerDown(pointer().event);
    const move = pointer(16);
    first.onPointerMove(move.event);
    first.onPointerMove(move.event);
    expect(move.target.setPointerCapture).toHaveBeenCalledExactlyOnceWith(1);
    result.current('2').onPointerEnter(pointer(32).event);
    const up = pointer(46);
    result.current('3').onPointerUp(up.event);
    expect(up.target.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(choose.mock.calls).toEqual([['2'], ['3']]);
  });

  it('lets the page scroll, then accepts a fresh tap', () => {
    const choose = vi.fn();
    const { result } = renderHook(() => usePatternTrace(false, [], choose));
    const node = result.current('1');
    node.onPointerDown(pointer().event);
    const scroll = pointer(1, 20);
    node.onPointerMove(scroll.event);
    node.onPointerUp(scroll.event);
    expect(scroll.target.setPointerCapture).not.toHaveBeenCalled();
    expect(choose).not.toHaveBeenCalled();
    node.onPointerDown(pointer().event);
    node.onPointerUp(pointer().event);
    expect(choose).toHaveBeenCalledExactlyOnceWith('1');
  });

  it('clears pending input on cancellation or a release outside the canvas', () => {
    const choose = vi.fn();
    const { result } = renderHook(() => usePatternTrace(false, [], choose));
    const node = result.current('4');
    node.onPointerDown(pointer().event);
    node.onPointerCancel(pointer().event);
    node.onPointerUp(pointer().event);
    node.onPointerDown(pointer().event);
    window.dispatchEvent(new Event('pointerup'));
    node.onPointerEnter(pointer(20).event);
    node.onPointerUp(pointer().event);
    expect(choose).not.toHaveBeenCalled();
  });

  it('ignores input when solved', () => {
    const choose = vi.fn();
    const { result } = renderHook(() => usePatternTrace(true, [], choose));
    const node = result.current('1');
    node.onPointerDown(pointer().event);
    node.onPointerMove(pointer(20).event);
    node.onPointerUp(pointer().event);
    expect(choose).not.toHaveBeenCalled();
  });
});
