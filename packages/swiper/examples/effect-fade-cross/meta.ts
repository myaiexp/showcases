// swiper example: Cross-Fade Pictures
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cross-Fade Pictures",
  summary:
    "The fade effect in its default mode (the outgoing slide fades over the incoming one) next to mode: 'cross-fade', where both slides fade at once. Toggle the mode and drag.",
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
