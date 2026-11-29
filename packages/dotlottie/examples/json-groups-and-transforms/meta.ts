// dotlottie example: Groups, group transforms and nesting
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Groups, group transforms and nesting',
  summary:
    'A group is a list of shapes and styles that ends in its own transform: anchor, position, scale, rotation, skew and opacity. Groups nest, and a child\'s transform is applied inside its parent\'s. Here a rotating group holds another rotating group, and a skewed copy sits beside them.',
  section: 'Lottie JSON',
  tags: ['gr', 'tr', 'anchor', 'skew', 'nested groups', 'transform'],
  docs: [
    'repo/docs/shapes.md',
    'repo/docs/properties.md',
  ],
  provenance: 'pure',
  added: '2026-11-29',
});
