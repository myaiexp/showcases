// d3 example: zoom with transform.rescaleX and rescaleY
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "zoom with transform.rescaleX and rescaleY",
  summary: "A scatter plot that zooms its scales rather than its marks. transform.rescaleX and rescaleY return new scales for the current view, so the axes show the right numbers and the dots keep their size. A card zooms programmatically.",
  section: "d3-zoom",
  tags: ["zoom","transform.rescaleX","transform.rescaleY","zoom.scaleExtent","zoom.extent","zoom.on","axisBottom","axisLeft"],
  docs: [
    "repo/docs/d3-zoom.md",
    "repo/docs/d3-axis.md",
    "repo/docs/d3-scale/linear.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
