// monaco-editor example: Read-only with a message
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Read-only with a message",
  summary: "readOnly blocks typing, and readOnlyMessage sets the text that appears when someone tries to edit anyway.",
  section: "Editor options",
  tags: ['readOnly', 'readOnlyMessage', 'domReadOnly', 'updateOptions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
