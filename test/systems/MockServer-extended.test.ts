import { MockServer } from '../../src/systems/MockServer';
import { createEventBus } from '../../src/event-bus';
import { vi, describe, it, expect, beforeEach } from 'vitest';

describe('MockServer (extended coverage)', () => {
  let bus: ReturnType<typeof createEventBus>;

  beforeEach(() => {
    vi.useFakeTimers();
    bus = createEventBus();
  });

  it('should reverse direction when x > 1', () => {
    const server = new MockServer(bus);
    (server as any).x = 0.95;
    (server as any).dir = 1;

    server.tick(); // x becomes 1.05
    expect((server as any).x).toBe(1); // Clamped to 1
    expect((server as any).dir).toBe(-1); // Direction reversed
  });

  it('should reverse direction when x < -1', () => {
    const server = new MockServer(bus);
    (server as any).x = -0.95;
    (server as any).dir = -1;

    server.tick(); // x becomes -1.05
    expect((server as any).x).toBe(-1); // Clamped to -1
    expect((server as any).dir).toBe(1); // Direction reversed
  });
});
