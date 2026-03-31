import React, { useMemo, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Canvas } from '@shopify/react-native-skia';
import { EngineContext } from './EngineContext';
import { createEngineDemo } from './engine-setup';
import { useGameLoop } from './useGameLoop';
import { ReactSkiaAdapter } from './components/ReactSkiaAdapter';
import { ReactOverlay } from './components/ReactOverlay';
import { EngineConfig } from './schemas/config';
import { SceneConfig } from './schemas/scene';

type EngineProps = {
  config: EngineConfig;
  scene: SceneConfig;
  children?: React.ReactNode;
};

export function Engine({ config, scene, children }: EngineProps) {
  const { engine, renderState, frameInvalidator, initialUiBlueprints } = useMemo(() => createEngineDemo(scene), [scene]);

  const contextValue = useMemo(
    () => ({
      engine,
      renderState,
      frameInvalidator,
      config,
      bus: engine.bus,
      initialUiBlueprints,
    }),
    [engine, renderState, frameInvalidator, config, initialUiBlueprints],
  );

  const runEnginePipeline = useCallback(() => engine.runPipeline(), [engine]);
  useGameLoop(runEnginePipeline, config.clock);
  useEffect(() => () => engine.dispose(), [engine]);

  return (
    <EngineContext.Provider value={contextValue}>
      <View style={styles.container}>
        <Canvas style={StyleSheet.absoluteFill}>
          <ReactSkiaAdapter
            engine={engine}
            renderState={renderState}
            clockType={config.clock.type}
          />
        </Canvas>
        <ReactOverlay />
        {children}
      </View>
    </EngineContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
