// mosaic-vgplot example: panZoom
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "panZoom",
  summary: "Scroll to zoom and drag to pan a scatter. panZoom turns the gestures into interval selections on x and y and sets the plot's xDomain and yDomain from them.",
  section: "Interactors",
  tags: ["panZoom", "xDomain", "yDomain", "Selection"],
  docs: ["repo/docs/api/vgplot/interactors.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
