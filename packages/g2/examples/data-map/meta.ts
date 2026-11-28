// g2 example: Mapping rows with a callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Mapping rows with a callback",
  summary:
    'Each row gets a new field computed by the map transform: temperature range per day, drawn as columns. The callback runs once per row, like Array.map.',
  section: "Data",
  tags: ['data', 'transform', 'map', 'callback'],
  docs: [
    'repo/site/docs/manual/core/data/map.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
