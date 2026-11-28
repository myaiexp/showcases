// g2 example: A pie chart layered over a bar chart
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A pie chart layered over a bar chart',
  summary:
    'Letter frequencies as sorted bars, with a pie of the same data layered in the top-right corner. spaceLayer gives both views the whole space; padding moves the pie out of the way.',
  section: 'Composition',
  tags: ['spaceLayer', 'theta', 'stackY', 'padding'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/spaceLayer.en.md',
    'repo/site/docs/manual/core/coordinate/theta.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
