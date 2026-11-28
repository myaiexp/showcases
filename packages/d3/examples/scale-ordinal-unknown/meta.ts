// d3 example: Ordinal scale: domain, range and unknown
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Ordinal scale: domain, range and unknown",
  summary: "scaleOrdinal pairs discrete values with a repeating range. Unknown values either claim the next range slot (the implicit default) or answer with a fixed unknown colour. Inputs arrive one at a time into a legend.",
  section: "d3-scale",
  tags: ["scaleOrdinal","ordinal.domain","ordinal.range","ordinal.unknown","scaleImplicit"],
  docs: [
    "repo/docs/d3-scale/ordinal.md",
    "repo/docs/d3-scale-chromatic/categorical.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
