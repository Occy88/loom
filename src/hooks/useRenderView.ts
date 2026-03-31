import { useState, useEffect } from 'react';
import { useEngine } from '../useEngine';
import { E } from '../event-bus';
import { RenderableView } from '../systems/RenderStateSystem';

export const useRenderView = () => {
  const { renderState, bus, engine } = useEngine();

  const [renderView, setRenderView] = useState<RenderableView>(() => {
    engine.runPipeline();
    return renderState.getView();
  });

  useEffect(() => {
    const unsubscribe = bus.subscribe(E.FRAME_INVALIDATED, () => {
      // Run the pipeline to ensure all computed components (e.g. ScreenTransform) are fresh.
      engine.runPipeline();
      setRenderView(renderState.getView());
    });
    return unsubscribe;
  }, [bus, renderState, engine]);

  return renderView;
};
