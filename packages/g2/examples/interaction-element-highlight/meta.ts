// g2 example: Highlight one bar, dim the rest
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight one bar, dim the rest',
  summary:
    'Letter frequencies sorted by size. elementHighlight gives the bar under the pointer the active state and dims the rest through the inactive state; background adds a band behind it. Cards highlight letters with chart.emit.',
  section: 'Interaction',
  tags: ['elementHighlight', 'state.active', 'state.inactive', 'background', 'element:highlight'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/elementHighlight.en.md',
    'repo/site/docs/manual/core/state.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
