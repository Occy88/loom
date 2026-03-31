import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createWorld, IWorld } from 'bitecs';
import { EntityUpdateSystem } from '../../src/systems/EntityUpdateSystem';
import { AppEventBus, createEventBus, E } from '../../src/event-bus';
import { FrameInvalidator } from '../../src/frame-invalidator';
import * as ecsCrud from '../../src/dsl/ecs-crud';
import {
  CreateEntityCommand as CreateEntity,
  DeleteEntityCommand as DeleteEntity,
  UpdateEntityCommand as UpdateEntity,
} from '../../src/schemas/commands';

vi.mock('../../src/dsl/ecs-crud');

describe('EntityUpdateSystem', () => {
  let world: IWorld;
  let bus: AppEventBus;
  let frameInvalidator: FrameInvalidator;

  beforeEach(() => {
    world = createWorld();
    bus = createEventBus();
    frameInvalidator = { request: vi.fn(), dispose: vi.fn() } as unknown as FrameInvalidator;
    new EntityUpdateSystem(world, bus, frameInvalidator);
    vi.clearAllMocks();
  });

  it('should handle ECS_CREATE event and call addEntity and addComponent', () => {
    const command: CreateEntity = {
      action: 'create',
      entityId: 'test-entity',
      components: [{ type: 'Transform', pos: { x: 0, y: 0 } }],
    };

    bus.publish(E.ECS_CREATE, command);

    expect(ecsCrud.addEntity).toHaveBeenCalledWith(world, 'test-entity');
    expect(ecsCrud.addComponent).toHaveBeenCalledWith(
      world,
      'test-entity',
      'Transform',
      command.components[0],
    );
    expect(frameInvalidator.request).toHaveBeenCalled();
  });

  it('should handle ECS_UPDATE event and call updateComponent', () => {
    const command: UpdateEntity = {
      action: 'update',
      entityId: 'test-entity',
      components: [{ type: 'Transform', pos: { x: 10, y: 10 } }],
    };

    bus.publish(E.ECS_UPDATE, command);

    expect(ecsCrud.updateComponent).toHaveBeenCalledWith(
      world,
      'test-entity',
      'Transform',
      command.components[0],
    );
    expect(frameInvalidator.request).toHaveBeenCalled();
  });

  it('should handle ECS_DELETE event and call removeEntity', () => {
    const command: DeleteEntity = {
      action: 'delete',
      entityId: 'test-entity',
    };

    bus.publish(E.ECS_DELETE, command);

    expect(ecsCrud.removeEntity).toHaveBeenCalledWith(world, 'test-entity');
    expect(frameInvalidator.request).toHaveBeenCalled();
  });

  it('should dispose all event subscriptions', () => {
    const unsubscribe = vi.fn();
    const subscribeSpy = vi.spyOn(bus, 'subscribe').mockReturnValue(unsubscribe);
    const systemWithSpy = new EntityUpdateSystem(world, bus, frameInvalidator);

    systemWithSpy.dispose();

    expect(subscribeSpy).toHaveBeenCalledTimes(3);
    expect(unsubscribe).toHaveBeenCalledTimes(3);
  });
});
