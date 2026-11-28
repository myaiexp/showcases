// g2 example: Renaming fields
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Renaming fields",
  summary:
    'The CSV\'s long column names are renamed to short ones by the rename transform, and the encode refers to the new names.',
  section: "Data",
  tags: ['data', 'transform', 'rename'],
  docs: [
    'repo/site/docs/manual/core/data/rename.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
