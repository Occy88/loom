import { AppEventBus, E } from '../event-bus';
import { Disposable } from '../engine';
import { EcsCommand, EcsCommandSchema } from '../schemas/commands';

const actionToEventMap: { [K in EcsCommand['action']]: typeof E[keyof typeof E] } = {
  create: E.ECS_CREATE,
  update: E.ECS_UPDATE,
  delete: E.ECS_DELETE,
};

export class CommandRouter implements Disposable {
  private off: () => void;

  constructor(private eventBus: AppEventBus) {
    this.off = eventBus.subscribe(E.ENTITY_COMMAND, (command) => {
      this.handleCommand(command);
    });
  }

  private handleCommand(command: EcsCommand) {
    const result = EcsCommandSchema.safeParse(command);
    if (!result.success) {
      console.error('Invalid entity command:', result.error);
      return;
    }

    const validatedCommand = result.data;
    const eventType = actionToEventMap[validatedCommand.action];

    if (eventType) {
      this.eventBus.publish(eventType, validatedCommand);
    }
  }

  dispose() {
    this.off();
  }
}
