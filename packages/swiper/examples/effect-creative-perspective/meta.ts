// swiper example: Creative Perspective Switch
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Perspective Switch",
  summary:
    "rotateY and translateZ only look three-dimensional when perspective is on. Switch it off and the same transform collapses to a flat squash, which is the point of the option.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.perspective", "rotate", "translate"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
