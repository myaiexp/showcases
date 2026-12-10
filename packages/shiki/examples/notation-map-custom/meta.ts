// shiki example: transformerNotationMap with your own notations
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerNotationMap with your own notations',
  summary:
    'transformerNotationMap is what the built-in notation transformers are made of: give it a classMap from notation names to classes and it handles the comments, the line counts and the pre class. Here todo and done become classes that tint and strike through lines.',
  section: '@shikijs/transformers',
  tags: ['transformerNotationMap', 'classMap', 'classActivePre', '[!code todo]'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/notation-map.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
