import { z } from 'zod';
import { CameraBlueprintSchema } from './blueprints/camera';
import { HeartbeatBlueprintSchema } from './blueprints/heartbeat';
import { UIWidgetBlueprintSchema } from './blueprints/ui-widget';

export const SceneConfigSchema = z.object({
  initialCameras: z.array(CameraBlueprintSchema),
  initialUi: z.array(UIWidgetBlueprintSchema).default([]),
  // The heartbeatEntity is now optional because it will be removed from static config.
  heartbeatEntity: HeartbeatBlueprintSchema.optional(),
});
export type SceneConfig = z.infer<typeof SceneConfigSchema>;
