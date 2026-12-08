// monaco-editor example: Collection events and ranges
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Collection events and ranges",
  summary: "A decorations collection reports onDidChange, length and getRange(i): add, append and clear decorations and watch the readout.",
  section: "Decorations",
  tags: ['createDecorationsCollection', 'append', 'clear', 'onDidChange', 'length', 'getRange', 'has'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
