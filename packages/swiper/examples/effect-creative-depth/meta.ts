// swiper example: Creative Push Back In Depth
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Creative Push Back In Depth",
  summary:
    "A negative Z translate on prev sends the outgoing slide back into the scene while next slides in flat from the right, a depth transition made from two small transform objects.",
  section: "Creative Effect",
  tags: ["creativeEffect", "effect", "creativeEffect.prev", "translate", "perspective"],
  docs: [
    "repo/src/modules/effect-creative/effect-creative.ts",
    "repo/src/modules/effect-creative/effect-creative.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
