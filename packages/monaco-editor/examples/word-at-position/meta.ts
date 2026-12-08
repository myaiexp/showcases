// monaco-editor example: Word at position
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Word at position",
  summary: "model.getWordAtPosition and getWordUntilPosition return the word under or before the cursor; the readout updates as it moves.",
  section: "Models & editing",
  tags: ['getWordAtPosition', 'getWordUntilPosition', 'onDidChangeCursorPosition', 'setPosition'],
  docs: ['repo/src/vs/monaco.d.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
