// shiki example: root hook wraps in a figure
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'root hook wraps in a figure',
  summary:
    'The root hook gets the whole hast tree and may return a new one. This wraps the pre element in a figure with a figcaption, so the block, its title and its caption travel together as one piece of HTML.',
  section: 'Transformers',
  tags: ['root', 'hast', 'figure', 'figcaption', 'transformers'],
  docs: [
    'repo/docs/guide/transformers.md',
    'repo/packages/types/src/transformers.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
