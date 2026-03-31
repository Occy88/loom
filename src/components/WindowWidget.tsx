import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useDraggable } from '../hooks/useDraggable';
import { useResizable } from '../hooks/useResizable';
import { useRenderView } from '../hooks/useRenderView';
import { Size2, Vec2 } from '../schemas/primitives';
import { useEngine } from '../useEngine';

type WindowWidgetProps = {
  // Runtime Props (from ECS)
  eid: number;
  position: Vec2;
  size: Size2;
  
  // Config Props (from DSL)
  minSize?: Size2;
  style?: any;
  targetCamera?: string; // ID of the camera entity to control
  
  // Optional Callbacks (can override internal logic)
  onDrag?: (position: Vec2) => void;
  onResize?: (size: Size2) => void;
  
  children?: React.ReactNode;
};

const DEFAULT_MIN_SIZE = { width: 100, height: 100 };

/**
 * A "Smart" Window Widget that can auto-wire itself to the engine if a `targetCamera` is provided.
 */
export function WindowWidget(props: WindowWidgetProps) {
  const { 
    position: initialPosition, 
    size: initialSize, 
    minSize = DEFAULT_MIN_SIZE, 
    style, 
    targetCamera, 
    children 
  } = props;
  
  const { bus } = useEngine();
  const renderView = useRenderView();

  // 0. Resolve Active State (Sync with Camera if targeted)
  // If we are controlling a camera, we MUST reflect its actual position/size,
  // otherwise the UI widget and the Engine Camera will de-sync.
  const activeState = useMemo(() => {
    if (targetCamera) {
      const camData = renderView.get(targetCamera);
      if (camData) {
        return {
          position: camData.viewportPos,
          size: camData.viewportSize,
        };
      }
    }
    // Fallback to the props passed (likely from the WindowWidget entity itself)
    return { position: initialPosition, size: initialSize };
  }, [targetCamera, renderView, initialPosition, initialSize]);

  const { position, size } = activeState;

  // 1. Auto-wire interactions
  const handleDrag = (newPos: Vec2) => {
    if (props.onDrag) {
      props.onDrag(newPos);
    } else if (targetCamera) {
      bus.publish('intent', { type: 'intent_move_widget', widgetId: targetCamera, position: newPos });
    }
  };

  const handleResize = (newSize: Size2) => {
    if (props.onResize) {
      props.onResize(newSize);
    } else if (targetCamera) {
      bus.publish('intent', { type: 'intent_resize_widget', widgetId: targetCamera, size: newSize });
    }
  };

  // 2. Hooks
  const { dragGesture } = useDraggable(position, { onDrag: handleDrag });
  const { resizeGesture } = useResizable(size, minSize, { onResize: handleResize });

  // 3. Styles
  const widgetStyle = useMemo(
    () => ({
      left: position?.x ?? 0,
      top: position?.y ?? 0,
      width: size?.width ?? 100,
      height: size?.height ?? 100,
    }),
    [position, size],
  );

  const styles = useMemo(() => createStyles(style || {}), [style]);

  return (
    <GestureDetector gesture={dragGesture}>
      <View style={[styles.diag, widgetStyle]}>
        {children}
        <GestureDetector gesture={resizeGesture}>
          <View style={styles.resizeHandle} />
        </GestureDetector>
      </View>
    </GestureDetector>
  );
}

const createStyles = (style: any) =>
  StyleSheet.create({
    diag: {
      position: 'absolute',
      backgroundColor: style.backgroundColor ?? 'rgba(0,0,0,0.5)',
      borderColor: style.borderColor ?? 'white',
      borderWidth: style.borderWidth ?? 1,
      borderRadius: style.borderRadius ?? 5,
      padding: style.padding ?? 10,
    },
    text: { color: '#fff', fontSize: 14, userSelect: 'none' as any },
    resizeHandle: { position: 'absolute', right: 0, bottom: 0, width: 20, height: 20 },
  });
