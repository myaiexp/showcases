// tegaki example: Style Font Weight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Style Font Weight',
  summary:
    'A bundle with several weights follows the text\'s CSS font-weight, but every bundled font has just one face, so font-weight 100 and 900 draw the same strokes; the readout prints bundleWeights(caveat).',
  section: 'Styling',
  tags: ['font-weight', 'bundleWeights', 'faces'],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
