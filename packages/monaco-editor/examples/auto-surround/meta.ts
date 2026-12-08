// monaco-editor example: Auto-surround selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Auto-surround selection",
  summary: "autoSurround wraps the selected text in brackets or quotes when you type the opener, instead of replacing it.",
  section: "Editor options",
  tags: ['autoSurround', 'setSelection', 'trigger'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
