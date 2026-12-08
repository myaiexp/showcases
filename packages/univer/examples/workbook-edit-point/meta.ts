// univer example: Switch off one permission point
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Switch off one permission point',
  summary: 'A single workbook permission point is changed with setPoint, or editing is switched with FWorkbook.setEditable. The card writes only while it is on: a rejected edit pops a modal alert on the page.',
  section: 'Permissions',
  tags: ['setPoint', 'getPoint', 'Enum.WorkbookPermissionPoint', 'setEditable'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/permission-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-permission-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-permission-md.md',
    'pages/docs-univer-ai/reference/facade/range-permission-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
