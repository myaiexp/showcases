// univer example: Run a command by id
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Run a command by id',
  summary: 'Every edit is a command. executeCommand runs sheet.command.set-range-values with a value, a style and a range, the same path the editor uses, so undo works.',
  section: 'Commands and events',
  tags: ['executeCommand', 'sheet.command.set-range-values'],
  docs: [
    'pages/docs-univer-ai/guides/sheets/features/core/general-api-md.md',
    'pages/docs-univer-ai/reference/facade/univer-md.md',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
