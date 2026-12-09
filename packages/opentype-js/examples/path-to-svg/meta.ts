// opentype-js example: Path to SVG
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Path to SVG",
  summary:
    "One text path written out twice: as the toSVG string in the panel and as a real <path> element made by toDOMElement inside the svg pane.",
  section: "Path",
  tags: ["Path.toSVG","Path.toDOMElement","Path.toPathData","flipY"],
  docs: ["repo/README.md","repo/src/path.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
