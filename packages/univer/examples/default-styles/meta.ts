// univer example: Default sheet, row and column styles
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Default sheet, row and column styles',
  summary: 'A worksheet default style, a column default and a row default paint every cell without its own style; undefined resets one.',
  section: 'Styles and rich text',
  tags: ['setDefaultStyle', 'setColumnDefaultStyle', 'setRowDefaultStyle', 'getDefaultStyle'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/default-style-md.md',
    'pages/docs-univer-ai/reference/facade/worksheet-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
