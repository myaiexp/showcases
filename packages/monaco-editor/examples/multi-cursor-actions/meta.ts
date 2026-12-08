// monaco-editor example: Select all occurrences
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Select all occurrences",
  summary: "The built-in editor.action.addSelectionToNextFindMatch and selectHighlights actions grow a selection into a cursor on every match.",
  section: "Actions & commands",
  tags: ['editor.action.addSelectionToNextFindMatch', 'editor.action.selectHighlights', 'getSelections', 'trigger'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
