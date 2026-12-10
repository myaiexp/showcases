// giro3d example: Draped roads and houses
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Draped roads and houses',
  summary: 'A DrapedFeatureCollection follows the valley terrain: a road drapes vertex by vertex, extruded house footprints sit flat on the ground at their centre.',
  section: 'Vector Features',
  tags: ['DrapedFeatureCollection', 'StaticFeatureSource', 'drapingMode', 'extrusionOffset'],
  docs: ['repo/src/entities/DrapedFeatureCollection.ts', 'repo/src/sources/StaticFeatureSource.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
