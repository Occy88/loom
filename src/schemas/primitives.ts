import { z } from 'zod';

export const vec2Schema = z.object({
  x: z.number(),
  y: z.number(),
});
export type Vec2 = z.infer<typeof vec2Schema>;

export const size2Schema = z.object({
  width: z.number(),
  height: z.number(),
});
export type Size2 = z.infer<typeof size2Schema>;
