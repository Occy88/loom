import { renderHook, act } from '@testing-library/react';
import { useGameLoop } from '../src/useGameLoop';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EngineClockConfigSchema,
  FixedClockConfigSchema,
  RequestAnimationFrameClockConfigSchema,
} from '../src/schemas/config';

describe('useGameLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should not call the callback on the first frame (requestAnimationFrame)', () => {
    const callback = vi.fn();
    renderHook(() =>
      useGameLoop(
        callback,
        RequestAnimationFrameClockConfigSchema.parse({ type: 'requestAnimationFrame' }),
      ),
    );
    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(callback).not.toHaveBeenCalled();
  });

  it('should call the callback on the second frame with a delta time (requestAnimationFrame)', () => {
    const callback = vi.fn();
    renderHook(() =>
      useGameLoop(
        callback,
        RequestAnimationFrameClockConfigSchema.parse({ type: 'requestAnimationFrame' }),
      ),
    );

    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(callback).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith(expect.any(Number));
  });

  it('should not call the callback for a lazy clock', () => {
    const callback = vi.fn();
    renderHook(() => useGameLoop(callback, EngineClockConfigSchema.parse({ type: 'lazy' })));
    act(() => {
      vi.advanceTimersByTime(32);
    });
    expect(callback).not.toHaveBeenCalled();
  });

  it('should call the callback at a fixed rate for a fixed clock', () => {
    const callback = vi.fn();
    const hz = 60;
    const interval = 1000 / hz;
    renderHook(() => useGameLoop(callback, FixedClockConfigSchema.parse({ type: 'fixed', hz })));

    act(() => {
      vi.advanceTimersByTime(interval);
    });
    expect(callback).not.toHaveBeenCalled(); // First tick, previousTimeRef.current is 0

    act(() => {
      vi.advanceTimersByTime(interval);
    });
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith(expect.any(Number));

    act(() => {
      vi.advanceTimersByTime(interval);
    });
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('should stop the loop when the component unmounts (requestAnimationFrame)', () => {
    const callback = vi.fn();
    const { unmount } = renderHook(() =>
      useGameLoop(
        callback,
        RequestAnimationFrameClockConfigSchema.parse({ type: 'requestAnimationFrame' }),
      ),
    );

    act(() => {
      vi.advanceTimersByTime(16);
    });
    act(() => {
      vi.advanceTimersByTime(16);
    });
    expect(callback).toHaveBeenCalledTimes(1);

    unmount();

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should stop the loop when the component unmounts (fixed clock)', () => {
    const callback = vi.fn();
    const hz = 60;
    const interval = 1000 / hz;
    const { unmount } = renderHook(() =>
      useGameLoop(callback, FixedClockConfigSchema.parse({ type: 'fixed', hz })),
    );

    act(() => {
      vi.advanceTimersByTime(interval);
    });
    expect(callback).not.toHaveBeenCalled(); // First tick, previousTimeRef.current is 0

    act(() => {
      vi.advanceTimersByTime(interval);
    });
    expect(callback).toHaveBeenCalledTimes(1);

    unmount();

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
