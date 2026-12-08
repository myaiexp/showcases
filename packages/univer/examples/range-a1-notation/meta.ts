// univer example: Ways to address a range
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Ways to address a range',
  summary: 'getRange accepts "B2:C3", (row, column, rows, columns), "A:A" and "1:1". Each form is highlighted in turn, with its A1 notation as the caption.',
  section: 'Ranges and cells',
  tags: ['getRange', 'getA1Notation', 'highlight'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
