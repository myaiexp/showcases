// swiper example: Logo Marquee
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Logo Marquee",
  summary:
    "A never-ending strip of client names: loop recycles the slides, autoplay with delay 0 starts each transition as the last ends, and a long speed with a linear timing function keeps the pace steady.",
  section: "Highlights",
  tags: ["loop", "autoplay", "delay", "reverseDirection", "pauseOnMouseEnter", "freeMode", "slidesPerView", "speed"],
  docs: [
    "repo/src/types/options.ts",
    "repo/src/modules/autoplay/autoplay.ts",
    "repo/src/modules/free-mode/free-mode.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
