// giro3d example: Static source, live
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Static source, live',
  summary: 'Features added to or removed from a StaticFeatureSource show up on the terrain at once: click the valley to pitch a tent.',
  section: 'Vector Features',
  tags: ['StaticFeatureSource', 'addFeature', 'removeFeature', 'clear', 'DrapedFeatureCollection'],
  docs: ['repo/src/sources/StaticFeatureSource.ts', 'repo/src/entities/DrapedFeatureCollection.ts', 'repo/src/sources/FeatureSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
