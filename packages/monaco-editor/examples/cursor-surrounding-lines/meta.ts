// monaco-editor example: Cursor surrounding lines
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cursor surrounding lines",
  summary: "cursorSurroundingLines keeps that many lines visible above and below the cursor when it moves toward the edge.",
  section: "Editor options",
  tags: ['cursorSurroundingLines', 'cursorSurroundingLinesStyle', 'setPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
