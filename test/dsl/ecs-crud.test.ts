import { describe, it, expect, beforeEach } from 'vitest';
import { createWorld, IWorld } from 'bitecs';
import {
  addEntity,
  addComponent,
  updateComponent,
  hasComponent,
  removeEntity,
} from '../../src/dsl/ecs-crud';
import { engineStore } from '../../src/store';
import { Transform } from '../../src/components';

describe('ecs-crud', () => {
  let world: IWorld;

  beforeEach(() => {
    world = createWorld();
    engineStore.setState({
      strToEid: new Map(),
      eidToStr: new Map(),
      shapePropsRegistry: new Map(),
      nextShapeId: 1,
    });
  });

  it('should add an entity and map its ID', () => {
    const eidStr = 'test-entity';
    const eid = addEntity(world, eidStr);
    expect(eid).toBe(0);
    expect(engineStore.getState().getEid(eidStr)).toBe(eid);
    expect(engineStore.getState().getStr(eid)).toBe(eidStr);
  });

  it('should add a component to an entity', () => {
    const eidStr = 'test-entity';
    addEntity(world, eidStr);

    addComponent(world, eidStr, 'Transform', { pos: { x: 10, y: 20 } });

    expect(hasComponent(world, eidStr, 'Transform')).toBe(true);
    const eid = engineStore.getState().getEid(eidStr)!;
    expect(Transform.pos[eid][0]).toBe(10);
    expect(Transform.pos[eid][1]).toBe(20);
  });

  it('should update an existing component', () => {
    const eidStr = 'test-entity';
    addEntity(world, eidStr);
    addComponent(world, eidStr, 'Transform', { pos: { x: 10, y: 20 } });

    updateComponent(world, eidStr, 'Transform', { pos: { x: 100, y: 200 } });

    const eid = engineStore.getState().getEid(eidStr)!;
    expect(Transform.pos[eid][0]).toBe(100);
    expect(Transform.pos[eid][1]).toBe(200);
  });

  it('should not throw when updating a non-existent entity', () => {
    expect(() => {
      updateComponent(world, 'non-existent', 'Transform', { pos: { x: 1, y: 1 } });
    }).not.toThrow();
  });

  it('should remove an entity and its mappings', () => {
    const eidStr = 'test-entity';
    const eid = addEntity(world, eidStr);
    addComponent(world, eidStr, 'Transform', { pos: { x: 10, y: 20 } });

    removeEntity(world, eidStr);

    expect(engineStore.getState().getEid(eidStr)).toBeUndefined();
    expect(engineStore.getState().getStr(eid)).toBeUndefined();
    // Note: bitecs reuses EIDs, so we can't easily check if the entity is "gone"
    // from the world itself without more complex state tracking. The key is
    // that our mapping, which controls all interaction, is gone.
  });
});
