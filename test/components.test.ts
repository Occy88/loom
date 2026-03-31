import { describe, it, expect } from 'vitest';
import {
  Transform,
  Renderable,
  Heartbeat,
  Camera,
  CameraTarget,
  RectTransform,
} from '../src/components';
import { addComponent, addEntity, createWorld, hasComponent } from 'bitecs';

describe('ECS Components', () => {
  it('should be defined', () => {
    expect(Transform).toBeDefined();
    expect(Renderable).toBeDefined();
    expect(Heartbeat).toBeDefined();
    expect(Camera).toBeDefined();
    expect(CameraTarget).toBeDefined();
    expect(RectTransform).toBeDefined();
  });

  it('should have the correct schema properties', () => {
    // This test checks that the schema keys exist.
    // It doesn't validate the underlying bitecs proxy behavior in depth.
    expect(Transform.pos).toBeDefined();
    expect(Renderable.shapeId).toBeDefined();
    expect(Camera.worldPos).toBeDefined();
    expect(Camera.worldSize).toBeDefined();
    expect(CameraTarget.camEid).toBeDefined();
    expect(RectTransform.pos).toBeDefined();
    expect(RectTransform.size).toBeDefined();
  });

  it('can be added to an entity', () => {
    const world = createWorld();
    const eid = addEntity(world);

    addComponent(world, Transform, eid);
    Transform.pos[eid][0] = 10;
    Transform.pos[eid][1] = 20;

    addComponent(world, Renderable, eid);
    Renderable.shapeId[eid] = 1;

    addComponent(world, Camera, eid);
    Camera.worldSize[eid][0] = 800;

    addComponent(world, CameraTarget, eid);
    CameraTarget.camEid[eid] = 2;

    addComponent(world, Heartbeat, eid);
    addComponent(world, RectTransform, eid);
    RectTransform.pos[eid][0] = 50;
    RectTransform.pos[eid][1] = 60;
    RectTransform.size[eid][0] = 100;
    RectTransform.size[eid][1] = 120;

    expect(hasComponent(world, Transform, eid)).toBe(true);
    expect(hasComponent(world, Renderable, eid)).toBe(true);
    expect(hasComponent(world, Camera, eid)).toBe(true);
    expect(hasComponent(world, CameraTarget, eid)).toBe(true);
    expect(hasComponent(world, Heartbeat, eid)).toBe(true);
    expect(hasComponent(world, RectTransform, eid)).toBe(true);

    expect(Transform.pos[eid][0]).toBe(10);
    expect(Camera.worldSize[eid][0]).toBe(800);
    expect(Renderable.shapeId[eid]).toBe(1);
    expect(CameraTarget.camEid[eid]).toBe(2);
    expect(RectTransform.pos[eid][0]).toBe(50);
    expect(RectTransform.pos[eid][1]).toBe(60);
    expect(RectTransform.size[eid][0]).toBe(100);
    expect(RectTransform.size[eid][1]).toBe(120);
  });
});
