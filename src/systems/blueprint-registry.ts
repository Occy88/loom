import { IWorld } from 'bitecs';
import { AnyBlueprint } from '../schemas/blueprints';
import { EntityFactory } from './EntityFactory';

// A handler is a function that takes the world and a specific blueprint config
type BlueprintHandler = (world: IWorld, blueprint: AnyBlueprint) => void;

// The registry maps a blueprint 'type' string to its creation handler
export const blueprintHandlerRegistry = new Map<string, BlueprintHandler>();

// Register handlers
blueprintHandlerRegistry.set('Camera', (world, bp) => EntityFactory.createCamera(world, bp as any));
blueprintHandlerRegistry.set('Heartbeat', (world, bp) =>
  EntityFactory.createHeartbeat(world, bp as any),
);
blueprintHandlerRegistry.set('UIWidget', (world, bp) =>
  EntityFactory.createUIWidget(world, bp as any),
);
