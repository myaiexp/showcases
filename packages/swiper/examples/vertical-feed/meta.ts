// swiper example: Vertical Feed
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Vertical Feed",
  summary:
    "A phone-style feed that moves one post at a time: direction 'vertical' with mousewheel and keyboard control, releaseOnEdges at either end and dynamic bullets on the side.",
  section: "Highlights",
  tags: ["direction", "mousewheel", "releaseOnEdges", "thresholdDelta", "keyboard", "pagination", "dynamicBullets"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/modules/mousewheel/mousewheel.ts",
    "repo/src/modules/keyboard/keyboard.ts",
    "repo/src/modules/pagination/pagination.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
