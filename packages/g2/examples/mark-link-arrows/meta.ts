// g2 example: Link mark with arrows
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Link mark with arrows',
  summary:
    'Metro areas as arrows from their 1980 to their 2015 position: link takes two-field arrays for x and y, a log x scale spreads population, and the colour function is the change in inequality.',
  section: 'Mark',
  tags: ['link', 'encode.x', 'encode.y', 'style.arrow', 'scale.log'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/link.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
