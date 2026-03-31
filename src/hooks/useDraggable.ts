import { useSharedValue, runOnJS } from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import { vec2 } from '../utils';

type DraggableCallbacks = {
  onDrag?: (position: vec2) => void;
  onDragEnd?: (position: vec2) => void;
};

export function useDraggable(initialPosition: vec2, callbacks?: DraggableCallbacks) {
  // Mirrors the prop to the UI thread.
  const externalPosition = useSharedValue(initialPosition);
  // The active drag offset.
  const offset = useSharedValue(initialPosition);
  // The baseline position when the drag started.
  const start = useSharedValue(initialPosition);

  // Sync prop updates to the shared value (e.g. when ECS updates the position)
  useEffect(() => {
    externalPosition.value = initialPosition;
  }, [initialPosition.x, initialPosition.y]);

  const dragGesture = Gesture.Pan()
    .onStart(() => {
      // Capture the latest true position as our baseline
      start.value = externalPosition.value;
      offset.value = externalPosition.value;
    })
    .onUpdate((e) => {
      // Calculate new position relative to the baseline established at start
      const nextPos = {
        x: e.translationX + start.value.x,
        y: e.translationY + start.value.y,
      };
      offset.value = nextPos;
      
      if (callbacks?.onDrag) {
        runOnJS(callbacks.onDrag)(nextPos);
      }
    })
    .onEnd(() => {
      // Update start to match final offset, though onStart will overwrite this next time anyway.
      start.value = offset.value;
      if (callbacks?.onDragEnd) {
        runOnJS(callbacks.onDragEnd)(offset.value);
      }
    });

  return { offset, dragGesture };
}
