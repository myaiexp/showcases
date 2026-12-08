// monaco-editor example: Line editing actions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Line editing actions",
  summary: "Built-in actions move, copy, delete, sort and comment lines; buttons run them through editor.trigger on the current line.",
  section: "Actions & commands",
  tags: ['editor.action.moveLinesDownAction', 'copyLinesDownAction', 'deleteLines', 'sortLinesAscending', 'commentLine', 'trigger'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
