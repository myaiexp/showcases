// swiper example: Coverflow Modifier As A Function
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Coverflow Modifier As A Function",
  summary:
    "modifier multiplies the effect by each slide's distance from the centre. A number scales it linearly; a function receives that distance and returns the multiplier, so the curve can be anything.",
  section: "Coverflow Effect",
  tags: ["coverflowEffect", "effect", "coverflowEffect.modifier"],
  docs: [
    "repo/src/modules/effect-coverflow/effect-coverflow.ts",
    "repo/src/modules/effect-coverflow/effect-coverflow.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
