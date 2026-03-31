import { Engine } from '../engine';
import React, { useEffect, useState } from 'react';
import { Group, Rect as SkiaRect } from '@shopify/react-native-skia';
import { E, AppEventBus } from '../event-bus';
import { RenderStateSystem } from '../systems/RenderStateSystem';
import { RenderableFactory } from '../rendering/RenderableFactory';
import { EngineClockConfig } from '../schemas/config';

/**
 * The primary rendering component that acts as the bridge between the data-oriented
 * ECS world and the visual Skia canvas. It subscribes to the `FRAME_INVALIDATED` event
 * from the event bus. When the event is received, it invokes the `RenderStateSystem`
 * to get the latest scene graph and efficiently renders the resulting shapes and
 * viewports to the Skia canvas.
 */
export const ReactSkiaAdapter: React.FC<{
  engine: Engine;
  renderState: RenderStateSystem;
  clockType: EngineClockConfig['type'];
}> = React.memo(({ engine, renderState, clockType }) => {
  // Initial render must also run the pipeline
  const [renderView, setRenderView] = useState(() => {
    engine.runPipeline();
    return renderState.getView();
  });

  useEffect(() => {
    const unsubscribe = engine.bus.subscribe(E.FRAME_INVALIDATED, () => {
      // THE CORE FIX FOR THE DORMANT PIPELINE
      // 1. Run systems to compute fresh data (e.g., ScreenTransform)
      if (clockType === 'lazy') {
        engine.runPipeline();
      }
      // 2. Now get the view model using the fresh data
      setRenderView(renderState.getView());
    });
    return unsubscribe;
  }, [engine, renderState, clockType]); // Include bus in dependency array

  return (
    <>
      {Array.from(renderView.values()).map((cam) => (
        <React.Fragment key={cam.id}>
          {cam.debug && (
            <SkiaRect
              x={cam.viewportPos.x}
              y={cam.viewportPos.y}
              width={cam.viewportSize.width}
              height={cam.viewportSize.height}
              color='cyan'
              strokeWidth={1}
              style='stroke'
            />
          )}
          <Group
            transform={[{ translateX: cam.viewportPos.x }, { translateY: cam.viewportPos.y }]}
            clip={{
              x: 0,
              y: 0,
              width: cam.viewportSize.width,
              height: cam.viewportSize.height,
            }}
          >
            {Array.from(cam.nodes.entries()).map(([eid, node]) => {
              const Cmp = RenderableFactory.getSkiaComponent(node);
              const skiaProps = RenderableFactory.getSkiaProps(node);
              return <Cmp key={eid} {...skiaProps} />;
            })}
          </Group>
        </React.Fragment>
      ))}
    </>
  );
});
ReactSkiaAdapter.displayName = 'ReactSkiaAdapter';
