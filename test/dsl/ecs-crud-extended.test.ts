import {
  createWorld,
  hasComponent as hasComponentBitecs,
  addEntity as addEntityBitecs,
  IWorld,
} from 'bitecs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { updateComponent, removeComponent } from '../../src/dsl/ecs-crud';
import * as Components from '../../src/components';
// The explicit import of engineStore is still needed to configure the mock.
import { engineStore } from '../../src/store';
import * as genericUpdater from '../../src/dsl/generic-updater';

// Use vi.mock with a factory to define the mock's structure.
vi.mock('../../src/store', () => ({
  engineStore: {
    getState: vi.fn(),
  },
}));

// Mock the other module as before.
vi.mock('../../src/dsl/generic-updater');

describe('ecs-crud (extended coverage)', () => {
  let world: IWorld;
  let eid: number;
  const entityId = 'test-entity';

  beforeEach(() => {
    world = createWorld();
    eid = addEntityBitecs(world);

    vi.clearAllMocks();

    // Now, configure the mocked function's return value for each test.
    // This is cleaner and type-safe with vi.mocked().
    vi.mocked(engineStore.getState).mockReturnValue({
      getEid: (str: string) => (str === entityId ? eid : undefined),
      deleteMapping: vi.fn(),
      // Add other methods from the store's state if needed by other tests,
      // with dummy implementations.
      mapId: vi.fn(),
      getStr: vi.fn(),
      registerShape: vi.fn(),
      getShapeInfo: vi.fn(),
    } as any); // Using 'as any' to avoid mocking all properties if not needed.

    // Spy on the other mocked module.
    vi.spyOn(genericUpdater, 'applyComponentUpdate').mockImplementation(() => {});
  });

  // No changes needed for the 'it' blocks.
  it('updateComponent should add the component if it does not exist', () => {
    // Pre-condition: component does not exist
    expect(hasComponentBitecs(world, Components.Transform, eid)).toBe(false);

    updateComponent(world, entityId, 'Transform', { pos: { x: 10, y: 20 } });

    // Post-condition: component now exists
    expect(hasComponentBitecs(world, Components.Transform, eid)).toBe(true);
    expect(genericUpdater.applyComponentUpdate).toHaveBeenCalledWith(world, 'Transform', eid, {
      pos: { x: 10, y: 20 },
    });
  });

  it('removeComponent should correctly remove a component', () => {
    // Add a component first
    updateComponent(world, entityId, 'Transform', { pos: { x: 10, y: 20 } });
    expect(hasComponentBitecs(world, Components.Transform, eid)).toBe(true);

    // Act: remove the component
    removeComponent(world, entityId, 'Transform');

    // Assert: the component is gone
    expect(hasComponentBitecs(world, Components.Transform, eid)).toBe(false);
  });
});
