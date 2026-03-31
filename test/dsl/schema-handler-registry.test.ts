import { describe, it, expect, beforeEach } from 'vitest';
import { findHandler } from '../../src/dsl/schema-handler-registry';
import { vec2Schema, size2Schema } from '../../src/schemas/primitives';
import { z } from 'zod';

describe('schema-handler-registry', () => {
  let mockPropBitecs: any;
  const eid = 0;

  beforeEach(() => {
    mockPropBitecs = {};
  });

  it('should find the vec2Handler for vec2Schema', () => {
    mockPropBitecs[eid] = [0, 0];
    const handler = findHandler(vec2Schema);
    expect(handler).toBeDefined();
    expect(handler?.test(vec2Schema)).toBe(true);
  });

  it('should apply vec2Handler correctly', () => {
    mockPropBitecs[eid] = [0, 0];
    const handler = findHandler(vec2Schema);
    const data = { x: 10, y: 20 };
    handler?.apply(mockPropBitecs, eid, data);
    expect(mockPropBitecs[eid][0]).toBe(10);
    expect(mockPropBitecs[eid][1]).toBe(20);
  });

  it('should find the size2Handler for size2Schema', () => {
    mockPropBitecs[eid] = [0, 0];
    const handler = findHandler(size2Schema);
    expect(handler).toBeDefined();
    expect(handler?.test(size2Schema)).toBe(true);
  });

  it('should apply size2Handler correctly', () => {
    mockPropBitecs[eid] = [0, 0];
    const handler = findHandler(size2Schema);
    const data = { width: 100, height: 200 };
    handler?.apply(mockPropBitecs, eid, data);
    expect(mockPropBitecs[eid][0]).toBe(100);
    expect(mockPropBitecs[eid][1]).toBe(200);
  });

  it('should find the numberHandler for z.number()', () => {
    mockPropBitecs[eid] = 0;
    const handler = findHandler(z.number());
    expect(handler).toBeDefined();
    expect(handler?.test(z.number())).toBe(true);
  });

  it('should apply numberHandler correctly', () => {
    mockPropBitecs[eid] = 0;
    const handler = findHandler(z.number());
    const data = 50;
    handler?.apply(mockPropBitecs, eid, data);
    expect(mockPropBitecs[eid]).toBe(50);
  });

  it('should not apply if data is invalid for numberHandler', () => {
    mockPropBitecs[eid] = 0;
    const handler = findHandler(z.number());
    const initialValue = mockPropBitecs[eid];
    const data = 'not a number';
    handler?.apply(mockPropBitecs, eid, data);
    expect(mockPropBitecs[eid]).toBe(initialValue);
  });

  it('should not apply if data is invalid for vec2Handler', () => {
    mockPropBitecs[eid] = [0, 0];
    const handler = findHandler(vec2Schema);
    const initialX = mockPropBitecs[eid][0];
    const initialY = mockPropBitecs[eid][1];
    const data = { x: 10 }; // Missing y
    handler?.apply(mockPropBitecs, eid, data);
    expect(mockPropBitecs[eid][0]).toBe(initialX);
    expect(mockPropBitecs[eid][1]).toBe(initialY);
  });

  it('should not apply if data is invalid for size2Handler', () => {
    mockPropBitecs[eid] = [0, 0];
    const handler = findHandler(size2Schema);
    const initialWidth = mockPropBitecs[eid][0];
    const initialHeight = mockPropBitecs[eid][1];
    const data = { width: 100 }; // Missing height
    handler?.apply(mockPropBitecs, eid, data);
    expect(mockPropBitecs[eid][0]).toBe(initialWidth);
    expect(mockPropBitecs[eid][1]).toBe(initialHeight);
  });
});
