import { useSharedValue } from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';
import { Size2 } from '../schemas/primitives';

type ResizableCallbacks = {
  onResize?: (size: Size2) => void;
  onResizeEnd?: (size: Size2) => void;
};

export function useResizable(initialSize: Size2, minSize: Size2, callbacks?: ResizableCallbacks) {
  const size = useSharedValue(initialSize);
  const sizeStart = useSharedValue(initialSize);

  const resizeGesture = Gesture.Pan()
    .onUpdate((e) => {
      size.value = {
        width: Math.max(minSize.width, sizeStart.value.width + e.translationX),
        height: Math.max(minSize.height, sizeStart.value.height + e.translationY),
      };
      if (callbacks?.onResize) {
        callbacks.onResize(size.value);
      }
    })
    .onEnd(() => {
      sizeStart.value = { width: size.value.width, height: size.value.height };
      if (callbacks?.onResizeEnd) {
        callbacks.onResizeEnd(size.value);
      }
    });

  return { size, resizeGesture };
}
