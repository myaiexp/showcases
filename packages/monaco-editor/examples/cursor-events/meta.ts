// monaco-editor example: Cursor position and selection events
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cursor position and selection events",
  summary: "onDidChangeCursorPosition reports where and why the caret moved, and onDidChangeCursorSelection reports the selections.",
  section: "Events",
  tags: ['onDidChangeCursorPosition', 'onDidChangeCursorSelection', 'CursorChangeReason', 'secondaryPositions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
