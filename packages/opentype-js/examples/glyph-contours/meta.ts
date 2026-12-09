// opentype-js example: Glyph contours
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph contours",
  summary:
    "Glyph.getContours splits a TrueType glyph into its closed contours; each gets its own colour, with on-curve points filled and off-curve points hollow.",
  section: "Glyph",
  tags: ["Glyph.getContours","Glyph.points","TrueType"],
  docs: ["repo/README.md","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
