// d3 example: zoom on canvas
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "zoom on canvas",
  summary: "A canvas has no elements to transform, so the zoom event's transform is applied to the drawing context and the canvas is redrawn. Twelve thousand points stay smooth, with point radius held constant on screen by dividing by k.",
  section: "d3-zoom",
  tags: ["zoom","zoom.on","zoom.scaleExtent","zoom.transform","zoomIdentity","zoomTransform","transform.apply"],
  docs: [
    "repo/docs/d3-zoom.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
