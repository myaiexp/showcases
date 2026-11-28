// g2 example: A weather dashboard laid out with spaceFlex
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'A weather dashboard laid out with spaceFlex',
  summary:
    'Four years of Seattle weather in one dashboard: the hottest day per date on top, a month-by-date heat grid below with monthly maxima beside it. Nested spaceFlex nodes split the space by direction and ratio, and every child reads the shared data.',
  section: 'Composition',
  tags: ['spaceFlex', 'direction', 'ratio', 'cell', 'group', 'groupY'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/composition/spaceFlex.en.md',
    'repo/site/docs/manual/core/composition/overview.en.md',
    'repo/site/docs/manual/core/transform/group.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
