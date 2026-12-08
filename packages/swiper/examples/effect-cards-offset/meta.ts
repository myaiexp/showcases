// swiper example: Cards Stack Offset
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cards Stack Offset",
  summary:
    "The cards effect stacks slides like a deck and throws the top one away as you swipe. perSlideOffset is how many pixels each card behind sits further out; at 0 the deck is one pile.",
  section: "Cards Effect",
  tags: ["cardsEffect", "effect", "cardsEffect.perSlideOffset"],
  docs: [
    "repo/src/modules/effect-cards/effect-cards.ts",
    "repo/src/modules/effect-cards/effect-cards.css",
    "repo/src/types/options.ts",
  ],
  provenance: 'pure',
  added: '2026-12-08',
});
