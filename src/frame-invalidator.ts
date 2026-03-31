import { AppEventBus, E } from './event-bus';
import { Disposable } from './engine';

export class FrameInvalidator implements Disposable {
  private scheduled = false;
  private rafId: number | null = null;

  constructor(private eventBus: AppEventBus) {}

  public request(): void {
    if (this.scheduled) {
      return; // A frame is already scheduled.
    }
    this.scheduled = true;
    this.rafId = requestAnimationFrame(() => {
      this.eventBus.publish(E.FRAME_INVALIDATED, true);
      this.scheduled = false;
      this.rafId = null;
    });
  }

  dispose() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }
}
