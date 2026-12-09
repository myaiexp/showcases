// opentype-js example: Composite glyphs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Composite glyphs",
  summary:
    "Accented letters are TrueType composites: Glyph.components lists the base letter and the accent with their offsets, here pulled apart and put back together.",
  section: "Glyph",
  tags: ["Glyph.isComposite","Glyph.components","TrueType","glyf"],
  docs: ["repo/README.md","repo/src/glyph.mjs","repo/src/tables/glyf.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
