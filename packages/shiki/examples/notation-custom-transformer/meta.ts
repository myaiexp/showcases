// shiki example: createCommentNotationTransformer
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'createCommentNotationTransformer',
  summary:
    'The helper behind every notation transformer is exported: give it a name, a regular expression for the comment and a callback that receives the matched line and the line list. This one builds a bookmark notation with an optional count, adding a class to the lines it names.',
  section: '@shikijs/transformers',
  tags: ['createCommentNotationTransformer', 'matchAlgorithm', 'addClassToHast', 'notation'],
  docs: [
    'repo/docs/packages/transformers.md',
    'repo/packages/transformers/src/shared/notation-transformer.ts',
    'repo/packages/transformers/src/index.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
