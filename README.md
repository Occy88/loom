# Loom

A game engine where games are data, not code.

Loom is a data-driven ECS engine that brings together React's component model, a declarative DSL, and GPU-accelerated Skia rendering into a single coherent runtime. Define your game as schemas and configuration — Loom weaves it into a running application.

## Why Loom?

Engines like Godot and Unity are tools for *building* games — you write code, compile, ship. Loom is a **runtime that executes game definitions**. The game *is* the data.

This matters because:

- **Ship games without deploying code.** Define entities, components, rules, and UI as configuration. Store it in a database. Change it live.
- **React-native rendering.** Unlike traditional game engines that fight the browser or produce blurry WebGL overlays, Loom renders through React + Skia. UI components are real React components — composable, styleable, accessible. Game elements and interface elements live in the same render tree without seams.
- **Cross-platform from one definition.** A game defined in Loom runs on web, iOS, and Android from the same state stream. The server sends state; every client renders it natively.
- **Server-authoritative by design.** The architecture separates input (commands/intents) from state mutation (server-side) from rendering (client). This isn't bolted on — it's the core data flow.

## Architecture

Loom is built on three pillars:

```
Input & Triggers          Logic & State              Rendering
─────────────────    ─────────────────────    ──────────────────
Gestures / Server    bitecs ECS World          React + Skia Canvas
      │                    │                         │
  Intents ──► Commands ──► Systems ──► State ──► View Model ──► Frame
      │                    │                         │
  Zod-validated      Event Bus (mitt)         RenderableFactory
```

### DSL Layer (Zod Schemas)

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

### ECS Core (bitecs)

[bitecs](https://github.com/NateTheGreatt/bitECS) provides the data substrate — struct-of-arrays layout for cache-friendly iteration over thousands of entities. Loom wraps it with:

- **String ID mapping** — public APIs use readable IDs (`"player-1"`), internally mapped to numeric EIDs
- **Schema-driven CRUD** — create, update, delete entities through validated commands
- **Query-based systems** — each system operates on entities matching its component signature

### Registry Pattern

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

// Register a schema handler for a new data type
schemaHandlerRegistry.register(myCustomSchema, (target, value) => {
  applyCustomData(target, value);
});
```

Adding a new game = registering new blueprints, components, and UI widgets. The engine core stays untouched.

### Event-Driven Systems

Systems don't call each other — they communicate through an event bus:

```
User drags widget
  → publish('intent', { type: 'intent_move_widget', widgetId, position })
  → IntentSystem translates to command
  → publish('entity_command', { action: 'update', ... })
  → CommandRouter validates and routes
  → publish('ecs_update', { action: 'update', ... })
  → EntityUpdateSystem applies to ECS world
  → FrameInvalidator coalesces
  → publish('frame_invalidated')
  → React re-renders
```

### Rendering

The `ReactSkiaAdapter` subscribes to frame invalidation events, pulls a view model from `RenderStateSystem`, and renders shapes to a Skia canvas. UI overlays are real React components rendered in a layer above the canvas — drag, resize, compose them like any React tree.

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

The client sends validated intents over WebSocket. The server owns the game state, ticks the simulation, and sends state deltas back. The client just renders whatever it receives — it can't cheat because it doesn't run game logic.

```typescript
// Client: send a direction change
ws.send(JSON.stringify({ type: 'direction', direction: 'up' }));

// Server: sends state every tick
// { type: 'state', entities: [...], score: 5, status: 'alive' }
```

## Quick Start

```typescript
import { Engine } from '@loom/engine';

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
