// univer example: Add a custom menu item
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Add a custom menu item',
  summary: 'createMenu builds a button with a title, tooltip and action; appendTo("ribbon.start.others") puts it in the toolbar and "contextMenu.others" in the right-click menu. The action here writes a stamp into the selected cell.',
  section: 'Sheets UI',
  tags: ['createMenu', 'appendTo', 'ribbon.start.others', 'contextMenu.others', 'registerComponent'],
  docs: [
    'pages/docs-univer-ai/reference/facade/univer-md.md',
    'pages/docs-univer-ai/reference/facade/menu-md.md',
    'pages/docs-univer-ai/guides/sheets/ui/components-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
