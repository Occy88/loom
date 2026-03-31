import { z } from 'zod';
import { CameraBlueprintSchema } from './camera';
import { HeartbeatBlueprintSchema } from './heartbeat';
import { UIWidgetBlueprintSchema } from './ui-widget';

export const AnyBlueprintSchema = z.discriminatedUnion('type', [
  CameraBlueprintSchema,
  HeartbeatBlueprintSchema,
  UIWidgetBlueprintSchema,
]);
export type AnyBlueprint = z.infer<typeof AnyBlueprintSchema>;

export * from './camera';
export * from './heartbeat';
export * from './ui-widget';