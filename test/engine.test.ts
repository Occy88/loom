import { createWorld, addComponent, addEntity } from 'bitecs';
import { Engine } from '../src/engine';
import { Transform } from '../src/components';
import { engineStore } from '../src/store';
import { vi } from 'vitest';
import { vec2 } from '../src/utils';
import { FrameInvalidator } from '../src/frame-invalidator';
import { createEngineDemo } from '../src/engine-setup';

const mockEidMap = new Map<string, number>();

vi.mock('../src/store', () => ({
  engineStore: {
    getState: vi.fn(() => ({
      getEid: vi.fn((id: string) => mockEidMap.get(id)),
      setEid: vi.fn((id: string, eid: number) => {
        mockEidMap.set(id, eid);
      }),
      mapId: vi.fn((id: string, eid: number) => {
        mockEidMap.set(id, eid);
      }),
      registerShape: vi.fn(() => 'mockShapeId'),
    })),
  },
}));

describe('Engine', () => {
  let world: any;
  let engine: Engine;
  let mockPipelineSystem: ReturnType<typeof vi.fn>;
  let mockDisposableSystem: ReturnType<typeof vi.fn>;
  let mockFrameInvalidator: FrameInvalidator;

  vi.mock('../src/frame-invalidator', () => {
    const MockFrameInvalidator = vi.fn();
    MockFrameInvalidator.prototype.request = vi.fn();
    MockFrameInvalidator.prototype.dispose = vi.fn();
    return {
      FrameInvalidator: MockFrameInvalidator,
    };
  });

  beforeEach(() => {
    vi.clearAllMocks(); // Clear mocks before each test
    mockEidMap.clear(); // Clear the mock map
    world = createWorld();
    mockPipelineSystem = vi.fn((w) => w);
    mockDisposableSystem = vi.fn(() => ({
      dispose: vi.fn(),
    }));
    mockFrameInvalidator = new FrameInvalidator(null as any); // Pass a dummy eventBus
    vi.mocked(mockFrameInvalidator.request).mockClear();
    vi.mocked(mockFrameInvalidator.dispose).mockClear();
    engine = new Engine(
      world,
      [mockPipelineSystem],
      [mockDisposableSystem()],
      mockFrameInvalidator,
    );
  });

  afterEach(() => {
    engine.dispose();
  });

  it('should run the pipeline when runPipeline is called', () => {
    engine.runPipeline();
    expect(mockPipelineSystem).toHaveBeenCalledWith(world);
  });

  it('should dispose all disposable systems when dispose is called', () => {
    const disposableInstance = mockDisposableSystem.mock.results[0].value;
    engine.dispose();
    expect(disposableInstance.dispose).toHaveBeenCalled();
  });

  it('should return transform if transform component exists', () => {
    const eid = addEntity(world);
    addComponent(world, Transform, eid);
    Transform.pos[eid][0] = 50;
    Transform.pos[eid][1] = 60;
    (engineStore.getState() as any).setEid('testEntity', eid);

    const transform = engine.getTransform('testEntity');
    expect(transform).toEqual(vec2.fromValues(50, 60));
  });

  it('should return null if transform component does not exist', () => {
    const eid = addEntity(world);
    (engineStore.getState() as any).setEid('testEntity', eid);

    const transform = engine.getTransform('testEntity');
    expect(transform).toBeNull();
  });

  it('should return null if entity does not exist', () => {
    const transform = engine.getTransform('nonExistentEntity');
    expect(transform).toBeNull();
  });
});

describe('createEngineDemo', () => {
  it('should initialize the engine with default configurations', () => {
    const { engine, renderState, frameInvalidator } = createEngineDemo(
      {
        clock: { type: 'lazy' },
        diagnosticsWidget: {
          initialPos: { x: 20, y: 40 },
          initialSize: { width: 150, height: 150 },
          minSize: { width: 50, height: 50 },
          style: {
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderColor: '#00ff00',
            borderWidth: 1,
            borderRadius: 5,
            padding: 10,
          },
        },
      },
      {
        initialCameras: [
          {
            id: 'main-camera',
            type: 'Camera',
            viewportPos: { x: 0, y: 0 },
            viewportSize: { width: 100, height: 100 },
            worldPos: { x: 0, y: 0 },
            worldSize: { x: 100, y: 100 },
            debug: true,
          },
        ],

        heartbeatEntity: {
          id: 'hb',
          type: 'Heartbeat',
          targetCameraId: 'main-camera',
        },
      },
    );

    expect(engine).toBeInstanceOf(Engine);
    expect(renderState).toBeDefined();
    expect(frameInvalidator).toBeInstanceOf(FrameInvalidator);

    // Verify that the main camera and heartbeat entities are created
    expect(engineStore.getState().getEid('main-camera')).toBeDefined();
    expect(engineStore.getState().getEid('hb')).toBeDefined();

    engine.dispose();
  });
});
