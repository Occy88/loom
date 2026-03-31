import { z } from 'zod';
import { size2Schema, vec2Schema } from './primitives';

// -- Clock Configuration --
export const RequestAnimationFrameClockConfigSchema = z.object({
  type: z.literal('requestAnimationFrame'),
});
export const LazyClockConfigSchema = z.object({ type: z.literal('lazy') });
export const FixedClockConfigSchema = z.object({
  type: z.literal('fixed'),
  hz: z.number().positive().default(60),
});
export const EngineClockConfigSchema = z.union([
  RequestAnimationFrameClockConfigSchema,
  LazyClockConfigSchema,
  FixedClockConfigSchema,
]);
export type EngineClockConfig = z.infer<typeof EngineClockConfigSchema>;

// -- UI Widget Configuration (could also be in its own file) --
export const DiagnosticsWidgetConfigSchema = z.object({
  initialPos: vec2Schema,
  initialSize: size2Schema,
  minSize: size2Schema,
  style: z.object({
    backgroundColor: z.string(),
    borderColor: z.string(),
    borderWidth: z.number(),
    borderRadius: z.number(),
    padding: z.number(),
  }),
});

// -- Main Engine Configuration Schema --
export const EngineConfigSchema = z.object({
  clock: EngineClockConfigSchema.default({ type: 'lazy' }),
  diagnosticsWidget: DiagnosticsWidgetConfigSchema,
});
export type EngineConfig = z.infer<typeof EngineConfigSchema>;
