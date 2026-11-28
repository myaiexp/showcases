// cesium example: East-north-up frames
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'East-north-up frames',
  summary:
    'Transforms.eastNorthUpToFixedFrame draws a red east, green north, blue up triad at eight places on Earth, and Transforms.headingPitchRollToFixedFrame turns one frame by heading, pitch and roll.',
  section: 'Core math',
  tags: ['Transforms.eastNorthUpToFixedFrame', 'Transforms.headingPitchRollToFixedFrame', 'HeadingPitchRoll', 'Matrix4'],
  docs: [
    'repo/packages/engine/Source/Core/Transforms.js',
    'repo/packages/core/Source/HeadingPitchRoll.js',
    'repo/packages/core/Source/Matrix4.js',
    'repo/packages/core/Source/Cartesian3.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
    'repo/packages/core/Source/Color.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
