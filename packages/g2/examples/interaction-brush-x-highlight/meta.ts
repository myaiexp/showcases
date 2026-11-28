// g2 example: Brush along x to highlight a date range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brush along x to highlight a date range',
  summary:
    'Every day of 2014 in Seattle by its high, coloured by weather and sized by rain. brushXHighlight brushes the full plot height, so only a date range is chosen; cards slide a two-month window along the year.',
  section: 'Interaction',
  tags: ['brushXHighlight', 'brush:highlight', 'time'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/brushXHighlight.en.md',
    'repo/site/docs/manual/core/scale/time.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
