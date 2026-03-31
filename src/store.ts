import { create } from 'zustand';
import { Shape } from './schemas/components';

/*──────────────────────── 0. Core Services & Types ──────────────────────────*/

interface EngineState {
  strToEid: Map<string, number>;
  eidToStr: Map<number, string>;
  shapePropsRegistry: Map<number, Shape>;
  uiRegistry: Map<number, { type: string; props: Record<string, any> }>; // Maps EID -> UI Config
  nextShapeId: number;
}

interface EngineActions {
  mapId: (str: string, eid: number) => void;
  getEid: (str: string) => number | undefined;
  getStr: (eid: number) => string | undefined;
  deleteMapping: (id: string | number) => void;
  registerShape: (config: Shape) => number;
  getShapeInfo: (shapeId: number) => Shape | undefined;
  registerUi: (eid: number, type: string, props?: Record<string, any>) => void;
  getUi: (eid: number) => { type: string; props: Record<string, any> } | undefined;
}

/**
 * A centralized, global, non-ECS state management store powered by Zustand.
 * Its primary responsibility is to act as the single source of truth for application
 * state that doesn't fit neatly into the ECS (Entity Component System) model.
 * This includes:
 * 1. Mapping human-readable string IDs to numerical Entity IDs (EIDs) and vice-versa.
 * 2. Registering and storing properties for non-component data, such as Skia shape
 *    definitions (circles, rectangles) that entities reference.
 */
export const engineStore = create<EngineState & EngineActions>((set, get) => ({
  strToEid: new Map(),
  eidToStr: new Map(),
  shapePropsRegistry: new Map(),
  uiRegistry: new Map(),
  nextShapeId: 1,
  mapId: (str, eid) =>
    set((state) => ({
      strToEid: new Map(state.strToEid).set(str, eid),
      eidToStr: new Map(state.eidToStr).set(eid, str),
    })),
  getEid: (str) => get().strToEid.get(str),
  getStr: (eid) => get().eidToStr.get(eid),
  deleteMapping: (id) =>
    set((state) => {
      const newStrToEid = new Map(state.strToEid);
      const newEidToStr = new Map(state.eidToStr);
      if (typeof id === 'string') {
        const eid = state.strToEid.get(id);
        if (eid !== undefined) {
          newStrToEid.delete(id);
          newEidToStr.delete(eid);
        }
      } else {
        const str = state.eidToStr.get(id);
        if (str !== undefined) {
          newEidToStr.delete(id);
          newStrToEid.delete(str);
        }
      }
      return { strToEid: newStrToEid, eidToStr: newEidToStr };
    }),
  registerShape: (config) => {
    const id = get().nextShapeId;
    set((state) => ({
      nextShapeId: id + 1,
      shapePropsRegistry: new Map(state.shapePropsRegistry).set(id, config),
    }));
    return id;
  },
  getShapeInfo: (shapeId) => get().shapePropsRegistry.get(shapeId),
  registerUi: (eid, type, props = {}) =>
    set((state) => ({
      uiRegistry: new Map(state.uiRegistry).set(eid, { type, props }),
    })),
  getUi: (eid) => get().uiRegistry.get(eid),
}));
