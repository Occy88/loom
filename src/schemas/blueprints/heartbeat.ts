import { z } from 'zod';
import { CircleShapeSchema } from '../components';

export const HeartbeatBlueprintSchema = z.object({
  id: z.string(),
  type: z.literal('Heartbeat'),
  targetCameraId: z.string(),
  shape: CircleShapeSchema.default({
    id: 'heartbeat-circle',
    type: 'Circle',
    r: 10,
    color: '#ff4444',
  }),
});
export type HeartbeatBlueprint = z.infer<typeof HeartbeatBlueprintSchema>;
