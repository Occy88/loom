import { z } from 'zod';
import { vec2Schema, size2Schema } from '../schemas/primitives';

export type SchemaHandler = {
  test: (schema: z.ZodTypeAny) => boolean;
  apply: (propBitecs: any, eid: number, data: any) => void;
};

const numberHandler: SchemaHandler = {
  // More robust check
  test: (schema) => schema._def.typeName === z.ZodFirstPartyTypeKind.ZodNumber,
  apply: (propBitecs, eid, data) => {
    const parsed = z.number().safeParse(data);
    if (parsed.success) {
      propBitecs[eid] = parsed.data;
    }
  },
};

const vec2Handler: SchemaHandler = {
  test: (schema) => {
    const inner = schema instanceof z.ZodOptional ? schema.unwrap() : schema;
    return inner === vec2Schema;
  },
  apply: (propBitecs, eid, data) => {
    const parsed = vec2Schema.safeParse(data); // <-- ADD validation
    if (parsed.success) {
      // <-- ADD check
      propBitecs[eid][0] = parsed.data.x;
      propBitecs[eid][1] = parsed.data.y;
    }
  },
};

const size2Handler: SchemaHandler = {
  test: (schema) => {
    const inner = schema instanceof z.ZodOptional ? schema.unwrap() : schema;
    return inner === size2Schema;
  },
  apply: (propBitecs, eid, data) => {
    const parsed = size2Schema.safeParse(data); // <-- ADD validation
    if (parsed.success) {
      // <-- ADD check
      propBitecs[eid][0] = parsed.data.width;
      propBitecs[eid][1] = parsed.data.height;
    }
  },
};

const handlerRegistry: SchemaHandler[] = [numberHandler, vec2Handler, size2Handler];

export function findHandler(schema: z.ZodTypeAny): SchemaHandler | undefined {
  return handlerRegistry.find((handler) => handler.test(schema));
}
