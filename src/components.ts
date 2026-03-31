import { defineComponent, Types } from 'bitecs';

export const Transform = defineComponent({ pos: [Types.f32, 2] });
export const Velocity = defineComponent({ vec: [Types.f32, 2] });
export const Renderable = defineComponent({ shapeId: Types.ui32 });
export const Heartbeat = defineComponent();
export const Camera = defineComponent({
  worldPos: [Types.f32, 2],
  worldSize: [Types.f32, 2],
});
export const CameraTarget = defineComponent({ camEid: Types.eid });
export const RectTransform = defineComponent({
  pos: [Types.f32, 2], // Screen space [x, y] in pixels
  size: [Types.f32, 2], // Screen space [width, height] in pixels
});
export const ScreenTransform = defineComponent({
  pos: [Types.f32, 2], // Screen-space [x,y] coordinates calculated by a system
});
export const UI = defineComponent();
