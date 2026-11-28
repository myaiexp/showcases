// cesium example: Corridors and corner types
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Corridors and corner types',
  summary:
    'CorridorGeometry draws a constant-width strip along a path; the same zigzag in ROUNDED, MITERED and BEVELED CornerType, with width and extrusion.',
  section: 'Primitives and geometry',
  tags: ['CorridorGeometry', 'CornerType', 'width', 'extrudedHeight'],
  docs: [
    'repo/packages/core/Source/CorridorGeometry.js',
    'repo/packages/core/Source/CornerType.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
