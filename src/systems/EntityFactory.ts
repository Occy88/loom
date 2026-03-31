import { addEntity, addComponent, IWorld } from 'bitecs';
import { vec2 } from 'gl-matrix';
import {
  Camera,
  CameraTarget,
  Heartbeat,
  Renderable,
  Transform,
  RectTransform,
  UI,
} from '../components';
import { engineStore } from '../store';
import { CameraBlueprint } from '../schemas/blueprints/camera';
import { HeartbeatBlueprint, HeartbeatBlueprintSchema } from '../schemas/blueprints/heartbeat';
import { UIWidgetBlueprint, UIWidgetBlueprintSchema } from '../schemas/blueprints/ui-widget';

export class EntityFactory {
  static createCamera(world: IWorld, config: CameraBlueprint): number {
    const eid = addEntity(world);
    engineStore.getState().mapId(config.id, eid);
    addComponent(world, Camera, eid);
    vec2.copy(Camera.worldPos[eid], [config.worldPos.x, config.worldPos.y]);
    vec2.copy(Camera.worldSize[eid], [config.worldSize.width, config.worldSize.height]);

    addComponent(world, RectTransform, eid);
    vec2.copy(RectTransform.pos[eid], [config.viewportPos.x, config.viewportPos.y]);
    vec2.copy(RectTransform.size[eid], [config.viewportSize.width, config.viewportSize.height]);
    return eid;
  }

  static createHeartbeat(world: IWorld, blueprint: HeartbeatBlueprint) {
    // APPLY SCHEMA DEFAULTS by parsing the input blueprint first.
    const config = HeartbeatBlueprintSchema.parse(blueprint);

    const targetCameraEid = engineStore.getState().getEid(config.targetCameraId);
    if (targetCameraEid === undefined) {
      console.warn(
        `Heartbeat entity '${config.id}' not created: target camera '${config.targetCameraId}' not found.`,
      );
      return;
    }

    const eid = addEntity(world);
    engineStore.getState().mapId(config.id, eid);
    addComponent(world, Transform, eid);
    addComponent(world, Renderable, eid);
    addComponent(world, Heartbeat, eid);
    addComponent(world, CameraTarget, eid);
    CameraTarget.camEid[eid] = targetCameraEid;

    const shapeId = engineStore.getState().registerShape(config.shape);
    Renderable.shapeId[eid] = shapeId;
  }

  static createUIWidget(world: IWorld, blueprint: UIWidgetBlueprint) {
    const config = UIWidgetBlueprintSchema.parse(blueprint);
    const eid = addEntity(world);
    engineStore.getState().mapId(config.id, eid);
    addComponent(world, UI, eid);

    // Optional: Initialize RectTransform if the widget has spatial properties
    if (config.initialPos || config.initialSize) {
      addComponent(world, RectTransform, eid);
      if (config.initialPos) {
        vec2.copy(RectTransform.pos[eid], [config.initialPos.x, config.initialPos.y]);
      }
      if (config.initialSize) {
        vec2.copy(RectTransform.size[eid], [config.initialSize.width, config.initialSize.height]);
      }
    }

    // Register the React component type and props
    engineStore.getState().registerUi(eid, config.widgetType, config.props);
  }
}
