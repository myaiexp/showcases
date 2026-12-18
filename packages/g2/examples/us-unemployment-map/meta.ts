// g2 example: US unemployment by county
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'US unemployment by county',
  summary:
    'A county choropleth of US unemployment: topojson counties joined to a rate table by id, coloured on a sequential ylGnBu scale, with state borders drawn by a second geoPath in the same geoView.',
  section: 'Highlights',
  tags: ['geoView', 'geoPath', 'albersUsa', 'join', 'sequential'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/extra-topics/geo/geoPath.en.md',
    'repo/site/docs/manual/extra-topics/geo/geoView.en.md',
    'repo/site/docs/manual/core/data/join.en.md',
    'repo/site/docs/manual/component/tooltip.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
