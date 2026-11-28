// g2 example: growInX enter animation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "growInX enter animation",
  summary:
    'A bar chart whose whole container grows along x from the left. growInX scales the mark group, not each bar, so the bars sweep in together.',
  section: "Animate",
  tags: ['animate', 'enter', 'growInX', 'transform.scale'],
  docs: [
    'repo/site/docs/manual/core/animate/growInX.en.md',
    'repo/site/docs/manual/core/animate/overview.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
