# Loom

A game engine where games are data, not code.

Loom is a data-driven ECS engine that seamlessly integrates React's component model with a declarative DSL and GPU-accelerated Skia rendering. Unlike engines like Godot that produce blurry WebGL overlays when rendering web components, Loom renders through React + Skia — UI components are real React components, composable and native, living in the same render tree as game elements without seams.

Define your game as schemas and configuration — Loom weaves it into a running application.

- **Ship games without deploying code.** Define entities, components, rules, and UI as configuration. Store it in a database. Change it live.
- **React-native rendering.** Game elements and interface elements share the same component-driven render tree. No foreign widget layers, no blurry overlays.
- **Cross-platform from one definition.** Web, iOS, and Android from the same state stream.
- **Server-authoritative by design.** Input, state mutation, and rendering are cleanly separated. The client is a renderer, not a game runtime.

## Core Philosophy

The architecture is built on three key principles:

1.  **Data-Oriented Logic:** We use a high-performance Entity Component System (`bitecs`) as the single source of truth for all dynamic game state. This separates data (components) from behavior (systems), leading to better performance and more predictable state management.

2.  **Decoupled & Event-Driven:** The high-frequency game logic loop (e.g., 60 FPS) is decoupled from the UI rendering loop. Game logic signals _that_ something has changed via an event, but it does not tell the UI _how_ to render. This is crucial for performance, as the UI only re-renders when necessary.

3.  **Declarative Rendering:** We use React and React Native Skia to describe _what_ the UI should look like based on the current state. The rendering layer _pulls_ data from the game state when it's notified of a change, rather than having data _pushed_ to it on every frame.

---

## High-Level System Architecture

The engine is composed of three primary domains that communicate through central services. This diagram illustrates the two main data flows: the **Client Input Flow** (blue) and the **Server Data Flow** (green).

```mermaid
graph TD
    %% Define the invisible outer container that enforces a Left-to-Right master flow
    subgraph TB
    direction LR

    %% ZONE A: INPUTS
    subgraph A_Inputs ["A. Inputs & Triggers"]
        direction TB
        ClientInput["Client UI Interaction<br/><i>(e.g., Drag Gesture)</i>"]:::clientFlowStyle
        Server["Server / External Data"]:::serverFlowStyle
    end

    %% ZONE B: LOGIC & STATE (Central Engine)
    subgraph B_Engine ["B. Logic & State"]
        direction TB

        subgraph ClientPipeline [Client Input Pipeline]
            direction LR
            IntentSystem["Intent System"]:::clientFlowStyle
            CommandRouter["Command Router"]:::clientFlowStyle
        end

        subgraph ServerPipeline [Server Data Pipeline]
            direction LR
            RemoteApply["Entity Update System"]:::serverFlowStyle
        end

        World["<b>(SSoT)</b><br/>bitecs World"]:::ssoTStyle
    end

    %% ZONE C: OUTPUT
    subgraph C_Rendering ["C. Rendering"]
        direction TB
        RenderingLogic["Rendering Logic<br/><i>(ReactSkiaAdapter)</i>"]
        SkiaCanvas["Skia Canvas"]
    end

    %% SHARED SERVICES (Hubs)
    EventBus[("Event Bus<br/><i>(mitt)</i>")]:::hubStyle
    FrameInvalidator[("Frame Invalidator<br/><i>(rAF Coalescer)</i>")]:::hubStyle

    end
    %% End of the invisible LR container

    %% --- CONNECTIONS ---

    %% FLOW 1: CLIENT INPUT (Blue)
    ClientInput -- "1a. Publishes 'intent'" --> EventBus
    EventBus -- "1b. " --> IntentSystem
    IntentSystem -- "1c. Publishes 'command'" --> EventBus
    EventBus -- "1d. " --> CommandRouter
    CommandRouter -- "1e. Mutates State" --> World
    CommandRouter -- "1f. Requests Invalidation" --> FrameInvalidator

    %% FLOW 2: SERVER DATA (Green)
    Server -- "2a. Publishes 'server_event'" --> EventBus
    EventBus -- "2b. " --> RemoteApply
    RemoteApply -- "2c. Mutates State" --> World
    RemoteApply -- "2d. Requests Invalidation" --> FrameInvalidator

    %% FLOW 3: THE UNIFIED RENDER STAGE (Orange)
    FrameInvalidator -- "3a. Publishes 'frame_invalidated'" --> EventBus
    EventBus -- "3b. Notifies" --> RenderingLogic
    RenderingLogic -- "3c. Pulls fresh state from" --> World
    RenderingLogic -- "3d. Renders new frame to" --> SkiaCanvas

    %% Styling
    classDef hubStyle fill:#F59E0B,stroke:#9A3412,stroke-width:2px,color:#fff
    classDef clientFlowStyle fill:#2563EB,stroke:#1D4ED8,stroke-width:2px,color:#fff
    classDef serverFlowStyle fill:#16A34A,stroke:#15803D,stroke-width:2px,color:#fff
    classDef ssoTStyle fill:#fff,stroke:#3B82F6,stroke-width:4px,color:#000
```

### Key Architectural Roles

- **ECS Core (Data & Logic):** The heart of the engine.

  - **Game Loop:** A `requestAnimationFrame` loop that drives the simulation pipeline (e.g., physics, animation).
  - **bitecs ECS World:** A memory-efficient container for all entities and their component data (e.g., `Transform`, `Velocity`). This is the "database" of our game.
  - **Event-Driven Systems:** Functions that react to events on the bus to mutate ECS state. This is the primary mechanism for changing game state.

- **Central Services (Hub):** The communication and metadata layer.

  - **Event Bus (`mitt`):** A lightweight pub/sub system. It's the "glue" that allows decoupled parts of the engine to communicate without direct dependencies. All data flows, both from client and server, pass through the bus.
  - **Frame Invalidator:** A critical performance component. Systems request an invalidation when state changes, and the invalidator coalesces these requests into a single `frame_invalidated` event per animation frame. This ensures the UI only re-renders when needed.

- **Declarative Renderer (UI):** The presentation layer, responsible only for display.
  - **React Components:** Listen for `frame_invalidated` events from the Event Bus. When an event is received, they trigger a re-render.
  - **Render State Adapter (`RenderStateSystem`):** A "View Model" layer that is called by React during its render phase. It queries the ECS World, transforms raw data into screen-space properties, and provides a clean data structure for React components to consume.
  - **Skia Canvas:** The final, GPU-accelerated drawing surface that `react-native-skia` uses to render the scene.

---

## Data Flow Diagrams

These diagrams illustrate the two primary data flows in detail.

### Client Input Flow (Intent -> Command)

This is the standard pattern for handling user input. It ensures that UI components remain "dumb" and that all logic is centralized in testable, event-driven systems.

```mermaid
sequenceDiagram
    participant UI as UI Component (e.g., Draggable)
    participant Bus as Event Bus
    participant IntentSys as IntentSystem
    participant CommandSys as CommandRouter
    participant World as ECS World
    participant Invalidator as Frame Invalidator

    UI->>+Bus: publish('intent', {type: 'MOVE_WIDGET', ...})
    Bus->>+IntentSys: Receives high-level intent
    IntentSys->>Bus: publish('entity_command', {action: 'update', ...})
    Note over IntentSys: Translates intent into a<br/>specific, executable command.
    deactivate IntentSys

    Bus->>+CommandSys: Receives specific command
    CommandSys->>World: Mutates Transform component
    CommandSys->>Invalidator: request()
    deactivate CommandSys
    deactivate Bus
```

### Server Event Handling Flow

This shows how external data (e.g., from a WebSocket) is processed and applied to the ECS world. The flow is more direct, as the server is considered an authoritative source of truth.

```mermaid
sequenceDiagram
    participant Server as Mock Server
    participant Bus as Event Bus
    participant ApplySystem as RemoteApplySystem
    participant World as ECS World
    participant Invalidator as Frame Invalidator

    activate Server
    Server->>+Bus: publish('server/entity_update', batch_data)
    deactivate Server

    Bus->>+ApplySystem: Receives server data
    ApplySystem->>World: Finds entity and updates<br/>its Transform component
    ApplySystem->>Invalidator: request()
    Note over ApplySystem, World: Directly mutates<br/>component data in place.
    deactivate ApplySystem
    deactivate Bus
```

---

## DSL Layer (Zod Schemas)

Every piece of game data flows through validated schemas:

```typescript
// Define a component's data shape
const TransformData = z.object({ pos: Vec2 });

// Define commands the server can send
const EcsCommand = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), entityId: z.string(), components: ComponentUpdate.array() }),
  z.object({ action: z.literal('update'), entityId: z.string(), components: ComponentUpdate.array() }),
  z.object({ action: z.literal('delete'), entityId: z.string() }),
]);

// Define blueprints — entity templates
const CameraBlueprint = z.object({
  id: z.string(),
  type: z.literal('Camera'),
  worldPos: Vec2,
  worldSize: Size2,
  viewportPos: Vec2,
  viewportSize: Size2,
});
```

Schemas aren't just validation — they drive the update system. A generic updater walks the schema, finds the right handler for each field type, and applies changes to the ECS world. Add a new component type? Define the schema, register a handler. No engine code changes.

## Registry Pattern

Everything is extensible through registries:

```typescript
// Register a new blueprint type
blueprintHandlerRegistry.register('MyEntity', (world, config) => {
  return EntityFactory.createFromConfig(world, config);
});

// Register a new UI widget
registerUIComponent('HealthBar', {
  component: HealthBarWidget,
  schema: z.object({ entityId: z.string(), maxHp: z.number() }),
});
```

Adding a new game = registering new blueprints, components, and UI widgets. The engine core stays untouched.

## Server Integration

Loom's data flow is designed for server-authoritative games:

```
┌─────────┐     Commands (JSON)      ┌──────────┐
│  Client  │ ──────────────────────► │  Server   │
│  (Loom)  │                          │ (Django,  │
│          │ ◄────────────────────── │  etc.)    │
│ Renderer │     State deltas (JSON)  │ Game Loop │
└─────────┘                          └──────────┘
```

The client sends validated intents over WebSocket. The server owns the game state, ticks the simulation, and sends state deltas back. The client just renders whatever it receives.

## Architectural Notes

1.  **Unidirectional Data Flow:** Both flows adhere to a strict unidirectional data flow (`Event -> System -> State Change -> Render`), which makes the application state predictable and easier to debug.

2.  **State Synchronization:** The `MockServer` and `RemoteApplySystem` provide a basic framework for synchronizing state from an external source. For a real-world application, this would need to be expanded with more robust error handling, conflict resolution, and interpolation for smooth rendering of remote entities.

3.  **Performance Optimizations:**
    - **Component Queries:** `bitecs` offers highly optimized queries. We should ensure all systems leverage these to their full potential.
    - **Memory Layout:** For performance-critical components, consider the memory layout and access patterns to minimize cache misses.
    - **System Parallelization:** While not yet implemented, the ECS architecture is well-suited for parallelization. Systems that operate on disjoint sets of components could be run in parallel using web workers.

## Quick Start

```typescript
import { EngineComponent as Engine } from '@loom/engine';

const scene = {
  initialCameras: [{
    id: 'main',
    type: 'Camera',
    worldPos: { x: 0, y: 0 },
    worldSize: { width: 20, height: 20 },
    viewportPos: { x: 0, y: 0 },
    viewportSize: { width: 800, height: 600 },
  }],
  initialUi: [],
};

export default function Game() {
  return <Engine config={{}} scene={scene} />;
}
```

## Project Structure

```
src/
  engine.ts              Core engine class (ECS world, pipeline, lifecycle)
  Engine.tsx              React component wrapper
  event-bus.ts            Pub/sub backbone (mitt)
  frame-invalidator.ts    Coalesces state changes into per-frame renders
  store.ts                Global metadata (ID mappings, shape registry)
  components.ts           bitecs component definitions

  dsl/                    Schema-driven ECS operations
    ecs-crud.ts            Create, update, delete entities
    generic-updater.ts     Schema-aware field applicator
    schema-handler-registry.ts

  schemas/                Zod schemas (the DSL)
    primitives.ts          Vec2, Size2
    components.ts          Component data schemas
    commands.ts            ECS command schemas
    intents.ts             User intent schemas
    config.ts              Engine configuration
    scene.ts               Scene definition
    blueprints/            Entity templates (Camera, UIWidget, ...)

  systems/                ECS systems
    CommandRouter.ts       Validates and routes commands
    IntentSystem.ts        Translates intents to commands
    EntityUpdateSystem.ts  Applies mutations to the ECS world
    BlueprintSystem.ts     Creates entities from blueprints
    RenderStateSystem.ts   Builds view model for rendering
    WorldToScreenSystem.ts Coordinate transforms
    EntityFactory.ts       Entity creation helpers

  components/             React components
    ReactSkiaAdapter.tsx   Skia canvas renderer
    ReactOverlay.tsx       UI widget layer
    WindowWidget.tsx       Draggable/resizable window

  hooks/                  React hooks
    useDraggable.ts        Pan gesture → intent
    useResizable.ts        Resize gesture → intent
    useRenderView.ts       Subscribe to render state

  rendering/
    RenderableFactory.ts   Maps shape data to Skia components

  registries/
    ui-registry.ts         UI component registry

test/                     Vitest test suite
```

## License

MIT
