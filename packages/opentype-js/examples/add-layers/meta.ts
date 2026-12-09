// opentype-js example: Build a colour glyph
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Build a colour glyph",
  summary:
    "A badge is assembled from the plain pieces of a shapes-only font, one Font.layers.add call per layer, each with its own palette slot.",
  section: "Layers",
  tags: ["Font.layers.add","Font.palettes.add","Glyph.getPath","COLR"],
  docs: ["repo/README.md","repo/src/layers.mjs","repo/src/palettes.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
