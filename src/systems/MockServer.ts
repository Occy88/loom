import { AppEventBus, E } from '../event-bus';
import { Disposable } from '../engine';

export class MockServer implements Disposable {
  private timerId: number | NodeJS.Timeout;
  private x = -1;
  private dir = 1;

  constructor(private eventBus: AppEventBus) {
    // Removed the initial setTimeout, just start the interval.
    this.timerId = setInterval(() => this.tick(), 1000 / 50);
  }

  public tick(): void {
    // REMOVED: The logic to create the heartbeat entity is gone.

    this.x += this.dir * 0.1;
    if (this.x > 1) {
      this.x = 1;
      this.dir = -1;
    } else if (this.x < -1) {
      this.x = -1;
      this.dir = 1;
    }

    this.eventBus.publish(E.ENTITY_COMMAND, {
      action: 'update',
      entityId: 'hb',
      components: [{ type: 'Transform', pos: { x: this.x, y: 0 } }],
    });
  }

  dispose(): void {
    clearInterval(this.timerId);
  }
}