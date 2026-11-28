// g2 example: Bubble map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Bubble map',
  summary:
    'London boroughs with a bubble on each centroid: point size encodes a seeded population figure and colour a seeded area type, on top of a geoPath of the borough outlines.',
  section: 'Chart Gallery',
  tags: ['geoView', 'geoPath', 'point', 'encode.size', 'scale.size.range'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/bubble-map.en.md',
    'repo/site/docs/manual/extra-topics/geo/geoView.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
