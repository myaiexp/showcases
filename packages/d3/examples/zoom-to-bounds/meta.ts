// d3 example: Zoom to a bounding box
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Zoom to a bounding box",
  summary: "Click a cluster and the view zooms to fit it. The transform is built from the box's centre and size with zoomIdentity.translate and scale, then applied with a transition through zoom.transform. Clicking the background returns to the whole picture.",
  section: "d3-zoom",
  tags: ["zoom.transform","zoomIdentity","transform.translate","transform.scale","zoom.scaleExtent","zoom.on","zoom.interpolate"],
  docs: [
    "repo/docs/d3-zoom.md",
    "repo/docs/d3-selection/events.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
