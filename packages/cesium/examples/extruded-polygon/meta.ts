// cesium example: Extruded polygon with a hole
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Extruded polygon with a hole',
  summary:
    'PolygonGeometry from a PolygonHierarchy with a hole: flat on the ground, extruded, or floating, with closeTop and closeBottom, plus its PolygonOutlineGeometry.',
  section: 'Primitives and geometry',
  tags: ['PolygonGeometry', 'PolygonHierarchy', 'PolygonOutlineGeometry', 'extrudedHeight', 'closeTop'],
  docs: [
    'repo/packages/core/Source/PolygonGeometry.js',
    'repo/packages/core/Source/PolygonHierarchy.js',
    'repo/packages/core/Source/PolygonOutlineGeometry.js',
    'repo/packages/engine/Source/Scene/PerInstanceColorAppearance.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
