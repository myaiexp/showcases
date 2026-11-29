// hyperframes example: The position parameter
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "The position parameter",
  summary:
    "Five bars, each placed by the third argument of its tween: 0 (absolute), \">\" (end of the timeline so far), \"<0.3\" (0.3 s after the previous tween started), \"-=0.4\" (overlap the end) and \"mark+=0.2\" (relative to a label). Each bar sits where its start time puts it on a 340 px per second scale.",
  section: "GSAP animation",
  tags: ["position parameter", "\">\"", "\"<0.3\"", "\"-=0.4\"", "addLabel", "fromTo"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/packages/core/docs/core.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
