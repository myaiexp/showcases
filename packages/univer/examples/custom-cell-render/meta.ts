// univer example: Custom cell rendering
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Custom cell rendering',
  summary: 'A cell with custom: { key: "needCheck" } gets a mark drawn by registerCellCustomRender, so the drawing travels with the cell when rows are inserted.',
  section: 'Ranges and cells',
  tags: ['registerCellCustomRender', 'refreshCanvas', 'custom', 'insertRowBefore'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/range-selection-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
