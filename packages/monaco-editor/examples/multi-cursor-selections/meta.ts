// monaco-editor example: Multiple cursors with setSelections
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Multiple cursors with setSelections",
  summary: "editor.setSelections places several cursors at once, and typing then edits every line together.",
  section: "Models & editing",
  tags: ['setSelections', 'getSelections', 'ISelection', 'type'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
