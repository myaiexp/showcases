// univer example: Protect a range and shade it
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Protect a range and shade it',
  summary: 'A protected range is shaded on the grid; setProtectedRangeShadowStrategy picks which protected ranges show a shadow (always, non-editable, non-viewable, none). The preset option protectedRangeShadow sets it at start.',
  section: 'Permissions',
  tags: ['getRangePermission', 'protect', 'listRules', 'setProtectedRangeShadowStrategy', 'protectedRangeShadow'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/permission-md.md',
    'pages/docs-univer-ai/reference/facade/workbook-permission-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-permission-md.md',
    'pages/docs-univer-ai/reference/facade/range-permission-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
