import { Geom, vec2 } from '../../src/utils';

describe('Geom.worldToScreen', () => {
  it('correctly maps world origin (0,0) to the screen center', () => {
    const cam = {
      worldPos: vec2.fromValues(-1, -1), // World view starts at (-1, -1)
      worldSize: vec2.fromValues(2, 2), // World is 2x2 units
      viewportSize: vec2.fromValues(100, 100), // Screen is 100x100 pixels
    };

    // World origin (0,0) should be in the middle of the screen
    const screenPos = Geom.worldToScreen(vec2.fromValues(0, 0), cam);

    expect(screenPos[0]).toBeCloseTo(50); // Center X
    expect(screenPos[1]).toBeCloseTo(50); // Center Y
  });
});
