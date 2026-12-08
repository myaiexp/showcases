// monaco-editor example: Changing decorations over time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Changing decorations over time",
  summary: "A timer updates a decorations collection every few hundred milliseconds, repainting a heat-map of line colours across the text.",
  section: "Decorations",
  tags: ['createDecorationsCollection', 'set', 'isWholeLine', 'className', 'stage.every'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
