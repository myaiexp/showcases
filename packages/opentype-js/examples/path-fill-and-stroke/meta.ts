// opentype-js example: Path fill and stroke
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Path fill and stroke",
  summary:
    "A Path from Font.getPath takes fill, stroke and strokeWidth properties, which Path.draw applies; the card sweeps them, the full view sets them.",
  section: "Path",
  tags: ["Path.fill","Path.stroke","Path.strokeWidth","Path.draw"],
  docs: ["repo/README.md","repo/src/path.mjs","repo/src/font.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
