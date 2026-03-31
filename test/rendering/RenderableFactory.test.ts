import { describe, it, expect, vi } from 'vitest';
import { RenderableFactory } from '../../src/rendering/RenderableFactory';

// Import the mocked components after mocking
import { Circle, Rect } from '@shopify/react-native-skia';

// Mock @shopify/react-native-skia components
vi.mock('@shopify/react-native-skia', () => ({
  Circle: vi.fn(),
  Rect: vi.fn(),
}));

describe('RenderableFactory', () => {
  it('should return correct Skia props for Circle', () => {
    const config = {
      id: 'test-circle',
      type: 'Circle',
      r: 10,
      color: 'red',
      screenPos: { x: 50, y: 60 },
    } as const;
    const props = RenderableFactory.getSkiaProps(config);
    expect(props).toEqual({
      r: 10,
      color: 'red',
      cx: 50,
      cy: 60,
    });
  });

  it('should return correct Skia component for Circle', () => {
    const config = {
      id: 'test-circle',
      type: 'Circle',
      r: 10,
    } as const;
    const Component = RenderableFactory.getSkiaComponent(config);
    expect(Component).toBe(Circle);
  });

  it('should return correct Skia props for Rect', () => {
    const config = {
      id: 'test-rect',
      type: 'Rect',
      width: 20,
      height: 30,
      color: 'blue',
      screenPos: { x: 10, y: 20 },
    } as const;
    const props = RenderableFactory.getSkiaProps(config);
    expect(props).toEqual({
      width: 20,
      height: 30,
      color: 'blue',
      x: 10,
      y: 20,
    });
  });

  it('should return correct Skia component for Rect', () => {
    const config = {
      id: 'test-rect',
      type: 'Rect',
      width: 20,
      height: 30,
    } as const;
    const Component = RenderableFactory.getSkiaComponent(config);
    expect(Component).toBe(Rect);
  });

  it('should throw error for unknown renderable type in getSkiaProps', () => {
    const config = {
      id: 'unknown',
      type: 'UnknownType',
    } as any;
    expect(() => RenderableFactory.getSkiaProps(config)).toThrow(
      'No handler for renderable type: UnknownType',
    );
  });

  it('should throw error for unknown renderable type in getSkiaComponent', () => {
    const config = {
      id: 'unknown',
      type: 'UnknownType',
    } as any;
    expect(() => RenderableFactory.getSkiaComponent(config)).toThrow(
      'No Skia component for renderable type: UnknownType',
    );
  });
});
