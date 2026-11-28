// cesium example: Slicing a model with clipping planes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slicing a model with clipping planes',
  summary:
    'A ClippingPlaneCollection with one ClippingPlane cuts a tower; moving the plane\'s distance sweeps the cut up and down, and edgeColor and edgeWidth outline it.',
  section: 'Models',
  tags: ['ClippingPlaneCollection', 'ClippingPlane', 'Model.clippingPlanes', 'edgeWidth'],
  docs: [
    'repo/packages/engine/Source/Scene/Model/Model.js',
    'repo/packages/engine/Source/Scene/ClippingPlane.js',
    'repo/packages/engine/Source/Scene/ClippingPlaneCollection.js',
    'repo/packages/core/Source/JulianDate.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
