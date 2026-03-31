import { describe, it, expect, beforeEach } from 'vitest';
import { engineStore } from '../src/store';

// Reset the store before each test to ensure isolation
beforeEach(() => {
  engineStore.setState({
    strToEid: new Map(),
    eidToStr: new Map(),
    shapePropsRegistry: new Map(),
    nextShapeId: 1,
  });
});

describe('engineStore', () => {
  it('should map a string ID to an entity ID and back', () => {
    const { mapId, getEid, getStr } = engineStore.getState();
    mapId('player', 100);
    expect(getEid('player')).toBe(100);
    expect(getStr(100)).toBe('player');
  });

  it('should return undefined for non-existent IDs', () => {
    const { getEid, getStr } = engineStore.getState();
    expect(getEid('nonexistent')).toBeUndefined();
    expect(getStr(999)).toBeUndefined();
  });

  it('should delete mappings by string ID', () => {
    const { mapId, deleteMapping, getEid, getStr } = engineStore.getState();
    mapId('enemy', 200);
    expect(getEid('enemy')).toBe(200);

    deleteMapping('enemy');
    expect(getEid('enemy')).toBeUndefined();
    expect(getStr(200)).toBeUndefined();
  });

  it('should delete mappings by entity ID', () => {
    const { mapId, deleteMapping, getEid, getStr } = engineStore.getState();
    mapId('item', 300);
    expect(getStr(300)).toBe('item');

    deleteMapping(300);
    expect(getEid('item')).toBeUndefined();
    expect(getStr(300)).toBeUndefined();
  });

  it('should handle deleting non-existent mappings gracefully', () => {
    const { deleteMapping, strToEid, eidToStr } = engineStore.getState();
    const initialStrToEid = new Map(strToEid);
    const initialEidToStr = new Map(eidToStr);

    deleteMapping('nonexistent');
    deleteMapping(999);

    expect(engineStore.getState().strToEid).toEqual(initialStrToEid);
    expect(engineStore.getState().eidToStr).toEqual(initialEidToStr);
  });

  it('should register a shape and return a unique ID', () => {
    const { registerShape, getShapeInfo } = engineStore.getState();
    const circleConfig = { id: 'my-circle', type: 'Circle', r: 10, color: 'red' };
    const shapeId = registerShape(circleConfig);
    expect(shapeId).toBe(1);
    const shapeInfo = getShapeInfo(shapeId);
    expect(shapeInfo).toEqual(circleConfig);
  });

  it('should increment the shape ID for each new registration', () => {
    const { registerShape } = engineStore.getState();
    const shapeId1 = registerShape({ id: 'circle-1', type: 'Circle', r: 5 });
    const shapeId2 = registerShape({ id: 'rect-1', type: 'Rect', width: 10, height: 20 });

    expect(shapeId1).toBe(1);
    expect(shapeId2).toBe(2);
    expect(engineStore.getState().nextShapeId).toBe(3);
  });

  it('should return undefined for a non-existent shape ID', () => {
    const { getShapeInfo } = engineStore.getState();
    expect(getShapeInfo(999)).toBeUndefined();
  });
});
