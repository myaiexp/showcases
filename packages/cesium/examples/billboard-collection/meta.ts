// cesium example: Billboard collections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Billboard collections',
  summary:
    'A BillboardCollection of canvas-drawn pins that bounce and scale with distance, and arrows that lie on the map via alignedAxis and sizeInMeters while their rotation spins.',
  section: 'Primitives and geometry',
  tags: ['BillboardCollection', 'Billboard', 'alignedAxis', 'sizeInMeters', 'scaleByDistance'],
  docs: [
    'repo/packages/engine/Source/Scene/BillboardCollection.js',
    'repo/packages/engine/Source/Scene/Billboard.js',
    'repo/packages/core/Source/NearFarScalar.js',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
