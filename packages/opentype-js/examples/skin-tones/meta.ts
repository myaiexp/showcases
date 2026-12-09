// opentype-js example: Skin tones
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Skin tones",
  summary:
    "The raised hand followed by each skin-tone modifier: the font's ccmp ligature turns the pair into one SVG glyph, which stringToGlyphs finds and getPath draws in colour.",
  section: "SVG Glyphs",
  tags: ["Font.stringToGlyphs","Font.svgImages.getAsync","ccmp","Font.getPath"],
  docs: ["repo/README.md","repo/src/svgimages.mjs","repo/src/font.mjs","repo/src/features/ccmp/ccmpReplacementLigatures.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
