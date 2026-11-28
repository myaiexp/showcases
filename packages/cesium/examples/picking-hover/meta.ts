// cesium example: Picking under the pointer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Picking under the pointer',
  summary:
    'ScreenSpaceEventHandler MOUSE_MOVE feeds scene.pick, and the picked instance id lights its box; cards have no pointer, so a timer aims scene.pick at each box\'s canvas position from cartesianToCanvasCoordinates.',
  section: 'Picking and input',
  tags: ['ScreenSpaceEventHandler', 'ScreenSpaceEventType.MOUSE_MOVE', 'Scene.pick', 'GeometryInstance.id', 'cartesianToCanvasCoordinates'],
  docs: [
    'repo/packages/engine/Source/Core/ScreenSpaceEventHandler.js',
    'repo/packages/engine/Source/Core/ScreenSpaceEventType.js',
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/core/Source/GeometryInstance.js',
    'repo/packages/engine/Source/Scene/Primitive.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
