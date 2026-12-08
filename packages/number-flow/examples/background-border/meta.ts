// number-flow example: Background and Border
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Background and Border',
  summary:
    'The docs list a limitation: a background or border on <number-flow> itself does not scale smoothly while the width changes. The left flow carries them directly and jumps; the right one has them on a wrapper whose width is animated with element.animate.',
  section: 'Limitations',
  tags: ['background', 'border', 'wrapper', 'limitations', 'update'],
  docs: ['repo/site/src/pages/[...framework]/index.mdx'],
  provenance: 'pure',
  added: '2026-12-08',
});
