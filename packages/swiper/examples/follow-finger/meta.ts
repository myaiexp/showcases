// swiper example: Follow Finger
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Follow Finger",
  summary:
    "Two rows dragged the same way: the default follows the finger as it moves, while followFinger: false stays put until release and then animates to the result.",
  section: "Parameters",
  tags: ["followFinger", "spaceBetween", "slidesPerView"],
  docs: [
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
