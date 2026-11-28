// g2 example: The academy theme for print-style charts
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'The academy theme for print-style charts',
  summary:
    'Monthly mean highs for Seattle and New York in the academy theme, a light theme with a restrained palette, with a point mark giving each city its own shape.',
  section: 'Theme',
  tags: ['academy', 'theme', 'groupX', 'shape'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/theme/academy.en.md',
    'repo/site/docs/manual/core/transform/groupX.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
