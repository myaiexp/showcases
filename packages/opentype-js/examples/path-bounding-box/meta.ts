// opentype-js example: Path bounding box
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Path bounding box",
  summary:
    "Path.getBoundingBox measures the box around any text path, redrawn live as you type; the box ignores advance width and kerning space.",
  section: "Path",
  tags: ["Path.getBoundingBox","BoundingBox","Font.getPath"],
  docs: ["repo/README.md","repo/src/path.mjs","repo/src/bbox.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
