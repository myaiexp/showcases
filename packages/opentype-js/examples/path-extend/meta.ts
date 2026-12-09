// opentype-js example: Extend a path
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Extend a path",
  summary:
    "Path.extend appends one path's commands to another, so text, a wavy underline and a star end up as a single Path with one fill.",
  section: "Path",
  tags: ["Path.extend","Path.commands","Path.fromSVG"],
  docs: ["repo/README.md","repo/src/path.mjs"],
  provenance: 'pure',
  added: '2026-12-09',
});
