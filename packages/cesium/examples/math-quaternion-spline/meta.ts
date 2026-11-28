// cesium example: Quaternion splines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Quaternion splines',
  summary:
    'Two axis triads follow the same key orientations: the left through a QuaternionSpline, the right by Quaternion.slerp between the keys on either side of the time, so the join differences show.',
  section: 'Core math',
  tags: ['QuaternionSpline', 'Quaternion.slerp', 'Quaternion.fromHeadingPitchRoll', 'Matrix3.fromQuaternion'],
  docs: [
    'repo/packages/core/Source/QuaternionSpline.js',
    'repo/packages/core/Source/Quaternion.js',
    'repo/packages/core/Source/HeadingPitchRoll.js',
    'repo/packages/core/Source/Matrix3.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
    'repo/packages/engine/Source/Core/Transforms.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
