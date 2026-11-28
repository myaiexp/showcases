// d3 example: zoom on SVG: pan, zoom and limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "zoom on SVG: pan, zoom and limits",
  summary: "d3.zoom on an svg, applied to a group as one transform. Wheel and drag pan and scale a field of shapes; scaleExtent limits the zoom range and translateExtent stops the content leaving its frame. Cards run the zoom programmatically.",
  section: "d3-zoom",
  tags: ["zoom","zoom.on","zoom.scaleExtent","zoom.translateExtent","zoom.transform","zoomIdentity","zoomTransform"],
  docs: [
    "repo/docs/d3-zoom.md",
    "repo/docs/d3-selection/events.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
