// g2 example: Folding wide columns into key and value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Folding wide columns into key and value",
  summary:
    'Two city columns become one line per city: fold turns the fields into a key column and a value column that color and y can encode.',
  section: "Data",
  tags: ['data', 'transform', 'fold', 'fields', 'key', 'value'],
  docs: [
    'repo/site/docs/manual/core/data/fold.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
