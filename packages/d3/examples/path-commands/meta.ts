// d3 example: Building a path call by call
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Building a path call by call",
  summary: "d3.path records canvas-style commands and writes SVG path data. A paper boat is drawn with moveTo, lineTo, quadraticCurveTo, bezierCurveTo, arcTo, arc, rect and closePath, one command revealed at a time; the command and the growing path.toString() sit beside it. Step through in the full view.",
  section: "d3-path",
  tags: ["path","path.moveTo","path.lineTo","path.quadraticCurveTo","path.bezierCurveTo","path.arcTo","path.arc","path.rect","path.closePath","path.toString"],
  docs: ["repo/docs/d3-path.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
