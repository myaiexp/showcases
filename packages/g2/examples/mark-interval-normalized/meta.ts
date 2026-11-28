// g2 example: Percent-stacked intervals
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Percent-stacked intervals',
  summary:
    'Stacked intervals with stackY followed by normalizeY: every column is rescaled to 100 percent so the mix, not the total, is compared.',
  section: 'Mark',
  tags: ['interval', 'stackY', 'normalizeY', 'encode.color'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/interval.en.md',
    'repo/site/docs/manual/core/transform/normalizeY.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
