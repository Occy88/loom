import { z } from 'zod';
import { vec2Schema, size2Schema } from '../primitives';

export const CameraBlueprintSchema = z.object({
  id: z.string(),
  type: z.literal('Camera'),
  worldPos: vec2Schema,
  worldSize: size2Schema,
  viewportPos: vec2Schema,
  viewportSize: size2Schema, // <-- FIX: Was vec2Schema
  debug: z.boolean().optional(),
});
export type CameraBlueprint = z.infer<typeof CameraBlueprintSchema>;
