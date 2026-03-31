import { describe, it, expect, beforeEach, vi } from 'vitest';
import { bus, E } from '../src/event-bus';
import { vec2 } from 'gl-matrix';

// Reset the bus before each test to ensure isolation
beforeEach(() => {
  bus.reset();
});

describe('eventBus', () => {
  it('should allow a subscriber to receive an event', () => {
    const callback = vi.fn();
    bus.subscribe(E.FRAME_INVALIDATED, callback);
    bus.publish(E.FRAME_INVALIDATED, true);
    expect(callback).toHaveBeenCalledWith(true);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('should allow multiple subscribers to receive an event', () => {
    const callback1 = vi.fn();
    const callback2 = vi.fn();
    bus.subscribe(E.FRAME_INVALIDATED, callback1);
    bus.subscribe(E.FRAME_INVALIDATED, callback2);
    bus.publish(E.FRAME_INVALIDATED, false);
    expect(callback1).toHaveBeenCalledWith(false);
    expect(callback2).toHaveBeenCalledWith(false);
  });

  it('should allow unsubscribing from an event', () => {
    const callback = vi.fn();
    const unsubscribe = bus.subscribe(E.FRAME_INVALIDATED, callback);
    unsubscribe();
    bus.publish(E.FRAME_INVALIDATED, true);
    expect(callback).not.toHaveBeenCalled();
  });

  it('should handle different event types correctly', () => {
    const frameCallback = vi.fn();
    const entityCallback = vi.fn();
    const payload = [{ id: 'test', pos: vec2.fromValues(1, 2) }];

    bus.subscribe(E.FRAME_INVALIDATED, frameCallback);
    bus.subscribe(E.SERVER_ENTITY_UPDATE, entityCallback);

    bus.publish(E.SERVER_ENTITY_UPDATE, payload);

    expect(frameCallback).not.toHaveBeenCalled();
    expect(entityCallback).toHaveBeenCalledWith(payload);
  });

  describe('sticky events', () => {
    it('should not provide the last event by default', () => {
      const callback = vi.fn();
      bus.publish(E.FRAME_INVALIDATED, true, true); // remember this event
      bus.subscribe(E.FRAME_INVALIDATED, callback);
      expect(callback).not.toHaveBeenCalled();
    });

    it('should provide the last event if withLast is true', () => {
      const callback = vi.fn();
      bus.publish(E.FRAME_INVALIDATED, true, true);
      bus.subscribe(E.FRAME_INVALIDATED, callback, true);
      expect(callback).toHaveBeenCalledWith(true);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should still receive new events after getting the last one', () => {
      const callback = vi.fn();
      bus.publish(E.FRAME_INVALIDATED, true, true);
      bus.subscribe(E.FRAME_INVALIDATED, callback, true);

      expect(callback).toHaveBeenCalledTimes(1);

      bus.publish(E.FRAME_INVALIDATED, false);
      expect(callback).toHaveBeenCalledWith(false);
      expect(callback).toHaveBeenCalledTimes(2);
    });

    it('should allow peeking at the last remembered value', () => {
      expect(bus.peek(E.FRAME_INVALIDATED)).toBeUndefined();
      bus.publish(E.FRAME_INVALIDATED, true, true);
      expect(bus.peek(E.FRAME_INVALIDATED)).toBe(true);
    });
  });
});
