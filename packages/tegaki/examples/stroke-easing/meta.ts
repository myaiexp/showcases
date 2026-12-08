// tegaki example: Stroke Easing Functions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Stroke Easing Functions",
  summary:
    "timing.strokeEasing maps each stroke's linear progress to the share of the line drawn. Three panes pass hand-written functions: linear, a slow start and a back-out overshoot that rides past the end before settling.",
  section: "Timeline",
  tags: ["timing","strokeEasing"],
  docs: [
    "repo/packages/website/src/content/docs/api/renderer.mdx"
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
