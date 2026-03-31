import { renderHook, act } from '@testing-library/react';
import { useDraggable } from '../../src/hooks/useDraggable';
import { vi, describe, it, expect } from 'vitest';

// We mock the Gesture.Pan part to simulate gesture events.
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
              // Return a mock gesture object
              return { onUpdateFns, onEndFns };
            },
          };
        },
      }),
    },
  };
});

describe('useDraggable', () => {
  beforeEach(() => {
    // Clear listeners before each test
    onUpdateFns = [];
    onEndFns = [];
  });

  it('should update offset on drag', () => {
    const { result } = renderHook(() => useDraggable({ x: 100, y: 100 }));

    // Simulate the gesture being attached
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const gesture = result.current.dragGesture;
    const onUpdate = onUpdateFns[0];

    act(() => {
      onUpdate({ translationX: 50, translationY: -20 });
    });

    expect(result.current.offset.value).toEqual({ x: 150, y: 80 });
  });

  it('should call onDragEnd and update start position on end', () => {
    const onDragEnd = vi.fn();
    const { result } = renderHook(() => useDraggable({ x: 100, y: 100 }, onDragEnd));

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const gesture = result.current.dragGesture;
    const onUpdate = onUpdateFns[0];
    const onEnd = onEndFns[0];

    act(() => {
      onUpdate({ translationX: 50, translationY: -20 });
    });

    act(() => {
      onEnd();
    });

    expect(onDragEnd).toHaveBeenCalledWith({ x: 150, y: 80 });
    // Verify the internal 'start' ref is updated for the next drag

    expect((result.current as any).start.value).toEqual({ x: 150, y: 80 });
  });
});
