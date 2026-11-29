// mosaic-vgplot example: Insets
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Insets",
  summary: "Dots at the very edge of the data get clipped by the frame. xInset and yInset, set by one slider, pad the scale ranges so extreme points stay whole.",
  section: "Plots & attributes",
  tags: ["xInset", "yInset", "inset", "frame", "slider"],
  docs: ["repo/docs/api/vgplot/attributes.md", "repo/docs/vgplot/index.md", "repo/docs/api/inputs/slider.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
