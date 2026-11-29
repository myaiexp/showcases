// mosaic-vgplot example: panZoomX on a time series
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "panZoomX on a time series",
  summary: "panZoomX restricts the gesture to the x axis. On 50,000 random-walk points the M4 query reruns for every new domain, so zooming in always shows pixel-sharp detail.",
  section: "Interactors",
  tags: ["panZoomX", "lineY", "M4", "xDomain"],
  docs: ["repo/docs/api/vgplot/interactors.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
