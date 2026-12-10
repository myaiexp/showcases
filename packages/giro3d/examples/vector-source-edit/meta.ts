// giro3d example: Editing a vector source
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Editing a vector source',
  summary: 'Markers appear and vanish as features are added to and removed from a VectorSource, which repaints only the changed region.',
  section: 'Image Sources',
  tags: ['VectorSource.addFeature', 'VectorSource.removeFeature', 'VectorSource.clear', 'featureCount'],
  docs: ['repo/src/sources/VectorSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
