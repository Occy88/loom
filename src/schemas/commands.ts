import { z } from 'zod';
import { ComponentUpdateSchema } from './components';
import { AnyBlueprintSchema } from './blueprints';

export const CreateEntityCommandSchema = z.object({
  action: z.literal('create'),
  entityId: z.string(),
  components: z.array(ComponentUpdateSchema),
});

export const UpdateEntityCommandSchema = z.object({
  action: z.literal('update'),
  entityId: z.string(),
  components: z.array(ComponentUpdateSchema),
});

export const DeleteEntityCommandSchema = z.object({
  action: z.literal('delete'),
  entityId: z.string(),
});

export const EcsCommandSchema = z.discriminatedUnion('action', [
  CreateEntityCommandSchema,
  UpdateEntityCommandSchema,
  DeleteEntityCommandSchema,
]);

// --- NEW BLUEPRINT COMMAND ---
export const CreateFromBlueprintCommandSchema = z.object({
  type: z.literal('create_from_blueprint'),
  blueprint: AnyBlueprintSchema, // Use the generic union schema
});
export type CreateFromBlueprintCommand = z.infer<typeof CreateFromBlueprintCommandSchema>;
// --- END NEW ---

export type CreateEntityCommand = z.infer<typeof CreateEntityCommandSchema>;
export type UpdateEntityCommand = z.infer<typeof UpdateEntityCommandSchema>;
export type DeleteEntityCommand = z.infer<typeof DeleteEntityCommandSchema>;
export type EcsCommand = z.infer<typeof EcsCommandSchema>;
