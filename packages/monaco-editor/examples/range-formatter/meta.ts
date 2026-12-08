// monaco-editor example: Formatting only the selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Formatting only the selection',
  summary: 'A range formatting provider fixes the indentation and trailing spaces of the selected lines and leaves the others as they are.',
  section: 'Language providers',
  tags: ['monaco.languages.registerDocumentRangeFormattingEditProvider', 'FormattingOptions', 'editor.action.formatSelection'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
