// cesium example: Classifying terrain with volumes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Classifying terrain with volumes',
  summary:
    'ClassificationPrimitive colours the terrain wherever it passes through a closed volume; a wave of per-instance show attributes switches volumes on and off along a row.',
  section: 'Primitives and geometry',
  tags: ['ClassificationPrimitive', 'ClassificationType.TERRAIN', 'ShowGeometryInstanceAttribute', 'EllipsoidGeometry'],
  docs: [
    'repo/packages/engine/Source/Scene/ClassificationPrimitive.js',
    'repo/packages/engine/Source/Scene/ClassificationType.js',
    'repo/packages/core/Source/ShowGeometryInstanceAttribute.js',
    'repo/packages/core/Source/EllipsoidGeometry.js',
    'repo/packages/core/Source/GeometryInstance.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
