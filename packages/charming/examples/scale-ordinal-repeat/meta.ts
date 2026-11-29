// charming example: scaleOrdinal: repeating range and unknown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "scaleOrdinal: repeating range and unknown",
  summary:
    "cm.scaleOrdinal pairs each value of a discrete domain with the range entry at the same index, and the range repeats when it is shorter than the domain. A value outside the domain returns the unknown option. Twelve named tiles are coloured through palettes of two, three and four colours, with two names that are not in the domain left grey.",
  section: "Scale",
  tags: ["cm.scaleOrdinal", "unknown", "range", "domain"],
  docs: ["repo/docs/scale.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
