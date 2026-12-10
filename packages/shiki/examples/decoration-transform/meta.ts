// shiki example: Decoration transform callback
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Decoration transform callback',
  summary:
    'A decoration can carry a transform function that receives each element it produced and its type: wrapper, line or token. Here a range across three lines gets a different tint and a data-type attribute depending on that type.',
  section: 'Decorations',
  tags: ['decorations', 'transform', 'DecorationTransformType', 'DecorationItem'],
  docs: [
    'repo/docs/guide/decorations.md',
    'repo/packages/types/src/decorations.ts',
  ],
  provenance: 'pure',
  added: '2026-12-10',
});
