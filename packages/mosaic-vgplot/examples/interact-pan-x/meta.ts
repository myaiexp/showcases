// mosaic-vgplot example: panX with a shared selection
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "panX with a shared selection",
  summary: "panX pans without zooming. The x option is a Selection you own, so any code can read it or write to it: here a timer slides it and the plot follows, the same path a drag takes.",
  section: "Interactors",
  tags: ["panX", "Selection", "xDomain", "clauseInterval"],
  docs: ["repo/docs/api/vgplot/interactors.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
