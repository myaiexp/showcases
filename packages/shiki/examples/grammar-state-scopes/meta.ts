// shiki example: What a grammar state remembers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'What a grammar state remembers',
  summary:
    'A GrammarState records the TextMate scope stack at the end of the code it was made from, and getScopes() lists it. Different openings leave different stacks, such as inside a type annotation, an HTML attribute value or an unfinished comment.',
  section: 'Grammar State',
  tags: ['getLastGrammarState', 'GrammarState', 'getScopes', 'lang', 'theme'],
  docs: [
    'repo/docs/guide/grammar-state.md',
    'repo/packages/types/src/tokens.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
