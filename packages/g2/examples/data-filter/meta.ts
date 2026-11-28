// g2 example: Filtering rows with a callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Filtering rows with a callback",
  summary:
    'Only letters that appear more often than the threshold are drawn. The filter transform keeps the rows for which its callback returns true.',
  section: "Data",
  tags: ['data', 'transform', 'filter', 'callback'],
  docs: [
    'repo/site/docs/manual/core/data/filter.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
