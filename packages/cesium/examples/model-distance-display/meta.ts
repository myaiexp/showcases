// cesium example: Level of detail by distance
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Level of detail by distance',
  summary:
    'Two models share a place: the airliner has a DistanceDisplayCondition of 0 to 400 m and a sphere stand-in takes over beyond it, switching as the camera zooms.',
  section: 'Models',
  tags: ['Model.distanceDisplayCondition', 'DistanceDisplayCondition'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/core/Source/DistanceDisplayCondition.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
