import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createEventBus, E } from '../src/event-bus';
import { FrameInvalidator } from '../src/frame-invalidator';

describe('FrameInvalidator', () => {
  let bus: ReturnType<typeof createEventBus>;
  let frameInvalidator: FrameInvalidator;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(global, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
      // Immediately invoke the callback for testing purposes
      cb(performance.now());
      return 1;
    });
    vi.spyOn(global, 'cancelAnimationFrame');

    bus = createEventBus();
    frameInvalidator = new FrameInvalidator(bus);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should schedule a frame on first request', () => {
    const busSpy = vi.spyOn(bus, 'publish');
    frameInvalidator.request();
    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(1);
    expect(busSpy).toHaveBeenCalledWith(E.FRAME_INVALIDATED, true);
  });

  it('should not schedule multiple frames if one is already pending', () => {
    // Overwrite mock to not immediately resolve
    vi.spyOn(global, 'requestAnimationFrame').mockReturnValue(1);

    frameInvalidator.request();
    frameInvalidator.request();
    frameInvalidator.request();

    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it('should allow a new frame to be scheduled after the previous one completes', () => {
    frameInvalidator.request();
    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(1);

    frameInvalidator.request();
    expect(global.requestAnimationFrame).toHaveBeenCalledTimes(2);
  });

  it('should dispose correctly by cancelling any pending frame', () => {
    // Overwrite mock to not immediately resolve
    vi.spyOn(global, 'requestAnimationFrame').mockReturnValue(123);

    frameInvalidator.request();
    frameInvalidator.dispose();

    expect(global.cancelAnimationFrame).toHaveBeenCalledWith(123);
  });
});
