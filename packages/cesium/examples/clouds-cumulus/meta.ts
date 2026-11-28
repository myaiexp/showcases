// cesium example: Cumulus cloud field
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cumulus cloud field',
  summary:
    'A CloudCollection of seven CumulusClouds: scale sizes each cloud\'s billboard, maximumSize the noise ellipsoid inside it, and positions are moved each frame so the field drifts with the wind.',
  section: 'Clouds',
  tags: ['CloudCollection', 'CumulusCloud', 'CloudType.CUMULUS', 'scale', 'maximumSize'],
  docs: [
    'repo/packages/engine/Source/Scene/CloudCollection.js',
    'repo/packages/engine/Source/Scene/CumulusCloud.js',
    'repo/packages/engine/Source/Scene/CloudType.js',
    'repo/packages/engine/Source/Widget/CesiumWidget.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
