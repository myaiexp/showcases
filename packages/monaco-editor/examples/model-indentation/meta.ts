// monaco-editor example: Tab size and indentation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Tab size and indentation",
  summary: "model.updateOptions sets tabSize, insertSpaces and indentSize for one model, and normalizeIndentation re-indents text to match.",
  section: "Models & editing",
  tags: ['ITextModel.updateOptions', 'getOptions', 'normalizeIndentation', 'detectIndentation', 'tabSize', 'insertSpaces'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
