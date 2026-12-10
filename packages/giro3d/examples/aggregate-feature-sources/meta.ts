// giro3d example: Aggregate feature sources
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Aggregate feature sources',
  summary: 'An AggregateFeatureSource merges a road source and a house source, so one draped entity draws both.',
  section: 'Vector Features',
  tags: ['AggregateFeatureSource', 'StaticFeatureSource', 'DrapedFeatureCollection'],
  docs: ['repo/src/sources/AggregateFeatureSource.ts', 'repo/src/sources/StaticFeatureSource.ts', 'repo/src/entities/DrapedFeatureCollection.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
