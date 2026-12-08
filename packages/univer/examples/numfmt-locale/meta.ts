// univer example: Number format locale
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Number format locale',
  summary: 'The same #,##0.00 cell reads 1,234.57 for en and 1.234,57 for de after FWorkbook.setNumfmtLocal.',
  section: 'Number formats',
  tags: ['setNumfmtLocal', 'setNumberFormat', 'getDisplayValue'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/numfmt-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
