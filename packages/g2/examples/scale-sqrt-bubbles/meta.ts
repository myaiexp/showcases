// g2 example: Sqrt scale for bubble size
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sqrt scale for bubble size",
  summary:
    'Population mapped to point size through a sqrt scale, so a bubble\'s area, not its radius, tracks the value. range sets the smallest and largest sizes.',
  section: "Scale",
  tags: ['scale', 'sqrt', 'size', 'range'],
  docs: [
    'repo/site/docs/manual/core/scale/sqrt.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
