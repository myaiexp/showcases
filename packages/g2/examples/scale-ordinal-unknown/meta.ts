// g2 example: Ordinal scale unknown value
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ordinal scale unknown value",
  summary:
    'A color scale whose domain lists only three genres. The two left out fall to the unknown value, drawn grey instead of taking a palette color.',
  section: "Scale",
  tags: ['scale', 'ordinal', 'unknown', 'domain', 'range'],
  docs: [
    'repo/site/docs/manual/core/scale/ordinal.en.md',
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
