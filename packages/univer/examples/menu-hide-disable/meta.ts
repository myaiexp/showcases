// univer example: Hide and disable menu items
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hide and disable menu items',
  summary: 'The preset menu option hides Bold, disables Italic and hides the Insert ribbon tab; updateMenuConfig flips them at runtime. The card shows the toolbar after the overrides.',
  section: 'Sheets UI',
  tags: ['menu', 'hidden', 'disabled', 'updateMenuConfig', 'ribbonType'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
