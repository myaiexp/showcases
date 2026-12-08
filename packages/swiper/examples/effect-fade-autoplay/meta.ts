// swiper example: Fade Slideshow With Autoplay
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fade Slideshow With Autoplay",
  summary:
    "Fade effect plus Autoplay: a self-advancing slideshow where each picture dissolves into the next. The delay slider changes the time each slide stays up.",
  section: "Fade Effect",
  tags: ["fadeEffect", "effect", "fadeEffect", "autoplay.delay", "autoplay.disableOnInteraction", "speed"],
  docs: [
    "repo/src/modules/effect-fade/effect-fade.ts",
    "repo/src/modules/effect-fade/effect-fade.css",
    "repo/src/types/options.ts",
    "repo/src/modules/autoplay/autoplay.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
