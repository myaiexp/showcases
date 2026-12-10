// shiki example: Highlight a type from the middle of a file
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Highlight a type from the middle of a file',
  summary:
    'A bare type like Pick<MyObject, string>[] is not valid TypeScript, so on its own it highlights as expressions. Passing the grammar state taken after let a: tells Shiki to start inside a type annotation, and the two results are shown one above the other.',
  section: 'Grammar State',
  tags: ['getLastGrammarState', 'grammarState', 'createHighlighter', 'GrammarState'],
  docs: [
    'repo/docs/guide/grammar-state.md',
    'repo/packages/types/src/tokens.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
