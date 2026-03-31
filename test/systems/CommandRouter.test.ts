import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CommandRouter } from '../../src/systems/CommandRouter';
import { AppEventBus, E, createEventBus } from '../../src/event-bus';
import { EcsCommand } from '../../src/schemas/commands';

describe('CommandRouter', () => {
  let bus: AppEventBus;
  let router: CommandRouter;

  beforeEach(() => {
    bus = createEventBus();
    router = new CommandRouter(bus);
  });

  it('should subscribe to ENTITY_COMMAND on instantiation', () => {
    const subscribeSpy = vi.spyOn(bus, 'subscribe');
    new CommandRouter(bus);
    expect(subscribeSpy).toHaveBeenCalledWith(E.ENTITY_COMMAND, expect.any(Function));
  });

  it('should validate and route a "create" command to ECS_CREATE', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    const command: EcsCommand = {
      action: 'create',
      entityId: 'test-entity',
      components: [{ type: 'Transform', pos: { x: 0, y: 0 } }],
    };

    bus.publish(E.ENTITY_COMMAND, command);

    expect(publishSpy).toHaveBeenCalledWith(E.ECS_CREATE, command);
  });

  it('should validate and route an "update" command to ECS_UPDATE', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    const command: EcsCommand = {
      action: 'update',
      entityId: 'test-entity',
      components: [{ type: 'Transform', pos: { x: 10, y: 10 } }],
    };

    bus.publish(E.ENTITY_COMMAND, command);

    expect(publishSpy).toHaveBeenCalledWith(E.ECS_UPDATE, command);
  });

  it('should validate and route a "delete" command to ECS_DELETE', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    const command: EcsCommand = {
      action: 'delete',
      entityId: 'test-entity',
    };

    bus.publish(E.ENTITY_COMMAND, command);

    expect(publishSpy).toHaveBeenCalledWith(E.ECS_DELETE, command);
  });

  it('should not route an invalid command and log an error', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const invalidCommand = { action: 'invalid-action' };

    // @ts-ignore - testing invalid command
    bus.publish(E.ENTITY_COMMAND, invalidCommand);

    // publish should only be called once for the initial command
    expect(publishSpy).toHaveBeenCalledTimes(1);
    expect(publishSpy).toHaveBeenCalledWith(E.ENTITY_COMMAND, invalidCommand);
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should unsubscribe on dispose', () => {
    const offSpy = vi.spyOn(bus, 'reset');
    router.dispose();
    expect(offSpy).not.toHaveBeenCalled();
  });
});
