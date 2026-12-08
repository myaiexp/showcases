// monaco-editor example: Occurrence and selection highlight
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Occurrence and selection highlight",
  summary: "occurrencesHighlight marks every use of the word under the cursor and selectionHighlight marks matches of the selected text.",
  section: "Editor options",
  tags: ['occurrencesHighlight', 'selectionHighlight', 'setPosition', 'setSelection'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
