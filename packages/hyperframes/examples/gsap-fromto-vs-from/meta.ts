// hyperframes example: from() against fromTo()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "from() against fromTo()",
  summary:
    "A ball rolls to the goal line, then drops in again from the right. In the top lane the drop is from(): its end value is read from the element when the tween is built, not where the previous tween leaves it. In the bottom lane fromTo() writes both ends down, so the hop lands on the line however the playhead got there.",
  section: "GSAP animation",
  tags: ["gsap.from", "gsap.fromTo", "backward seek", "immediateRender", "position parameter"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/packages/core/docs/common-mistakes.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
