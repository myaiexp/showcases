// g2 example: Chord diagram
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chord diagram',
  summary:
    'Passenger flows between four cities as a chord mark: layout.nodeWidthRatio sets the arc thickness, an ordinal colour range names the cities and elementHighlight with background dims the other ribbons.',
  section: 'Chart Gallery',
  tags: ['chord', 'data.value.links', 'layout.nodeWidthRatio', 'elementHighlight', 'labelFill'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/charts/chord.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
