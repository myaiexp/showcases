// univer example: Freeze rows and columns
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Freeze rows and columns',
  summary: 'The first row and column stay put while the sheet scrolls. setFrozenRows / setFrozenColumns freeze the leading lines, setFreeze takes the full xSplit / ySplit object, cancelFreeze lifts it.',
  section: 'Freeze and gridlines',
  tags: ['setFrozenRows', 'setFrozenColumns', 'setFreeze', 'getFreeze', 'cancelFreeze', 'scrollToCell'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/freeze-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
