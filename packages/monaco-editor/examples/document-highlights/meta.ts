// monaco-editor example: Document highlights: reads and writes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Document highlights: reads and writes',
  summary: 'A document highlight provider marks every use of the word under the cursor, with assignments in the stronger write colour.',
  section: 'Language providers',
  tags: ['monaco.languages.registerDocumentHighlightProvider', 'DocumentHighlightKind', 'occurrencesHighlight'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
