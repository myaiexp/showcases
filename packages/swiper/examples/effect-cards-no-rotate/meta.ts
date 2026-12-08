// swiper example: Cards Without Rotation
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cards Without Rotation",
  summary:
    "With rotate set to false the cards keep their angle: the deck is stacked straight and only the offset shows. The dragged card still swings away as you swipe.",
  section: "Cards Effect",
  tags: ["cardsEffect", "effect", "cardsEffect.rotate"],
  docs: [
    "repo/src/modules/effect-cards/effect-cards.ts",
    "repo/src/modules/effect-cards/effect-cards.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
