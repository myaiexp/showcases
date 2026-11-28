// cesium example: Great circle and rhumb line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Great circle and rhumb line',
  summary:
    'EllipsoidGeodesic and EllipsoidRhumbLine join the same two cities: the geodesic is the shortest path with a changing heading, the rhumb line holds one heading; both sample interpolateUsingFraction and report surfaceDistance.',
  section: 'Core math',
  tags: ['EllipsoidGeodesic', 'EllipsoidRhumbLine', 'interpolateUsingFraction', 'surfaceDistance', 'Cartographic'],
  docs: [
    'repo/packages/core/Source/EllipsoidGeodesic.js',
    'repo/packages/core/Source/EllipsoidRhumbLine.js',
    'repo/packages/core/Source/Cartographic.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
