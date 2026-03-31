import { z } from 'zod';
import { vec2Schema, size2Schema } from './primitives';
import {
  Transform,
  Renderable,
  Heartbeat,
  Camera,
  CameraTarget,
  RectTransform,
  ScreenTransform,
  Velocity,
} from '../components';

export const CircleShapeSchema = z.object({
  id: z.string(),
  type: z.literal('Circle'),
  r: z.number(),
  color: z.string().optional(),
});
export type CircleShape = z.infer<typeof CircleShapeSchema>;

export const RectShapeSchema = z.object({
  id: z.string(),
  type: z.literal('Rect'),
  width: z.number(),
  height: z.number(),
  color: z.string().optional(),
});
export type RectShape = z.infer<typeof RectShapeSchema>;

export const ShapeSchema = z.discriminatedUnion('type', [CircleShapeSchema, RectShapeSchema]);
export type Shape = z.infer<typeof ShapeSchema>;

// -- Component Data Schemas --

export const componentDataSchemas = {
  Transform: z.object({ pos: vec2Schema }),
  Velocity: z.object({ vec: vec2Schema }),
  Renderable: z.object({ shapeId: z.number() }),
  Heartbeat: z.object({}), // No data, just a tag
  Camera: z.object({
    worldPos: vec2Schema,
    worldSize: size2Schema,
  }),
  CameraTarget: z.object({ camEid: z.number().int() }),
  RectTransform: z.object({
    pos: vec2Schema.optional(),
    size: size2Schema.optional(),
  }),
  ScreenTransform: z.object({ pos: vec2Schema }),
};

export type ComponentType = keyof typeof componentDataSchemas;

// -- Dynamically generate a discriminated union for any component update --
// This is a robust way to create a single schema for all possible component updates.

// 1. Create an array of Zod object schemas, each with a literal `type`.
const componentUpdateSchemaArray = (Object.keys(componentDataSchemas) as ComponentType[]).map(
  (typeName) => {
    return z
      .object({
        type: z.literal(typeName),
      })
      .merge(componentDataSchemas[typeName]);
  },
);

// 2. Create the discriminated union. Zod requires at least two items for a union.
if (componentUpdateSchemaArray.length < 2) {
  throw new Error('At least two component schemas are required to build a discriminated union.');
}

export const ComponentUpdateSchema = z.discriminatedUnion('type', [
  componentUpdateSchemaArray[0],
  componentUpdateSchemaArray[1],
  ...componentUpdateSchemaArray.slice(2),
]);
export type ComponentUpdate = z.infer<typeof ComponentUpdateSchema>;

// A map from component type string to the actual bitecs component definition.
// This avoids dynamic lookups on an imported namespace, which pleases the linter.
const componentMap = {
  Transform,
  Velocity,
  Renderable,
  Heartbeat,
  Camera,
  CameraTarget,
  RectTransform,
  ScreenTransform,
};

export function getComponent(type: ComponentType) {
  return componentMap[type];
}

export function getComponentSchema(type: ComponentType) {
  return componentDataSchemas[type];
}
