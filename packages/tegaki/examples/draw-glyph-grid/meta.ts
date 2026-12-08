// tegaki example: drawGlyph: A Glyph Grid
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "drawGlyph: A Glyph Grid",
  summary:
    "drawGlyph(ctx, glyph, pos, localTime, options) draws one glyph's strokes onto any canvas with no engine. A grid of Caveat capitals writes itself on a plain canvas, each cell a little behind the last, and a select swaps the plugin list the strokes go through.",
  section: "Helpers",
  tags: ["drawGlyph","GlyphPosition","DrawGlyphOptions","plugins"],
  docs: [
    'repo/packages/website/src/content/docs/api/renderer.mdx',
    'repo/packages/renderer/src/core/drawGlyph.ts',
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
