import React from 'react';
import { z } from 'zod';

export type UIComponentProps = {
  eid: number;
  [key: string]: any;
};

// A definition includes the React component AND a schema for its props.
export type UIWidgetDefinition<T extends z.ZodTypeAny> = {
  component: React.ComponentType<UIComponentProps & z.infer<T>>;
  schema: T;
};

// We use 'any' here because the registry holds heterogeneous widgets.
export const uiComponentRegistry = new Map<string, UIWidgetDefinition<any>>();

/**
 * Registers a UI Widget with a strict contract.
 * @param type The unique string type for the DSL (e.g., 'DiagnosticsWidget')
 * @param definition The component implementation and its Zod schema.
 */
export const registerUIComponent = <T extends z.ZodTypeAny>(
  type: string,
  definition: UIWidgetDefinition<T>,
) => {
  uiComponentRegistry.set(type, definition);
};

export const getUIComponent = (type: string) => {
  return uiComponentRegistry.get(type);
};