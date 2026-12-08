// monaco-editor example: goBack
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'goBack',
  summary: 'A rule matches a key together with the equals sign after it, then goBack: 1 returns the sign to the next rule so it is tokenized on its own.',
  section: 'Monarch',
  tags: ['goBack', 'tokenizer', 'monaco.editor.tokenize'],
  docs: ['repo/src/vs/monaco.d.ts', 'repo/website/static/monarch-static.html'],
  provenance: 'pure',
  added: '2026-12-08',
});
