import { defineQuery, IWorld, addComponent, hasComponent } from 'bitecs';
import { Camera, CameraTarget, RectTransform, ScreenTransform, Transform } from '../components';
import { Geom } from '../utils';

export function createWorldToScreenSystem() {
  const query = defineQuery([Transform, CameraTarget]);

  return (world: IWorld) => {
    const entities = query(world);

    for (const eid of entities) {
      const targetCamEid = CameraTarget.camEid[eid];

      // Ensure the target camera has the necessary components
      if (
        !hasComponent(world, Camera, targetCamEid) ||
        !hasComponent(world, RectTransform, targetCamEid)
      ) {
        continue;
      }

      // Add the ScreenTransform component if it doesn't exist
      if (!hasComponent(world, ScreenTransform, eid)) {
        addComponent(world, ScreenTransform, eid);
      }

      const cam = {
        worldPos: Camera.worldPos[targetCamEid],
        worldSize: Camera.worldSize[targetCamEid],
        viewportSize: RectTransform.size[targetCamEid],
      };

      const screenPos = Geom.worldToScreen(Transform.pos[eid], cam);
      ScreenTransform.pos[eid].set(screenPos);
    }

    return world;
  };
}
