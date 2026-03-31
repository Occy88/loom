import { IWorld } from 'bitecs';
import { AppEventBus, E } from '../event-bus';
import { Disposable } from '../engine';
import { addComponent, addEntity, removeEntity, updateComponent } from '../dsl/ecs-crud';
import { FrameInvalidator } from '../frame-invalidator';
import {
  CreateEntityCommand as CreateEntity,
  DeleteEntityCommand as DeleteEntity,
  UpdateEntityCommand as UpdateEntity,
} from '../schemas/commands';

export class EntityUpdateSystem implements Disposable {
  private disposers: (() => void)[];

  constructor(
    private world: IWorld,
    eventBus: AppEventBus,
    private frameInvalidator: FrameInvalidator,
  ) {
    this.disposers = [
      eventBus.subscribe(E.ECS_CREATE, (command) => this.handleCreate(command as CreateEntity)),
      eventBus.subscribe(E.ECS_UPDATE, (command) => this.handleUpdate(command as UpdateEntity)),
      eventBus.subscribe(E.ECS_DELETE, (command) => this.handleDelete(command as DeleteEntity)),
    ];
  }

  private handleCreate(command: CreateEntity) {
    addEntity(this.world, command.entityId);
    for (const componentData of command.components) {
      addComponent(this.world, command.entityId, componentData.type, componentData);
    }
    this.frameInvalidator.request();
  }

  private handleUpdate(command: UpdateEntity) {
    for (const componentData of command.components) {
      updateComponent(this.world, command.entityId, componentData.type, componentData);
    }
    this.frameInvalidator.request();
  }

  private handleDelete(command: DeleteEntity) {
    removeEntity(this.world, command.entityId);
    this.frameInvalidator.request();
  }

  dispose() {
    this.disposers.forEach((d) => d());
  }
}
