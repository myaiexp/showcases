// g2 example: Density mark
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Density mark',
  summary:
    'Iris measurements turned into smooth distributions: a kde data transform grouped by x and species feeds the density mark, which draws one mirrored shape per group.',
  section: 'Mark',
  tags: ['density', 'kde', 'encode.size', 'encode.series'],
  // The vendored docs files this example was built from (keys of docs/MANIFEST.json).
  docs: [
    'repo/site/docs/manual/core/mark/density.en.md',
    'repo/site/docs/manual/core/data/kde.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
