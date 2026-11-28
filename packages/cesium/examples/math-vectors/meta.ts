// cesium example: Vector algebra as arrows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Vector algebra as arrows',
  summary:
    'Cartesian3.cross, dot, normalize, angleBetween and multiplyByScalar, plus a Quaternion axis-angle Matrix3, drawn as four arrows in a local frame: a turning vector, a fixed one, their cross product and a projection.',
  section: 'Core math',
  tags: ['Cartesian3.cross', 'Cartesian3.dot', 'Cartesian3.angleBetween', 'Quaternion.fromAxisAngle', 'Matrix4.multiplyByPoint'],
  docs: [
    'repo/packages/core/Source/Cartesian3.js',
    'repo/packages/core/Source/Quaternion.js',
    'repo/packages/core/Source/Matrix3.js',
    'repo/packages/core/Source/Matrix4.js',
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
