// g2 example: Dot map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Dot map',
  summary:
    'Every US airport as a small point over state outlines: a geoView holds a geoPath of the states and a point mark that reads longitude and latitude through the same albersUsa projection.',
  section: 'Chart Gallery',
  tags: ['geoView', 'geoPath', 'point', 'albersUsa', 'encode.x'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/dot-map.en.md',
    'repo/site/docs/manual/extra-topics/geo/geoView.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
