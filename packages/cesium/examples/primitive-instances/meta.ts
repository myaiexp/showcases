// cesium example: One primitive, many instances
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One primitive, many instances',
  summary:
    'A single Primitive draws 144 GeometryInstances that share one BoxGeometry, each with its own modelMatrix and a per-instance colour that is rewritten every frame.',
  section: 'Primitives and geometry',
  tags: ['Primitive', 'GeometryInstance', 'BoxGeometry', 'PerInstanceColorAppearance', 'ColorGeometryInstanceAttribute'],
  docs: [
    'repo/packages/engine/Source/Scene/Primitive.js',
    'repo/packages/core/Source/GeometryInstance.js',
    'repo/packages/core/Source/BoxGeometry.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/core/Source/ColorGeometryInstanceAttribute.js',
    'repo/packages/engine/Source/Core/Transforms.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
