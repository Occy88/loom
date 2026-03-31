import { defineQuery, IWorld } from 'bitecs';
import { Camera, CameraTarget, Renderable, RectTransform, ScreenTransform } from '../components';
import { engineStore } from '../store';

import { Shape } from '../schemas/components';
import { Vec2, Size2 } from '../schemas/primitives';

type RenderableNodeViewModel = Shape & {
  strId: string; // <-- Add this property
  screenPos: Vec2;
};

type CameraViewModel = {
  id: string;
  viewportPos: Vec2;
  viewportSize: Size2;
  worldPos: Vec2;
  worldSize: Size2;
  debug?: boolean;
  nodes: Map<string, RenderableNodeViewModel>; // Key is stringified EID
};

export type RenderableView = Map<string, CameraViewModel>; // Key is camera's string ID

/**
 * A dedicated "query" or "view model" generator. It is a pull-based system that does not
 * run in the main engine pipeline. Its only responsibility is to be called on-demand by the
 * UI layer. When called, it traverses the `bitecs` world, queries all visible entities,
 * performs coordinate transformations (world-to-screen), and translates the raw ECS data
 * into a structured, hierarchical `RenderableView` object optimized for the React/Skia
 * rendering components.
 */
export class RenderStateSystem {
  private camQuery = defineQuery([Camera, RectTransform]);
  // Update the query to look for entities that have a calculated screen position
  private renderableQuery = defineQuery([Renderable, ScreenTransform, CameraTarget]);

  private cachedView: RenderableView = new Map();

  constructor(private world: IWorld) {}

  public getView(): RenderableView {
    const { getStr, getShapeInfo } = engineStore.getState();
    const activeCameraIds = new Set<string>();

    // 1. Update Cameras
    const cameraEids = this.camQuery(this.world);
    for (const camEid of cameraEids) {
      const camId = getStr(camEid);
      if (!camId) continue;
      activeCameraIds.add(camId);

      let camVM = this.cachedView.get(camId);
      if (!camVM) {
        camVM = {
          id: camId,
          viewportPos: { x: 0, y: 0 },
          viewportSize: { width: 0, height: 0 },
          worldPos: { x: 0, y: 0 },
          worldSize: { width: 0, height: 0 },
          nodes: new Map(),
        };
        this.cachedView.set(camId, camVM);
      }

      // Update mutable props - ALWAYS Create new objects for these small primitives
      // so that React's shallow comparison (used in WindowWidget useMemo) detects the change.
      camVM.viewportPos = { x: RectTransform.pos[camEid][0], y: RectTransform.pos[camEid][1] };
      camVM.viewportSize = { width: RectTransform.size[camEid][0], height: RectTransform.size[camEid][1] };
      camVM.worldPos = { x: Camera.worldPos[camEid][0], y: Camera.worldPos[camEid][1] };
      camVM.worldSize = { width: Camera.worldSize[camEid][0], height: Camera.worldSize[camEid][1] };
      camVM.debug = Camera.debug?.[camEid] ?? true;
    }

    // Prune stale cameras
    for (const camId of this.cachedView.keys()) {
      if (!activeCameraIds.has(camId)) {
        this.cachedView.delete(camId);
      }
    }

    // 2. Update Nodes
    // Track active nodes per camera to prune stale ones
    const activeNodeIdsByCam = new Map<string, Set<string>>();

    const renderables = this.renderableQuery(this.world);
    for (const eid of renderables) {
      const targetCamEid = CameraTarget.camEid[eid];
      const camId = getStr(targetCamEid);
      if (!camId) continue;

      const camVM = this.cachedView.get(camId);
      if (!camVM) continue;

      const shapeInfo = getShapeInfo(Renderable.shapeId[eid]);
      if (!shapeInfo) continue;

      const strId = getStr(eid);
      if (!strId) continue;

      // Track this node as active for this camera
      let activeNodes = activeNodeIdsByCam.get(camId);
      if (!activeNodes) {
        activeNodes = new Set();
        activeNodeIdsByCam.set(camId, activeNodes);
      }
      activeNodes.add(strId);

      let nodeVM = camVM.nodes.get(strId);
      if (!nodeVM) {
        // Create new node
        nodeVM = {
          ...shapeInfo,
          strId,
          screenPos: { x: 0, y: 0 },
        };
        camVM.nodes.set(strId, nodeVM);
      } else {
        // Update existing node (Object.assign is faster than spread for updates usually, or just explicit set)
        // Shape info might have changed, so we copy it over.
        // Note: This assumes shapeInfo is compatible with Object.assign/copy
        Object.assign(nodeVM, shapeInfo);
        nodeVM.strId = strId; // Ensure ID is set
      }

      // Update Screen Position
      const screenPos = ScreenTransform.pos[eid];
      nodeVM.screenPos.x = screenPos[0];
      nodeVM.screenPos.y = screenPos[1];
    }

    // Prune stale nodes from each camera
    for (const [camId, camVM] of this.cachedView) {
      const activeNodes = activeNodeIdsByCam.get(camId);
      for (const nodeId of camVM.nodes.keys()) {
        if (!activeNodes || !activeNodes.has(nodeId)) {
          camVM.nodes.delete(nodeId);
        }
      }
    }

    // Return a SHALLOW COPY of the map so React detects a reference change.
    // The internal CameraViewModel objects are mutated, but they are persistent references.
    // ReactSkiaAdapter re-renders because the Map reference changes.
    return new Map(this.cachedView);
  }
}
