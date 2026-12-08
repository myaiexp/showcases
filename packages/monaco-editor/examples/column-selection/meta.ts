// monaco-editor example: Column selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Column selection",
  summary: "columnSelection makes a plain mouse drag select a rectangle; the card builds the same box with the cursorColumnSelect commands.",
  section: "Editor options",
  tags: ['columnSelection', 'cursorColumnSelectDown', 'cursorColumnSelectRight', 'getSelections'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
