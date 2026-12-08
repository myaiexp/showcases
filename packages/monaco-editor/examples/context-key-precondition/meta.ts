// monaco-editor example: Context keys and preconditions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Context keys and preconditions",
  summary: "createContextKey makes a named flag; an action whose precondition names it is enabled only while the flag is true.",
  section: "Actions & commands",
  tags: ['createContextKey', 'precondition', 'IContextKey', 'addAction', 'onDidChangeCursorSelection'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
