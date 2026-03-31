import { createWorld, IWorld, addEntity, addComponent } from 'bitecs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RenderStateSystem } from '../../src/systems/RenderStateSystem';
import {
  Camera,
  RectTransform,
  Transform,
  Renderable,
  CameraTarget,
  ScreenTransform,
} from '../../src/components';
import { engineStore } from '../../src/store';
import { Geom } from '../../src/utils';
import { vec2 } from 'gl-matrix';

// Mock the entire store
vi.mock('../../src/store');
// Mock the geometry utility to isolate the system's logic from transformation math
vi.mock('../../src/utils', async () => {
  const actual = await vi.importActual('../../src/utils');
  return {
    ...actual,
    Geom: {
      worldToScreen: vi.fn((pos: vec2) => [pos[0] * 10, pos[1] * 10]), // Simplified mock transform
    },
  };
});

describe('RenderStateSystem', () => {
  let world: IWorld;
  let renderStateSystem: RenderStateSystem;
  let mockGetStr: vi.Mock;
  let mockGetShapeInfo: vi.Mock;

  beforeEach(() => {
    world = createWorld();
    renderStateSystem = new RenderStateSystem(world);
    vi.clearAllMocks();

    mockGetStr = vi.fn();
    mockGetShapeInfo = vi.fn();

    const mockState = {
      getStr: mockGetStr,
      getShapeInfo: mockGetShapeInfo,
    };

    (engineStore as any).getState = () => mockState;
  });

  it('should return an empty view when world is empty', () => {
    const view = renderStateSystem.getView();
    expect(view.size).toBe(0);
  });

  it('should create camera buckets for each camera entity', () => {
    const cam1 = addEntity(world);
    addComponent(world, Camera, cam1);
    addComponent(world, RectTransform, cam1);
    mockGetStr.mockReturnValueOnce('camera-1');

    RectTransform.pos[cam1].set([10, 20]);
    RectTransform.size[cam1].set([800, 600]);

    const view = renderStateSystem.getView();

    expect(view.size).toBe(1);
    expect(view.has('camera-1')).toBe(true);
    const camBucket = view.get('camera-1');
    expect(camBucket?.viewportPos).toEqual({ x: 10, y: 20 });
    expect(camBucket?.viewportSize).toEqual({ width: 800, height: 600 });
    expect(camBucket?.nodes.size).toBe(0);
  });

  it('should place renderable nodes into the correct camera bucket', () => {
    // Setup Camera
    const cam1 = addEntity(world);
    addComponent(world, Camera, cam1);
    addComponent(world, RectTransform, cam1);
    mockGetStr.mockImplementation((eid) => {
      if (eid === cam1) return 'camera-1';
      if (eid === renderable1) return 'renderable-1';
      return 'unknown';
    });

    // Setup Renderable Entity
    const renderable1 = addEntity(world);
    addComponent(world, Transform, renderable1);
    addComponent(world, Renderable, renderable1);
    addComponent(world, CameraTarget, renderable1);
    addComponent(world, ScreenTransform, renderable1);

    Transform.pos[renderable1].set([5, 5]);
    ScreenTransform.pos[renderable1].set([50, 50]); // Pre-calculated screen position
    Renderable.shapeId[renderable1] = 101;
    CameraTarget.camEid[renderable1] = cam1;

    // Mock store responses
    mockGetShapeInfo.mockReturnValue({ type: 'Circle', r: 10 });

    const view = renderStateSystem.getView();

    // Assert
    const camBucket = view.get('camera-1');
    expect(camBucket).toBeDefined();
    expect(camBucket?.nodes.size).toBe(1);

    const node = camBucket?.nodes.get('renderable-1'); // Lookup by strId
    expect(node).toBeDefined();
    expect(node?.type).toBe('Circle');

    // Verify coordinate transform was called and applied
    expect(Geom.worldToScreen).not.toHaveBeenCalled(); // Should not be called anymore
    expect(node?.screenPos).toEqual({ x: 50, y: 50 });
  });

  it('should ignore renderables with no valid camera target', () => {
    const renderable1 = addEntity(world);
    addComponent(world, Transform, renderable1);
    addComponent(world, Renderable, renderable1);
    addComponent(world, CameraTarget, renderable1);

    CameraTarget.camEid[renderable1] = 999; // Non-existent camera EID
    mockGetStr.mockReturnValue(undefined); // Mock that the EID doesn't map to a string ID

    const view = renderStateSystem.getView();

    // No camera buckets should be created, and thus no nodes either.
    expect(view.size).toBe(0);
  });
});
