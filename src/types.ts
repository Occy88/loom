import { Engine } from './engine';
import { RenderStateSystem } from './systems/RenderStateSystem';
import { FrameInvalidator } from './frame-invalidator';
import { EngineConfig } from './schemas/config';
import { AppEventBus } from './event-bus';
import { UIWidgetBlueprint } from './schemas/blueprints/ui-widget';

export type EngineContextValue = {
  engine: Engine;
  renderState: RenderStateSystem;
  frameInvalidator: FrameInvalidator;
  config: EngineConfig;
  bus: AppEventBus;
  initialUiBlueprints: UIWidgetBlueprint[]; // Add this field
};

