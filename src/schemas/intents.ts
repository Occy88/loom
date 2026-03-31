import { z } from 'zod';
import { vec2Schema, size2Schema } from './primitives';

export const MoveWidgetIntentSchema = z.object({
  type: z.literal('intent_move_widget'),
  widgetId: z.string(),
  position: vec2Schema,
});

export const ResizeWidgetIntentSchema = z.object({
  type: z.literal('intent_resize_widget'),
  widgetId: z.string(),
  size: size2Schema,
});

export const IntentSchema = z.discriminatedUnion('type', [
  MoveWidgetIntentSchema,
  ResizeWidgetIntentSchema,
]);

export type Intent = z.infer<typeof IntentSchema>;
