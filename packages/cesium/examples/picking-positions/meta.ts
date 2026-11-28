// cesium example: Pointer to position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Pointer to position',
  summary:
    'camera.pickEllipsoid, scene.globe.pick with camera.getPickRay, and scene.pickPosition turn the same screen point into three positions on computed hills; markers and a read-out show how far apart they land.',
  section: 'Picking and input',
  tags: ['Camera.pickEllipsoid', 'Globe.pick', 'Camera.getPickRay', 'Scene.pickPosition', 'depthTestAgainstTerrain'],
  docs: [
    'repo/packages/engine/Source/Scene/Camera.js',
    'repo/packages/engine/Source/Scene/Globe.js',
    'repo/packages/engine/Source/Scene/Scene.js',
    'repo/packages/engine/Source/Core/ScreenSpaceEventHandler.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
