// g2 example: Custom transform with a callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Custom transform with a callback",
  summary:
    'A custom data transform turns letter frequencies into each letter\'s share of the total, ranked from the largest. The callback receives the whole array and returns the new one.',
  section: "Data",
  tags: ['data', 'transform', 'custom', 'callback'],
  docs: [
    'repo/site/docs/manual/core/data/custom.en.md',
    'repo/site/docs/manual/core/data/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
