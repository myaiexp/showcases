// g2 example: Brush along y to highlight a value band
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brush along y to highlight a value band',
  summary:
    'Olympic athletes weights by sport, jittered across each band. brushYHighlight selects a weight band across every sport at once.',
  section: 'Interaction',
  tags: ['brushYHighlight', 'jitterX', 'brush:highlight'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/brushYHighlight.en.md',
    'repo/site/docs/manual/core/transform/jitterX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
