import { describe, it, expect, vi } from 'vitest';
import { RenderableFactory } from '../../src/rendering/RenderableFactory';

// Now, any import of skia components will get our mocks.
// We import them here so we can use them in our expect assertions.
import { Circle, Rect } from '@shopify/react-native-skia';

// Mock the native-dependent Skia library
vi.mock(' @shopify/react-native-skia', () => ({
  // We use simple functions as placeholders for React components.
  // This is a standard way to mock components.
  Circle: () => 'MockCircle',
  Rect: () => 'MockRect',
  Group: () => 'MockGroup',
}));

describe('RenderableFactory', () => {
  describe('getSkiaProps', () => {
    it('should return correct props for Circle', () => {
      const config = { id: 'c1', type: 'Circle' as const, r: 10, color: 'red', cx: 50, cy: 60 };
      const props = RenderableFactory.getSkiaProps(config);
      expect(props).toEqual({ r: 10, color: 'red', cx: 50, cy: 60 });
    });

    it('should return correct props for Rect', () => {
      const config = {
        id: 'r1',
        type: 'Rect' as const,
        width: 100,
        height: 200,
        color: 'blue',
        x: 5,
        y: 15,
      };
      const props = RenderableFactory.getSkiaProps(config);
      expect(props).toEqual({ width: 100, height: 200, color: 'blue', x: 5, y: 15 });
    });

    it('should return correct props for Camera', () => {
      const config = {
        id: 'cam1',
        type: 'Camera' as const,
        viewportPos: { x: 0, y: 0 },
        viewportSize: { x: 100, y: 100 },
        worldPos: { x: -1, y: -1 },
        worldSize: { x: 2, y: 2 },
        debug: true,
      };
      const props = RenderableFactory.getSkiaProps(config);
      expect(props).toEqual({
        viewportPos: { x: 0, y: 0 },
        viewportSize: { x: 100, y: 100 },
        worldPos: { x: -1, y: -1 },
        worldSize: { x: 2, y: 2 },
        debug: true,
      });
    });

    it('should throw for an unknown renderable type', () => {
      const config = { id: 'u1', type: 'Unknown' as any };
      expect(() => RenderableFactory.getSkiaProps(config)).toThrow(
        'No handler for renderable type: Unknown',
      );
    });
  });

  describe('getSkiaComponent', () => {
    it('should return Circle component constructor', () => {
      const Comp = RenderableFactory.getSkiaComponent({ id: 'c1', type: 'Circle', r: 10 });
      // We expect it to be our mocked Circle function
      expect(Comp).toBe(Circle);
    });

    it('should return Rect component constructor', () => {
      const Comp = RenderableFactory.getSkiaComponent({
        id: 'r1',
        type: 'Rect',
        width: 10,
        height: 10,
      });
      // We expect it to be our mocked Rect function
      expect(Comp).toBe(Rect);
    });

    it('should return CameraComponent component constructor', () => {
      const config = {
        id: 'cam1',
        type: 'Camera' as const,
        viewportPos: { x: 0, y: 0 },
        viewportSize: { x: 100, y: 100 },
        worldPos: { x: -1, y: -1 },
        worldSize: { x: 2, y: 2 },
      };
      const Comp = RenderableFactory.getSkiaComponent(config);
      expect(Comp).toBe(CameraComponent);
    });

    it('should throw for an unknown renderable type', () => {
      const config = { id: 'u1', type: 'Unknown' as any };
      expect(() => RenderableFactory.getSkiaComponent(config)).toThrow(
        'No Skia component for renderable type: Unknown',
      );
    });
  });
});
