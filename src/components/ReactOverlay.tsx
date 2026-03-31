import React, { useEffect, useState, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { defineQuery, hasComponent } from 'bitecs';
import { UI, RectTransform } from '../components';
import { useEngine } from '../useEngine';
import { engineStore } from '../store';
import { getUIComponent } from '../registries/ui-registry';
import { UIWidgetBlueprint, UIWidgetBlueprintSchema } from '../schemas/blueprints/ui-widget';
import { z } from 'zod';

const uiQuery = defineQuery([UI]);

// Recursive helper component to render UI widgets and their children
const RenderUIWidget = ({ blueprint }: { blueprint: UIWidgetBlueprint }) => {
  const { engine } = useEngine();
  const { getEid } = engineStore.getState();

  // Validate blueprint against the global schema (ensures basic structure)
  const parsedBlueprint = useMemo(() => {
    try {
      return UIWidgetBlueprintSchema.parse(blueprint);
    } catch (error) {
      console.error(`Invalid UIWidgetBlueprint for id ${blueprint.id}:`, error);
      return null;
    }
  }, [blueprint]);

  if (!parsedBlueprint) return null;

  const definition = getUIComponent(parsedBlueprint.widgetType);

  if (!definition) {
    console.warn(`No UI component registered for type: ${parsedBlueprint.widgetType}`);
    return null;
  }

  // Validate props against the widget's specific schema
  const validatedProps = useMemo(() => {
    try {
      // Ensure that props always conform to the widget's schema.
      // Provide an empty object if props are undefined in blueprint but expected by schema.
      return definition.schema.parse(parsedBlueprint.props || {});
    } catch (error) {
      console.error(
        `Invalid props for UIWidget type '${parsedBlueprint.widgetType}' (id: ${parsedBlueprint.id}):`,
        error,
      );
      return {}; // Return empty props to allow component to render without invalid data
    }
  }, [definition.schema, parsedBlueprint.props]);

  const Component = definition.component;
  const eid = getEid(parsedBlueprint.id); // Resolve EID for the current widget

  if (eid === undefined) {
    // This can happen if the entity hasn't been created yet (e.g., dynamic spawn after initial load)
    // or if there's a mismatch between blueprint ID and created entity ID.
    console.warn(`UIWidget entity with ID '${parsedBlueprint.id}' not found in ECS.`);
    return null;
  }

  // Get dynamic runtime properties from ECS components if available
  const runtimeProps: Record<string, any> = {};
  if (hasComponent(engine.world, RectTransform, eid)) {
    runtimeProps.position = { x: RectTransform.pos[eid][0], y: RectTransform.pos[eid][1] };
    runtimeProps.size = { width: RectTransform.size[eid][0], height: RectTransform.size[eid][1] };
  }

  // Combine blueprint-defined props with runtime-managed props (like position, size if it's dynamic)
  const finalProps = {
    ...validatedProps,
    ...runtimeProps, // Runtime props take precedence (e.g., for draggable/resizable widgets)
    eid,
  };

  return (
    <Component {...finalProps}>
      {/* Recursively render children if present */}
      {parsedBlueprint.children && parsedBlueprint.children.length > 0 && (
        <>
          {parsedBlueprint.children.map((childBlueprint) => (
            <RenderUIWidget key={childBlueprint.id} blueprint={childBlueprint} />
          ))}
        </>
      )}
    </Component>
  );
};

export const ReactOverlay = () => {
  const { engine, bus, initialUiBlueprints } = useEngine(); // Consume from context
  const [uiEntities, setUiEntities] = useState<number[]>([]);

  // This effect is for dynamically added/removed UI entities (not static blueprints)
  useEffect(() => {
    // Initial query for *runtime-managed* UI entities (those not from initialBlueprints, if any)
    setUiEntities(uiQuery(engine.world));

    const sub = bus.subscribe('frame_invalidated', () => {
      const entities = uiQuery(engine.world);
      setUiEntities((prev) => {
        if (
          prev.length === entities.length &&
          prev.every((val, index) => val === entities[index])
        ) {
          return prev;
        }
        return [...entities];
      });
    });
    return sub;
  }, [engine, bus]);

  // Render top-level static UI blueprints defined in the scene config.
  // Any UI entities added dynamically at runtime would be handled by `uiEntities` state.
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {initialUiBlueprints.map((blueprint) => (
        <RenderUIWidget key={blueprint.id} blueprint={blueprint} />
      ))}
      {/* Future: Render dynamically added UI entities from uiEntities state here if needed */}
    </View>
  );
};
