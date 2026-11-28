// cesium example: Rectangle intersection and union
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Rectangle intersection and union',
  summary:
    'One rectangle slides across another: Rectangle.intersection returns the overlap or undefined, Rectangle.union the outer bounds, Rectangle.fromCartesianArray wraps four points.',
  section: 'Core math',
  tags: ['Rectangle.intersection', 'Rectangle.union', 'Rectangle.fromCartesianArray'],
  docs: [
    'repo/packages/core/Source/Rectangle.js',
    'repo/packages/core/Source/Cartesian3.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
