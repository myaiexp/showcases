// univer example: Two workbooks, one current
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Two workbooks, one current',
  summary: 'A second workbook is created in the background with { makeCurrent: false } and brought forward with univerAPI.setCurrent(id).',
  section: 'Workbooks and sheets',
  tags: ['createWorkbook', 'makeCurrent', 'setCurrent', 'getActiveWorkbook', 'disposeUnit'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/sheets-api-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
