// univer example: Cell data shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cell data shapes',
  summary: 'A table of ICellData shapes: plain v, a formula with its cached value, a style object, a forced string type, rich text p and a custom field. Select a cell to read its raw data; the card steps through them.',
  section: 'Data model',
  tags: ['ICellData', 'cellData', 'getCellData', 'CellValueType', 'SelectionChanged'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/model/cell-data-md.md',
    'pages/docs-univer-ai/reference/types/cell-data-md.md',
    'pages/docs-univer-ai/reference/types/cell-value-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
