import { createWorldToScreenSystem } from './systems/WorldToScreenSystem';
import { CommandRouter } from './systems/CommandRouter';
import { IntentSystem } from './systems/IntentSystem';
import { createWorld } from 'bitecs';
import { createEventBus } from './event-bus';
import { Engine, Disposable } from './engine';
import { FrameInvalidator } from './frame-invalidator';
import { MockServer } from './systems/MockServer';
import { EntityUpdateSystem } from './systems/EntityUpdateSystem';
import { RenderStateSystem } from './systems/RenderStateSystem';
import { SceneConfig } from './schemas/scene';
import { BlueprintSystem } from './systems/BlueprintSystem';
import { blueprintHandlerRegistry } from './systems/blueprint-registry';
import { AnyBlueprint } from './schemas/blueprints';

export function createEngineDemo(scene: SceneConfig) {
  const world = createWorld();
  const bus = createEventBus();
  const frameInvalidator = new FrameInvalidator(bus);

  const pipelineSystems = [createWorldToScreenSystem()];
  const initialSystems: Disposable[] = [
    new MockServer(bus),
    new CommandRouter(bus),
    new IntentSystem(bus),
    new EntityUpdateSystem(world, bus, frameInvalidator),
    new BlueprintSystem(world, bus, frameInvalidator),
    frameInvalidator,
  ];
  const engine = new Engine(world, pipelineSystems, initialSystems, frameInvalidator, bus);

  scene.initialCameras.forEach((camConfig) => {
    const handler = blueprintHandlerRegistry.get(camConfig.type);
    handler?.(world, camConfig as AnyBlueprint);
  });
  scene.initialUi.forEach((uiConfig) => {
    const handler = blueprintHandlerRegistry.get(uiConfig.type);
    handler?.(world, uiConfig as AnyBlueprint);
  });
  if (scene.heartbeatEntity) {
    const handler = blueprintHandlerRegistry.get(scene.heartbeatEntity.type);
    handler?.(world, scene.heartbeatEntity as AnyBlueprint);
  }

  const renderState = new RenderStateSystem(world);

  return { engine, renderState, frameInvalidator, initialUiBlueprints: scene.initialUi };
}
