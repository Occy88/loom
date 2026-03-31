import { renderHook, act } from '@testing-library/react';
import { useResizable } from '../../src/hooks/useResizable';
import { vi, describe, it, expect, beforeEach } from 'vitest';

// Similar mock as useDraggable
let onUpdateFns: ((e: any) => void)[] = [];
let onEndFns: (() => void)[] = [];

vi.mock('react-native-gesture-handler', async () => {
  const actual = await vi.importActual('react-native-gesture-handler');
  return {
    ...actual,
    Gesture: {
      Pan: () => ({
        onUpdate: (fn: (e: any) => void) => {
          onUpdateFns.push(fn);
          return {
            onEnd: (endFn: () => void) => {
              onEndFns.push(endFn);
              return { onUpdateFns, onEndFns };
            },
          };
        },
      }),
    },
  };
});

describe('useResizable', () => {
  const initialSize = { width: 100, height: 100 };
  const minSize = { width: 50, height: 50 };

  beforeEach(() => {
    onUpdateFns = [];
    onEndFns = [];
  });

  it('should update size on resize', () => {
    const { result } = renderHook(() => useResizable(initialSize, minSize));

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const gesture = result.current.resizeGesture;
    const onUpdate = onUpdateFns[0];

    act(() => {
      onUpdate({ translationX: 20, translationY: 30 });
    });

    expect(result.current.size.value).toEqual({ width: 120, height: 130 });
  });

  it('should respect minimum size constraints', () => {
    const { result } = renderHook(() => useResizable(initialSize, minSize));

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const gesture = result.current.resizeGesture;
    const onUpdate = onUpdateFns[0];

    act(() => {
      onUpdate({ translationX: -80, translationY: -80 });
    });

    expect(result.current.size.value).toEqual({ width: 50, height: 50 });
  });

  it('should call onResizeEnd and update start size on end', () => {
    const onResizeEnd = vi.fn();
    const { result } = renderHook(() => useResizable(initialSize, minSize, onResizeEnd));

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const gesture = result.current.resizeGesture;
    const onUpdate = onUpdateFns[0];
    const onEnd = onEndFns[0];

    act(() => {
      onUpdate({ translationX: 20, translationY: 30 });
    });

    act(() => {
      onEnd();
    });

    expect(onResizeEnd).toHaveBeenCalledWith({ width: 120, height: 130 });

    expect((result.current as any).sizeStart.value).toEqual({ width: 120, height: 130 });
  });
});
