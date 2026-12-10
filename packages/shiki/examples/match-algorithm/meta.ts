// shiki example: matchAlgorithm v1 against v3
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'matchAlgorithm v1 against v3',
  summary:
    'The notation transformers count the lines of a range from a different place depending on matchAlgorithm. For a comment on its own line, v1 counts the comment line itself as the first one and v3 starts at the line below it; both are rendered side by side with the same code.',
  section: '@shikijs/transformers',
  tags: ['matchAlgorithm', 'transformerNotationHighlight', 'v1', 'v3'],
  docs: [
    'repo/docs/packages/transformers.md',
    'repo/packages/transformers/src/shared/notation-transformer.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
