// univer example: Duplicate and delete a sheet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Duplicate and delete a sheet',
  summary: 'FWorkbook.duplicateSheet clones the active sheet with its cells and styles; deleteSheet drops it again.',
  section: 'Workbooks and sheets',
  tags: ['duplicateSheet', 'duplicateActiveSheet', 'deleteSheet'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
