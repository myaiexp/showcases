// g2 example: Boxplot with groups
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Boxplot with groups',
  summary:
    'The boxplot mark on raw penguin rows: G2 computes the five-number summaries per species, and colour splits each into one box per sex.',
  section: 'Mark',
  tags: ['boxplot', 'encode.series', 'encode.color', 'dodge'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/boxplot.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
