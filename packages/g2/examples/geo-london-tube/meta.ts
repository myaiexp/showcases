// g2 example: London boroughs and tube lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'London boroughs and tube lines',
  summary:
    'A geoView of London: borough polygons, centroid names as text marks and tube lines as hollow geoPaths coloured by line with a custom domain and range of the official line colours.',
  section: 'Geo',
  tags: ['geoView', 'geoPath', 'text', 'shape.hollow', 'scale.color.domain'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/geo/geoView.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
