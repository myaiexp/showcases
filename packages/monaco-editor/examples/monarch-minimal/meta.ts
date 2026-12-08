// monaco-editor example: A minimal Monarch tokenizer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A minimal Monarch tokenizer',
  summary: 'setMonarchTokensProvider with one state of four rules colours comments, strings, numbers and keywords, and a readout shows the tokens of the current line.',
  section: 'Monarch',
  tags: ['monaco.languages.register', 'monaco.languages.setMonarchTokensProvider', 'tokenizer', 'monaco.editor.tokenize'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
