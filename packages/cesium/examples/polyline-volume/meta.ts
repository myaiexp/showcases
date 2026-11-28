// cesium example: Shapes swept along a path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shapes swept along a path',
  summary:
    'PolylineVolumeGeometry sweeps a star-shaped cross-section along a bending 3D path; the cornerType decides how each bend is cut.',
  section: 'Primitives and geometry',
  tags: ['PolylineVolumeGeometry', 'shapePositions', 'CornerType'],
  docs: [
    'repo/packages/core/Source/PolylineVolumeGeometry.js',
    'repo/packages/core/Source/CornerType.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
