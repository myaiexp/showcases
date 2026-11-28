// g2 example: Sqrt scale for a color gradient
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sqrt scale for a color gradient",
  summary:
    'Letter frequencies shaded from blue to green. On a sqrt color scale with a fixed domain the rare letters stay distinguishable; the toggle compares it with linear.',
  section: "Scale",
  tags: ['scale', 'sqrt', 'color', 'domain', 'range'],
  docs: [
    'repo/site/docs/manual/core/scale/sqrt.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
