import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { z } from 'zod';
import { useEngine } from '../useEngine';
import { useRenderView } from '../hooks/useRenderView';
import { UIComponentProps } from '../registries/ui-registry';

// 1. DEFINITION: The Contract
export const EntityMonitorSchema = z.object({
  monitoredEntities: z
    .array(z.string())
    .describe('List of Entity IDs to monitor and display stats for.'),
});

type Props = UIComponentProps & z.infer<typeof EntityMonitorSchema>;

// 2. IMPLEMENTATION: Displays stats for monitored entities
const Component = ({ monitoredEntities }: Props) => {
  const { engine } = useEngine(); // Use engine context for direct world access if needed
  const renderView = useRenderView(); // To get screen-space data

  return (
    <View style={styles.container}>
      {monitoredEntities.length === 0 && <Text style={styles.text}>No entities to monitor.</Text>}
      {monitoredEntities.map((entityId) => {
        // Iterate through all cameras to find the node, this isn't super efficient
        // but for a debug monitor it's fine. A more performant solution would be a specific query.
        let nodeFound;
        for (const cam of renderView.values()) {
          nodeFound = cam.nodes.get(String(engine.engineStore.getState().getEid(entityId)));
          if (nodeFound) break;
        }

        return (
          <View key={entityId} style={styles.entityRow}>
            <Text style={styles.text}>Entity: {entityId}</Text>
            {nodeFound ? (
              <Text style={styles.text}>ScreenX: {nodeFound.screenPos.x.toFixed(2)}</Text>
            ) : (
              <Text style={styles.text}> (Not found or not rendered)</Text>
            )}
          </View>
        );
      })}
    </View>
  );
};

export const EntityMonitorDefinition = {
  component: Component,
  schema: EntityMonitorSchema,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 5,
  },
  entityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  text: { color: '#fff', fontSize: 12, userSelect: 'none' as any },
});
