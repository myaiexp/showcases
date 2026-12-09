// opentype-js example: Remove layers
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Remove layers",
  summary:
    "Font.layers.remove(glyphIndex, start, end) strips layers off a colour glyph, until none are left and the plain outline takes over.",
  section: "Layers",
  tags: ["Font.layers.remove","Font.layers.get","drawLayers"],
  docs: ["repo/README.md","repo/src/layers.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
