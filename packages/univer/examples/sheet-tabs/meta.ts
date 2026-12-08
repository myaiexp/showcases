// univer example: Add and activate sheets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add and activate sheets',
  summary: 'FWorkbook.create adds a sheet with a row and column count, insertSheet adds one at an index, and setActiveSheet switches the tab. The footer tab strip shows each change.',
  section: 'Workbooks and sheets',
  tags: ['create', 'insertSheet', 'setActiveSheet', 'getSheets', 'getNumSheets'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
