// univer example: Protect a worksheet
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Protect a worksheet',
  summary: 'protect({ name, allowedUsers }) creates a worksheet protection rule that blocks cell edits; unprotect() removes it. The card toggles it and writes only while canEdit() is true.',
  section: 'Permissions',
  tags: ['getWorksheetPermission', 'protect', 'unprotect', 'canEdit', 'getPoint'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/permission-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-permission-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-permission-md.md',
    'pages/docs-univer-ai/reference/facade/range-permission-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
