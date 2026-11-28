// cesium example: Triangulating a polygon
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Triangulating a polygon',
  summary:
    'EllipsoidTangentPlane.projectPointsOntoPlane flattens a star polygon, PolygonPipeline.triangulate cuts it into triangles and computeWindingOrder2D reports its direction; the triangles are drawn back on the globe.',
  section: 'Core math',
  tags: ['EllipsoidTangentPlane', 'PolygonPipeline.triangulate', 'PolygonPipeline.computeWindingOrder2D', 'WindingOrder'],
  docs: [
    'repo/packages/core/Source/EllipsoidTangentPlane.js',
    'repo/packages/core/Source/PolygonPipeline.js',
    'repo/packages/core/Source/WindingOrder.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
