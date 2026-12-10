// shiki example: One state, many fragments
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'One state, many fragments',
  summary:
    'A grammar state object can be kept and used for as many snippets as you like. The state after the opening of a CSS rule is reused here for three property fragments that would otherwise highlight as selectors, and the toggle shows each fragment with and without it.',
  section: 'Grammar State',
  tags: ['getLastGrammarState', 'grammarState', 'createHighlighter', 'css'],
  docs: [
    'repo/docs/guide/grammar-state.md',
    'repo/packages/types/src/tokens.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
