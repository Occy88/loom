import { IWorld } from 'bitecs';
import { ComponentType, getComponent, getComponentSchema } from '../schemas/components';
import { findHandler } from './schema-handler-registry';

/**
 * A generic, schema-driven function that updates a component's data for a given entity.
 * It iterates through the component's schema and uses the handler registry
 * to find and execute the correct logic for applying the update.
 *
 * @param world The bitecs world.
 * @param componentType The type of the component to update (e.g., 'Transform').
 * @param eid The entity ID.
 * @param data The update data payload.
 */
export function applyComponentUpdate(
  world: IWorld,
  componentType: ComponentType,
  eid: number,
  data: any,
) {
  const componentBitecs = getComponent(componentType);
  const schema = getComponentSchema(componentType);

  for (const key in schema.shape) {
    // <-- CORRECT: Iterate over schema.shape
    if (data[key] === undefined) {
      continue;
    }

    const propSchema = schema.shape[key as keyof typeof schema.shape];
    const propBitecs = componentBitecs[key as keyof typeof componentBitecs];
    const value = data[key];

    const handler = findHandler(propSchema);
    if (handler) {
      handler.apply(propBitecs, eid, value);
    }
  }
}
