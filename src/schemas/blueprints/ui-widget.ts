import { z } from 'zod';
import { vec2Schema, size2Schema } from '../primitives';

// Define the recursive type structure
export type UIWidgetBlueprint = {
  id: string;
  type: 'UIWidget';
  widgetType: string;
  props?: Record<string, any>;
  children?: UIWidgetBlueprint[];
  initialPos?: { x: number; y: number };
  initialSize?: { width: number; height: number };
};

// 1. Define the base properties in a standard ZodObject
const baseUIWidgetSchema = z.object({
  id: z.string(),
  type: z.literal('UIWidget'),
  widgetType: z.string(), // e.g., "WindowWidget", "EntityMonitor"
  props: z.record(z.any()).optional(),
  // children is omitted here to be added via extend
  initialPos: vec2Schema.optional(),
  initialSize: size2Schema.optional(),
});

// 2. Extend the base object with the recursive 'children' field using z.lazy
// casting to z.ZodType<UIWidgetBlueprint> allows us to define the recursion types
// but we cast back to Any to satisfy ZodObject constraints if needed,
// however, .extend() returns a ZodObject so it should work with discriminatedUnion.
export const UIWidgetBlueprintSchema = baseUIWidgetSchema.extend({
  children: z.lazy(() => z.array(UIWidgetBlueprintSchema)).optional(),
});
