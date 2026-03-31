import { describe, it, expect } from 'vitest';
import { EngineConfigSchema } from '../src/schemas/config';
import { SceneConfigSchema } from '../src/schemas/scene';
import { C } from '../src/config/engine-defaults';

// Define the constants as they would be in index.tsx
const initialEngineConfig = EngineConfigSchema.parse({
  diagnosticsWidget: {
    initialPos: C.DIAG.INITIAL_POS,
    initialSize: C.DIAG.INITIAL_SIZE,
    minSize: C.DIAG.MIN_SIZE,
    style: C.DIAG.STYLE,
  },
});

const getInitialSceneConfig = (width: number, height: number) =>
  SceneConfigSchema.parse({
    initialCameras: [
      {
        id: 'main-camera',
        type: 'Camera',
        viewportPos: { x: 0, y: 0 },
        viewportSize: { width: width, height: height },
        worldPos: { x: -1, y: -1 },
        worldSize: { width: 2, height: 2 },
        debug: true,
      },
    ],
  });

describe('EngineDemo Configurations', () => {
  it('initialEngineConfig should match EngineConfigSchema', () => {
    expect(() => EngineConfigSchema.parse(initialEngineConfig)).not.toThrow();
  });

  it('getInitialSceneConfig should match SceneConfigSchema', () => {
    const width = 1024;
    const height = 768;
    const sceneConfig = getInitialSceneConfig(width, height);
    expect(() => SceneConfigSchema.parse(sceneConfig)).not.toThrow();

    // Additional checks for specific values if needed
    expect(sceneConfig.initialCameras[0].viewportSize.width).toBe(width);
    expect(sceneConfig.initialCameras[0].viewportSize.height).toBe(height);
  });

  it('initialEngineConfig should have correct diagnosticsWidget properties', () => {
    expect(initialEngineConfig.diagnosticsWidget.initialPos).toEqual(C.DIAG.INITIAL_POS);
    expect(initialEngineConfig.diagnosticsWidget.initialSize).toEqual(C.DIAG.INITIAL_SIZE);
    expect(initialEngineConfig.diagnosticsWidget.minSize).toEqual(C.DIAG.MIN_SIZE);
    expect(initialEngineConfig.diagnosticsWidget.style).toEqual(C.DIAG.STYLE);
  });

  it('getInitialSceneConfig should have correct camera and heartbeat entity properties', () => {
    const width = 800;
    const height = 600;
    const sceneConfig = getInitialSceneConfig(width, height);

    expect(sceneConfig.initialCameras).toHaveLength(1);

    const mainCamera = sceneConfig.initialCameras[0];
    expect(mainCamera.id).toBe('main-camera');
    expect(mainCamera.viewportSize.width).toBe(width);
    expect(mainCamera.viewportSize.height).toBe(height);

    expect(sceneConfig.heartbeatEntity).toBeUndefined();
  });
});
