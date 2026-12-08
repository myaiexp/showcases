// swiper example: Fade Out Then In
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Fade Out Then In",
  summary:
    "mode: 'out-in' fades the current slide to nothing before the next one starts to appear, so two pictures are never visible together. The speed slider sets how long the pair takes.",
  section: "Fade Effect",
  tags: ["fadeEffect", "effect", "fadeEffect.mode", "speed"],
  docs: [
    "repo/src/modules/effect-fade/effect-fade.ts",
    "repo/src/modules/effect-fade/effect-fade.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
