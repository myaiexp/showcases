// charming example: Nested data: a table from a matrix
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Nested data: a table from a matrix',
  summary:
    'When a data-bound child sets data to a function, it is called with the parent\'s datum, so a matrix becomes a table: each row datum is an array that its cells bind to. The table is a heat map that cools and warms as the numbers drift.',
  section: 'DOM',
  tags: ['cm.html', 'data', 'nested data', 'table', 'tr', 'td'],
  docs: ['repo/docs/dom.md'],
  provenance: 'pure',
  added: '2026-11-29',
});
