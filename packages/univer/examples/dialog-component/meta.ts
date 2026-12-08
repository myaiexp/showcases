// univer example: Open a dialog
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Open a dialog',
  summary: 'openDialog takes an id, title, width and a registered component key; the returned disposable closes it. The dialog is draggable.',
  section: 'Sheets UI',
  tags: ['registerComponent', 'openDialog', 'draggable'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/ui/components-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
