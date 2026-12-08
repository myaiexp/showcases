// number-flow example: Reformat Same Value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Reformat Same Value',
  summary:
    "Holds the value at 1234567.891, assigns a new format object and calls update() with no argument: the same number re-renders in plain, currency, compact, fixed-fraction and unit formats, animated.",
  section: 'Basic usage',
  tags: ['format', 'update', 'value'],
  docs: [
    'repo/site/src/pages/[...framework]/index.mdx',
    'repo/packages/number-flow/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
