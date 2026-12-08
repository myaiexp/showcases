// univer example: Workbook from a snapshot
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Workbook from a snapshot',
  summary: 'createWorkbook(data) builds a workbook from an IWorkbookData: id, name, sheetOrder, sheets and a shared styles table. The card flips between the two sheets; save() reads the snapshot back.',
  section: 'Data model',
  tags: ['createWorkbook', 'IWorkbookData', 'sheetOrder', 'styles', 'save'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/model/workbook-data-md.md',
    'pages/docs-univer-ai/guides/sheets/model/worksheet-data-md.md',
    'pages/docs-univer-ai/reference/types/workbook-data-md.md',
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
