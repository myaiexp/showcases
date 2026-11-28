// cesium example: Shapes draped on terrain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shapes draped on terrain',
  summary:
    'A GroundPrimitive paints EllipseGeometry and PolygonGeometry instances onto computed hills, following the surface, with instance colours pulsing through their attributes.',
  section: 'Primitives and geometry',
  tags: ['GroundPrimitive', 'EllipseGeometry', 'PolygonGeometry', 'ColorGeometryInstanceAttribute'],
  docs: [
    'repo/packages/engine/Source/Scene/GroundPrimitive.js',
    'repo/packages/core/Source/EllipseGeometry.js',
    'repo/packages/core/Source/PolygonGeometry.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Core/CustomHeightmapTerrainProvider.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
