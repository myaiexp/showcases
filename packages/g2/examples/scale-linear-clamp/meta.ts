// g2 example: Linear scale clamp
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Linear scale clamp",
  summary:
    'A narrow x domain on horsepower. With clamp on, cars outside it are pinned to the plot edge; with it off they are drawn beyond the axis.',
  section: "Scale",
  tags: ['scale', 'linear', 'clamp', 'domain'],
  docs: [
    'repo/site/docs/manual/core/scale/linear.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
