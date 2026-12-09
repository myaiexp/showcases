// opentype-js example: Arabic letter forms
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Arabic letter forms",
  summary:
    "Scheherazade joins Arabic letters: the isolated glyph of each letter, the init, medi or fina glyph stringToGlyphs picks inside a word, and the joined word from getPath.",
  section: "Substitution",
  tags: ["Font.stringToGlyphs","Font.charToGlyph","init","medi","fina"],
  docs: ["repo/README.md","repo/src/font.mjs","repo/src/substitution.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
