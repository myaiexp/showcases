// univer example: Workbook permission modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Workbook permission modes',
  summary: 'setMode("viewer") makes the whole workbook read-only and setMode("editor") restores editing. canEdit() reads the result; the card skips its write while canEdit() is false, since a rejected edit pops a modal alert.',
  section: 'Permissions',
  tags: ['getWorkbookPermission', 'setMode', 'canEdit', 'executeCommand'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/permission-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-permission-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-permission-md.md',
    'pages/docs-univer-ai/reference/facade/range-permission-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
