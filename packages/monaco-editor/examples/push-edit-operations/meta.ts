// monaco-editor example: pushEditOperations and undo stops
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "pushEditOperations and undo stops",
  summary: "model.pushEditOperations edits through the undo stack, and pushStackElement closes a step so undo goes back one group at a time.",
  section: "Models & editing",
  tags: ['pushEditOperations', 'pushStackElement', 'undo', 'redo', 'canUndo'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
