// opentype-js example: Glyph bounding box
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph bounding box",
  summary:
    "Glyph.getBoundingBox returns the tightest box around the glyph's curves, in font units, drawn here around letters that overshoot their advance.",
  section: "Glyph",
  tags: ["Glyph.getBoundingBox","BoundingBox","Path.getBoundingBox"],
  docs: ["repo/README.md","repo/src/glyph.mjs","repo/src/bbox.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
