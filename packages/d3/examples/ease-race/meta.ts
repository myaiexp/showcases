// d3 example: A race between easings
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "A race between easings",
  summary: "Nine lanes, one easing each, over the same duration with transition.ease. They all start together and all finish together, but the ball's path to the line shows the character of each curve.",
  section: "d3-ease",
  tags: ["easeLinear","easeQuadInOut","easeCubicInOut","easeSinInOut","easeExpInOut","easeCircleInOut","easeBackInOut","easeElasticOut","easeBounceOut","transition.ease"],
  docs: [
    "repo/docs/d3-ease.md",
    "repo/docs/d3-transition/timing.md"
  ],
  provenance: 'pure',
  added: '2026-11-28',
});
