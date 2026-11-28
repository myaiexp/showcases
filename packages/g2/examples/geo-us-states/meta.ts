// g2 example: US states outline map
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'US states outline map',
  summary:
    'The simplest geoPath: topojson states converted with feature() and drawn in the albersUsa projection, with a mesh() of interior borders layered on top.',
  section: 'Geo',
  tags: ['geoPath', 'albersUsa', 'topojson', 'feature', 'mesh'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/geo/geoPath.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
