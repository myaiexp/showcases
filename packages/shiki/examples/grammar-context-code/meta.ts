// shiki example: grammarContextCode
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'grammarContextCode',
  summary:
    'grammarContextCode is the one-off form of grammar state: pass a snippet of code and Shiki highlights your text as if it followed it. One type annotation is highlighted after four different contexts, from nothing to a function parameter.',
  section: 'Grammar State',
  tags: ['grammarContextCode', 'codeToHtml', 'grammarState'],
  docs: [
    'repo/docs/guide/grammar-state.md',
    'repo/packages/types/src/themes.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
