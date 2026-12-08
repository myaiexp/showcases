// monaco-editor example: A document formatting provider
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A document formatting provider',
  summary: 'Format Document rewrites messy key=value lines into an aligned key = value block through a single edit.',
  section: 'Language providers',
  tags: ['monaco.languages.registerDocumentFormattingEditProvider', 'TextEdit', 'editor.action.formatDocument'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
