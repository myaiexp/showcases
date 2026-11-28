// g2 example: World map projections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'World map projections',
  summary:
    'Country outlines from the world atlas topojson in a geoPath; the full view switches the coordinate between mercator, equirectangular and the other d3-geo projections G2 registers.',
  section: 'Geo',
  tags: ['geoPath', 'coordinate.type', 'mercator', 'equirectangular', 'feature'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/geo/geoPath.en.md',
    'repo/site/docs/manual/core/coordinate/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
