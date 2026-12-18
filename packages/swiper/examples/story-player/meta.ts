// swiper example: Story Player
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Story Player",
  summary:
    "Stories in the style of a social app: the fade effect swaps full-bleed pictures, autoplay advances them, and the autoplayTimeLeft event fills a row of segmented progress bars.",
  section: "Highlights",
  tags: ["autoplay", "autoplayTimeLeft", "effect", "fadeEffect", "rewind", "allowTouchMove", "autoplay.pause", "autoplay.resume"],
  docs: [
    "repo/src/modules/autoplay/autoplay.ts",
    "repo/src/modules/effect-fade/effect-fade.ts",
    "repo/src/pages/swiper-api.mdx",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
