// d3 example: Every easing, in, out and in-out
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Every easing, in, out and in-out",
  summary: "Each easing family as a small curve of t against ease(t), in three directions, with a dot riding the curve over time. Cards show every in-out curve at once; the full view lets you choose a family and see the in, out and in-out forms together.",
  section: "d3-ease",
  tags: ["easeLinear","easePoly","easeQuad","easeCubic","easeSin","easeExp","easeCircle","easeElastic","easeBack","easeBounce","easeCubicIn","easeCubicOut","easeCubicInOut"],
  docs: [
    "repo/docs/d3-ease.md",
    "repo/docs/d3-timer.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
