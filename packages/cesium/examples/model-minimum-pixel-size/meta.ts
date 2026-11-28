// cesium example: Models that stay visible
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Models that stay visible',
  summary:
    'Two identical towers while the camera zooms from 300 m to 30 km: the one with minimumPixelSize and maximumScale keeps a readable size, the plain one shrinks to a speck.',
  section: 'Models',
  tags: ['Model.minimumPixelSize', 'Model.maximumScale'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
