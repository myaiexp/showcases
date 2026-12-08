// monaco-editor example: Line numbers from a function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Line numbers from a function",
  summary: "lineNumbers accepts a function that turns each line number into the text shown in the gutter, here Roman numerals and hex.",
  section: "Editor options",
  tags: ['lineNumbers', 'lineNumbersMinChars', 'updateOptions'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
