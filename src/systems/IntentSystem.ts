import { AppEventBus, E } from '../event-bus';
import { Disposable } from '../engine';
import { Intent, IntentSchema } from '../schemas/intents';
import { UpdateEntityCommand } from '../schemas/commands';

export class IntentSystem implements Disposable {
  private off: () => void;

  constructor(private bus: AppEventBus) {
    this.off = bus.subscribe(E.INTENT, (intent) => this.handleIntent(intent));
  }

  private handleIntent(intent: Intent) {
    const result = IntentSchema.safeParse(intent);
    if (!result.success) {
      console.error('Invalid intent received:', result.error);
      return;
    }

    const validatedIntent = result.data;
    let command: UpdateEntityCommand | undefined;

    switch (validatedIntent.type) {
      case 'intent_move_widget':
        console.log('MOVE WIDGET: ', command);
        command = {
          action: 'update',
          entityId: validatedIntent.widgetId,
          components: [{ type: 'RectTransform', pos: validatedIntent.position }],
        };
        break;
      case 'intent_resize_widget':
        command = {
          action: 'update',
          entityId: validatedIntent.widgetId,
          components: [{ type: 'RectTransform', size: validatedIntent.size }],
        };
        break;
    }

    if (command) {
      this.bus.publish(E.ENTITY_COMMAND, command);
    }
  }

  dispose() {
    this.off();
  }
}
