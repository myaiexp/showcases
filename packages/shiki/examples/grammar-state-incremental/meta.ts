// shiki example: Highlighting one line at a time
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlighting one line at a time',
  summary:
    'Each line is highlighted on its own, but starts from the grammar state left by the line before it, so a block comment or template string that spans lines stays one colour all the way down. The lines arrive one by one, like a stream, and the scope at the end of each is printed.',
  section: 'Grammar State',
  tags: ['getLastGrammarState', 'grammarState', 'codeToTokensBase', 'getScopes'],
  docs: [
    'repo/docs/guide/grammar-state.md',
    'repo/packages/types/src/tokens.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
