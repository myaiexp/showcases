// monaco-editor example: Colorize a model line
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Colorize a model line',
  summary: 'An editor and, under it, a list of three picked lines. Each row is colorizeModelLine(model, n): the line\'s HTML from the model\'s own tokens, re-rendered as the line is edited.',
  section: 'Colorize',
  tags: ['monaco.editor.colorizeModelLine', 'onDidChangeContent'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
