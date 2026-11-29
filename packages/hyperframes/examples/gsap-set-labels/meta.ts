// hyperframes example: Labels and set()
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Labels and set()",
  summary:
    "Three labels (intro, middle, outro) mark moments on one timeline. set() flips the background and the word at each label, the entrance tweens are placed \"label+=0.05\", and the progress strip draws its ticks from tl.labels. Because set() is a zero-length tween, the state is right whether the playhead plays or jumps there.",
  section: "GSAP animation",
  tags: ["addLabel", "tl.set", "tl.labels", "position parameter", "\"label+=0.05\"", "fromTo"],
  docs: ["repo/docs/guides/gsap-animation.mdx", "repo/packages/core/docs/core.md"],
  provenance: 'pure',
  added: '2026-11-29',
});
