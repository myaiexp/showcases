// univer example: Links inside the workbook
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Links inside the workbook",
  summary: "range.getUrl() builds a link target for a range or a sheet, setHyperLink uses it as a cell link, and navigateToSheetHyperlink jumps to it. The card follows links to another sheet and back.",
  section: "Hyperlinks",
  tags: ['setHyperLink', 'getUrl', 'navigateToSheetHyperlink', 'parseSheetHyperlink', 'insertSheet'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/hyper-link-md.md',
    'pages/docs-univer-ai/reference/facade/range-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
