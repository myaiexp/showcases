// cesium example: Splines through control points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Splines through control points',
  summary:
    'LinearSpline, CatmullRomSpline and HermiteSpline.createNaturalCubic evaluated at the same times through five control points; markers ride each curve with evaluate, and each can be hidden.',
  section: 'Core math',
  tags: ['LinearSpline', 'CatmullRomSpline', 'HermiteSpline.createNaturalCubic', 'Spline.evaluate'],
  docs: [
    'repo/packages/core/Source/LinearSpline.js',
    'repo/packages/core/Source/CatmullRomSpline.js',
    'repo/packages/core/Source/HermiteSpline.js',
    'repo/packages/core/Source/Spline.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
