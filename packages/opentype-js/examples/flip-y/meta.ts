// opentype-js example: Flip Y options
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Flip Y options",
  summary:
    "The same glyph written with toPathData flipY on, off and with a flipYBase, beside a getPath result flipped by the default: only some combinations come out upright.",
  section: "Path",
  tags: ["Path.toPathData","flipY","flipYBase","Glyph.path"],
  docs: ["repo/README.md","repo/src/path.mjs","repo/src/glyph.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
