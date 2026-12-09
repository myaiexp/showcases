// opentype-js example: Side bearings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Side bearings",
  summary:
    "Glyph.getMetrics splits a glyph's advance into left side bearing, ink and right side bearing, shown as two bars under the letter.",
  section: "Glyph",
  tags: ["Glyph.getMetrics","Glyph.leftSideBearing","Glyph.advanceWidth"],
  docs: ["repo/README.md","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
