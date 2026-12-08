// number-flow example: data-will-change
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'data-will-change',
  summary:
    'Two fast counters tick at the same rate. The left one has the data-will-change attribute, so number-flow applies will-change: transform to its parts; the tag under each reads the computed style from the shadow DOM.',
  section: 'Attributes',
  tags: ['data-will-change', 'willChange', 'setAttribute', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx', 'repo/packages/number-flow/src/styles.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
