// univer example: Formula plasma
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Formula plasma',
  summary:
    'Hundreds of SIN formulas over ROW() and COLUMN() read one clock cell on another sheet; each tick writes that cell, the formula engine recalculates the grid and a three-colour scale paints it.',
  section: 'Highlights',
  tags: ['setValues', 'insertSheet', 'setColorScale', 'setNumberFormat', 'setRowHeightsForced', 'setHiddenGridlines'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/formula-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/guides/sheets/features/conditional-formatting-md.md',
    'pages/docs-univer-ai/reference/facade/conditional-formatting-builder-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
