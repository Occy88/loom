import { IWorld } from 'bitecs';
import { AppEventBus, E } from '../event-bus';
import { Disposable } from '../engine';
import { CreateFromBlueprintCommand, CreateFromBlueprintCommandSchema } from '../schemas/commands';
import { FrameInvalidator } from '../frame-invalidator';
import { blueprintHandlerRegistry } from './blueprint-registry';

export class BlueprintSystem implements Disposable {
  private off: () => void;

  constructor(
    private world: IWorld,
    private bus: AppEventBus,
    private frameInvalidator: FrameInvalidator,
  ) {
    this.off = bus.subscribe(E.BLUEPRINT_COMMAND, (cmd) => this.handleCommand(cmd));
  }

  private handleCommand(command: CreateFromBlueprintCommand) {
    const result = CreateFromBlueprintCommandSchema.safeParse(command);
    if (!result.success) {
      console.error('Invalid blueprint command:', result.error);
      return;
    }

    const { blueprint } = result.data;
    const handler = blueprintHandlerRegistry.get(blueprint.type);

    if (handler) {
      handler(this.world, blueprint);
      this.frameInvalidator.request();
    } else {
      console.warn(`No blueprint handler registered for type: "${blueprint.type}"`);
    }
  }

  dispose() {
    this.off();
  }
}
