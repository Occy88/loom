import { IWorld, pipe, System, hasComponent } from 'bitecs';
import { Transform } from './components';
import { engineStore } from './store';
import { vec2 } from './utils';
import { FrameInvalidator } from './frame-invalidator';
import { AppEventBus } from './event-bus';

export interface Disposable {
  dispose(): void;
}

/**
 * The central orchestrator for the entire ECS (Entity Component System). Its
 * responsibilities are to:
 * 1. Hold the `bitecs` world instance.
 * 2. Manage the main "game loop" pipeline, which is a sequence of systems
 *    that operate on the world's entities and components.
 * 3. Control the lifecycle of other services and event-based systems,
 *    ensuring they are properly initialized and disposed of.
 * 4. Provide a limited, high-level API for the UI to interact with the
 *    engine state (e.g., updating a camera's viewport).
 */
export class Engine implements Disposable {
  private pipeline: System;
  private disposables: Disposable[] = [];
  private frameInvalidator: FrameInvalidator;
  public readonly bus: AppEventBus;

  constructor(
    public readonly world: IWorld,
    pipelineSystems: System[],
    initialSystems: Disposable[],
    frameInvalidator: FrameInvalidator,
    bus: AppEventBus,
  ) {
    this.pipeline = pipe(...pipelineSystems);
    this.disposables.push(...initialSystems);
    this.frameInvalidator = frameInvalidator;
    this.bus = bus;
  }

  public runPipeline(): void {
    this.pipeline(this.world);
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
    this.disposables = [];
  }

  getTransform(id: string): vec2 | null {
    const eid = engineStore.getState().getEid(id);
    if (eid === undefined) return null;
    return hasComponent(this.world, Transform, eid) ? vec2.clone(Transform.pos[eid]) : null;
  }
}
