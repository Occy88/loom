import { Circle, Rect } from '@shopify/react-native-skia';
import { Shape } from '../schemas/components';
import { Vec2 } from '../schemas/primitives'; // Import Vec2

// This is the new, generic data shape the factory receives
type NodeViewModel = Shape & {
  screenPos: Vec2;
};

type SkiaComponentProps = {
  [key: string]: any;
};

// Handlers now perform the mapping from generic to specific
type SkiaComponentMap = {
  [K in Shape['type']]: (config: Extract<NodeViewModel, { type: K }>) => SkiaComponentProps;
};

const skiaComponentMap: SkiaComponentMap = {
  Circle: (config) => ({
    r: config.r,
    color: config.color,
    // Map generic screenPos to Skia's cx/cy
    cx: config.screenPos.x,
    cy: config.screenPos.y,
  }),
  Rect: (config) => ({
    width: config.width,
    height: config.height,
    color: config.color,
    // Map generic screenPos to Skia's x/y
    x: config.screenPos.x,
    y: config.screenPos.y,
  }),
};

export class RenderableFactory {
  private static skiaComponentTypeMap = {
    Circle: Circle,
    Rect: Rect,
  };

  // Update signature to accept the new node type
  static getSkiaProps(config: NodeViewModel) {
    const handler = skiaComponentMap[config.type];
    if (!handler) {
      throw new Error(`No handler for renderable type: ${config.type}`);
    }
    return handler(config as any);
  }

  public static getSkiaComponent(config: Shape): React.ComponentType<any> {
    const Component = RenderableFactory.skiaComponentTypeMap[config.type];
    if (!Component) {
      throw new Error(`No Skia component for renderable type: ${config.type}`);
    }
    return Component;
  }
}
