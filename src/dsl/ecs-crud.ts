import {
  addComponent as addComponentBitecs,
  addEntity as addEntityBitecs,
  hasComponent as hasComponentBitecs,
  IWorld,
  removeComponent as removeComponentBitecs,
  removeEntity as removeEntityBitecs,
} from 'bitecs';
import { engineStore } from '../store';
import { ComponentType, getComponent } from '../schemas/components';
import { applyComponentUpdate } from './generic-updater';

export function addEntity(world: IWorld, id: string) {
  const eid = addEntityBitecs(world);
  engineStore.getState().mapId(id, eid);
  return eid;
}

export function removeEntity(world: IWorld, id: string) {
  const eid = engineStore.getState().getEid(id);
  if (eid === undefined) return;
  removeEntityBitecs(world, eid);
  engineStore.getState().deleteMapping(id);
}

export function hasComponent(world: IWorld, id: string, component: ComponentType) {
  const eid = engineStore.getState().getEid(id);
  if (eid === undefined) return false;
  const componentBitecs = getComponent(component);
  return hasComponentBitecs(world, componentBitecs, eid);
}

export function addComponent<T extends ComponentType>(
  world: IWorld,
  id: string,
  component: T,
  data: any,
) {
  const eid = engineStore.getState().getEid(id);
  if (eid === undefined) return;
  const componentBitecs = getComponent(component);
  addComponentBitecs(world, componentBitecs, eid);
  applyComponentUpdate(world, component, eid, data);
}

export function updateComponent<T extends ComponentType>(
  world: IWorld,
  id: string,
  component: T,
  data: any,
) {
  const eid = engineStore.getState().getEid(id);
  if (eid === undefined) return;

  const componentBitecs = getComponent(component);
  if (!hasComponentBitecs(world, componentBitecs, eid)) {
    addComponentBitecs(world, componentBitecs, eid);
  }

  applyComponentUpdate(world, component, eid, data);
}

export function removeComponent(world: IWorld, id: string, component: ComponentType) {
  const eid = engineStore.getState().getEid(id);
  if (eid === undefined) return;
  const componentBitecs = getComponent(component);
  removeComponentBitecs(world, componentBitecs, eid);
}
