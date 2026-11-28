// d3 example: One drawing, SVG and canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "One drawing, SVG and canvas",
  summary: "A d3.path is also a canvas-style context: any function that draws into a context can draw into a path and give back an SVG d string, or draw straight into a real canvas. A single spirograph function drives both panels; the left is a path element, the right a canvas, and the card morphs its parameters.",
  section: "d3-path",
  tags: ["path","path.moveTo","path.lineTo","path.closePath","path.toString","path.bezierCurveTo","path.arc"],
  docs: ["repo/docs/d3-path.md","repo/docs/d3-shape/line.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
