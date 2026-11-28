// g2 example: Filter series from the legend
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Filter series from the legend',
  summary:
    'Penguin culmen and flipper lengths by species. Clicking a legend item filters that species out and the scales refit; the full view logs each legend:filter event.',
  section: 'Interaction',
  tags: ['legendFilter', 'legend:filter', 'legend'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/legendFilter.en.md',
    'repo/site/docs/manual/component/legend.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
