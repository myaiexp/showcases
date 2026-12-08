// tegaki example: place: Practice Grid per Glyph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "place: Practice Grid per Glyph",
  summary:
    "Every stroke carries place, where its glyph sits: x, y, the font-unit scale and ascender. With glyph.w times scale for the advance, an underlay draws each letter's box, baseline and centre cross like a practice sheet.",
  section: "Strokes and frames",
  tags: ["place","scale","ascender","glyph.w","underlay"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
