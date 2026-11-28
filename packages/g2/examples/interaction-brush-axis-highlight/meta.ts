// g2 example: Brush the axes of parallel coordinates
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Brush the axes of parallel coordinates',
  summary:
    'Cars as lines across seven parallel axes. Brushing along any axis keeps the lines that pass through every brush and greys out the rest; cards step through brushes on economy, power, displacement and weight.',
  section: 'Interaction',
  tags: ['brushAxisHighlight', 'parallel', 'position', 'brushAxis:highlight'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/interaction/brushAxisHighlight.en.md',
    'repo/site/docs/manual/core/coordinate/parallel.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
