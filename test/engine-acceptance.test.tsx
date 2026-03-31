/**
 * @file engine-acceptance.test.tsx
 * @description
 *
 * This file serves as the primary end-to-end (E2E) acceptance test for the engine.
 * Its purpose is to provide the highest possible confidence that the entire system
 * functions correctly when running in a real environment (e.g., via `yarn web`).
 *
 * --- TESTING PHILOSOPHY ---
 *
 * To achieve a meaningful guarantee, we test our application logic, not the
 * underlying environment or third-party frameworks. A passing test must not only
 * verify the "happy path" but also guarantee that no silent errors occurred.
 *
 * WHAT IS APPROPRIATE TO MOCK:
 * 1. The Rendering Layer (`@shopify/react-native-skia`): The test environment is
 *    Node.js, which has no canvas. We mock the Skia components to prevent crashes.
 *    We are not testing *if* Skia can draw; we trust it can. We are testing
 *    *if our engine provides the correct data to Skia*.
 *
 * 2. The Native Platform (`react-native`): Native APIs like `Dimensions` are not
 *    available in Node.js. We provide static, realistic values.
 *
 * 3. The Flow of Time (`vi.useFakeTimers`): Real-time `setInterval` calls make
 *    tests slow and flaky. Fake timers give us deterministic control over time,
 *    allowing us to trigger time-based events (like server ticks) instantly
 *    and reliably.
 *
 * WHAT IS INAPPROPRIATE TO MOCK:
 * - ANY of our own application code. This includes the Engine, all Systems
 *   (CommandRouter, RemoteApplySystem, etc.), the Event Bus, the ECS World,
 *   and all React components (`EngineDemo`, `DiagnosticsWidget`).
 *
 * --- THE GUARANTEE ---
 *
 * By only mocking the external environment, this test forces our entire internal
 * application stack to run from end-to-end. A passing test proves that the data
 * pipeline—from server simulation to state update to render-ready output—is
 * fully functional AND that no errors were logged during the process.
 */

import React, { useContext } from 'react';
import { render, act, waitFor } from '@testing-library/react';
import EngineDemo from '../src/index';
import { vi, SpyInstance } from 'vitest';
import { EngineContext } from '../src/EngineContext';
import { EngineContextValue } from '../src/types';

// Mock the environment: Skia and React Native native modules
vi.mock('@shopify/react-native-skia', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    Canvas: () => null,
    Rect: () => null,
    Circle: () => null,
    Group: () => null,
    CameraComponent: () => null,
  };
});

vi.mock('react-native', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, Dimensions: { get: vi.fn(() => ({ width: 375, height: 812 })) } };
});

// Test utility to capture the engine context from within the React tree
const EngineStateInspector: React.FC<{ onContext: (context: EngineContextValue) => void }> = ({
  onContext,
}) => {
  const context = useContext(EngineContext);
  if (context) onContext(context);
  return null;
};

describe('Engine Acceptance Test', () => {
  let consoleErrorSpy: SpyInstance;

  beforeEach(() => {
    vi.useFakeTimers();
    // Spy on console.error to catch silent errors. We mock the implementation
    // to prevent the expected error from polluting the test output.
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    consoleErrorSpy.mockRestore();
  });

  it('updates a renderable entity via mock server events, confirming the E2E data pipeline without errors', async () => {
    let engineContext: EngineContextValue | null = null;

    // 1. Render the complete application component
    render(
      <EngineDemo>
        <EngineStateInspector
          onContext={(ctx) => {
            engineContext = ctx;
          }}
        />
      </EngineDemo>,
    );

    // 2. Ensure the engine context is captured to allow inspection
    await waitFor(() => expect(engineContext).not.toBeNull());
    const { renderState } = engineContext!;

    // 3. Define a helper to get the state of our target entity from the render view
    const getHeartbeatNode = () => {
      const view = renderState.getView();
      const diagCamera = view.get('diag-camera');
      // The heartbeat entity (`hb`) is a child node of the diagnostics camera
      return diagCamera
        ? Array.from(diagCamera.nodes.values()).find((node) => node.id.startsWith('hb-'))
        : undefined;
    };

    // 4. Capture the initial state before any updates
    const initialNode = getHeartbeatNode();
    // @ts-ignore - we know this node has an x property for this test
    const initialX = initialNode?.x;
    expect(initialX).toBeDefined();

    // 5. Control time: Advance the fake timers to trigger the MockServer's update
    act(() => {
      vi.advanceTimersByTime(100); // Enough time for a few server ticks
    });

    // 6. Assert the result: Wait for the asynchronous update to propagate
    //    through the entire system and verify the state has changed.
    await waitFor(() => {
      const updatedNode = getHeartbeatNode();
      // @ts-ignore
      const updatedX = updatedNode?.x;
      expect(updatedX).toBeDefined();
      expect(updatedX).not.toEqual(initialX);
    });

    // 7. CRITICAL: Assert that no silent errors were logged during the process.
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });
});
