// univer example: Split text to columns
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Split text to columns',
  summary: 'splitTextToColumns(treatMultipleDelimitersAsOne, delimiter, custom) spreads delimited text across columns; the card runs the comma, and the semicolon-plus-comma cases.',
  section: 'Ranges and cells',
  tags: ['splitTextToColumns', 'Enum.SplitDelimiterType'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
