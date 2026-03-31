// Core
export { Engine as LoomEngine } from './engine';
export { Engine as EngineComponent } from './Engine';
export { EngineContext } from './EngineContext';
export { createEngineDemo } from './engine-setup';
export { AppEventBus, createEventBus } from './event-bus';
export { FrameInvalidator } from './frame-invalidator';
export { engineStore } from './store';

// Components (bitecs)
export { Transform, Velocity, Renderable, Camera, CameraTarget, RectTransform, ScreenTransform, UI, Heartbeat } from './components';

// DSL
export { createEntity, updateEntity, deleteEntity } from './dsl/ecs-crud';
export { applyComponentUpdate } from './dsl/generic-updater';
export { schemaHandlerRegistry } from './dsl/schema-handler-registry';

// Schemas
export { Vec2, Size2 } from './schemas/primitives';
export { ComponentUpdateSchema } from './schemas/components';
export { EcsCommandSchema } from './schemas/commands';
export { IntentSchema } from './schemas/intents';
export { EngineConfigSchema } from './schemas/config';
export { SceneConfigSchema } from './schemas/scene';
export type { SceneConfig } from './schemas/scene';
export type { EngineConfig } from './schemas/config';
export { AnyBlueprintSchema } from './schemas/blueprints';
export { CameraBlueprintSchema } from './schemas/blueprints/camera';
export { UIWidgetBlueprintSchema } from './schemas/blueprints/ui-widget';
export type { UIWidgetBlueprint } from './schemas/blueprints/ui-widget';

// Systems
export { CommandRouter } from './systems/CommandRouter';
export { IntentSystem } from './systems/IntentSystem';
export { EntityUpdateSystem } from './systems/EntityUpdateSystem';
export { BlueprintSystem } from './systems/BlueprintSystem';
export { EntityFactory } from './systems/EntityFactory';
export { RenderStateSystem } from './systems/RenderStateSystem';
export { WorldToScreenSystem } from './systems/WorldToScreenSystem';
export { blueprintHandlerRegistry } from './systems/blueprint-registry';

// React Components
export { ReactSkiaAdapter } from './components/ReactSkiaAdapter';
export { ReactOverlay } from './components/ReactOverlay';
export { WindowWidget } from './components/WindowWidget';

// Hooks
export { useEngine } from './useEngine';
export { useGameLoop } from './useGameLoop';
export { useDraggable } from './hooks/useDraggable';
export { useResizable } from './hooks/useResizable';
export { useRenderView } from './hooks/useRenderView';

// Rendering
export { RenderableFactory } from './rendering/RenderableFactory';

// Registries
export { registerUIComponent, getUIComponent } from './registries/ui-registry';

// Utils
export * from './utils';

// Types
export type { EngineContextValue } from './types';
export type { Disposable } from './engine';
