// g2 example: Choropleth map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Choropleth map',
  summary:
    'US counties coloured by unemployment class: a geoPath joined to the rate table and a threshold colour scale with three breakpoints, so the map reads in four discrete bands.',
  section: 'Chart Gallery',
  tags: ['geoPath', 'join', 'scale.color.type.threshold', 'albersUsa'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/choropleth-map.en.md',
    'repo/site/docs/manual/extra-topics/geo/geoPath.en.md',
    'repo/site/docs/manual/core/data/join.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
