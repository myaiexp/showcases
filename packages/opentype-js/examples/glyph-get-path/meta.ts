// opentype-js example: Glyph.getPath
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Glyph.getPath",
  summary:
    "Glyph.getPath(x, y, fontSize) returns a Path for one glyph at any position and size; the origin and size are marked as the glyph moves and grows.",
  section: "Glyph",
  tags: ["Glyph.getPath","Path.draw","fontSize"],
  docs: ["repo/README.md","repo/src/glyph.mjs","repo/src/path.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
