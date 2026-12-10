// shiki example: transformerCompactLineOptions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'transformerCompactLineOptions',
  summary:
    'transformerCompactLineOptions replaces the old lineOptions of Shiki: a list of line numbers with the classes to add, applied by the line hook. Pass it a list and each listed line gets its classes, here a tint, an underline and a border.',
  section: '@shikijs/transformers',
  tags: ['transformerCompactLineOptions', 'lineOptions', 'classes'],
  docs: ['repo/docs/packages/transformers.md', 'repo/packages/transformers/src/transformers/compact-line-options.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
