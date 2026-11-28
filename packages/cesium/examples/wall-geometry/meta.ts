// cesium example: Walls from WallGeometry
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Walls from WallGeometry',
  summary:
    'A wall along a winding track whose top edge is set per position with maximumHeights, and a floating band above it from minimumHeights.',
  section: 'Primitives and geometry',
  tags: ['WallGeometry', 'maximumHeights', 'minimumHeights'],
  docs: [
    'repo/packages/core/Source/WallGeometry.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Scene/Primitive.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
