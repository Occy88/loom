import mitt, { Emitter } from 'mitt';
import { EcsCommand, CreateFromBlueprintCommand } from './schemas/commands';
import { Intent } from './schemas/intents';

export type AppEvents = {
  frame_invalidated: boolean;
  entity_command: EcsCommand;
  blueprint_command: CreateFromBlueprintCommand; // <-- ADDED
  ecs_create: EcsCommand;
  ecs_update: EcsCommand;
  ecs_delete: EcsCommand;
  intent: Intent;
};

export const E = {
  FRAME_INVALIDATED: 'frame_invalidated',
  ENTITY_COMMAND: 'entity_command',
  BLUEPRINT_COMMAND: 'blueprint_command', // <-- ADDED
  ECS_CREATE: 'ecs_create',
  ECS_UPDATE: 'ecs_update',
  ECS_DELETE: 'ecs_delete',
  INTENT: 'intent',
} as const;

export function createEventBus() {
  const bus: Emitter<AppEvents> = mitt<AppEvents>();
  const sticky = new Map<keyof AppEvents, AppEvents[keyof AppEvents]>();
  return {
    subscribe<K extends keyof AppEvents>(
      type: K,
      fn: (p: AppEvents[K]) => void,
      withLast = false,
    ): () => void {
      bus.on(type, fn);
      if (withLast && sticky.has(type)) fn(sticky.get(type) as AppEvents[K]);
      return () => bus.off(type, fn);
    },
    publish<K extends keyof AppEvents>(type: K, payload: AppEvents[K], remember = false): void {
      if (remember) sticky.set(type, payload);
      bus.emit(type, payload);
    },
    peek<K extends keyof AppEvents>(type: K): AppEvents[K] | undefined {
      return sticky.get(type) as AppEvents[K] | undefined;
    },
    reset() {
      bus.all.clear();
      sticky.clear();
    },
  };
}
export type AppEventBus = ReturnType<typeof createEventBus>;
