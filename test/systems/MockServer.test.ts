import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MockServer } from '../../src/systems/MockServer';
import { AppEventBus, E, createEventBus } from '../../src/event-bus';
import { Intent } from '../../src/schemas/intents';

describe('MockServer', () => {
  let bus: AppEventBus;
  let server: MockServer;

  beforeEach(() => {
    bus = createEventBus();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    if (server) server.dispose();
  });

  it('should publish a BLUEPRINT_COMMAND on the first tick and then INTENT commands', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    server = new MockServer(bus);

    vi.advanceTimersByTime(100); // Advance past the initial setTimeout

    expect(publishSpy).toHaveBeenCalledTimes(2);

    // Check the INTENT command
    const [intentEvent, intentCommand] = publishSpy.mock.calls[1];
    expect(intentEvent).toBe(E.INTENT);
    expect(intentCommand.type).toBe('intent_move_widget');
    expect(intentCommand.widgetId).toBe('hb');
    expect(intentCommand.position).toEqual({ x: expect.any(Number), y: 0 });
  });

  it('should change the position value on subsequent ticks', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    server = new MockServer(bus);

    vi.advanceTimersByTime(100); // Advance past the initial setTimeout

    // First tick (after initial blueprint command)
    server.tick();
    const command1 = publishSpy.mock.calls[2][1] as Intent; // Now the third call
    const x1 = command1.position.x;

    server.tick();

    const command2 = publishSpy.mock.calls[3][1] as Intent; // Now the fourth call
    const x2 = command2.position.x;

    expect(x1).not.toBe(x2);
  });

  it('should clean up the timer on dispose', () => {
    const publishSpy = vi.spyOn(bus, 'publish');
    server = new MockServer(bus);
    server.dispose();
    vi.advanceTimersByTime(1000);
    expect(publishSpy).not.toHaveBeenCalled();
  });
});
