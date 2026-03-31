import { vec2, mat3 } from 'gl-matrix';

export { vec2, mat3 };

export const Geom = {
  worldToScreen(
    worldPos: vec2,
    camera: {
      worldPos: vec2;
      worldSize: vec2;
      viewportSize: vec2;
    },
  ): vec2 {
    const screenPos = vec2.create();

    // Calculate the top-left corner of the world view
    const w_left = camera.worldPos[0];
    const w_top = camera.worldPos[1] + camera.worldSize[1];

    // Normalize world position to a 0-1 scale
    const normalizedX = (worldPos[0] - w_left) / camera.worldSize[0];
    const normalizedY = (w_top - worldPos[1]) / camera.worldSize[1];

    // Scale to viewport size
    screenPos[0] = normalizedX * camera.viewportSize[0];
    screenPos[1] = normalizedY * camera.viewportSize[1];

    return screenPos;
  },
};
