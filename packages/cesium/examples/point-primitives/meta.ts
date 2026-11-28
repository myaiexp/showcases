// cesium example: Point primitives
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Point primitives',
  summary:
    'Three hundred sixty PointPrimitives orbit in six tilted rings; pixelSize, outlineColor, outlineWidth and scaleByDistance with a NearFarScalar, all updated per frame.',
  section: 'Primitives and geometry',
  tags: ['PointPrimitiveCollection', 'PointPrimitive', 'NearFarScalar', 'pixelSize', 'outlineWidth'],
  docs: [
    'repo/packages/engine/Source/Scene/PointPrimitiveCollection.js',
    'repo/packages/engine/Source/Scene/PointPrimitive.js',
    'repo/packages/core/Source/NearFarScalar.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
