// pts example: Shaping Gallery
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Shaping Gallery',
  summary:
    'All 29 Shaping easing and shaping functions plotted over t = 0 to 1 in a grid, each with a dot riding its curve on a shared clock.',
  section: 'Num & Shaping',
  tags: ['Shaping.linear', 'Shaping.cubicInOut', 'Shaping.elasticOut', 'Shaping.bounceOut', 'Shaping.sigmoid', 'Shaping.cubicBezier', 'Num.mapToRange'],
  docs: ['repo/docs.md', 'repo/src/Num.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
