import { describe, it, expect, beforeEach } from 'vitest';
import { EntityFactory } from '../../src/systems/EntityFactory';
import { createWorld, hasComponent, IWorld } from 'bitecs';
import { engineStore } from '../../src/store';
import {
  Camera,
  CameraTarget,
  Heartbeat,
  RectTransform,
  Renderable,
  Transform,
} from '../../src/components';
import { CameraBlueprint } from '../../src/schemas/blueprints/camera';
import { HeartbeatBlueprint } from '../../src/schemas/blueprints/heartbeat';

let mockEngineStore: any;

beforeEach(() => {
  const strToEidMap = new Map<string, number>();
  const eidToStrMap = new Map<number, string>();
  const shapePropsRegistryMap = new Map<number, any>();
  let nextShapeId = 1;

  mockEngineStore = {
    strToEid: strToEidMap,
    eidToStr: eidToStrMap,
    shapePropsRegistry: shapePropsRegistryMap,
    nextShapeId: nextShapeId,
    mapId: vi.fn((str, eid) => {
      strToEidMap.set(str, eid);
      eidToStrMap.set(eid, str);
    }),
    getEid: vi.fn((str) => strToEidMap.get(str)),
    getStr: vi.fn((eid) => eidToStrMap.get(eid)),
    deleteMapping: vi.fn(() => {}),
    registerShape: vi.fn((config) => {
      const id = nextShapeId++;
      shapePropsRegistryMap.set(id, config);
      return id;
    }),
    getShapeInfo: vi.fn((shapeId) => shapePropsRegistryMap.get(shapeId)),
  };
  vi.spyOn(engineStore, 'getState').mockReturnValue(mockEngineStore);
});

describe('EntityFactory', () => {
  let world: IWorld;

  beforeEach(() => {
    world = createWorld();
  });

  describe('createCamera', () => {
    it('should create a camera entity with the correct components and data', () => {
      const cameraConfig: CameraBlueprint = {
        id: 'testCam',
        viewportPos: { x: 10, y: 20 },
        viewportSize: { width: 800, height: 600 },
        worldPos: { x: 0, y: 0 },
        worldSize: { width: 1600, height: 1200 },
      };

      const eid = EntityFactory.createCamera(world, cameraConfig);

      // Check ID mapping
      expect(engineStore.getState().getEid('testCam')).toBe(eid);
      expect(engineStore.getState().getStr(eid)).toBe('testCam');

      // Check component existence
      expect(hasComponent(world, Camera, eid)).toBe(true);
      expect(hasComponent(world, RectTransform, eid)).toBe(true);

      // Check component data
      expect(RectTransform.pos[eid][0]).toEqual(cameraConfig.viewportPos.x);
      expect(RectTransform.pos[eid][1]).toEqual(cameraConfig.viewportPos.y);
      expect(RectTransform.size[eid][0]).toEqual(cameraConfig.viewportSize.width);
      expect(RectTransform.size[eid][1]).toEqual(cameraConfig.viewportSize.height);
      expect(Camera.worldPos[eid][0]).toEqual(cameraConfig.worldPos.x);
      expect(Camera.worldPos[eid][1]).toEqual(cameraConfig.worldPos.y);
      expect(Camera.worldSize[eid][0]).toEqual(cameraConfig.worldSize.width);
      expect(Camera.worldSize[eid][1]).toEqual(cameraConfig.worldSize.height);
    });
  });

  describe('createHeartbeatEntity', () => {
    it('should create a heartbeat entity with the correct components and data', () => {
      const heartbeatConfig: HeartbeatBlueprint = {
        id: 'hb',
        type: 'Heartbeat',
        targetCameraId: 'test-camera',
        shape: { type: 'Circle', id: 'test-circle', r: 15, color: '#00ff00' },
      };

      // Mock the getEid call for the target camera
      mockEngineStore.mapId('test-camera', 123);

      EntityFactory.createHeartbeat(world, heartbeatConfig);

      const eid = engineStore.getState().getEid('hb');
      expect(eid).toBeDefined();
      if (eid === undefined) return;

      // Check ID mapping
      expect(engineStore.getState().getStr(eid)).toBe('hb');

      // Check component existence
      expect(hasComponent(world, Transform, eid)).toBe(true);
      expect(hasComponent(world, Renderable, eid)).toBe(true);
      expect(hasComponent(world, Heartbeat, eid)).toBe(true);
      expect(hasComponent(world, CameraTarget, eid)).toBe(true);

      // Check component data
      expect(CameraTarget.camEid[eid]).toBe(123);

      // Check shape registration
      const shapeId = Renderable.shapeId[eid];
      expect(shapeId).toBe(1); // First registered shape
      const shapeInfo = engineStore.getState().getShapeInfo(shapeId);
      expect(shapeInfo?.type).toBe('Circle');
      if (shapeInfo?.type === 'Circle') {
        expect(shapeInfo.r).toBe(heartbeatConfig.shape.r);
        expect(shapeInfo.color).toBe(heartbeatConfig.shape.color);
      } else {
        // This case should not be reached if the test is correct
        throw new Error('Expected Circle shape type, but got ' + shapeInfo?.type);
      }
    });

    it('should use default circle config if not provided', () => {
      const heartbeatConfig: HeartbeatBlueprint = {
        id: 'hb-default',
        type: 'Heartbeat',
        targetCameraId: 'test-camera',
      };

      // Mock the getEid call for the target camera
      mockEngineStore.mapId('test-camera', 456);

      EntityFactory.createHeartbeat(world, heartbeatConfig);

      const eid = engineStore.getState().getEid('hb-default');
      expect(eid).toBeDefined();
      if (eid === undefined) return;

      const shapeId = Renderable.shapeId[eid];
      const shapeInfo = engineStore.getState().getShapeInfo(shapeId);
      expect(shapeInfo?.type).toBe('Circle');
      if (shapeInfo?.type === 'Circle') {
        expect(shapeInfo.r).toBe(10);
        expect(shapeInfo.color).toBe('#ff4444');
      } else {
        throw new Error('Expected Circle shape type, but got ' + shapeInfo?.type);
      }
    });
  });
});
