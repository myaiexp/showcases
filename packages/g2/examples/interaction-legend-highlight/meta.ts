// g2 example: Highlight a series from its legend item
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight a series from its legend item',
  summary:
    'Fourteen industries as stacked areas. Hovering a legend item highlights its area and fades the others through the inactive state; cards step through the industries with legend:highlight.',
  section: 'Interaction',
  tags: ['legendHighlight', 'legend:highlight', 'stackY', 'area'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/legendHighlight.en.md',
    'repo/site/docs/manual/core/mark/area.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
